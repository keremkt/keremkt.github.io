import * as THREE from 'three';
import type { Stage } from './scene/stage';
import { ROOM } from './scene/layout';
import { IS_TOUCH, REDUCED_MOTION } from './scene/renderer';
import { t } from './i18n';

/**
 * "Pick it up": first-person mode for objects you hold (camera, drumsticks,
 * racket). The story camera stops; the tool drives the view and receives
 * pointer, wheel and key input through a transparent layer over the canvas.
 * A small bar shows the tool's name, status, accessible buttons and a hint.
 */

export interface ToolButton {
  act: string;
  label: string;
  /** Short visible text (an icon or word); `label` is the accessible name. */
  text: string;
  primary?: boolean;
}

export interface HoldTool {
  id: string;
  title(): string;
  hint(): string;
  buttons(): ToolButton[];
  enter(ctx: HoldContext): void;
  exit(): void;
  update(dt: number): void;
  pointerDown?(e: PointerEvent): void;
  pointerMove?(e: PointerEvent): void;
  pointerUp?(e: PointerEvent): void;
  wheel?(e: WheelEvent): void;
  /** Return true if the key was used. */
  key?(e: KeyboardEvent, down: boolean): boolean;
  action?(act: string): void;
  /** Press-and-hold on a bar button (pointer down / up). Return true to skip the click action. */
  press?(act: string, down: boolean): boolean;
  /** The pointer left the play area (e.g. went to the bar). */
  pointerLeave?(): void;
}

export interface HoldContext {
  stage: Stage;
  camera: THREE.PerspectiveCamera;
  /** Parented to the camera: things held in front of the eyes go here. */
  hand: THREE.Group;
  /** A soft light that moves with the hands, so held things are visible at night. */
  handLight: THREE.PointLight;
  layer: HTMLElement;
  setStatus(text: string): void;
  refreshBar(): void;
  /** Normalised device coordinates of a pointer event over the canvas. */
  ndc(e: { clientX: number; clientY: number }): THREE.Vector2;
  raycaster(e: { clientX: number; clientY: number }): THREE.Raycaster;
}

/** A standing person: position, yaw, pitch, damped; optional walking. */
export class Eye {
  pos = new THREE.Vector3();
  yaw = 0;
  pitch = 0;
  yawT = 0;
  pitchT = 0;
  minPitch = -1.2;
  maxPitch = 1.2;
  private euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private keys = new Set<string>();

  fromCamera(cam: THREE.Camera, eyeHeight?: number): void {
    cam.getWorldPosition(this.pos);
    const dir = cam.getWorldDirection(new THREE.Vector3());
    this.yaw = this.yawT = Math.atan2(-dir.x, -dir.z);
    this.pitch = this.pitchT = THREE.MathUtils.clamp(Math.asin(dir.y), this.minPitch, this.maxPitch);
    if (eyeHeight !== undefined) this.pos.y = eyeHeight;
  }
  lookAt(target: THREE.Vector3): void {
    const d = target.clone().sub(this.pos).normalize();
    this.yaw = this.yawT = Math.atan2(-d.x, -d.z);
    this.pitch = this.pitchT = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
  }
  /** Grab-the-world drag; `radPerPx` sets the sensitivity. */
  drag(dx: number, dy: number, radPerPx: number): void {
    this.yawT += dx * radPerPx;
    this.pitchT = THREE.MathUtils.clamp(this.pitchT + dy * radPerPx, this.minPitch, this.maxPitch);
  }
  key(e: KeyboardEvent, down: boolean): boolean {
    const k = e.key.toLowerCase();
    if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) return false;
    if (down) this.keys.add(k);
    else this.keys.delete(k);
    return true;
  }
  clearKeys(): void {
    this.keys.clear();
  }
  update(dt: number, cam: THREE.Camera, walk = true): void {
    const k = REDUCED_MOTION ? 1 : 1 - Math.exp(-14 * dt);
    this.yaw += (this.yawT - this.yaw) * k;
    this.pitch += (this.pitchT - this.pitch) * k;
    if (walk) {
      const has = (a: string, b: string) => this.keys.has(a) || this.keys.has(b);
      const mx = (has('d', 'arrowright') ? 1 : 0) - (has('a', 'arrowleft') ? 1 : 0);
      const mz = (has('w', 'arrowup') ? 1 : 0) - (has('s', 'arrowdown') ? 1 : 0);
      if (mx || mz) {
        const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const r = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.pos.addScaledVector(f, mz * 1.4 * dt).addScaledVector(r, mx * 1.4 * dt);
      }
      const m = 0.4;
      this.pos.x = THREE.MathUtils.clamp(this.pos.x, -ROOM.width / 2 + m, ROOM.width / 2 - m);
      this.pos.z = THREE.MathUtils.clamp(this.pos.z, -ROOM.depth / 2 + m, ROOM.depth / 2 - m);
    }
    cam.position.copy(this.pos);
    this.euler.set(this.pitch, this.yaw, 0);
    cam.quaternion.setFromEuler(this.euler);
  }
}

