import * as THREE from 'three';
import { RECORDS, type RecordDef } from '../content/records';
import { asset, manager } from '../scene/assets';
import { canvasTexture } from './paper';

/**
 * Vinyl records and their sleeves, on a picture ledge next to the gramophone.
 * The sleeve fronts are the pictures in public/musics/covers/; the record's
 * paper label shows the same picture in a circle. A record peeks out of the
 * top of its sleeve; it is the part that travels to the gramophone.
 */

export const SLEEVE = 0.31; // a 12" sleeve, in metres
const DISC_R = 0.1475;

export interface RecordShelf {
  group: THREE.Group;
  /** The record (disc) of each sleeve, by record id. */
  discs: Map<string, THREE.Object3D>;
  /** Where each disc rests on the shelf, in its sleeve's space. */
  homes: Map<string, { parent: THREE.Object3D; pos: THREE.Vector3; quat: THREE.Quaternion }>;
}

const imageLoader = new THREE.ImageLoader(manager);
function loadCover(rec: RecordDef): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    imageLoader.load(asset(encodeURI(rec.cover)), resolve, undefined, () => resolve(null));
  });
}

/** Grooves, run-out and the paper label with the cover picture. */
function discTexture(rec: RecordDef, img: Promise<HTMLImageElement | null>): THREE.CanvasTexture {
  const S = 1024;
  const draw = (ctx: CanvasRenderingContext2D, pic: HTMLImageElement | null) => {
    const c = S / 2;
    ctx.fillStyle = '#060606';
    ctx.fillRect(0, 0, S, S);
    // grooves: fine rings with a few wider gaps between tracks
    for (let r = c * 0.36; r < c * 0.985; r += 1.6) {
      const gap = Math.sin(r * 0.045) > 0.985;
      ctx.strokeStyle = gap ? 'rgba(0,0,0,0.9)' : `rgba(255,255,255,${0.025 + 0.02 * Math.sin(r * 0.9)})`;
      ctx.lineWidth = gap ? 2.4 : 0.8;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // the glossy run-out area and the raised rim
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.arc(c, c, c * 0.36, 0, Math.PI * 2);
    ctx.fill();
    // paper label: a coloured ring with the cover picture inside
    const lr = c * 0.33;
    ctx.fillStyle = rec.label;
    ctx.beginPath();
    ctx.arc(c, c, lr, 0, Math.PI * 2);
    ctx.fill();
    if (pic) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, lr * 0.8, 0, Math.PI * 2);
      ctx.clip();
      const s = lr * 1.6;
      ctx.drawImage(pic, c - s / 2, c - s / 2, s, s);
      ctx.restore();
    }
    // spindle hole
    ctx.fillStyle = '#0a0a0a';
    ctx.beginPath();
    ctx.arc(c, c, c * 0.025, 0, Math.PI * 2);
    ctx.fill();
  };
  const tex = canvasTexture(S, S, (ctx) => draw(ctx, null));
  void img.then((pic) => {
    if (!pic) return;
    draw(tex.image.getContext('2d') as CanvasRenderingContext2D, pic);
    tex.needsUpdate = true;
  });
  return tex;
}

export function createDisc(rec: RecordDef, img: Promise<HTMLImageElement | null>): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(DISC_R, DISC_R, 0.0018, 96, 1);
  const face = new THREE.MeshPhysicalMaterial({
    map: discTexture(rec, img),
    roughness: 0.42,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });
  const edge = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.35 });
  const disc = new THREE.Mesh(geo, [edge, face, face]);
  disc.castShadow = true;
  disc.receiveShadow = true;
  disc.name = `record-${rec.id}`;
  disc.userData.record = rec.id;
  return disc;
}

function createSleeve(rec: RecordDef, img: Promise<HTMLImageElement | null>): THREE.Mesh {
  const front = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62 });
  const back = new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 0.8 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xcfc8ba, roughness: 0.85 });
  void img.then((pic) => {
    if (!pic) {
      front.color.set(rec.label);
      return;
    }
    const tex = new THREE.Texture(pic);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    front.map = tex;
    front.needsUpdate = true;
  });
  // box faces: +x, -x, +y, -y, +z (front, facing the room), -z
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(SLEEVE, SLEEVE, 0.004), [edge, edge, edge, edge, front, back]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = `sleeve-${rec.id}`;
  mesh.userData.record = rec.id;
  return mesh;
}

/**
 * The ledge with its records, in wall space: x along the wall, y up, +z out
 * into the room. The ledge's top is at y = 0.
 */
export function createRecordShelf(oak: THREE.Material): RecordShelf {
  const group = new THREE.Group();
  group.name = 'records';
  const discs = new Map<string, THREE.Object3D>();
  const homes: RecordShelf['homes'] = new Map();

  // A picture ledge: board, back rail and a small front lip.
  const W = 0.84, D = 0.085, T = 0.028;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), oak);
  board.position.set(0, -T / 2, D / 2);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(W, 0.022, 0.012), oak);
  lip.position.set(0, 0.011, D - 0.006);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, 0.012), oak);
  rail.position.set(0, -T - 0.025 + 0.028, 0.006);
  for (const m of [board, lip, rail]) {
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  const n = RECORDS.length;
  const step = (W - SLEEVE - 0.04) / Math.max(1, n - 1);
  RECORDS.forEach((rec, i) => {
    const img = loadCover(rec);
    // each sleeve stands on the ledge, leaning back; later ones stand in front
    const holder = new THREE.Group();
    const lean = 0.13 - i * 0.022;
    holder.position.set(-W / 2 + 0.02 + SLEEVE / 2 + i * step, 0, 0.022 + i * 0.012);
    holder.rotation.set(-lean, 0, 0);
    const sleeve = createSleeve(rec, img);
    sleeve.position.y = SLEEVE / 2;
    holder.add(sleeve);
    const disc = createDisc(rec, img);
    // standing in the sleeve, its top edge peeking out
    const pos = new THREE.Vector3(0, SLEEVE / 2 + 0.03, -0.0035);
    const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    disc.position.copy(pos);
    disc.quaternion.copy(quat);
    holder.add(disc);
    group.add(holder);
    discs.set(rec.id, disc);
    homes.set(rec.id, { parent: holder, pos, quat });
  });
  return { group, discs, homes };
}
