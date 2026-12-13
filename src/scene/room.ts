import * as THREE from 'three';
import { ROOM, HALF_W, HALF_D } from './layout';

export interface Room {
  group: THREE.Group;
  ceiling: THREE.Object3D;
  /** Meshes that make up the walls (for raycasting / material swaps). */
  walls: THREE.Mesh[];
  floor: THREE.Mesh;
}

const T = 0.16; // wall thickness

export function createRoom(): Room {
  const group = new THREE.Group();
  group.name = 'room';

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x8a8580, roughness: 0.95 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x5a5148, roughness: 0.7 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0x8f8a84, roughness: 1 });

  const walls: THREE.Mesh[] = [];
  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat = wallMat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = true;
    group.add(m);
    walls.push(m);
    return m;
  };

  const H = ROOM.height;
  // Wall 1 (north) and wall 3 (south) run the full width plus corners.
  addBox(ROOM.width + 2 * T, H, T, 0, H / 2, -HALF_D - T / 2).name = 'wall-1';
  addBox(ROOM.width + 2 * T, H, T, 0, H / 2, HALF_D + T / 2).name = 'wall-3';
  // Wall 2 (east)
  addBox(T, H, ROOM.depth, HALF_W + T / 2, H / 2, 0).name = 'wall-2';

  // Wall 4 (west) with a window opening.
  const win = ROOM.window;
  const x4 = -HALF_W - T / 2;
  const zA = win.centerZ - win.width / 2;
  const zB = win.centerZ + win.width / 2;
  const top = win.sill + win.height;
  // left of window (towards north)
  addBox(T, H, zA + HALF_D, x4, H / 2, (-HALF_D + zA) / 2).name = 'wall-4';
  // right of window (towards south)
  addBox(T, H, HALF_D - zB, x4, H / 2, (zB + HALF_D) / 2).name = 'wall-4';
  // below sill
  addBox(T, win.sill, win.width, x4, win.sill / 2, win.centerZ).name = 'wall-4';
  // above window
  addBox(T, H - top, win.width, x4, top + (H - top) / 2, win.centerZ).name = 'wall-4';

  const floor = new THREE.Mesh(new THREE.BoxGeometry(ROOM.width + 2 * T, 0.1, ROOM.depth + 2 * T), floorMat);
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  floor.name = 'floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(ROOM.width + 2 * T, 0.1, ROOM.depth + 2 * T), ceilMat);
  ceiling.position.y = H + 0.05;
  ceiling.receiveShadow = true;
  ceiling.castShadow = true;
  ceiling.name = 'ceiling';
  group.add(ceiling);

  return { group, ceiling, walls, floor };
}
