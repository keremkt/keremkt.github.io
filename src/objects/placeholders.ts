import * as THREE from 'three';
import { SLOTS, type ObjectSlot } from '../scene/layout';

/** Grey boxes for objects that do not have a real model yet. */
export function createPlaceholder(slot: ObjectSlot): THREE.Group {
  const g = new THREE.Group();
  g.name = slot.id;
  const mat = new THREE.MeshStandardMaterial({ color: 0x9a948c, roughness: 0.8 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...slot.size), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  g.position.set(...slot.pos);
  g.rotation.y = slot.rotY;
  return g;
}

/** Slots that already have a real object elsewhere. */
const HAS_REAL = new Set(['lamp']);

export function createAllPlaceholders(skip: string[] = []): THREE.Group[] {
  return SLOTS.filter((s) => !HAS_REAL.has(s.id) && !skip.includes(s.id)).map(createPlaceholder);
}
