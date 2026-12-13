import * as THREE from 'three';

export interface Lighting {
  group: THREE.Group;
  setDawn(d: number): void;
  lamp: THREE.PointLight;
}

export function createLighting(): Lighting {
  const group = new THREE.Group();
  const ambient = new THREE.HemisphereLight(0x9aa6b8, 0x2a2420, 1.6);
  group.add(ambient);

  const lamp = new THREE.PointLight(0xffd9a6, 6, 9, 2);
  lamp.position.set(-2.7, 1.35, 2.6);
  lamp.castShadow = true;
  group.add(lamp);

  const sun = new THREE.DirectionalLight(0xffc27a, 0);
  sun.position.set(-9, 3, 0.5);
  sun.target.position.set(0, 0.8, 0);
  sun.castShadow = true;
  group.add(sun, sun.target);

  return {
    group,
    lamp,
    setDawn(d: number) {
      sun.intensity = d * 3;
      ambient.intensity = 1.6 + d * 0.6;
    },
  };
}
