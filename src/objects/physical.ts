import * as THREE from 'three';
import { addCoffee } from './coffee';
import { DESK, WALL_ROT } from '../scene/layout';
import { loadModel, type ModelOptions } from '../scene/assets';
import { along, slot, wallOf, wallPoint, type WallId } from '../scene/fixtures';
import type { CodeScreen } from './code-screen';
import { createNameTag } from './timecards';
import { canvasTexture, rng } from './paper';
import { createRecordShelf } from './records';
import { pbrMaterial } from '../scene/assets';
import {
  createCable,
  createChalkBag,
  createChocolate,
  createMagnets,
  createPebbleJar,
  createPicks,
  createSdCard,
  createSnare,
  createTipJar,
  createWing,
  createWingBag,
} from './props';

/**
 * Physical objects: downloaded models (see ASSETS.md) and the small things
 * built in props.ts, placed against walls 1–3 and on the desk.
 * Wall 4 stays empty on purpose.
 */

export const PHYSICAL_SLOTS = [
  'gramophone',
  'records',
  'pebble-jar',
  'old-laptop',
  'telecaster',
  'picks-capo',
  'drums',
  'wing',
  'helmet',
  'name-tag',
  'tip-jar',
  'xs10',
  'climbing',
  'racket',
  'surfboard',
  'wetsuit',
  'macbook',
  'mug',
  'lamp',
];

export interface Physical {
  group: THREE.Group;
  bySlot: Map<string, THREE.Object3D>;
  ready: Promise<void>;
}

/** Place an object in a wall's frame: u along the wall, y up, n out from it. */
/** How far the helmet is turned from facing the room (radians). */
const HELMET_TURN = -2.3;

function onWall<T extends THREE.Object3D>(obj: T, wall: WallId, u: number, y: number, n: number, extraRotY = 0): T {
  obj.position.copy(wallPoint(wall, u, y, n));
  obj.rotation.y = WALL_ROT[wall] + extraRotY;
  return obj;
}
const nearSlot = <T extends THREE.Object3D>(obj: T, id: string, du: number, y: number, n: number, rotY = 0) =>
  onWall(obj, wallOf(id), along(id) + du, y, n, rotY);

/** How far the gramophone is turned from facing the room (radians), so the horn points into the room. */
const GRAMOPHONE_TURN = -1.1;

export interface PlayerParts {
  /** Turns with the platter; the record sits on it at `seat`. */
  pivot: THREE.Object3D;
  seat: THREE.Vector3;
  /** Scale that makes a 12" record fit the platter. */
  discScale: number;
  arm: THREE.Object3D | null;
}

/** Find the platter in the gramophone model and give it a pivot it can turn around. */
function preparePlayer(gram: THREE.Object3D): PlayerParts {
  gram.updateMatrixWorld(true);
  // The scan's brass and wood are fully metallic; in this dim room that reads
  // as black. Let some of the colour through.
  const tuned = new Map<THREE.Material, THREE.Material>();
  gram.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    let mat = tuned.get(src) as THREE.MeshStandardMaterial | undefined;
    if (!mat) {
      mat = src.clone();
      mat.metalness = 0.55;
      mat.envMapIntensity = 1.8;
      tuned.set(src, mat);
    }
    m.material = mat;
  });
  const find = (re: RegExp) => {
    const out: THREE.Mesh[] = [];
    gram.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && re.test(o.name)) out.push(o as THREE.Mesh);
    });
    return out;
  };
  const vinyl = find(/^Vinyl/)[0];
  const plate = find(/^RecordPlate_/)[0];
  const ref = vinyl ?? plate ?? gram;
  const box = new THREE.Box3().setFromObject(ref);
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const pivot = new THREE.Group();
  pivot.name = 'platter-pivot';
  pivot.position.copy(gram.worldToLocal(centre.clone()));
  gram.add(pivot);
  pivot.updateMatrixWorld(true);
  // the platter, the model's own record and the spindle turn together
  for (const m of [...find(/^RecordPlate_/), ...find(/^RecordPin/), ...(vinyl ? [vinyl] : [])]) pivot.attach(m);
  if (vinyl) vinyl.visible = false;
  // world → pivot space for the record's seat (just above the platter/vinyl top)
  const seatWorld = new THREE.Vector3(centre.x, box.max.y + 0.0012, centre.z);
  const seat = pivot.worldToLocal(seatWorld);
  const worldScale = new THREE.Vector3();
  pivot.getWorldScale(worldScale);
  const radius = Math.max(size.x, size.z) / 2;
  const discScale = radius / 0.1475 / worldScale.x;
  return { pivot, seat, discScale, arm: find(/^Neadle_/)[0] ?? null };
}

