import * as THREE from 'three';
import type { Stage } from './scene/stage';
import { SLOTS, STOPS } from './scene/layout';
import { REDUCED_MOTION, IS_TOUCH } from './scene/renderer';
import type { CodeScreen } from './objects/code-screen';
import { FIRST_CODE } from './objects/code-screen';
import { MAP_CITIES } from './objects/map-data';
import { PRINT_IDS } from './objects/prints';
import { PHOTOS, type PhotoId } from './content/photos';
import { asset } from './scene/assets';
import { play, playString, strum, playProgression } from './audio';
import { t, getLang } from './i18n';
import { setupHold } from './hold';
import { createCameraTool } from './tools/camera-tool';
import { createDrumTool } from './tools/drum-tool';
import { createRacketTool } from './tools/racket-tool';
import { createWingTool } from './tools/wing-tool';
import { setupHelmet } from './helmet';
import { buildFlightView, FLIGHTS, KITING_ROW, type FlightView } from './flightlog';
import { FLIGHT_ROWS } from './objects/logbook';
import { setupComputers, type ComputerId } from './computer';
import type { Coffee } from './objects/coffee';
import { setupMusic } from './music';
import { RECORDS } from './content/records';

/**
 * Zoom, picking and object interactions.
 * - Click an object (or its icon in the bar / the "Zoom in on…" list) to
 *   move the camera close to it; the address becomes #/object-id.
 * - Esc, "Done" or scrolling steps back.
 * - Clicking an object also plays its interaction (docs/STORY.md).
 * - Dragging the empty room looks around within a small angle.
 */

export interface InteractDeps {
  stage: Stage;
  objects: Map<string, THREE.Object3D>;
  codeScreen: CodeScreen;
  lighting: { lampOn: boolean; setLampOn(on: boolean): void; dawn: number };
  lamp: THREE.Object3D;
  activeStop(): number;
  goToStop(i: number, smooth: boolean): void;
}

