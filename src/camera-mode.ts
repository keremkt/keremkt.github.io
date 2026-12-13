import * as THREE from 'three';
import type { Stage } from './scene/stage';
import { ROOM } from './scene/layout';
import { IS_TOUCH, REDUCED_MOTION } from './scene/renderer';
import { play } from './audio';
import { t, getLang } from './i18n';

/**
 * "Pick up the camera": the visitor holds the Fujifilm and looks at the room
 * through its rear screen. Drag to aim, scroll / pinch / W-T buttons to zoom,
 * WASD to walk, Space or the shutter to take a real photo of the scene.
 * Photos stay in memory for the visit and can be saved as JPEG.
 *
 * The 3D view keeps rendering on the full canvas; the camera body is HTML
 * drawn around a transparent "screen" hole, and the projection is set so the
 * chosen focal length fills exactly that hole.
 */

export interface CameraModeDeps {
  stage: Stage;
  /** The camera model on the shelf: hidden while it's "in your hands". */
  model: THREE.Object3D | undefined;
  /** Fire the room's flash light at a position (peak intensity). */
  flashAt(pos: THREE.Vector3, peak: number): void;
  /** 0 = night … 1 = full sunrise. */
  dawn(): number;
  onExit(): void;
}

export interface CameraMode {
  enter(): void;
  exit(): void;
  readonly active: boolean;
}

interface Shot {
  /** JPEG data URL: shown in playback and used for "Save". */
  url: string;
  focal: number;
  time: Date;
}

const FOCAL_MIN = 16;
const FOCAL_MAX = 120;
const EYE = 1.55;
const MARGIN = 0.4; // keep this far from the walls

const clamp = THREE.MathUtils.clamp;