/** Wrap a model so the wrapper's transform can be set freely. */
async function model(path: string, opts: ModelOptions): Promise<THREE.Group> {
  const m = await loadModel(`models/${path}.glb`, opts);
  m.name = path;
  return m;
}

/** Put the code screen on the old laptop's display quad. */
function applyScreen(laptop: THREE.Object3D, screen: CodeScreen): void {
  let best: THREE.Mesh | null = null;
  let bestArea = 0;
  laptop.updateMatrixWorld(true);
  laptop.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.geometry.attributes.position.count > 8) return;
    const b = new THREE.Box3().setFromObject(m);
    const s = b.getSize(new THREE.Vector3());
    const area = [s.x * s.y, s.y * s.z, s.x * s.z].sort((a, c) => c - a)[0];
    if (area > bestArea) {
      bestArea = area;
      best = m;
    }
  });
  if (!best) return;
  const mesh = best as THREE.Mesh;
  // Planar UVs over the quad's two largest local extents.
  const geo = mesh.geometry.clone();
  const p = geo.attributes.position;
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const size = bb.getSize(new THREE.Vector3());
  const axes = (['x', 'y', 'z'] as const).map((a, i) => [a, size[a], i] as const).sort((a, b) => b[1] - a[1]);
  const [ua, va] = [axes[0][0], axes[1][0]];
  const uv: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    uv.push((v[ua] - bb.min[ua]) / size[ua], (v[va] - bb.min[va]) / size[va]);
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  mesh.geometry = geo;
  mesh.material = screen.material;
  mesh.name = 'old-laptop-screen';
}

