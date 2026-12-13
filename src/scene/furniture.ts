import * as THREE from 'three';
import { loadModel } from './assets';
import { DESK, CHAIR } from './layout';

export interface Furniture {
  group: THREE.Group;
  desk: THREE.Group;
  chair: THREE.Group;
  lamp: THREE.Group;
  /** World position of the lamp bulb (set after load). */
  bulb: THREE.Vector3;
  /** Where the lamp shade points. */
  bulbDir: THREE.Vector3;
  /** Emissive bulb material, toggled with the lamp. */
  bulbMaterial: THREE.MeshStandardMaterial | null;
  ready: Promise<void>;
}

export function createFurniture(): Furniture {
  const group = new THREE.Group();
  group.name = 'furniture';
  const desk = new THREE.Group();
  const chair = new THREE.Group();
  const lamp = new THREE.Group();
  group.add(desk, chair, lamp);

  const f: Furniture = {
    group,
    desk,
    chair,
    lamp,
    bulb: new THREE.Vector3(-3.14, 1.5, 2.36),
    bulbDir: new THREE.Vector3(0.25, -1, -0.35).normalize(),
    bulbMaterial: null,
    ready: Promise.resolve(),
  };

  desk.position.set(...DESK.pos);
  desk.rotation.y = DESK.rotY;
  chair.position.set(...CHAIR.pos);
  chair.rotation.y = CHAIR.rotY;
  // Clamp lamp on the back (wall 4) edge of the desk, near the corner.
  lamp.position.set(-3.27, DESK.top, 2.52);
  lamp.rotation.y = -0.69;
  lamp.name = 'lamp';

  f.ready = Promise.all([
    loadModel('models/desk.glb', { center: true }).then((m) => {
      // Poly Haven wooden_table_02 is 1.13 × 0.71 × 0.80 m — real desk size already.
      desk.add(m);
    }),
    loadModel('models/chair.glb', { fit: 0.92 }).then((m) => {
      // Model faces +z; CHAIR.rotY turns it towards the desk.
      chair.add(m);
    }),
    loadModel('models/desk-lamp.glb', { center: false, ground: false }).then((m) => {
      lamp.add(m);
      m.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat.name.endsWith('_light')) {
          const em = mat.clone();
          em.emissive = new THREE.Color(0xffd9a6);
          em.emissiveIntensity = 6;
          em.toneMapped = true;
          mesh.material = em;
          mesh.castShadow = false;
          f.bulbMaterial = em;
          lamp.updateWorldMatrix(true, true);
          const b = new THREE.Box3().setFromObject(mesh);
          b.getCenter(f.bulb);
        }
      });
      // Shade axis: from the bulb, mostly down and away from the wall.
      const q = new THREE.Quaternion().setFromEuler(lamp.rotation);
      f.bulbDir.set(0, -1, -0.55).applyQuaternion(q).normalize();
    }),
  ]).then(() => undefined);

  return f;
}
