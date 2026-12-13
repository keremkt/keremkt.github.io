import * as THREE from 'three';
import { createRenderer, IS_SMALL, REDUCED_MOTION } from './renderer';
import { CameraPath, easeScroll, LAST_STOP, FINALE_END } from './camera-path';

/**
 * Owns renderer, scene and camera. The camera follows the scroll position
 * along the camera path with damping, plus a small "look around" offset
 * from dragging and an optional override (zoom / debug).
 */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly path = new CameraPath();

  /** Raw scroll position in stops (set every frame from main). */
  scrollTarget = 0;
  /** Damped scroll position. */
  scrollCurrent = 0;

  /** Look-around offset (radians), target and damped value. */
  lookTarget = new THREE.Vector2();
  private look = new THREE.Vector2();

  /** When set, the camera blends towards this pose (zoom). */
  override: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private overrideBlend = 0;
  /** Smoothed override pose, so switching between two close-ups glides. */
  private ovPos = new THREE.Vector3();
  private ovTarget = new THREE.Vector3();
  /** Glide back from a pose set by someone else (e.g. after holding an object). */
  private handoff = 0;
  private handPos = new THREE.Vector3();
  private handQuat = new THREE.Quaternion();

  /** Debug: free camera driven by OrbitControls. */
  freeCamera = false;

  private pathPos = new THREE.Vector3();
  private pathTarget = new THREE.Vector3();
  private camTarget = new THREE.Vector3();
  private tmp = new THREE.Vector3();
  private tmpDir = new THREE.Vector3();
  private timer = new THREE.Timer();
  private frameHooks: ((dt: number, t: number) => void)[] = [];
  private viewShift = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = createRenderer(canvas);
    this.scene.background = new THREE.Color(0x0d0c0b);
    this.camera = new THREE.PerspectiveCamera(this.fovFor(window.innerWidth / window.innerHeight), window.innerWidth / window.innerHeight, 0.05, 60);
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private fovFor(aspect: number): number {
    // Wider vertical FOV on portrait screens so objects still fit.
    return aspect < 0.8 ? 62 : aspect < 1.2 ? 54 : 46;
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = this.fovFor(w / h);
    // The document box covers the left side on wide screens and the bottom
    // on narrow ones; shift the projection so the subject sits in the
    // free part of the screen.
    if (w >= 900) this.viewShift = { x: -0.16, y: 0 };
    else this.viewShift = { x: 0, y: IS_SMALL || w < 700 ? 0.17 : 0.1 };
    this.applyViewShift(1);
    this.camera.updateProjectionMatrix();
  }

  /** k = 1 full shift (story), 0 = centred (zoom / finale). */
  private applyViewShift(k: number): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.setViewOffset(w, h, this.viewShift.x * w * k, this.viewShift.y * h * k, w, h);
  }

  onFrame(fn: (dt: number, t: number) => void): void {
    this.frameHooks.push(fn);
  }

  /** Eased scroll position used for the camera and lighting. */
  get progress(): number {
    return easeScroll(this.scrollCurrent);
  }

  /** Jump without damping (used on load / reduced motion). */
  snap(): void {
    this.scrollCurrent = this.scrollTarget;
  }

  /** While true (loading screen up), frames are not drawn: saves main-thread time. */
  paused = false;

  start(): void {
    this.renderer.setAnimationLoop(() => {
      if (!this.paused) this.tick();
    });
  }

  private tick(): void {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.1);
    const t = this.timer.getElapsed();

    // Damped follow of the scroll position.
    const k = REDUCED_MOTION ? 30 : 3.2;
    this.scrollCurrent += (this.scrollTarget - this.scrollCurrent) * (1 - Math.exp(-k * dt));
    if (Math.abs(this.scrollTarget - this.scrollCurrent) < 1e-4) this.scrollCurrent = this.scrollTarget;

    if (!this.freeCamera) {
      const p = this.progress;
      this.path.evaluate(p, this.pathPos, this.pathTarget);
      // Portrait screens: the room seen from above is wider than the view,
      // so the finale camera rises higher.
      if (p > LAST_STOP && this.camera.aspect < 1) {
        const f = THREE.MathUtils.smoothstep(p, LAST_STOP + 0.4, FINALE_END);
        const lift = THREE.MathUtils.clamp(0.64 / this.camera.aspect, 1, 1.7);
        this.pathPos.y *= 1 + (lift - 1) * f;
      }

      // Look around: rotate the view direction by a small yaw/pitch.
      this.look.lerp(this.lookTarget, 1 - Math.exp(-6 * dt));
      this.tmpDir.subVectors(this.pathTarget, this.pathPos);
      const dist = this.tmpDir.length();
      this.tmpDir.normalize();
      const yaw = this.look.x;
      const pitch = this.look.y;
      this.tmpDir.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
      const right = this.tmp.crossVectors(this.tmpDir, THREE.Object3D.DEFAULT_UP).normalize();
      this.tmpDir.applyAxisAngle(right, pitch);
      this.pathTarget.copy(this.pathPos).addScaledVector(this.tmpDir, dist);

      // Zoom override.
      const want = this.override ? 1 : 0;
      this.overrideBlend += (want - this.overrideBlend) * (1 - Math.exp(-(REDUCED_MOTION ? 40 : 3.5) * dt));
      if (Math.abs(want - this.overrideBlend) < 1e-3) this.overrideBlend = want;
      if (this.override) {
        if (this.overrideBlend < 0.02) {
          this.ovPos.copy(this.override.pos);
          this.ovTarget.copy(this.override.target);
        } else {
          const kk = 1 - Math.exp(-(REDUCED_MOTION ? 40 : 4) * dt);
          this.ovPos.lerp(this.override.pos, kk);
          this.ovTarget.lerp(this.override.target, kk);
        }
      }
      if (this.override && this.overrideBlend > 0) {
        const b = this.overrideBlend;
        this.pathPos.lerp(this.ovPos, b);
        this.pathTarget.lerp(this.ovTarget, b);
      }

      // Centre the subject during zoom. In the finale the shift stays, so the
      // room seen from above sits beside the last document, not under it.
      const shift = 1 - this.overrideBlend;
      this.applyViewShift(shift);

      this.camera.position.copy(this.pathPos);
      this.camTarget.copy(this.pathTarget);
      this.camera.lookAt(this.camTarget);
      if (this.handoff > 0) {
        this.handoff = REDUCED_MOTION ? 0 : Math.max(0, this.handoff - dt / 0.7);
        const e = 1 - THREE.MathUtils.smoothstep(this.handoff, 0, 1);
        this.camera.position.lerpVectors(this.handPos, this.pathPos, e);
        this.camera.quaternion.slerpQuaternions(this.handQuat, this.camera.quaternion.clone(), e);
      }
    }

    for (const fn of this.frameHooks) fn(dt, t);
    this.renderer.render(this.scene, this.camera);
  }

  /** Glide from wherever the camera is now back to the story camera. */
  easeFromCurrent(): void {
    this.handPos.copy(this.camera.position);
    this.handQuat.copy(this.camera.quaternion);
    this.handoff = 1;
  }

  get zoomBlend(): number {
    return this.overrideBlend;
  }
}
