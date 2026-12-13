import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SLOTS, HALF_W, HALF_D, WALL_ROT } from './layout';
import { pbrMaterial } from './assets';

/**
 * Things fixed to the walls that hold the memories: floating oak shelves,
 * cork boards, nails and hooks. Their positions are derived from the object
 * slots in layout.ts so moving a slot moves its shelf too.
 */

export type WallId = 1 | 2 | 3 | 4;

/** Local wall frame → world: u along the wall (left→right seen from inside), y up, n out from the wall. */
export function wallPoint(wall: WallId, u: number, y: number, n: number): THREE.Vector3 {
  switch (wall) {
    case 1: return new THREE.Vector3(u, y, -HALF_D + n);
    case 2: return new THREE.Vector3(HALF_W - n, y, u);
    case 3: return new THREE.Vector3(-u, y, HALF_D - n);
    case 4: return new THREE.Vector3(-HALF_W + n, y, -u);
  }
}

export function slot(id: string) {
  const s = SLOTS.find((x) => x.id === id);
  if (!s) throw new Error(`slot ${id}`);
  return s;
}

export function wallOf(id: string): WallId {
  const r = slot(id).rotY;
  const eq = (a: number, b: number) => Math.abs(a - b) < 0.01;
  if (eq(r, WALL_ROT[2])) return 2;
  if (eq(r, WALL_ROT[3])) return 3;
  if (eq(r, WALL_ROT[4])) return 4;
  return 1;
}

/** Position of a slot measured along its wall. */
export function along(id: string): number {
  const s = slot(id);
  const w = wallOf(id);
  return w === 1 ? s.pos[0] : w === 2 ? s.pos[2] : w === 3 ? -s.pos[0] : -s.pos[2];
}

export interface Fixtures {
  group: THREE.Group;
  /** Shelf top heights by slot id, so objects can sit exactly on them. */
  shelfTop: Record<string, number>;
}

