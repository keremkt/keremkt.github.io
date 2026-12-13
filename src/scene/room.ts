import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ROOM, HALF_W, HALF_D } from './layout';
import { pbrMaterial } from './assets';

export interface Room {
  group: THREE.Group;
  ceiling: THREE.Object3D;
  walls: THREE.Mesh[];
  floor: THREE.Mesh;
  glass: THREE.Mesh;
}

const T = 0.16; // wall thickness
const PLASTER_TILE = 3.2; // metres per texture repeat (Poly Haven dimensions)
const PARQUET_TILE = 1.7; // herringbone looks right at half the scan size

/**
 * Give a box world-space UVs so textures keep real scale across walls of
 * different sizes: each face is projected along its dominant normal axis.
 */
function worldUV(geo: THREE.BufferGeometry, tile: number): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
    let u: number, v: number;
    if (ax >= ay && ax >= az) { u = z * Math.sign(nor.getX(i) || 1) * -1; v = y; }
    else if (ay >= az) { u = x; v = z; }
    else { u = x * Math.sign(nor.getZ(i) || 1); v = y; }
    uv[i * 2] = u / tile;
    uv[i * 2 + 1] = v / tile;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}

export function createRoom(): Room {
  const group = new THREE.Group();
  group.name = 'room';
  const H = ROOM.height;
  const win = ROOM.window;

  // ── Materials ──────────────────────────────────────
  const wallMat = pbrMaterial('plaster', 'plaster', { roughness: 1, normalStrength: 0.35 });
  wallMat.aoMapIntensity = 0.3;
  const ceilMat = wallMat.clone();
  ceilMat.color.setRGB(1.03, 1.03, 1.03);
  const floorMat = pbrMaterial('parquet', 'parquet', { roughness: 1, normalStrength: 0.6 });
  floorMat.color.setRGB(0.92, 0.85, 0.78);
  const paint = new THREE.MeshStandardMaterial({ color: 0xf1ece4, roughness: 0.42 });
  const marble = new THREE.MeshStandardMaterial({ color: 0xe9e5df, roughness: 0.18 });

  // ── Walls (one merged mesh per wall for raycasting names) ──
  const walls: THREE.Mesh[] = [];
  const addWall = (name: string, geos: THREE.BufferGeometry[]) => {
    const g = mergeGeometries(geos.map((x) => worldUV(x.toNonIndexed(), PLASTER_TILE)));
    const m = new THREE.Mesh(g, wallMat);
    m.name = name;
    m.receiveShadow = true;
    m.castShadow = true;
    group.add(m);
    walls.push(m);
  };
  addWall('wall-1', [box(ROOM.width + 2 * T, H, T, 0, H / 2, -HALF_D - T / 2)]);
  addWall('wall-3', [box(ROOM.width + 2 * T, H, T, 0, H / 2, HALF_D + T / 2)]);
  addWall('wall-2', [box(T, H, ROOM.depth, HALF_W + T / 2, H / 2, 0)]);
  const x4 = -HALF_W - T / 2;
  const zA = win.centerZ - win.width / 2;
  const zB = win.centerZ + win.width / 2;
  const top = win.sill + win.height;
  addWall('wall-4', [
    box(T, H, zA + HALF_D, x4, H / 2, (-HALF_D + zA) / 2),
    box(T, H, HALF_D - zB, x4, H / 2, (zB + HALF_D) / 2),
    box(T, win.sill, win.width, x4, win.sill / 2, win.centerZ),
    box(T, H - top, win.width, x4, top + (H - top) / 2, win.centerZ),
  ]);

  // ── Floor and ceiling ──────────────────────────────
  const floorGeo = worldUV(box(ROOM.width + 2 * T, 0.1, ROOM.depth + 2 * T, 0, -0.05, 0), PARQUET_TILE);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  floor.name = 'floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(worldUV(box(ROOM.width + 2 * T, 0.1, ROOM.depth + 2 * T, 0, H + 0.05, 0), PLASTER_TILE), ceilMat);
  ceiling.receiveShadow = true;
  ceiling.castShadow = true;
  ceiling.name = 'ceiling';
  group.add(ceiling);

  // ── Skirting boards ────────────────────────────────
  const sk = 0.085, skD = 0.014;
  const skirt: THREE.BufferGeometry[] = [
    box(ROOM.width, sk, skD, 0, sk / 2, -HALF_D + skD / 2),
    box(ROOM.width, sk, skD, 0, sk / 2, HALF_D - skD / 2),
    box(skD, sk, ROOM.depth, HALF_W - skD / 2, sk / 2, 0),
    box(skD, sk, ROOM.depth, -HALF_W + skD / 2, sk / 2, 0),
  ];
  const skirting = new THREE.Mesh(mergeGeometries(skirt), paint);
  skirting.receiveShadow = true;
  skirting.castShadow = true;
  group.add(skirting);

  // ── Window: frame, two casements, glass, marble sill ──
  const wx = -HALF_W - T / 2; // centre of the wall thickness
  const fw = 0.065; // frame width
  const fd = 0.07; // frame depth
  const frameZ0 = zA, frameZ1 = zB, frameY0 = win.sill, frameY1 = top;
  const fx = wx + 0.01; // frame sits a little towards the inside
  const frame: THREE.BufferGeometry[] = [
    box(fd, fw, win.width, fx, frameY0 + fw / 2, win.centerZ),
    box(fd, fw, win.width, fx, frameY1 - fw / 2, win.centerZ),
    box(fd, win.height, fw, fx, frameY0 + win.height / 2, frameZ0 + fw / 2),
    box(fd, win.height, fw, fx, frameY0 + win.height / 2, frameZ1 - fw / 2),
    // central mullion
    box(fd, win.height, fw * 1.2, fx, frameY0 + win.height / 2, win.centerZ),
  ];
  // Sashes (slightly proud of the frame, inner edge).
  const sashW = 0.05;
  const halfW = (win.width - 2 * fw - fw * 1.2) / 2;
  for (const side of [-1, 1]) {
    const cz = win.centerZ + side * (fw * 0.6 + halfW / 2);
    const y0 = frameY0 + fw, y1 = frameY1 - fw;
    const sx = fx + 0.02;
    frame.push(
      box(0.05, sashW, halfW, sx, y0 + sashW / 2, cz),
      box(0.05, sashW, halfW, sx, y1 - sashW / 2, cz),
      box(0.05, y1 - y0, sashW, sx, (y0 + y1) / 2, cz - halfW / 2 + sashW / 2),
      box(0.05, y1 - y0, sashW, sx, (y0 + y1) / 2, cz + halfW / 2 - sashW / 2),
    );
  }
  // Handle on the right sash.
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.018), new THREE.MeshStandardMaterial({ color: 0xd8d6d2, roughness: 0.3, metalness: 0.2 }));
  handle.position.set(fx + 0.06, frameY0 + win.height * 0.5, win.centerZ + fw * 0.6 + 0.04);
  handle.castShadow = true;
  group.add(handle);

  const frameMesh = new THREE.Mesh(mergeGeometries(frame), paint);
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;
  frameMesh.name = 'window-frame';
  group.add(frameMesh);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(win.width - 2 * fw, win.height - 2 * fw),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.12,
      envMapIntensity: 0.6,
      depthWrite: false,
    }),
  );
  glass.rotation.y = Math.PI / 2;
  glass.position.set(fx + 0.02, frameY0 + win.height / 2, win.centerZ);
  glass.name = 'window-glass';
  group.add(glass);

  // Marble window board (iç denizlik), sticking out a little.
  const sill = new THREE.Mesh(new THREE.BoxGeometry(T + 0.06, 0.03, win.width + 0.1), marble);
  sill.position.set(wx + 0.06, win.sill - 0.015, win.centerZ);
  sill.castShadow = true;
  sill.receiveShadow = true;
  group.add(sill);

  return { group, ceiling, walls, floor, glass };
}
