import * as THREE from 'three';
import { loadTexture } from '../scene/assets';
import { MAP_CITIES, MAP_HOME } from './map-data';
import { mapPin, paperMesh, softShadow, tape } from './paper';

/**
 * Vintage Europe map taped to the wall, with pins in every city of the
 * Erasmus trip and a red string tracing the route Münster → … → San Vicente.
 * Origin: centre of the map on the wall surface, facing +z.
 * Each pin head is named `pin-<cityId>` and tagged with userData.city so a
 * click can open that city's postcard (phase 6).
 */
export const MAP_W = 1.1;
export const MAP_H = 0.8;

export async function createEuropeMap(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'europe-map';
  const tex = loadTexture('textures/europe-map.jpg', { srgb: true });
  const sheet = paperMesh(MAP_W, MAP_H, tex, { curl: 0.012, wave: 0.003, seed: 101, roughness: 0.82, segments: 24 });
  sheet.position.z = 0.003;
  g.add(sheet);
  const sh = softShadow(MAP_W, MAP_H, 0.4, 1.06);
  sh.position.set(0.008, -0.012, 0.0008);
  g.add(sh);
  // Tape on the corners.
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const t = tape(0.09, 0.03, sx * sy * -0.75 + (sx > 0 ? 0.08 : -0.05));
    t.position.set(sx * (MAP_W / 2 - 0.012), sy * (MAP_H / 2 - 0.012), 0.0062);
    g.add(t);
  }

  const toLocal = (u: number, v: number) => new THREE.Vector3((u - 0.5) * MAP_W, (0.5 - v) * MAP_H, 0.0035);
  const PIN_Z = 0.016; // pin head height above the paper (see mapPin)
  const route: THREE.Vector3[] = [];
  MAP_CITIES.forEach((c, i) => {
    const p = toLocal(c.u, c.v);
    const pin = mapPin(i === 0 || i === MAP_CITIES.length - 1 ? 0xd23a2a : 0xc8272f);
    pin.position.copy(p);
    pin.name = `pin-${c.id}`;
    pin.userData.city = c.id;
    g.add(pin);
    route.push(p.clone().setZ(p.z + PIN_Z - 0.004));
  });
  // Home: a white pin in Ankara, outside the route.
  const home = mapPin(0xf2efe8);
  home.position.copy(toLocal(MAP_HOME.u, MAP_HOME.v));
  home.name = 'pin-ankara';
  g.add(home);

  // Red string, wrapped around each pin (straight segments with a slight sag).
  const strMat = new THREE.MeshStandardMaterial({ color: 0xb3171f, roughness: 0.8 });
  for (let i = 0; i < route.length - 1; i++) {
    const a = route[i], b = route[i + 1];
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= a.distanceTo(b) * 0.025;
    mid.z -= 0.003;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0011, 5, false), strMat);
    tube.castShadow = true;
    g.add(tube);
  }
  return g;
}