const ICONS: Record<string, string> = {
  photo: 'M4 6h16v12H4z M7 15l3-4 3 3 2-2 2 3',
  jar: 'M8 4h8 M7 7h10v12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z M9 14h6',
  laptop: 'M5 6h14v9H5z M3 18h18',
  guitar: 'M14 3l3 3 M15.5 4.5L10 10 M9 9a4 4 0 1 0 5 5 3 3 0 0 0-1-4 3 3 0 0 0-4-1z',
  sheet: 'M6 3h9l3 3v15H6z M9 9h6 M9 13h6 M9 17h4',
  pick: 'M12 20c-3-3-6-7-6-10a6 6 0 0 1 12 0c0 3-3 7-6 10z',
  id: 'M3 6h18v12H3z M6 10h4v5H6z M13 10h5 M13 13h4',
  drum: 'M4 9c0-2 16-2 16 0v6c0 2-16 2-16 0z M4 9c0 2 16 2 16 0 M9 4l3 5 M17 3l-3 6',
  wing: 'M2 12c4-6 16-6 20 0 M5 11l7 8 7-8 M12 6v13',
  helmet: 'M4 15a8 8 0 0 1 16 0v2H4z M12 7v8',
  book: 'M4 5h7v14H4z M13 5h7v14h-7z',
  card: 'M7 3h10v18H7z M9 7h6 M9 11h6 M9 15h3',
  camera: 'M3 8h4l2-2h6l2 2h4v11H3z M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14',
  ticket: 'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z M14 7v10',
  shoe: 'M3 16c0-4 2-7 5-8l3 3 5 1 5 2v3H3z',
  racket: 'M14 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12z M10 13l-7 8',
  surf: 'M12 2c4 5 4 15 0 20-4-5-4-15 0-20z M12 5v14',
  suit: 'M9 3h6l3 4-2 2v12h-3v-7h-2v7H8V9L6 7z',
  lamp: 'M5 20h8 M9 20l-2-8 6-5 M13 7l5 2-3 4z',
  mug: 'M5 7h11v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z M16 10h2a2 2 0 0 1 0 4h-2',
  gramophone: 'M4 20h10v-4H4z M9 16v-3 M9 13l4-2 M13 11c2-5 6-7 8-7-1 3-1 8 0 11-2 0-5-1-8-4z',
  record: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 12h.01',
};
const ICON_OF: Record<string, string> = {
  gramophone: 'gramophone', records: 'record', 'blacksea-photo': 'photo', 'pebble-jar': 'jar', 'old-laptop': 'laptop', telecaster: 'guitar', 'chord-sheets': 'sheet',
  'picks-capo': 'pick', 'student-id': 'id', drums: 'drum', wing: 'wing', helmet: 'helmet', logbook: 'book', 'name-tag': 'id',
  'tip-jar': 'jar', 'mountains-photo': 'photo', timecards: 'card', xs10: 'camera', prints: 'photo', 'europe-map': 'map',
  tickets: 'ticket', climbing: 'shoe', racket: 'racket', surfboard: 'surf', wetsuit: 'suit', macbook: 'laptop', lamp: 'lamp', mug: 'mug',
};
/** Some boxes include stands, straps or legs; frame those tighter. */
const TIGHT: Record<string, number> = { records: 1.25, telecaster: 0.78, drums: 0.72, climbing: 0.95, surfboard: 0.85, wing: 1 };
const svg = (d: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

export interface Interact {
  zoom(id: string): void;
  unzoom(): void;
  current(): string | null;
  refresh(): void;
}

export function setupInteract(d: InteractDeps): Interact {
  const { stage } = d;
  const canvas = stage.renderer.domElement;
  const html = document.documentElement;
  const slotById = new Map(SLOTS.map((s) => [s.id, s]));
  let zoomed: string | null = null;
  let zoomScrollY = 0;

  // ── DOM: icon bar, select, caption, overlays ───────────
  const bar = document.createElement('nav');
  bar.className = 'zoombar';
  const select = document.createElement('select');
  select.className = 'zoomselect';
  const caption = document.createElement('div');
  caption.className = 'zoomcap';
  caption.setAttribute('role', 'region');
  caption.setAttribute('aria-live', 'polite');
  const flash = document.createElement('div');
  flash.className = 'flash';
  // Keep the bar right after the header in the tab order.
  const header = document.querySelector('.site-header');
  if (header) header.after(bar, select);
  else document.body.append(bar, select);
  document.body.append(caption, flash);
  if (IS_TOUCH) html.classList.add('is-touch');

  const label = (id: string) => t().objects[id] ?? id;
  const zoomables = () => SLOTS.filter((s) => s.zoomable && s.stop === STOPS[d.activeStop()]?.id);

  function renderBar(): void {
    const items = zoomables();
    bar.setAttribute('aria-label', t().ui.zoomBarAria);
    bar.innerHTML = '';
    for (const s of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'zoombar__btn';
      b.innerHTML = `${svg(ICONS[ICON_OF[s.id] ?? 'photo'])}<span class="zoombar__label">${label(s.id)}</span>`;
      b.setAttribute('aria-label', label(s.id));
      b.title = label(s.id);
      b.setAttribute('aria-pressed', String(zoomed === s.id));
      b.addEventListener('click', () => (zoomed === s.id ? unzoom() : zoom(s.id)));
      bar.appendChild(b);
    }
    bar.hidden = items.length === 0;
    select.innerHTML = '';
    select.setAttribute('aria-label', t().ui.zoomSelect);
    const first = document.createElement('option');
    first.value = '';
    first.textContent = t().ui.zoomSelect;
    select.appendChild(first);
    for (const s of items) {
      const o = document.createElement('option');
      o.value = s.id;
      o.textContent = label(s.id);
      o.selected = zoomed === s.id;
      select.appendChild(o);
    }
    select.hidden = items.length === 0;
  }
  select.addEventListener('change', () => {
    if (select.value) zoom(select.value);
    else unzoom();
  });

  function renderCaption(): void {
    caption.innerHTML = '';
    if (!zoomed) {
      caption.hidden = true;
      return;
    }
    caption.hidden = false;
    caption.setAttribute('aria-label', label(zoomed));
    const title = document.createElement('p');
    title.className = 'zoomcap__title';
    title.textContent = label(zoomed);
    caption.appendChild(title);
    const actions = document.createElement('div');
    actions.className = 'zoomcap__actions';
    const btn = (text: string, fn: () => void, cls = '') => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `zoomcap__btn ${cls}`;
      b.textContent = text;
      b.addEventListener('click', fn);
      actions.appendChild(b);
      return b;
    };
    if (zoomed === 'europe-map') {
      const list = document.createElement('div');
      list.className = 'zoomcap__chips';
      list.setAttribute('aria-label', t().ui.mapCities);
      list.setAttribute('role', 'group');
      for (const c of MAP_CITIES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'zoomcap__chip';
        b.textContent = cityName(c.id, c.name);
        b.addEventListener('click', () => openPostcard(c.id as PhotoId));
        list.appendChild(b);
      }
      caption.appendChild(list);
    } else if (zoomed === 'prints') {
      const list = document.createElement('div');
      list.className = 'zoomcap__chips';
      list.setAttribute('aria-label', t().ui.printsList);
      list.setAttribute('role', 'group');
      PRINT_IDS.forEach((id, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'zoomcap__chip';
        b.textContent = String(i + 1);
        b.setAttribute('aria-label', PHOTOS[id].alt[getLang()]);
        b.addEventListener('click', () => openPhoto(id));
        list.appendChild(b);
      });
      caption.appendChild(list);
    } else if (zoomed === 'records' || zoomed === 'gramophone') {
      const cur = music.current();
      const hint = document.createElement('p');
      hint.className = 'zoomcap__note zoomcap__hint';
      hint.textContent = cur && zoomed === 'gramophone' ? t().ui.dragBackHint : t().ui.dragRecordHint;
      if (cur) {
        const st = music.status();
        const line = document.createElement('p');
        line.className = 'zoomcap__note';
        line.textContent =
          st === 'nosong' ? `${cur.artist} · ${cur.title}: ${t().ui.noSong}` : st === 'loading' ? t().ui.loadingRecord : `${t().ui.nowPlaying}: ${cur.title} · ${cur.artist}`;
        caption.appendChild(line);
      }
      caption.appendChild(hint);
      // For the keyboard only (records are dragged with the mouse or a finger):
      // hidden until one of them gets focus.
      const list = document.createElement('div');
      list.className = 'zoomcap__chips zoomcap__chips--records kbd-only';
      list.setAttribute('aria-label', t().ui.recordsLabel);
      list.setAttribute('role', 'group');
      for (const r of RECORDS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'zoomcap__chip zoomcap__chip--record';
        b.innerHTML = `<img src="${asset(encodeURI(r.cover))}" alt="" width="28" height="28"><span>${r.artist} – ${r.title}</span>`;
        b.setAttribute('aria-label', t().ui.putOnRecord.replace('{title}', `${r.artist} – ${r.title}`));
        b.setAttribute('aria-pressed', String(cur?.id === r.id));
        b.addEventListener('click', () => putRecord(r.id));
        list.appendChild(b);
      }
      caption.appendChild(list);
      if (zoomed === 'gramophone' && cur) {
        btn(t().ui.liftNeedle, () => music.takeOff(), 'kbd-only');
      }
    } else if (zoomed === 'logbook') {
      const list = document.createElement('div');
      list.className = 'zoomcap__chips';
      list.setAttribute('aria-label', t().ui.flightsLabel);
      list.setAttribute('role', 'group');
      [KITING_ROW, ...FLIGHTS.map((f) => f.index)].forEach((i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'zoomcap__chip';
        b.textContent = String(i + 1);
        b.setAttribute('aria-label', `${t().ui.flightTitle.replace('{n}', String(i + 1))}: ${FLIGHT_ROWS[i][0]}, ${FLIGHT_ROWS[i][1]}`);
        b.addEventListener('click', () => openFlight(i));
        list.appendChild(b);
      });
      caption.appendChild(list);
    }
    if (zoomed !== 'europe-map' && zoomed !== 'prints' && PRIMARY[zoomed]) {
      const [text, fn] = PRIMARY[zoomed]!;
      btn(text(), fn, 'zoomcap__pickup');
    } else if (zoomed !== 'europe-map' && zoomed !== 'prints' && zoomed !== 'logbook' && zoomed !== 'records' && ACTIONS[zoomed]) {
      btn(t().ui.interact, () => ACTIONS[zoomed!]?.(null));
    }
    const done = btn(t().ui.done, () => unzoom(), 'zoomcap__done');
    done.setAttribute('aria-label', t().ui.doneAria);
    caption.appendChild(actions);
  }

  // ── Zoom poses ──────────────────────────────────────────
  const tmpBox = new THREE.Box3();
  function poseFor(id: string): { pos: THREE.Vector3; target: THREE.Vector3 } | null {
    const obj = id === 'lamp' ? d.lamp : d.objects.get(id);
    const slot = slotById.get(id);
    if (!obj || !slot) return null;
    // meshes only: sprites (steam) and helpers must not change the framing
    tmpBox.makeEmpty();
    obj.updateMatrixWorld(true);
    obj.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.visible && !o.userData.noBounds) tmpBox.expandByObject(o, false);
    });
    if (tmpBox.isEmpty()) return null;
    const center = tmpBox.getCenter(new THREE.Vector3());
    const size = tmpBox.getSize(new THREE.Vector3());
    let n = new THREE.Vector3(Math.sin(slot.rotY), 0, Math.cos(slot.rotY));
    if (slot.stop === 'now') n = new THREE.Vector3(1, 0, -0.35).normalize();
    // extent across the view: the horizontal size perpendicular to n
    const across = Math.abs(n.z) > 0.5 ? size.x : size.z;
    const depth = Math.abs(n.z) > 0.5 ? size.z : size.x;
    const vfov = THREE.MathUtils.degToRad(stage.camera.fov);
    const aspect = stage.camera.aspect;
    const tanV = Math.tan(vfov / 2);
    let dist = Math.max(size.y / (2 * tanV), across / (2 * tanV * aspect)) * 1.3 + depth / 2;
    dist *= TIGHT[id] ?? 1;
    dist = Math.max(dist, 0.32);
    const pos = center.clone().addScaledVector(n, dist);
    const target = center.clone();
    if (id === 'drums') {
      // the snare on its tall stand: look at the drum, a little from above
      target.set(center.x, tmpBox.max.y - 0.12, center.z);
      pos.copy(target).addScaledVector(n, 0.95);
      pos.y = target.y + 0.5;
      return { pos, target };
    }
    if (id === 'gramophone') {
      // look down at the platter so the record and the horn are both in view
      const player = obj.userData.player as { pivot: THREE.Object3D } | undefined;
      if (player) player.pivot.getWorldPosition(target);
      target.y += 0.06;
      pos.copy(target).addScaledVector(n, 0.82).add(new THREE.Vector3(0.22, 0, 0));
      pos.y = target.y + 0.42;
      return { pos, target };
    }
    if (id === 'wing') {
      pos.copy(center).addScaledVector(n, 2.3);
      pos.y = 1.45;
      target.y -= 0.15;
    } else if (center.y < 0.55 && size.y < 0.6) {
      pos.y = center.y + dist * 0.75; // floor things: look down at them
    } else if (size.y < 0.32 && center.y < 1.4) {
      pos.y = center.y + dist * 0.45; // shelf things: a little from above
    }
    if (slot.stop === 'now') pos.y = Math.max(pos.y, center.y + 0.3);
    return { pos, target };
  }

  function zoom(id: string, fromHash = false): void {
    const slot = slotById.get(id);
    if (!slot || !slot.zoomable) return;
    const pose = poseFor(id);
    if (!pose) return;
    zoomed = id;
    zoomScrollY = window.scrollY;
    stage.override = pose;
    stage.lookTarget.set(0, 0);
    html.classList.add('is-zoomed');
    html.classList.toggle('is-record-zoom', id === 'records' || id === 'gramophone');
    if (!fromHash) history.replaceState(history.state, '', `#/${id}`);
    renderBar();
    renderCaption();
    // Interactions that make sense as you arrive.
    if (id === 'old-laptop') typeCode();
    (caption.querySelector('.zoomcap__done') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  function unzoom(fromHash = false): void {
    if (!zoomed) return;
    const was = zoomed;
    zoomed = null;
    if (hold.active) hold.stop();
    if (computers.active()) computers.close();
    stage.override = null;
    html.classList.remove('is-zoomed', 'is-record-zoom');
    if (!fromHash) history.replaceState(history.state, '', `${location.pathname}${location.search}#${STOPS[d.activeStop()].id}`);
    closeOverlay();
    renderBar();
    renderCaption();
    bar.querySelector<HTMLElement>(`button[title="${CSS.escape(label(was))}"]`)?.focus({ preventScroll: true });
  }

  window.addEventListener('scroll', () => {
    if (zoomed && Math.abs(window.scrollY - zoomScrollY) > 60) unzoom();
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (overlay) closeOverlay();
      else if (zoomed) unzoom();
    }
  });
  window.addEventListener('hashchange', () => {
    const m = /^#\/(.+)$/.exec(location.hash);
    if (m && m[1] !== zoomed) openFromHash(m[1]);
    else if (!m && zoomed) unzoom(true);
  });
  function openFromHash(id: string): void {
    const slot = slotById.get(id);
    if (!slot) return;
    const i = STOPS.findIndex((s) => s.id === slot.stop);
    if (i >= 0 && i !== d.activeStop()) d.goToStop(i, false);
    // let the scroll settle, then zoom
    window.setTimeout(() => zoom(id, true), 60);
  }

  // ── Picking ─────────────────────────────────────────────
  const ray = new THREE.Raycaster();
  // three.js tests lines and points with a 1 m tolerance by default, so the
  // wing's suspension lines caught clicks meant for objects far away.
  ray.params.Line = { threshold: 0.004 };
  ray.params.Points = { threshold: 0.004 };
  /** Hidden objects (e.g. the wing in the view from above) must not catch clicks. */
  const shown = (o: THREE.Object3D | null): boolean => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  };
  const ndc = new THREE.Vector2();
  const pickables = () => {
    const list: THREE.Object3D[] = [...d.objects.values()];
    list.push(d.lamp);
    return list;
  };
  function pick(clientX: number, clientY: number): { slot: string | null; hit: THREE.Intersection | null } {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    const hits = ray.intersectObjects(pickables(), true);
    for (const h of hits) {
      if (!shown(h.object)) continue;
      // Lines (wing suspension) are too thin to aim at; let the click pass on.
      if ((h.object as THREE.Line).isLine) continue;
      let o: THREE.Object3D | null = h.object;
      while (o) {
        if (o === d.lamp) return { slot: 'lamp', hit: h };
        if (o.userData.slot) return { slot: o.userData.slot as string, hit: h };
        o = o.parent;
      }
    }
    return { slot: null, hit: null };
  }
  const findUp = (o: THREE.Object3D | null, pred: (o: THREE.Object3D) => boolean) => {
    while (o) {
      if (pred(o)) return o;
      o = o.parent;
    }
    return null;
  };

  // pointer: drag = look around (or strum when zoomed on the guitar), tap = pick
  let down: { x: number; y: number; t: number; yaw: number; pitch: number; id: number } | null = null;
  let dragging = false;
  let strumLastX = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => {
    // a record (on the shelf or on the platter): pick it up and drag it
    const recHit = recordAt(e.clientX, e.clientY);
    if (recHit) {
      recDrag = { id: recHit, pointerId: e.pointerId, x: e.clientX, y: e.clientY, disc: null };
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    down = { x: e.clientX, y: e.clientY, t: performance.now(), yaw: stage.lookTarget.x, pitch: stage.lookTarget.y, id: e.pointerId };
    dragging = false;
    strumLastX = e.clientX;
  });
  window.addEventListener('pointermove', (e) => {
    if (recDrag && e.pointerId === recDrag.pointerId) {
      moveRecord(e);
      return;
    }
    if (down && e.pointerId === down.id) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!dragging && Math.hypot(dx, dy) > 6) {
        dragging = true;
        html.classList.add('is-dragging');
      }
      if (dragging) {
        if (zoomed === 'telecaster') {
          // dragging across the strings strums them
          if (Math.abs(e.clientX - strumLastX) > 60) {
            strum(e.clientX > strumLastX);
            strumLastX = e.clientX;
          }
        } else if (!zoomed) {
          const k = 0.0032;
          stage.lookTarget.set(
            THREE.MathUtils.clamp(down.yaw - dx * k, -0.38, 0.38),
            THREE.MathUtils.clamp(down.pitch - dy * k * 0.7, -0.22, 0.22),
          );
        }
      }
      return;
    }
    if (e.pointerType === 'mouse') hover(e.clientX, e.clientY);
  });
  const release = (e: PointerEvent) => {
    if (recDrag && e.pointerId === recDrag.pointerId) {
      dropRecord(e);
      return;
    }
    if (!down || e.pointerId !== down.id) return;
    const wasDrag = dragging;
    down = null;
    dragging = false;
    html.classList.remove('is-dragging');
    // ease back to the composed view
    if (!zoomed) stage.lookTarget.set(0, 0);
    if (!wasDrag && e.type === 'pointerup') tap(e.clientX, e.clientY);
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  canvas.addEventListener('dblclick', (e) => {
    const { slot } = pick(e.clientX, e.clientY);
    if (slot && slot !== zoomed && slotById.get(slot)?.zoomable) zoom(slot);
  });

  // ── Dragging records between the shelf and the gramophone ──
  let recDrag: { id: string; pointerId: number; x: number; y: number; disc: THREE.Object3D | null } | null = null;
  const dragPlane = new THREE.Plane();
  const dragHit = new THREE.Vector3();
  const upright = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  /** The record under the pointer, if records can be handled from here (the Bartın stop). */
  function recordAt(x: number, y: number): string | null {
    // anywhere the shelf or the gramophone can be seen, unless a tool or computer is in use
    if (hold.active || computers.active()) return null;
    const { slot, hit } = pick(x, y);
    if (!hit || (slot !== 'records' && slot !== 'gramophone')) return null;
    const r = findUp(hit.object, (o) => !!o.userData.record);
    if (r) return r.userData.record as string;
    if (slot === 'records') {
      // the ledge or a gap between sleeves: the nearest record still on the shelf
      const shelf = d.objects.get('records')?.userData.shelf as { discs: Map<string, THREE.Object3D> } | undefined;
      let best: string | null = null;
      let bestD = 0.35;
      const wp = new THREE.Vector3();
      shelf?.discs.forEach((disc, id) => {
        if (id === music.current()?.id) return;
        const dd = Math.abs(disc.getWorldPosition(wp).x - hit.point.x);
        if (dd < bestD) {
          bestD = dd;
          best = id;
        }
      });
      return best;
    }
    // the platter, spindle or anything close to the record counts as the record
    const cur = music.current();
    const seat = music.seatWorld();
    if (cur && seat && hit.point.distanceTo(seat) < 0.22) return cur.id;
    return null;
  }
  /** A view with both the shelf and the gramophone, for carrying a record across. */
  function benchPose(): { pos: THREE.Vector3; target: THREE.Vector3 } | null {
    const box = new THREE.Box3();
    for (const id of ['records', 'gramophone']) {
      const o = d.objects.get(id);
      o?.updateMatrixWorld(true);
      o?.traverse((m) => {
        if ((m as THREE.Mesh).isMesh && m.visible && !m.userData.record) box.expandByObject(m, false);
      });
    }
    if (box.isEmpty()) return null;
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const tanV = Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2);
    const dist = Math.max(size.y / (2 * tanV), size.x / (2 * tanV * stage.camera.aspect)) * 1.35 + size.z / 2;
    return { pos: new THREE.Vector3(c.x, c.y + dist * 0.3, c.z + dist), target: c };
  }
  function placeDragged(e: PointerEvent): void {
    if (!recDrag?.disc) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    if (!ray.ray.intersectPlane(dragPlane, dragHit)) return;
    dragHit.y = Math.max(dragHit.y, 0.25);
    const disc = recDrag.disc;
    disc.position.lerp(dragHit, 0.6);
    disc.quaternion.slerp(upright, 0.3);
    disc.scale.setScalar(disc.scale.x + (1 - disc.scale.x) * 0.3);
    const where = dropTarget(disc.position);
    canvas.style.cursor = 'grabbing';
    html.classList.toggle('is-over-player', where === 'player');
  }
  function moveRecord(e: PointerEvent): void {
    if (!recDrag) return;
    if (!recDrag.disc) {
      if (Math.hypot(e.clientX - recDrag.x, e.clientY - recDrag.y) < 6) return;
      // start carrying: lift the record and step back so both ends are in view
      const disc = music.grab(recDrag.id);
      if (!disc) {
        recDrag = null;
        return;
      }
      recDrag.disc = disc;
      play('paper');
      if (zoomed !== 'records' && zoomed !== 'gramophone') zoom('records');
      const bench = benchPose();
      if (bench) stage.override = bench;
      // carry it in a plane just in front of the shelf and the gramophone
      const seat = music.seatWorld();
      const z = (seat?.z ?? -2.7) + 0.12;
      dragPlane.set(new THREE.Vector3(0, 0, 1), -z);
      html.classList.add('is-carrying');
    }
    placeDragged(e);
  }
  function dropTarget(p: THREE.Vector3): 'player' | 'shelf' | 'none' {
    const seat = music.seatWorld();
    if (seat && Math.hypot(p.x - seat.x, p.y - seat.y) < 0.3) return 'player';
    const shelf = d.objects.get('records');
    if (shelf) {
      const b = new THREE.Box3().setFromObject(shelf).expandByScalar(0.18);
      if (p.x > b.min.x && p.x < b.max.x && p.y > b.min.y && p.y < b.max.y) return 'shelf';
    }
    return 'none';
  }
  function dropRecord(e: PointerEvent): void {
    const drag = recDrag!;
    recDrag = null;
    html.classList.remove('is-carrying', 'is-over-player');
    canvas.style.cursor = '';
    if (!drag.disc) {
      // a plain tap on a record: the usual click behaviour (zoom in, a hint)
      if (e.type === 'pointerup') tap(e.clientX, e.clientY);
      return;
    }
    const where = dropTarget(drag.disc.position);
    music.drop(drag.id, where);
    if (where === 'player') {
      if (zoomed !== 'gramophone') zoom('gramophone');
      else {
        const pose = poseFor('gramophone');
        if (pose) stage.override = pose;
      }
    } else if (where === 'shelf' && zoomed !== 'records') {
      zoom('records');
    } else if (zoomed) {
      const pose = poseFor(zoomed);
      if (pose) stage.override = pose;
    }
  }

  let hoverQueued = false;
  function hover(x: number, y: number): void {
    if (hoverQueued) return;
    hoverQueued = true;
    requestAnimationFrame(() => {
      hoverQueued = false;
      if (recDrag) return;
      const { slot } = pick(x, y);
      canvas.style.cursor = recordAt(x, y) ? 'grab' : slot ? 'pointer' : 'grab';
    });
  }

  /** True while handling the click that zoomed in (first click only zooms). */
  let arrived = false;
  function tap(x: number, y: number): void {
    const { slot, hit } = pick(x, y);
    if (!slot) {
      return;
    }
    // Map pins and prints open their photo once you're close.
    if (zoomed === 'europe-map' && hit) {
      const pin = findUp(hit.object, (o) => !!o.userData.city);
      if (pin) {
        openPostcard(pin.userData.city as PhotoId);
        return;
      }
    }
    if (zoomed === 'prints' && hit) {
      const pr = findUp(hit.object, (o) => !!o.userData.photoId);
      if (pr) {
        openPhoto(pr.userData.photoId as PhotoId);
        return;
      }
    }
    if (slot === 'lamp') {
      ACTIONS.lamp?.(hit);
      return;
    }
    arrived = slot !== zoomed;
    if (arrived && slotById.get(slot)?.zoomable) zoom(slot);
    ACTIONS[slot]?.(hit);
    arrived = false;
  }

  // ── Object interactions ─────────────────────────────────
  const anims: ((dt: number) => boolean)[] = [];
  const coffee = d.objects.get('mug')?.userData.coffee as Coffee | undefined;
  function sip(): void {
    if (!coffee) return;
    play('sip');
    coffee.sip();
  }
  const animate = (fn: (dt: number) => boolean) => anims.push(fn);
  stage.onFrame((dt, time) => {
    for (let i = anims.length - 1; i >= 0; i--) if (!anims[i](dt)) anims.splice(i, 1);
    d.codeScreen.tick(time);
    coffee?.tick(dt, time);
  });

  function wobble(id: string, amount = 0.04, dur = 0.5): void {
    const o = d.objects.get(id);
    if (!o || REDUCED_MOTION) return;
    const base = o.rotation.z;
    let tt = 0;
    animate((dt) => {
      tt += dt;
      const k = Math.max(0, 1 - tt / dur);
      o.rotation.z = base + Math.sin(tt * 38) * amount * k;
      if (tt >= dur) o.rotation.z = base;
      return tt < dur;
    });
  }

  let typing = false;
  function typeCode(): void {
    if (typing) return;
    typing = true;
    const total = REDUCED_MOTION ? 0.01 : 2.4;
    let tt = 0;
    let lastN = 0;
    d.codeScreen.type(0);
    animate((dt) => {
      tt += dt;
      const p = Math.min(1, tt / total);
      const n = Math.round(p * FIRST_CODE.length);
      if (n !== lastN) {
        lastN = n;
        play('key');
      }
      d.codeScreen.type(p);
      if (p >= 1) typing = false;
      return p < 1;
    });
  }

  // wing ripple: displace the canopy's vertices with a travelling wave
  let wingRipple = 0;
  const wing = d.objects.get('wing');
  const canopy = wing ? (wing.children.find((c) => (c as THREE.Mesh).isMesh && (c as THREE.Mesh).geometry.index) as THREE.Mesh | undefined) : undefined;
  const canopyBase = canopy ? (canopy.geometry.attributes.position.array as Float32Array).slice() : null;
  function rippleWing(): void {
    if (!canopy || !canopyBase || REDUCED_MOTION) return;
    const start = wingRipple === 0;
    wingRipple = 2.4;
    if (!start) return;
    let tt = 0;
    const pos = canopy.geometry.attributes.position as THREE.BufferAttribute;
    animate((dt) => {
      tt += dt;
      wingRipple = Math.max(0, wingRipple - dt);
      const k = Math.min(1, wingRipple / 0.8);
      const a = pos.array as Float32Array;
      for (let i = 0; i < a.length; i += 3) {
        const x = canopyBase[i], z = canopyBase[i + 2];
        a[i + 1] = canopyBase[i + 1] + Math.sin(x * 4.2 - tt * 7 + z * 3) * 0.018 * k;
        a[i + 2] = z + Math.sin(x * 2.1 - tt * 5) * 0.01 * k;
      }
      pos.needsUpdate = true;
      if (wingRipple <= 0) {
        a.set(canopyBase);
        pos.needsUpdate = true;
        canopy.geometry.computeVertexNormals();
        return false;
      }
      return true;
    });
  }

  // One flash light, always in the scene (adding or hiding lights recompiles
  // every shader); it only changes intensity.
  const flashLight = new THREE.PointLight(0xfff6ea, 0, 7, 2);
  stage.scene.add(flashLight);
  function flashAt(p: THREE.Vector3, peak: number): void {
    flashLight.position.copy(p);
    flashLight.intensity = peak;
    let tt = 0;
    animate((dt) => {
      tt += dt;
      flashLight.intensity = Math.max(0, 1 - tt / 0.2) * peak;
      return tt < 0.2;
    });
  }

  // ── Things you can pick up and use ──────────────────────
  const hold = setupHold(stage, () => {
    renderCaption();
    (caption.querySelector('.zoomcap__pickup') as HTMLElement | null)?.focus({ preventScroll: true });
  });
  const xs10 = d.objects.get('xs10');
  const drums = d.objects.get('drums');
  const racket = d.objects.get('racket');
  const cameraTool = xs10 ? createCameraTool({ model: xs10, flashAt, dawn: () => d.lighting.dawn }) : null;
  const drumTool = drums ? createDrumTool(drums) : null;
  const racketTool = racket ? createRacketTool(racket) : null;
  const wingObj = d.objects.get('wing');
  const wingTool = wingObj ? createWingTool(wingObj) : null;
  const helmet = setupHelmet(d.objects.get('helmet'), () => renderCaption());
  const computers = setupComputers({
    stage,
    objects: d.objects,
    lighting: d.lighting,
    onClose: (id) => {
      if (zoomed === id) {
        const pose = poseFor(id);
        if (pose) stage.override = pose;
      }
      renderCaption();
      (caption.querySelector('.zoomcap__pickup') as HTMLElement | null)?.focus({ preventScroll: true });
    },
  });
  const useComputer = (id: ComputerId) => {
    if (zoomed !== id) zoom(id);
    computers.open(id);
  };
  const holdTool = (id: string, tool: Parameters<typeof hold.start>[0] | null) => {
    if (!tool) return;
    if (zoomed !== id) zoom(id);
    hold.start(tool);
  };
  // ── Gramophone and records ─────────────────────────────
  const music = setupMusic(stage, d.objects.get('gramophone'), d.objects.get('records'));
  music.onChange(() => {
    if (zoomed === 'gramophone' || zoomed === 'records') {
      const focused = document.activeElement;
      const inCaption = focused instanceof HTMLElement && caption.contains(focused);
      const idx = inCaption ? [...caption.querySelectorAll('button')].indexOf(focused as HTMLButtonElement) : -1;
      renderCaption();
      if (idx >= 0) caption.querySelectorAll('button')[idx]?.focus({ preventScroll: true });
    }
  });
  /** Put a record on: the camera follows it to the gramophone. */
  function putRecord(id: string): void {
    music.put(id);
    if (zoomed !== 'gramophone') zoom('gramophone');
  }
  /** The main thing to do with an object, shown as a button when zoomed. */
  const PRIMARY: Record<string, [() => string, () => void] | undefined> = {
    xs10: [() => t().ui.pickUp, () => holdTool('xs10', cameraTool)],
    drums: [() => t().ui.pickSticks, () => holdTool('drums', drumTool)],
    racket: [() => t().ui.pickRacket, () => holdTool('racket', racketTool)],
    'old-laptop': [() => t().ui.useComputer, () => useComputer('old-laptop')],
    macbook: [() => t().ui.useComputer, () => useComputer('macbook')],
    'chord-sheets': [() => t().ui.playProgression, () => playProgression()],
    mug: [() => t().ui.sip, () => sip()],
    wing: [() => t().ui.pickWing, () => holdTool('wing', wingTool)],
    helmet: [() => (helmet.worn ? t().ui.removeHelmet : t().ui.wearHelmet), () => helmet.toggle()],
    gramophone: [
      () => {
        const st = music.status();
        if (!music.current()) return t().ui.pickRecord;
        return st === 'playing' || st === 'loading' ? t().ui.pauseMusic : t().ui.playMusic;
      },
      () => (music.current() ? music.toggle() : zoom('records')),
    ],
  };

  /** Which string was hit: map the hit point across the guitar's neck. */
  function pluckAt(hit: THREE.Intersection | null): void {
    const g = d.objects.get('telecaster');
    if (!hit || !g || zoomed !== 'telecaster') {
      strum(true);
      return;
    }
    const local = g.worldToLocal(hit.point.clone());
    const across = local.x; // strings run up the guitar; ~10 mm apart
    if (Math.abs(across) > 0.045) {
      strum(true);
      return;
    }
    const s = THREE.MathUtils.clamp(Math.round((across + 0.026) / 0.0104), 0, 5);
    playString(5 - s);
  }

  const ACTIONS: Record<string, ((hit: THREE.Intersection | null) => void) | undefined> = {
    records: () => {
      // records are carried by dragging (see moveRecord); a click only shows the hint
      if (!arrived) play('paper');
    },
    gramophone: () => {
      if (arrived) return;
      if (music.current()) music.toggle();
      else zoom('records');
    },
    'pebble-jar': () => {
      play('pebbles');
      wobble('pebble-jar', 0.03);
    },
    'old-laptop': () => {
      if (!arrived && !typing) useComputer('old-laptop');
      else typeCode();
    },
    telecaster: (hit) => pluckAt(hit),
    'picks-capo': () => playString(3, 2),
    'chord-sheets': () => playProgression(),
    drums: (hit) => {
      // the sticks lying on the drum: pick them up
      if (!arrived && hit && /^defaultMaterial/.test(hit.object.name)) {
        holdTool('drums', drumTool);
        return;
      }
      play('snare');
      wobble('drums', 0.012, 0.25);
    },
    racket: () => {
      if (!arrived) holdTool('racket', racketTool);
    },
    wing: () => {
      if (!arrived) {
        holdTool('wing', wingTool);
        return;
      }
      play('wind');
      rippleWing();
    },
    helmet: () => {
      if (!arrived) helmet.toggle();
    },
    logbook: (hit) => {
      play('paper');
      // a row of the open logbook: replay that flight
      if (arrived || !hit?.uv) return;
      const row = Math.floor(((1 - hit.uv.y) * 760 - 115) / 44);
      if (row >= 0 && row < FLIGHT_ROWS.length) openFlight(row);
    },
    'tip-jar': () => {
      play('coins');
      wobble('tip-jar', 0.05);
    },
    xs10: () => {
      if (!arrived) holdTool('xs10', cameraTool);
    },
    tickets: () => play('paper'),
    timecards: () => play('paper'),
    surfboard: () => play('waves'),
    mug: () => {
      if (!arrived) sip();
    },
    macbook: () => {
      if (!arrived) useComputer('macbook');
      else play('key');
    },
    lamp: () => {
      d.lighting.setLampOn(!d.lighting.lampOn);
      play('lamp-click');
    },
  };

  // ── Overlays: postcard and enlarged print ──────────────
  let overlay: HTMLElement | null = null;
  let returnFocus: HTMLElement | null = null;
  function cityName(id: string, fallback: string): string {
    const map: Record<string, { en: string; tr: string }> = {
      munster: { en: 'Münster', tr: 'Münster' },
      paris: { en: 'Paris', tr: 'Paris' },
      dubrovnik: { en: 'Dubrovnik', tr: 'Dubrovnik' },
      bari: { en: 'Bari', tr: 'Bari' },
      rome: { en: 'Rome', tr: 'Roma' },
      naples: { en: 'Naples', tr: 'Napoli' },
      barcelona: { en: 'Barcelona', tr: 'Barselona' },
      'san-vicente': { en: 'San Vicente', tr: 'San Vicente' },
    };
    return map[id]?.[getLang()] ?? fallback;
  }
  function openOverlay(el: HTMLElement, labelText: string): void {
    closeOverlay();
    returnFocus = document.activeElement as HTMLElement | null;
    const wrap = document.createElement('div');
    wrap.className = 'overlay';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', labelText);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'overlay__close';
    close.textContent = t().ui.close;
    close.addEventListener('click', closeOverlay);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) closeOverlay();
    });
    wrap.append(el, close);
    document.body.appendChild(wrap);
    overlay = wrap;
    requestAnimationFrame(() => wrap.classList.add('is-open'));
    close.focus({ preventScroll: true });
  }
  function closeOverlay(): void {
    flightView?.dispose();
    flightView = null;
    if (!overlay) return;
    const o = overlay;
    overlay = null;
    o.classList.remove('is-open');
    window.setTimeout(() => o.remove(), REDUCED_MOTION ? 0 : 350);
    returnFocus?.focus({ preventScroll: true });
  }
  let flightView: FlightView | null = null;
  function openFlight(i: number): void {
    closeOverlay();
    const view = buildFlightView(i, () => {
      closeOverlay();
      holdTool('wing', wingTool);
    });
    openOverlay(view.el, t().ui.flightTitle.replace('{n}', String(i + 1)));
    flightView = view; // after openOverlay, which closes (and disposes) the previous one
  }

  function openPostcard(id: PhotoId): void {
    const p = PHOTOS[id];
    if (!p) return;
    play('paper');
    const city = cityName(id, id);
    const card = document.createElement('div');
    card.className = 'postcard';
    card.innerHTML = `
      <div class="postcard__inner">
        <figure class="postcard__front">
          <img src="${asset(p.src)}" alt="${p.alt[getLang()].replace(/"/g, '&quot;')}">
          <figcaption>${city}</figcaption>
        </figure>
        <div class="postcard__back" aria-hidden="true">
          <div class="postcard__msg"><span class="postcard__city">${city}</span><span>${t().ui.postcardNote}</span><span>— K.</span></div>
          <div class="postcard__addr"><span class="postcard__stamp"></span><i></i><i></i><i></i></div>
        </div>
      </div>`;
    card.addEventListener('click', () => {
      card.classList.toggle('is-flipped');
      play('paper');
    });
    openOverlay(card, city);
  }
  function openPhoto(id: PhotoId): void {
    const p = PHOTOS[id];
    play('paper');
    const fig = document.createElement('figure');
    fig.className = 'print-view';
    fig.innerHTML = `<img src="${asset(p.src)}" alt="${p.alt[getLang()].replace(/"/g, '&quot;')}"><figcaption>${p.alt[getLang()]}</figcaption>`;
    openOverlay(fig, p.alt[getLang()]);
  }

  renderBar();
  renderCaption();
  // Initial deep link (#/object).
  const m = /^#\/(.+)$/.exec(location.hash);
  if (m) openFromHash(m[1]);

  return {
    zoom: (id) => zoom(id),
    unzoom: () => unzoom(),
    current: () => zoomed,
    refresh: () => {
      renderBar();
      renderCaption();
    },
  };
}