/** Soft-top look for the surfboard: planar UVs + foam deck / slick bottom texture. */
function softTop(board: THREE.Object3D): void {
  const tex = canvasTexture(1024, 2048, (ctx, w, h) => {
    // left half: deck (foam), right half: bottom (slick)
    const half = w / 2;
    ctx.fillStyle = '#7fb6d9';
    ctx.fillRect(0, 0, half, h);
    const r = rng(77);
    // foam pebbling
    for (let i = 0; i < 26000; i++) {
      ctx.fillStyle = `rgba(255,255,255,${r() * 0.07})`;
      ctx.fillRect(r() * half, r() * h, 2, 2);
    }
    // stringer line and wax smears where feet go
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(half / 2 - 3, 0, 6, h);
    for (let i = 0; i < 70; i++) {
      const y = h * (0.25 + r() * 0.5), x = half * (0.2 + r() * 0.6);
      ctx.fillStyle = `rgba(240,236,220,${0.08 + r() * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 20 + r() * 50, 6 + r() * 12, r() * 0.6 - 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    // bottom: white HDPE slick with blue rail fade
    const g = ctx.createLinearGradient(half, 0, w, 0);
    g.addColorStop(0, '#2c6aa8');
    g.addColorStop(0.12, '#f4f4f1');
    g.addColorStop(0.88, '#f4f4f1');
    g.addColorStop(1, '#2c6aa8');
    ctx.fillStyle = g;
    ctx.fillRect(half, 0, half, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 3;
    for (let y = 120; y < h; y += 220) {
      ctx.beginPath();
      ctx.moveTo(half + 40, y);
      ctx.lineTo(w - 40, y + 30);
      ctx.stroke();
    }
  });
  const foam = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.85, sheen: 0.3, sheenColor: new THREE.Color(0xffffff) });
  const finMat = new THREE.MeshStandardMaterial({ color: 0x1a2a3a, roughness: 0.4 });
  board.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(board.matrixWorld).invert();
  const box = new THREE.Box3().setFromObject(board);
  board.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mb = new THREE.Box3().setFromObject(m);
    const ms = mb.getSize(new THREE.Vector3());
    // fins are the small parts
    if (ms.y < 0.5) {
      m.material = finMat;
      return;
    }
    const geo = m.geometry.clone();
    const p = geo.attributes.position;
    const n = geo.attributes.normal;
    const toB = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    const nm = new THREE.Matrix3().getNormalMatrix(toB);
    const uv: number[] = [];
    const size = box.getSize(new THREE.Vector3());
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
      const nn = new THREE.Vector3().fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      const across = (v.x - box.min.x) / size.x; // board stands with width along x
      const lengthwise = (v.y - box.min.y) / size.y;
      const deck = nn.z >= -0.05; // deck faces +z (into the room)
      uv.push(across * 0.5 + (deck ? 0 : 0.5), lengthwise);
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    m.geometry = geo;
    m.material = foam;
  });
}

export function createPhysical(shelfTop: Record<string, number>, codeScreen: CodeScreen): Physical {
  const group = new THREE.Group();
  group.name = 'physical';
  const bySlot = new Map<string, THREE.Object3D>();
  const put = (id: string | null, o: THREE.Object3D) => {
    group.add(o);
    if (id) {
      o.userData.slot = id;
      bySlot.set(id, o);
    }
    return o;
  };

  const tasks: Promise<unknown>[] = [];
  const later = (p: Promise<unknown>) => tasks.push(p);

  // ── Wall 1: Bartın, first code, guitar ───────────────
  // Gramophone on a small cabinet, records on a ledge beside it (see music.ts).
  later(
    Promise.all([model('record-cabinet', { height: 0.56 }), model('gramophone', { height: 0.5 })]).then(([cab, gram]) => {
      const g = new THREE.Group();
      g.add(cab);
      const top = new THREE.Box3().setFromObject(cab).max.y;
      gram.position.y = top;
      gram.rotation.y = GRAMOPHONE_TURN;
      g.add(gram);
      g.userData.player = preparePlayer(gram);
      put('gramophone', nearSlot(g, 'gramophone', 0, 0, 0.24));
    }),
  );
  {
    const shelf = createRecordShelf(pbrMaterial('oak', 'oak', { roughness: 1, normalStrength: 0.5 }));
    shelf.group.userData.shelf = shelf;
    put('records', nearSlot(shelf.group, 'records', 0, 0.74, 0));
  }
  put('pebble-jar', nearSlot(createPebbleJar(), 'pebble-jar', 0, shelfTop['pebble-jar'], 0.11, 0.3));
  later(
    model('old-laptop', { rotate: [0, Math.PI, 0], width: 0.36 }).then((m) => {
      applyScreen(m, codeScreen);
      put('old-laptop', nearSlot(m, 'old-laptop', 0, shelfTop['old-laptop'], 0.17, 0.08));
    }),
  );
  later(
    Promise.all([model('guitar-stand', {}), model('telecaster', { rotate: [0, -Math.PI / 2, 0], height: 1.02 })]).then(([stand, tele]) => {
      const g = new THREE.Group();
      g.add(stand);
      // the guitar rests in the stand's cradle, leaning back
      tele.rotation.x = -0.22;
      tele.position.set(0, 0.06, 0.04);
      g.add(tele);
      put('telecaster', nearSlot(g, 'telecaster', 0, 0, 0.32, -0.12));
    }),
  );
  put(null, nearSlot(createCable(), 'telecaster', 0.48, 0, 0.32));
  {
    const g = new THREE.Group();
    g.add(createPicks());
    later(
      model('capo', { rotate: [-Math.PI / 2, 0, 0], fit: 0.085 }).then((c) => {
        c.position.set(-0.07, 0, -0.01);
        c.rotation.y = 0.4;
        g.add(c);
      }),
    );
    put('picks-capo', nearSlot(g, 'picks-capo', 0, shelfTop['picks-capo'], 0.1));
  }

  // ── Wall 2: Ankara, sky, Lincoln ─────────────────────
  {
    const snare = createSnare();
    later(
      model('drumsticks', { fit: 0.41 }).then((st) => {
        st.position.set(0.0, 0.82, 0.05);
        st.rotation.set(0.12, 0.6, 0);
        snare.add(st);
      }),
    );
    put('drums', nearSlot(snare, 'drums', 0.22, 0, 0.5, 0.4));
  }
  put('wing', nearSlot(createWing(), 'wing', 0, 2.55, 0.62));
  later(
    model('helmet', { height: 0.25 }).then((h) => {
      // hanging from the hook by its chin strap, tilted forward a little
      const g = new THREE.Group();
      h.rotation.x = 0.18;
      // turned three-quarters away: the scan's open face has ragged inner edges
      h.rotation.y = HELMET_TURN;
      h.position.y = -0.25;
      g.add(h);
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.004, 6, 24), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.8 }));
      strap.scale.set(0.6, 1, 1);
      strap.position.set(0, -0.03, -0.04);
      g.add(strap);
      put('helmet', nearSlot(g, 'helmet', 0, slot('helmet').pos[1] + 0.14, 0.17));
    }),
  );
  put(null, nearSlot(createWingBag(), 'logbook', 0.05, 0, 0.2, 0.15));
  later(
    model('apron', { stretch: [1, 1, 0.35], height: 0.86 }).then((a) => {
      const g = new THREE.Group();
      a.position.y = -0.86;
      g.add(a);
      const tag = createNameTag();
      tag.position.set(0.07, -0.22, 0.04);
      tag.rotation.z = 0.04;
      g.add(tag);
      put('name-tag', nearSlot(g, 'name-tag', 0, slot('name-tag').pos[1] + 0.43, 0.035));
    }),
  );
  put('tip-jar', nearSlot(createTipJar(), 'tip-jar', 0.05, shelfTop['tip-jar'], 0.12));

  // ── Wall 3: camera, Münster, surf ────────────────────
  later(
    model('camera', { rotate: [0, Math.PI / 2, 0], width: 0.126 }).then((c) => {
      const g = new THREE.Group();
      g.add(c);
      const sd = createSdCard();
      sd.position.set(0.13, 0, 0.03);
      sd.rotation.y = -0.5;
      g.add(sd);
      put('xs10', nearSlot(g, 'xs10', 0, shelfTop.xs10, 0.12, -0.25));
    }),
  );
  {
    const choc = createChocolate();
    put(null, nearSlot(choc, 'tickets', -0.57, shelfTop.tickets, 0.11, 0.2));
    later(createMagnets().then((m) => put(null, nearSlot(m, 'tickets', 0.44, shelfTop.tickets, 0))));
  }
  later(
    Promise.all([model('climbing-shoe', { rotate: [0.35, 0, 0], fit: 0.25 }), model('climbing-shoe', { rotate: [0.35, 0, 0], fit: 0.25 })]).then(([a, b]) => {
      const bag = createChalkBag();
      const g = new THREE.Group();
      a.position.set(-0.08, 0, 0.02);
      a.rotation.y = 0.5;
      // the other shoe has tipped onto its side
      b.position.set(0.12, 0.045, 0.07);
      b.rotation.set(0, -2.3, 1.35);
      bag.position.set(0.32, 0, -0.04);
      bag.rotation.y = 0.6;
      g.add(a, b, bag);
      put('climbing', nearSlot(g, 'climbing', 0, 0, 0.35));
    }),
  );
  later(
    model('racket', { rotate: [Math.PI / 2, 0, Math.PI / 2], order: 'ZYX', height: 0.685 }).then((r) => {
      const g = new THREE.Group();
      r.rotation.x = -0.17; // leaning back against the wall
      g.add(r);
      // base out from the wall so the leaning head rests on it instead of passing through
      put('racket', nearSlot(g, 'racket', 0, 0, 0.145));
    }),
  );
  later(
    model('surfboard', { stretch: [0.37, 1, 0.68], rotate: [0, -Math.PI / 2, 0], height: 2.44 }).then((b) => {
      softTop(b);
      const g = new THREE.Group();
      b.rotation.x = -0.13;
      g.add(b);
      put('surfboard', nearSlot(g, 'surfboard', 0, 0, 0.36, 0.04));
    }),
  );
  later(
    model('wetsuit', { rotate: [Math.PI / 2, 0, 0], stretch: [1, 0.5, 1], height: 1.3 }).then((w) => {
      const g = new THREE.Group();
      w.position.y = -1.3 - 0.06;
      g.add(w);
      // wooden hanger on the hook
      const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.6 });
      const bar = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.008, 8, 40, 0.9), wood);
      bar.rotation.z = Math.PI / 2 - 0.45;
      bar.position.y = -0.44;
      const hookWire = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0025, 6, 16, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, metalness: 1, roughness: 0.3 }));
      hookWire.position.y = -0.01;
      g.add(bar, hookWire);
      put('wetsuit', nearSlot(g, 'wetsuit', 0, slot('wetsuit').pos[1] + 0.7, 0.06));
    }),
  );

  // ── Corner: today's desk ─────────────────────────────
  later(
    model('macbook', { width: 0.356 }).then((m) => {
      m.position.set(-3.0, DESK.top, 2.2);
      m.rotation.y = Math.PI / 2 - 0.12;
      put('macbook', m);
    }),
  );
  later(
    model('mug', { height: 0.095 }).then((m) => {
      m.position.set(-2.88, DESK.top, 1.88);
      m.rotation.y = 2.4;
      m.userData.coffee = addCoffee(m);
      put('mug', m);
    }),
  );

  const ready = Promise.all(tasks).then(() => {
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.castShadow === undefined) m.castShadow = true;
    });
  });
  return { group, bySlot, ready };
}