export interface HoldManager {
  start(tool: HoldTool): void;
  stop(): void;
  readonly active: HoldTool | null;
}

export function setupHold(stage: Stage, onStop: (tool: HoldTool) => void): HoldManager {
  const cam = stage.camera;
  const html = document.documentElement;
  // The camera must be in the scene for things parented to it to render.
  if (!cam.parent) stage.scene.add(cam);
  const hand = new THREE.Group();
  hand.name = 'hand';
  cam.add(hand);
  // Always present (adding a light later would recompile every shader).
  const handLight = new THREE.PointLight(0xffe4c4, 0, 1.6, 2);
  handLight.position.set(0.15, 0.25, 0.1);
  cam.add(handLight);

  let tool: HoldTool | null = null;

  // ── DOM ────────────────────────────────────────────────
  const root = document.createElement('div');
  root.className = 'hold';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.innerHTML = `
    <div class="hold__layer"></div>
    <button type="button" class="hold__exit"></button>
    <div class="hold__bar">
      <p class="hold__title"></p>
      <p class="hold__status" aria-live="polite"></p>
      <div class="hold__buttons"></div>
    </div>
    <p class="hold__hint"></p>`;
  document.body.appendChild(root);
  const layer = root.querySelector<HTMLElement>('.hold__layer')!;
  const exitBtn = root.querySelector<HTMLButtonElement>('.hold__exit')!;
  const titleEl = root.querySelector<HTMLElement>('.hold__title')!;
  const statusEl = root.querySelector<HTMLElement>('.hold__status')!;
  const buttonsEl = root.querySelector<HTMLElement>('.hold__buttons')!;
  const hintEl = root.querySelector<HTMLElement>('.hold__hint')!;

  const ray = new THREE.Raycaster();
  const ndcV = new THREE.Vector2();
  const ctx: HoldContext = {
    stage,
    camera: cam,
    hand,
    handLight,
    layer,
    setStatus: (text) => (statusEl.textContent = text),
    refreshBar: () => renderBar(),
    ndc(e) {
      const r = stage.renderer.domElement.getBoundingClientRect();
      return ndcV.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    },
    raycaster(e) {
      cam.updateMatrixWorld();
      ray.setFromCamera(ctx.ndc(e), cam);
      return ray;
    },
  };

  function renderBar(): void {
    if (!tool) return;
    const u = t().ui;
    root.setAttribute('aria-label', tool.title());
    titleEl.textContent = tool.title();
    const put = tool.id === 'camera' ? u.putDown : u.putBack;
    exitBtn.textContent = `✕  ${put}`;
    exitBtn.setAttribute('aria-label', put);
    hintEl.textContent = tool.hint();
    buttonsEl.innerHTML = '';
    for (const b of tool.buttons()) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `hold__btn${b.primary ? ' hold__btn--primary' : ''}`;
      el.dataset.act = b.act;
      el.textContent = b.text;
      el.setAttribute('aria-label', b.label);
      el.title = b.label;
      buttonsEl.appendChild(el);
    }
  }
  // Buttons can be held down (e.g. a brake); a held press skips the click.
  let held: string | null = null;
  let skipClick = false;
  buttonsEl.addEventListener('pointerdown', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (!el || !tool?.press) return;
    if (tool.press(el.dataset.act!, true)) {
      held = el.dataset.act!;
      skipClick = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-held');
    }
  });
  const release = (e: Event) => {
    if (!held || !tool) return;
    tool.press?.(held, false);
    held = null;
    (e.target as HTMLElement).closest?.('[data-act]')?.classList.remove('is-held');
  };
  buttonsEl.addEventListener('pointerup', release);
  buttonsEl.addEventListener('pointercancel', release);
  buttonsEl.addEventListener('lostpointercapture', release);
  buttonsEl.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
    if (skipClick) {
      skipClick = false;
      return;
    }
    if (el && tool) tool.action?.(el.dataset.act!);
  });
  exitBtn.addEventListener('click', () => stop());

  // ── Input ──────────────────────────────────────────────
  layer.addEventListener('pointerdown', (e) => {
    if (!tool) return;
    layer.setPointerCapture(e.pointerId);
    tool.pointerDown?.(e);
  });
  layer.addEventListener('pointermove', (e) => tool?.pointerMove?.(e));
  layer.addEventListener('pointerup', (e) => tool?.pointerUp?.(e));
  layer.addEventListener('pointercancel', (e) => tool?.pointerUp?.(e));
  layer.addEventListener('pointerleave', () => tool?.pointerLeave?.());
  root.addEventListener(
    'wheel',
    (e) => {
      if (!tool) return;
      e.preventDefault();
      tool.wheel?.(e);
    },
    { passive: false },
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (!tool) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        // a tool may use Esc first (e.g. leave playback)
        if (!tool.key?.(e, true)) stop();
        return;
      }
      const onButton = (e.target as HTMLElement)?.closest?.('button, a, input');
      if (onButton && (e.key === ' ' || e.key === 'Enter')) return;
      if (tool.key?.(e, true)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  window.addEventListener('keyup', (e) => tool?.key?.(e, false));

  stage.onFrame((dt) => {
    if (tool) tool.update(dt);
  });

  function start(next: HoldTool): void {
    if (tool) stop();
    tool = next;
    stage.freeCamera = true;
    stage.camera.clearViewOffset();
    stage.camera.updateProjectionMatrix();
    html.classList.add('is-holding');
    root.hidden = false;
    root.dataset.tool = next.id;
    statusEl.textContent = '';
    next.enter(ctx);
    renderBar();
    requestAnimationFrame(() => root.classList.add('is-open'));
    exitBtn.focus({ preventScroll: true });
    if (IS_TOUCH) root.classList.add('is-touch');
  }

  function stop(): void {
    if (!tool) return;
    const was = tool;
    tool = null;
    was.exit();
    handLight.intensity = 0;
    handLight.position.set(0.15, 0.25, 0.1);
    root.classList.remove('is-open');
    root.hidden = true;
    html.classList.remove('is-holding');
    stage.resize();
    stage.easeFromCurrent();
    stage.freeCamera = false;
    onStop(was);
  }

  return {
    start,
    stop,
    get active() {
      return tool;
    },
  };
}

/** Move an object to a new parent and remember where it came from. */
export class Borrowed {
  private parent: THREE.Object3D | null = null;
  private matrix = new THREE.Matrix4();
  constructor(readonly obj: THREE.Object3D) {}
  take(to: THREE.Object3D): void {
    this.parent = this.obj.parent;
    this.matrix.copy(this.obj.matrix);
    to.add(this.obj);
  }
  giveBack(): void {
    if (!this.parent) return;
    this.parent.add(this.obj);
    this.obj.matrix.copy(this.matrix);
    this.obj.matrix.decompose(this.obj.position, this.obj.quaternion, this.obj.scale);
    this.parent = null;
  }
}