export function createFixtures(): Fixtures {
  const group = new THREE.Group();
  group.name = 'fixtures';
  const shelfTop: Record<string, number> = {};

  const oak = pbrMaterial('oak', 'oak', { roughness: 1, normalStrength: 0.5 });
  const cork = pbrMaterial('cork', 'cork', { roughness: 1, normalStrength: 0.8 });
  const metalBlack = new THREE.MeshStandardMaterial({ color: 0x1b1a19, roughness: 0.45, metalness: 0.7 });
  const nailMat = new THREE.MeshStandardMaterial({ color: 0x8d8a85, roughness: 0.35, metalness: 0.9 });
  const frameAlu = new THREE.MeshStandardMaterial({ color: 0xb9b4ac, roughness: 0.35, metalness: 0.6 });

  const oakGeos: THREE.BufferGeometry[] = [];
  const blackGeos: THREE.BufferGeometry[] = [];
  const nailGeos: THREE.BufferGeometry[] = [];

  const place = (g: THREE.BufferGeometry, wall: WallId, u: number, y: number, n: number) => {
    g.rotateY(WALL_ROT[wall]);
    const p = wallPoint(wall, u, y, n);
    g.translate(p.x, p.y, p.z);
    return g;
  };

  // ── Floating shelves ─────────────────────────────
  // [slot it carries, width, depth, offset along wall]
  const shelves: [string, number, number, number][] = [
    ['pebble-jar', 0.62, 0.22, -0.12],
    ['old-laptop', 0.95, 0.34, 0],
    ['picks-capo', 0.42, 0.2, 0],
    ['logbook', 0.6, 0.25, -0.05],
    ['tip-jar', 0.55, 0.24, 0.05],
    ['xs10', 0.75, 0.24, -0.12],
    ['tickets', 1.4, 0.24, 0],
  ];
  const TH = 0.032;
  for (const [id, w, d, off] of shelves) {
    const s = slot(id);
    const wall = wallOf(id);
    const top = s.pos[1] - s.size[1] / 2;
    shelfTop[id] = top;
    const u = along(id) + off;
    const g = new THREE.BoxGeometry(w, TH, d);
    // round the front edge a little by bevel-like chamfer: skip, keep crisp oak
    oakGeos.push(place(g, wall, u, top - TH / 2, d / 2));
    // Two hidden-ish steel brackets.
    for (const side of [-1, 1]) {
      const b = new THREE.BoxGeometry(0.02, 0.1, 0.012);
      blackGeos.push(place(b, wall, u + side * (w / 2 - 0.1), top - TH - 0.05, 0.006));
      const arm = new THREE.BoxGeometry(0.02, 0.006, d * 0.7);
      blackGeos.push(place(arm, wall, u + side * (w / 2 - 0.1), top - TH - 0.003, d * 0.35));
    }
  }

  // ── Cork boards ──────────────────────────────────
  const boards: [string, number, number][] = [
    ['chord-sheets', 0.74, 0.5],
    ['student-id', 0.6, 0.44],
    ['timecards', 0.34, 0.5],
  ];
  for (const [id, w, h] of boards) {
    const s = slot(id);
    const wall = wallOf(id);
    const u = along(id);
    const y = s.pos[1];
    const d = 0.015;
    const corkGeo = new THREE.BoxGeometry(w, h, d);
    // UVs: keep cork grain at real scale (~40 cm per repeat).
    const uv = corkGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / 0.4), uv.getY(i) * (h / 0.4));
    const corkMesh = new THREE.Mesh(place(corkGeo, wall, u, y, d / 2 + 0.004), cork);
    corkMesh.receiveShadow = true;
    corkMesh.castShadow = true;
    group.add(corkMesh);
    // Thin aluminium frame.
    const f = 0.018;
    const fd = 0.024;
    const fg = mergeGeometries([
      new THREE.BoxGeometry(w + 2 * f, f, fd).translate(0, h / 2 + f / 2, 0),
      new THREE.BoxGeometry(w + 2 * f, f, fd).translate(0, -h / 2 - f / 2, 0),
      new THREE.BoxGeometry(f, h, fd).translate(-w / 2 - f / 2, 0, 0),
      new THREE.BoxGeometry(f, h, fd).translate(w / 2 + f / 2, 0, 0),
    ]);
    const fm = new THREE.Mesh(place(fg, wall, u, y, fd / 2), frameAlu);
    fm.castShadow = true;
    fm.receiveShadow = true;
    group.add(fm);
  }

  // ── Nails and hooks ──────────────────────────────
  const nail = (wall: WallId, u: number, y: number, len = 0.03) => {
    const shaft = new THREE.CylinderGeometry(0.0022, 0.0022, len, 6).rotateX(Math.PI / 2).translate(0, 0, len / 2);
    const head = new THREE.CylinderGeometry(0.0055, 0.0055, 0.0015, 12).rotateX(Math.PI / 2).translate(0, 0, len);
    const g = mergeGeometries([shaft, head]);
    // slight downward tilt so things hang on it
    g.rotateX(-0.12);
    nailGeos.push(place(g, wall, u, y, 0));
  };
  const hook = (wall: WallId, u: number, y: number) => {
    const plate = new THREE.BoxGeometry(0.03, 0.05, 0.006).translate(0, 0, 0.003);
    const arm = new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8).rotateX(Math.PI / 2 - 0.5).translate(0, 0.012, 0.03);
    const tip = new THREE.SphereGeometry(0.007, 10, 8).translate(0, 0.03, 0.058);
    blackGeos.push(place(mergeGeometries([plate, arm, tip]), wall, u, y, 0));
  };

  // Wall 4: the empty wall — nothing but a few nails waiting for what comes next.
  nail(4, 1.75, 1.72);
  nail(4, 1.2, 1.52);
  nail(4, -1.55, 1.8);

  // Hooks for things that hang.
  hook(2, along('helmet'), slot('helmet').pos[1] + 0.13);
  nail(2, along('name-tag'), slot('name-tag').pos[1] + 0.42, 0.04);
  hook(3, along('wetsuit'), slot('wetsuit').pos[1] + 0.68);
  // Prints string anchors.
  const pr = slot('prints');
  nail(3, along('prints') - pr.size[0] / 2 - 0.04, pr.pos[1] + 0.12, 0.035);
  nail(3, along('prints') + pr.size[0] / 2 + 0.04, pr.pos[1] + 0.12, 0.035);

  const add = (geos: THREE.BufferGeometry[], mat: THREE.Material) => {
    if (!geos.length) return;
    const m = new THREE.Mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  };
  add(oakGeos, oak);
  add(blackGeos, metalBlack);
  add(nailGeos, nailMat);

  return { group, shelfTop };
}