export function setupCameraMode(d: CameraModeDeps): CameraMode {
  const { stage } = d;
  const cam = stage.camera;
  const html = document.documentElement;

  // ── State ──────────────────────────────────────────────
  let active = false;
  let portrait = false;
  const pos = new THREE.Vector3();
  let yaw = 0, pitch = 0, yawT = 0, pitchT = 0;
  let focal = 23, focalT = 23;
  let grid = true;
  let flashAuto = true;
  const shots: Shot[] = [];
  let reviewIndex = -1;
  const keys = new Set<string>();
  const screen = { x: 0, y: 0, w: 0, h: 0 };
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');

  // ── DOM ────────────────────────────────────────────────
  const root = document.createElement('div');
  root.className = 'vf';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.innerHTML = `
    <div class="vf__body" aria-hidden="true"></div>
    <div class="vf__screen">
      <div class="vf__glass" aria-hidden="true"></div>
      <div class="vf__grid" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="vf__level" aria-hidden="true"><span></span></div>
      <div class="vf__af" aria-hidden="true"></div>
      <div class="vf__hud vf__hud--top" aria-hidden="true">
        <span class="vf__mode">P</span>
        <span class="vf__chip">STD</span>
        <span class="vf__chip vf__flashstate"></span>
        <span class="vf__spacer"></span>
        <span class="vf__chip">3:2 F</span>
        <span class="vf__count"></span>
        <span class="vf__batt"><i></i></span>
      </div>
      <div class="vf__zoom" aria-hidden="true"><b>T</b><span class="vf__zoombar"><i></i></span><b>W</b><em class="vf__mm"></em></div>
      <div class="vf__hud vf__hud--bottom" aria-hidden="true">
        <span class="vf__shut"></span><span class="vf__ap"></span>
        <span class="vf__ev"><i></i><i></i><i></i><i class="c"></i><i></i><i></i><i></i></span>
        <span class="vf__iso"></span>
        <span class="vf__spacer"></span>
        <span class="vf__clock"></span>
      </div>
      <div class="vf__blackout" aria-hidden="true"></div>
      <div class="vf__review" hidden>
        <img alt="">
        <div class="vf__rbar">
          <span class="vf__rcount"></span>
          <span class="vf__spacer"></span>
          <button type="button" class="vf__rbtn" data-act="prev"></button>
          <button type="button" class="vf__rbtn" data-act="next"></button>
          <a class="vf__rbtn vf__save" data-act="save"></a>
          <button type="button" class="vf__rbtn" data-act="delete"></button>
          <button type="button" class="vf__rbtn vf__rback" data-act="back"></button>
        </div>
        <p class="vf__empty"></p>
      </div>
      <img class="vf__thumbfly" alt="" aria-hidden="true">
    </div>
    <div class="vf__controls">
      <button type="button" class="vf__shutter" data-act="shoot"><span></span></button>
      <div class="vf__rocker">
        <button type="button" data-act="zoomout">W</button>
        <button type="button" data-act="zoomin">T</button>
      </div>
      <div class="vf__dial" aria-hidden="true"></div>
      <button type="button" class="vf__btn" data-act="play"><span class="vf__sym">▶</span><small>PLAY</small></button>
      <button type="button" class="vf__btn" data-act="flash"><span class="vf__sym">ϟ</span><small>FLASH</small></button>
      <button type="button" class="vf__btn" data-act="grid"><span class="vf__sym">#</span><small>DISP</small></button>
      <div class="vf__joy" aria-hidden="true"></div>
    </div>
    <button type="button" class="vf__exit" data-act="exit"></button>
    <p class="vf__hint"></p>`;
  document.body.appendChild(root);
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const body = $('.vf__body');
  const scr = $('.vf__screen');
  const af = $('.vf__af');
  const review = $('.vf__review');
  const reviewImg = review.querySelector('img')!;
  const fly = $<HTMLImageElement>('.vf__thumbfly');
  const blackout = $('.vf__blackout');

  function renderTexts(): void {
    const u = t().ui;
    root.setAttribute('aria-label', u.cameraAria);
    const lab = (act: string, text: string) => {
      const el = root.querySelector<HTMLElement>(`[data-act="${act}"]`)!;
      el.setAttribute('aria-label', text);
      el.title = text;
    };
    lab('shoot', u.shutter);
    lab('zoomin', u.zoomIn);
    lab('zoomout', u.zoomOut);
    lab('play', u.playback);
    lab('flash', flashAuto ? u.flashAuto : u.flashOff);
    lab('grid', u.grid);
    lab('prev', u.prevPhoto);
    lab('next', u.nextPhoto);
    lab('delete', u.deletePhoto);
    lab('back', u.backToShooting);
    lab('save', u.savePhoto);
    $('[data-act="prev"]').textContent = '◀';
    $('[data-act="next"]').textContent = '▶';
    $('[data-act="save"]').textContent = u.savePhoto;
    $('[data-act="delete"]').textContent = u.deletePhoto;
    $('[data-act="back"]').textContent = u.backToShooting;
    const exit = $('[data-act="exit"]');
    exit.textContent = `✕  ${u.putDown}`;
    $('.vf__hint').textContent = IS_TOUCH ? u.cameraHintTouch : u.cameraHint;
    $('.vf__empty').textContent = u.noPhotos;
  }

  // ── Layout: where the screen sits, and the body around it ─
  function layout(): void {
    // The overlay's own box (a reserved scrollbar gutter can make it
    // narrower than window.innerWidth).
    const box = root.getBoundingClientRect();
    const W = box.width, H = box.height;
    portrait = H > W * 1.05;
    let x: number, y: number, w: number, h: number;
    if (!portrait) {
      const side = clamp(W * 0.13, 92, 170);
      const top = clamp(H * 0.1, 52, 90), bottom = clamp(H * 0.1, 48, 90);
      const availW = W - 2 * side, availH = H - top - bottom;
      w = Math.min(availW, availH * 1.5);
      h = w / 1.5;
      x = (W - w) / 2;
      y = top + (availH - h) / 2;
    } else {
      const sideX = 14, top = 64, bottom = clamp(H * 0.2, 150, 210);
      const availW = W - 2 * sideX, availH = H - top - bottom;
      w = Math.min(availW, availH / 1.5);
      h = w * 1.5;
      x = (W - w) / 2;
      y = top + (availH - h) / 2;
    }
    Object.assign(screen, { x, y, w, h });
    root.classList.toggle('is-portrait', portrait);
    root.style.setProperty('--sx', `${x}px`);
    root.style.setProperty('--sy', `${y}px`);
    root.style.setProperty('--sw', `${w}px`);
    root.style.setProperty('--sh', `${h}px`);
    // Body = whole screen minus a rounded hole where the screen is.
    const r = 10;
    const hole = `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    body.style.clipPath = `path(evenodd, 'M0 0H${W}V${H}H0Z ${hole}')`;
    applyProjection();
  }

  /** Vertical field of view seen in the screen for the current focal length. */
  function screenFov(f: number): number {
    // full-frame equivalent: the screen's long side is 36 mm, short side 24 mm
    const halfMm = portrait ? 18 : 12;
    return 2 * Math.atan(halfMm / f);
  }

  /** Where the canvas is, in the same coordinates as `screen`. */
  function canvasBox(): { x: number; y: number; w: number; h: number } {
    const c = stage.renderer.domElement.getBoundingClientRect();
    const r = root.getBoundingClientRect();
    return { x: c.left - r.left, y: c.top - r.top, w: c.width, h: c.height };
  }

  function applyProjection(): void {
    if (!active) return;
    const c = canvasBox();
    // Scale the screen's field of view up to the whole canvas…
    const half = Math.tan(screenFov(focal) / 2) * (c.h / screen.h);
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(half));
    cam.aspect = c.w / c.h;
    // …and move the optical centre to the centre of the screen.
    const cx = screen.x + screen.w / 2 - c.x, cy = screen.y + screen.h / 2 - c.y;
    cam.setViewOffset(c.w, c.h, c.w / 2 - cx, c.h / 2 - cy, c.w, c.h);
    cam.updateProjectionMatrix();
  }

  // ── HUD ────────────────────────────────────────────────
  const SHUT = ['1/30', '1/60', '1/125', '1/250'];
  const APS = ['F2.8', 'F4.0', 'F5.6', 'F8.0'];
  const ISOS = ['3200', '1600', '400', '160'];
  function updateHud(): void {
    const k = Math.min(3, Math.floor(d.dawn() * 3.999));
    $('.vf__shut').textContent = SHUT[k];
    $('.vf__ap').textContent = APS[k];
    $('.vf__iso').textContent = `ISO ${ISOS[k]}`;
    $('.vf__count').textContent = `[${String(Math.max(0, 999 - shots.length)).padStart(3, '0')}]`;
    $('.vf__flashstate').textContent = flashAuto ? 'ϟA' : 'ϟ⊘';
    $('.vf__mm').textContent = `${Math.round(focal)}mm`;
    const z = (Math.log(focal) - Math.log(FOCAL_MIN)) / (Math.log(FOCAL_MAX) - Math.log(FOCAL_MIN));
    $('.vf__zoombar i').style.bottom = `${z * 100}%`;
    const now = new Date();
    $('.vf__clock').textContent = now.toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    root.classList.toggle('show-grid', grid);
    // the level shows the camera's tilt (pitch) as a bar moving up or down
    const lvl = $('.vf__level span');
    const deg = THREE.MathUtils.radToDeg(pitch);
    lvl.style.transform = `translateY(${clamp(-deg * 3, -60, 60)}px)`;
    lvl.classList.toggle('is-level', Math.abs(deg) < 1);
  }

  // ── Enter / exit ───────────────────────────────────────
  function enter(): void {
    if (active) return;
    active = true;
    // Start where the visitor stands, a step back into the room.
    cam.getWorldPosition(pos);
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    pos.addScaledVector(dir, -0.4);
    pos.y = EYE;
    clampPos();
    yaw = yawT = Math.atan2(-dir.x, -dir.z);
    pitch = pitchT = clamp(Math.asin(dir.y), -0.6, 0.6);
    focal = focalT = 23;
    stage.freeCamera = true;
    if (d.model) d.model.visible = false;
    html.classList.add('is-shooting');
    root.hidden = false;
    renderTexts();
    layout();
    closeReview();
    updateHud();
    play('ui-tick');
    requestAnimationFrame(() => root.classList.add('is-open'));
    $('[data-act="shoot"]').focus({ preventScroll: true });
  }

  function exit(): void {
    if (!active) return;
    active = false;
    keys.clear();
    root.classList.remove('is-open');
    root.hidden = true;
    html.classList.remove('is-shooting');
    if (d.model) d.model.visible = true;
    stage.freeCamera = false;
    stage.resize(); // restores the story's fov and view offset
    d.onExit();
  }

  // ── Per-frame: aim, zoom and walk ──────────────────────
  const fwd = new THREE.Vector3(), right = new THREE.Vector3();
  let hudTimer = 0;
  stage.onFrame((dt) => {
    if (!active) return;
    const k = REDUCED_MOTION ? 1 : 1 - Math.exp(-14 * dt);
    yaw += (yawT - yaw) * k;
    pitch += (pitchT - pitch) * k;
    const fOld = focal;
    focal += (focalT - focal) * (REDUCED_MOTION ? 1 : 1 - Math.exp(-10 * dt));
    if (Math.abs(focal - fOld) > 1e-3) applyProjection();
    // walk
    const mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const mz = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    if (mx || mz) {
      fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      right.set(Math.cos(yaw), 0, -Math.sin(yaw));
      pos.addScaledVector(fwd, mz * 1.4 * dt).addScaledVector(right, mx * 1.4 * dt);
      clampPos();
    }
    cam.position.copy(pos);
    euler.set(pitch, yaw, 0);
    cam.quaternion.setFromEuler(euler);
    hudTimer -= dt;
    if (hudTimer <= 0) {
      updateHud();
      hudTimer = 0.1;
    }
  });

  function clampPos(): void {
    pos.x = clamp(pos.x, -ROOM.width / 2 + MARGIN, ROOM.width / 2 - MARGIN);
    pos.z = clamp(pos.z, -ROOM.depth / 2 + MARGIN, ROOM.depth / 2 - MARGIN);
  }

  function zoomBy(factor: number): void {
    focalT = clamp(focalT * factor, FOCAL_MIN, FOCAL_MAX);
  }

  // ── Pointer: drag to aim, pinch to zoom, tap to focus ──
  const pointers = new Map<number, { x: number; y: number }>();
  let dragStart: { x: number; y: number; moved: boolean } | null = null;
  let pinchDist = 0;
  scr.addEventListener('pointerdown', (e) => {
    if (reviewIndex >= 0) return;
    scr.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) dragStart = { x: e.clientX, y: e.clientY, moved: false };
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  scr.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0) zoomBy(dist / pinchDist);
      pinchDist = dist;
      if (dragStart) dragStart.moved = true;
      return;
    }
    if (dragStart && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 5) dragStart.moved = true;
    // Grab-the-world: the image follows the finger. Slower when zoomed in.
    const radPerPx = screenFov(focal) / screen.h;
    yawT += dx * radPerPx;
    pitchT = clamp(pitchT + dy * radPerPx, -1.2, 1.2);
  });
  const up = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0 && dragStart && !dragStart.moved && e.type === 'pointerup') focusAt(e.clientX, e.clientY);
    if (pointers.size === 0) dragStart = null;
    pinchDist = 0;
  };
  scr.addEventListener('pointerup', up);
  scr.addEventListener('pointercancel', up);
  root.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (reviewIndex >= 0) return;
      zoomBy(Math.exp(-e.deltaY * 0.0015));
    },
    { passive: false },
  );

  function focusAt(x: number, y: number): void {
    const fx = clamp(x - screen.x, 30, screen.w - 30);
    const fy = clamp(y - screen.y, 30, screen.h - 30);
    af.style.left = `${fx}px`;
    af.style.top = `${fy}px`;
    af.classList.remove('is-locked');
    void af.offsetWidth;
    af.classList.add('is-locked');
    play('ui-tick');
  }

  // ── Shutter ────────────────────────────────────────────
  let busy = false;
  function shoot(): void {
    if (busy || !active) return;
    busy = true;
    try {
      af.classList.remove('is-locked');
      void af.offsetWidth;
      af.classList.add('is-locked');
      // Flash: fired at the moment of capture when it's dark (auto).
      const useFlash = flashAuto && d.dawn() < 0.45;
      if (useFlash) d.flashAt(cam.position.clone().add(new THREE.Vector3(0, 0.08, 0)), 11);
      // Render this exact frame and copy the screen area out of the canvas.
      stage.renderer.render(stage.scene, cam);
      const canvas = stage.renderer.domElement;
      const cb = canvasBox();
      const s = canvas.width / cb.w;
      const sw = Math.round(screen.w * s), sh = Math.round(screen.h * s);
      const scale = Math.min(1, 2400 / Math.max(sw, sh));
      const out = document.createElement('canvas');
      out.width = Math.round(sw * scale);
      out.height = Math.round(sh * scale);
      out.getContext('2d')!.drawImage(canvas, Math.round((screen.x - cb.x) * s), Math.round((screen.y - cb.y) * s), sw, sh, 0, 0, out.width, out.height);
      // toDataURL is synchronous: toBlob's callback was sometimes delayed by
      // seconds while the 3D view kept rendering, which swallowed later shots.
      const url = out.toDataURL('image/jpeg', 0.92);
      play('shutter');
      blackout.classList.remove('is-on');
      void blackout.offsetWidth;
      blackout.classList.add('is-on');
      shots.push({ url, focal: Math.round(focal), time: new Date() });
      // a quick preview flies towards the playback button
      fly.src = url;
      fly.classList.remove('is-on');
      void fly.offsetWidth;
      fly.classList.add('is-on');
      updateHud();
    } finally {
      busy = false;
    }
  }

  // ── Playback ───────────────────────────────────────────
  function openReview(i = shots.length - 1): void {
    reviewIndex = Math.max(0, i);
    review.hidden = false;
    root.classList.add('is-review');
    showShot();
    $('[data-act="back"]').focus({ preventScroll: true });
  }
  function closeReview(): void {
    reviewIndex = -1;
    review.hidden = true;
    root.classList.remove('is-review');
  }
  function showShot(): void {
    const has = shots.length > 0;
    review.classList.toggle('is-empty', !has);
    if (!has) {
      reviewImg.removeAttribute('src');
      $('.vf__rcount').textContent = '';
      return;
    }
    reviewIndex = clamp(reviewIndex, 0, shots.length - 1);
    const shot = shots[reviewIndex];
    reviewImg.src = shot.url;
    reviewImg.alt = `${t().ui.photoCount} ${reviewIndex + 1}`;
    $('.vf__rcount').textContent = `${reviewIndex + 1}/${shots.length} · ${shot.focal}mm`;
    const save = $<HTMLAnchorElement>('.vf__save');
    save.href = shot.url;
    const n = String(reviewIndex + 1).padStart(3, '0');
    save.download = `keremkaratas-room-${n}.jpg`;
  }
  function deleteShot(): void {
    if (reviewIndex < 0 || !shots.length) return;
    shots.splice(reviewIndex, 1);
    showShot();
    updateHud();
  }

  // ── Buttons and keys ───────────────────────────────────
  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!el) return;
    switch (el.dataset.act) {
      case 'shoot':
        if (reviewIndex >= 0) closeReview();
        shoot();
        break;
      case 'zoomin':
        zoomBy(1.35);
        break;
      case 'zoomout':
        zoomBy(1 / 1.35);
        break;
      case 'play':
        if (reviewIndex >= 0) closeReview();
        else openReview();
        break;
      case 'flash':
        flashAuto = !flashAuto;
        renderTexts();
        updateHud();
        break;
      case 'grid':
        grid = !grid;
        updateHud();
        break;
      case 'prev':
        reviewIndex--;
        if (reviewIndex < 0) reviewIndex = shots.length - 1;
        showShot();
        break;
      case 'next':
        reviewIndex = (reviewIndex + 1) % Math.max(1, shots.length);
        showShot();
        break;
      case 'delete':
        deleteShot();
        break;
      case 'back':
        closeReview();
        break;
      case 'exit':
        exit();
        break;
    }
  });

  // Capture phase, so the room's own Esc (step back) doesn't also fire.
  window.addEventListener(
    'keydown',
    (e) => {
      if (!active) return;
      const k = e.key.toLowerCase();
      const onButton = (e.target as HTMLElement)?.closest?.('button, a');
      if (k === 'escape') {
        if (reviewIndex >= 0) closeReview();
        else exit();
      } else if ((k === ' ' || k === 'enter') && !onButton) {
        if (reviewIndex < 0) shoot();
      } else if (reviewIndex >= 0 && (k === 'arrowleft' || k === 'arrowright')) {
        reviewIndex += k === 'arrowleft' ? -1 : 1;
        if (reviewIndex < 0) reviewIndex = shots.length - 1;
        if (reviewIndex >= shots.length) reviewIndex = 0;
        showShot();
      } else if (k === '+' || k === '=') zoomBy(1.2);
      else if (k === '-' || k === '_') zoomBy(1 / 1.2);
      else if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) keys.add(k);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());
  // After the stage's own resize (registered earlier), put our projection back.
  window.addEventListener('resize', () => active && layout());

  return {
    enter,
    exit,
    get active() {
      return active;
    },
  };
}
