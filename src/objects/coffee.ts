import * as THREE from 'three';

/**
 * Coffee in the mug on the desk: a dark, glossy surface inside the rim and
 * a few soft wisps of steam rising from it. sip() lowers the level a little;
 * when it is empty it is refilled (it's a long night).
 */
export interface Coffee {
  tick(dt: number, time: number): void;
  /** Returns true if the mug was refilled. */
  sip(): boolean;
}

function steamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function addCoffee(mug: THREE.Object3D): Coffee {
  mug.updateMatrixWorld(true);
  const inv = mug.matrixWorld.clone().invert();
  // Find the rim: the highest vertices, in the mug's own frame.
  const pts: THREE.Vector3[] = [];
  mug.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv).clone());
  });
  const box = new THREE.Box3().setFromPoints(pts);
  const h = box.max.y - box.min.y;
  const rim = pts.filter((v) => v.y > box.max.y - h * 0.04);
  const centre = rim.reduce((a, v) => a.add(v), new THREE.Vector3()).divideScalar(Math.max(1, rim.length));
  // inner wall: the nearest rim vertices to the centre
  const radii = rim.map((v) => Math.hypot(v.x - centre.x, v.z - centre.z)).sort((a, b) => a - b);
  const inner = (radii[Math.floor(radii.length * 0.1)] ?? h * 0.4) * 0.97;

  const full = box.min.y + h * 0.82;
  const empty = box.min.y + h * 0.12;
  let level = full;
  let levelT = full;
  const surface = new THREE.Mesh(
    new THREE.CircleGeometry(inner, 40),
    new THREE.MeshStandardMaterial({ color: 0x170a04, roughness: 0.1, metalness: 0 }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(centre.x, level, centre.z);
  surface.receiveShadow = true;
  surface.userData.noBounds = true;
  mug.add(surface);

  const tex = steamTexture();
  const wisps: { s: THREE.Sprite; age: number; life: number; drift: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, color: 0xfff4e8 }));
    s.renderOrder = 4;
    s.scale.setScalar(0.001);
    mug.add(s);
    wisps.push({ s, age: (i / 5) * 2.6, life: 2.6, drift: Math.random() * Math.PI * 2 });
  }

  return {
    tick(dt, time) {
      level += (levelT - level) * (1 - Math.exp(-3 * dt));
      surface.position.y = level;
      const hot = (level - empty) / (full - empty); // less steam as it empties
      for (const w of wisps) {
        w.age += dt;
        if (w.age > w.life) {
          w.age -= w.life;
          w.drift = Math.random() * Math.PI * 2;
        }
        const k = w.age / w.life;
        const rise = k * h * 1.3;
        w.s.position.set(
          centre.x + Math.sin(time * 0.8 + w.drift) * inner * 0.5 * k,
          box.max.y + rise,
          centre.z + Math.cos(time * 0.6 + w.drift) * inner * 0.4 * k,
        );
        const size = inner * (0.9 + k * 1.8);
        w.s.scale.set(size, size * 1.4, 1);
        (w.s.material as THREE.SpriteMaterial).opacity = Math.sin(Math.PI * k) * 0.13 * (0.3 + 0.7 * hot);
      }
    },
    sip() {
      if (levelT <= empty + 1e-4) {
        levelT = full;
        return true;
      }
      levelT = Math.max(empty, levelT - h * 0.14);
      return false;
    },
  };
}
