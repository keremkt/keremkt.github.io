import * as THREE from 'three';
import { Borrowed, type HoldContext, type HoldTool, type ToolButton } from '../hold';
import { REDUCED_MOTION } from '../scene/renderer';
import { playBall } from '../audio';
import { t } from '../i18n';

/**
 * Keepy-uppy with the tennis racket. You stand in the open middle of the
 * room; the racket follows the pointer in a vertical plane in front of you
 * (strings up, tilted a little towards you) and the ball bounces on it.
 * Moving sideways tilts the face, so you can steer the ball.
 * Keyboard: arrows move the racket, Space serves.
 */

const R = 0.034; // ball radius
const G = -9.81 * 0.62; // a little slower than real, so it is playable
const HALF_W = 0.95; // play area half width
const BEST_KEY = 'kk-keepy-best';

export function createRacketTool(racket: THREE.Object3D): HoldTool {
  let ctx: HoldContext;
  const borrowed = new Borrowed(racket);
  const rig = new THREE.Group(); // play plane: x right, y up (world height), z towards the player
  const holder = new THREE.Group(); // the racket's pose in the plane
  rig.add(holder);

  // ── Ball ───────────────────────────────────────────────
  const tex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#cfdc3c';
    g.fillRect(0, 0, 256, 128);
    // felt
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,200' : '120,130,20'},${Math.random() * 0.18})`;
      g.fillRect(Math.random() * 256, Math.random() * 128, 1.5, 1.5);
    }
    // the curved seam
    g.strokeStyle = 'rgba(250,250,240,0.95)';
    g.lineWidth = 5;
    g.beginPath();
    for (let x = 0; x <= 256; x += 2) {
      const y = 64 + Math.sin((x / 256) * Math.PI * 2) * 34;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  })();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  ball.castShadow = true;
  rig.add(ball);
  // soft contact shadow on the floor (the real shadow map may be off on slow devices)
  const blob = new THREE.Mesh(
    new THREE.CircleGeometry(R * 1.3, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }),
  );
  blob.rotation.x = -Math.PI / 2;
  rig.add(blob);

  // ── State ──────────────────────────────────────────────
  const bp = new THREE.Vector2(0, 1.3); // ball position (x, height)
  const bv = new THREE.Vector2();
  const rp = new THREE.Vector2(0, 0.9); // racket centre
  const rTarget = new THREE.Vector2(0, 0.9);
  const rv = new THREE.Vector2();
  let tilt = 0;
  let spin = 0;
  let count = 0;
  let best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  let cooldown = 0;
  let resting = false;
  let serveIn = 0;
  const keys = new Set<string>();

  function status(extra = ''): void {
    const u = t().ui;
    ctx.setStatus(`${u.bounces}: ${count} · ${u.best}: ${best}${extra ? ` · ${extra}` : ''}`);
  }

  function serve(): void {
    bp.set(rp.x + 0.02, Math.max(rp.y + 0.55, 1.05));
    bv.set(0, 0.4);
    resting = false;
    count = 0;
    status();
  }

  // Head centre of the racket model (object-local), measured from the model.
  const HEAD = new THREE.Vector3(0, 0.503, -0.09);
  const plane = new THREE.Plane();

  function toPlane(e: { clientX: number; clientY: number }): THREE.Vector2 | null {
    rig.updateMatrixWorld();
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(rig.quaternion);
    plane.setFromNormalAndCoplanarPoint(n, rig.position);
    const p = ctx.raycaster(e).ray.intersectPlane(plane, new THREE.Vector3());
    if (!p) return null;
    rig.worldToLocal(p);
    return new THREE.Vector2(p.x, p.y);
  }

  function step(dt: number): void {
    // racket follows its target quickly
    const prev = rp.clone();
    const k = 1 - Math.exp(-32 * dt);
    rp.x += (rTarget.x - rp.x) * k;
    rp.y += (rTarget.y - rp.y) * k;
    rv.copy(rp).sub(prev).divideScalar(Math.max(dt, 1e-4));
    tilt += (THREE.MathUtils.clamp(-rv.x * 0.07, -0.45, 0.45) - tilt) * (1 - Math.exp(-14 * dt));

    if (resting) return;
    bv.y += G * dt;
    bp.addScaledVector(bv, dt);
    spin += bv.x * dt * 18;
    // side limits (the room)
    if (bp.x < -HALF_W) {
      bp.x = -HALF_W;
      bv.x = Math.abs(bv.x) * 0.6;
    } else if (bp.x > HALF_W) {
      bp.x = HALF_W;
      bv.x = -Math.abs(bv.x) * 0.6;
    }
    // racket face: a segment through rp at angle `tilt`
    const u = new THREE.Vector2(Math.cos(tilt), Math.sin(tilt));
    const n = new THREE.Vector2(-u.y, u.x);
    const rel = bp.clone().sub(rp);
    const along = rel.dot(u);
    const dist = rel.dot(n);
    if (cooldown > 0) cooldown -= dt;
    if (Math.abs(along) < 0.15 && dist < R + 0.012 && dist > -0.06) {
      const vrel = bv.clone().sub(rv);
      const vn = vrel.dot(n);
      if (vn < 0) {
        vrel.addScaledVector(n, -(1 + 0.78) * vn);
        bv.copy(vrel.add(rv));
        // a friendly minimum, so a gentle touch still pops the ball up
        if (bv.y < 2.4) bv.y = 2.4;
        // and a ceiling, so the ball stays in view
        if (bv.y > 3.0) bv.y = 3.0;
        bv.x = THREE.MathUtils.clamp(bv.x, -2.2, 2.2);
        bp.copy(rp).addScaledVector(u, along).addScaledVector(n, R + 0.013);
        if (cooldown <= 0) {
          count++;
          if (count > best) {
            best = count;
            localStorage.setItem(BEST_KEY, String(best));
          }
          status();
          playBall(false, Math.min(1, Math.abs(vn) / 4));
          cooldown = 0.12;
        }
      }
    }
    // floor
    if (bp.y < R) {
      bp.y = R;
      const hard = Math.abs(bv.y);
      if (hard > 0.6) playBall(true, Math.min(1, hard / 5));
      bv.y = -bv.y * 0.62;
      bv.x *= 0.8;
      if (count > 0) {
        status(t().ui.missed);
        count = 0;
        serveIn = 1.6;
      }
      if (Math.abs(bv.y) < 0.35) {
        bv.set(0, 0);
        resting = true;
        if (serveIn <= 0) serveIn = 1.2;
      }
    }
  }

  return {
    id: 'racket',
    title: () => t().ui.racketTitle,
    hint: () => t().ui.racketHint,
    buttons(): ToolButton[] {
      return [{ act: 'serve', text: t().ui.serve, label: t().ui.serve, primary: true }];
    },
    enter(c) {
      ctx = c;
      // stand in the open middle of the room, facing the window wall's side
      const eye = new THREE.Vector3(0.9, 1.45, 1.95);
      const look = new THREE.Vector3(0.9, 0.92, 0.2);
      c.camera.position.copy(eye);
      c.camera.lookAt(look);
      c.camera.fov = c.camera.aspect < 1 ? 74 : 60;
      c.camera.updateProjectionMatrix();
      rig.position.set(0.9, 0, 0.2);
      rig.rotation.set(0, 0, 0);
      c.stage.scene.add(rig);
      // the light that follows the hands sits over the play area
      c.handLight.position.set(0, 0.35, -1.3);
      // strings up, handle towards you, tilted so you see the strings
      const inner = new THREE.Group();
      holder.add(inner);
      borrowed.take(inner);
      racket.position.copy(HEAD).multiplyScalar(-1);
      racket.rotation.set(0, 0, 0);
      inner.rotation.set(-Math.PI / 2 + 0.42, 0, 0);
      holder.userData.inner = inner;
      rp.set(0, 0.9);
      rTarget.copy(rp);
      count = 0;
      serveIn = 0;
      status();
      serve();
    },
    exit() {
      const inner = holder.userData.inner as THREE.Group | undefined;
      borrowed.giveBack();
      inner?.removeFromParent();
      rig.removeFromParent();
      keys.clear();
    },
    update(dt) {
      const el = ctx.stage.renderer.domElement;
      ctx.camera.aspect = el.clientWidth / el.clientHeight;
      ctx.camera.updateProjectionMatrix();
      ctx.handLight.intensity = 1.1;
      // keyboard control
      const kx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
      const ky = (keys.has('arrowup') || keys.has('w') ? 1 : 0) - (keys.has('arrowdown') || keys.has('s') ? 1 : 0);
      if (kx || ky) {
        rTarget.x = THREE.MathUtils.clamp(rTarget.x + kx * 1.6 * dt, -HALF_W, HALF_W);
        rTarget.y = THREE.MathUtils.clamp(rTarget.y + ky * 1.6 * dt, 0.15, 1.05);
      }
      // fixed sub-steps for a stable bounce
      const n = Math.min(8, Math.ceil(dt / 0.004));
      for (let i = 0; i < n; i++) step(Math.min(dt, 0.05) / n);
      if (serveIn > 0) {
        serveIn -= dt;
        if (serveIn <= 0 && resting) serve();
      }
      holder.position.set(rp.x, rp.y, 0);
      holder.rotation.set(0, 0, tilt);
      ball.position.set(bp.x, bp.y, 0);
      if (!REDUCED_MOTION) ball.rotation.z = -spin;
      blob.position.set(bp.x, 0.002, 0);
      const h = Math.max(0, bp.y - R);
      blob.scale.setScalar(1 + h * 1.4);
      (blob.material as THREE.MeshBasicMaterial).opacity = 0.35 / (1 + h * 3);
    },
    pointerDown(e) {
      const p = toPlane(e);
      if (p) rTarget.set(THREE.MathUtils.clamp(p.x, -HALF_W, HALF_W), THREE.MathUtils.clamp(p.y, 0.15, 1.05));
      if (resting) serve();
    },
    pointerMove(e) {
      const p = toPlane(e);
      if (!p) return;
      rTarget.set(THREE.MathUtils.clamp(p.x, -HALF_W, HALF_W), THREE.MathUtils.clamp(p.y, 0.15, 1.05));
      ctx.layer.style.cursor = 'none';
    },
    key(e, down) {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        if (down) keys.add(k);
        else keys.delete(k);
        return true;
      }
      if (down && (k === ' ' || k === 'enter')) {
        serve();
        return true;
      }
      return false;
    },
    action(act) {
      if (act === 'serve') serve();
    },
  };
}
