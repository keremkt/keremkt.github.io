import * as THREE from 'three';
import { Borrowed, type HoldContext, type HoldTool, type ToolButton } from '../hold';
import { IS_TOUCH, REDUCED_MOTION } from '../scene/renderer';
import { play, playGust, playVario } from '../audio';
import { t } from '../i18n';

/**
 * Ground handling: the wing comes down from the ceiling and flies over your
 * head in the middle of the room, with the wind coming in through the
 * window. Gusts push it to one side; the brakes (mouse left/right, A/D,
 * or holding one side of a touch screen) steer it back overhead. Keep it
 * steady long enough and your feet leave the floor, and the vario sings.
 *
 * Model: a pendulum on the lines. θ = bank (sideways), φ = how far it has
 * fallen back downwind. Overhead is unstable, like the real thing.
 */

const L = 2.2; // hands → canopy centre (much shorter than real lines: it's a room)
const EYE = new THREE.Vector3(-3.0, 1.6, 0);
const HANDS = new THREE.Vector3(-2.45, 1.05, 0);
const BEST_KEY = 'kk-wing-best';

type Phase = 'rising' | 'flying' | 'falling' | 'down';
/** φ with the canopy lying on the floor downwind, and flying (about 45° up in front of you). */
const FLOOR = 1.95;
const FLY = 0.78;

export function createWingTool(wing: THREE.Object3D): HoldTool {
  let ctx: HoldContext;
  const borrowed = new Borrowed(wing);
  // yaw: local +z (downwind / trailing edge) → world +x, away from the window
  const yawG = new THREE.Group();
  yawG.rotation.y = Math.PI / 2;
  const pitchG = new THREE.Group();
  const rollG = new THREE.Group();
  yawG.add(pitchG);
  pitchG.add(rollG);
  const holder = new THREE.Group();
  holder.position.y = L;
  rollG.add(holder);

  // the cords that hang it from the ceiling hooks
  const ceilingCords = wing.children.filter((c) => {
    if (!(c as THREE.LineSegments).isLineSegments) return false;
    const g = (c as THREE.LineSegments).geometry;
    g.computeBoundingBox();
    return g.boundingBox!.max.y > 0.3;
  });

  // risers from the carabiners to the hands, and brake lines
  const lineMat = new THREE.LineBasicMaterial({ color: 0x2b2b2b, transparent: true, opacity: 0.85 });
  const brakeMat = new THREE.LineBasicMaterial({ color: 0xd8432a });
  const risers = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
  const brakes = new THREE.LineSegments(new THREE.BufferGeometry(), brakeMat);
  risers.frustumCulled = brakes.frustumCulled = false;
  const riserPos = new Float32Array(12);
  const brakePos = new Float32Array(12);
  risers.geometry.setAttribute('position', new THREE.BufferAttribute(riserPos, 3));
  brakes.geometry.setAttribute('position', new THREE.BufferAttribute(brakePos, 3));
  const CARABINER = [new THREE.Vector3(-0.3, -0.86, 0.1), new THREE.Vector3(0.3, -0.86, 0.1)];
  const TRAILING = [new THREE.Vector3(-1.0, -0.2, 0.3), new THREE.Vector3(1.0, -0.2, 0.3)];

  // ── State ──────────────────────────────────────────────
  let phase: Phase = 'down';
  let theta = 0, omega = 0;
  let phi = FLOOR, phiV = 0;
  let spread = 0.6; // canopy span scale while inflating / collapsing
  let tRise = 0;
  let aloft = 0;
  let best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  let stable = 0;
  let lift = 0;
  let nextBeep = 0;
  let time = 0;
  // wind: smooth wander + gust events
  const phases = [Math.random() * 9, Math.random() * 9, Math.random() * 9];
  let gustF = 0, gustDecay = 0, nextGust = 2.5;
  // input
  let u = 0; // −1 left … +1 right
  let pointerU = 0;
  let pointerActive = false;
  const keys = new Set<string>();
  let touchHold = 0;
  let lastStatus = '';
  const look = new THREE.Vector3();

  function status(): void {
    const ui = t().ui;
    let s: string;
    if (phase === 'down') s = ui.collapsed;
    else s = `${ui.aloft}: ${aloft.toFixed(1)} s · ${ui.best}: ${best.toFixed(1)} s${lift > 0.12 ? ` · ${ui.feetOff}` : ''}`;
    if (s !== lastStatus) {
      lastStatus = s;
      ctx.setStatus(s);
    }
  }

  function inflate(): void {
    if (phase === 'rising' || phase === 'flying') return;
    phase = 'rising';
    tRise = 0;
    theta = (Math.random() - 0.5) * 0.1;
    omega = 0;
    phi = FLOOR;
    phiV = 0;
    aloft = 0;
    stable = 0;
    gustF = 0;
    nextGust = 3;
    play('inflate');
    status();
  }

  function collapse(): void {
    phase = 'falling';
    if (aloft > best) {
      best = Math.round(aloft * 10) / 10;
      localStorage.setItem(BEST_KEY, String(best));
    }
    playGust(0.4);
  }

  function step(dt: number): void {
    time += dt;
    // steering input
    const ku = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const want = ku || touchHold || (pointerActive ? pointerU : 0);
    u += (want - u) * (1 - Math.exp(-18 * dt));

    if (phase === 'rising') {
      tRise += dt / (REDUCED_MOTION ? 0.3 : 1.7);
      const e = THREE.MathUtils.smootherstep(Math.min(1, tRise), 0, 1);
      phi = THREE.MathUtils.lerp(FLOOR, FLY, e);
      spread = THREE.MathUtils.lerp(0.6, 1, e);
      theta += u * dt * 0.6;
      if (tRise >= 1) phase = 'flying';
      return;
    }
    if (phase === 'falling') {
      // falls to the side it was leaning, and back
      const side = Math.sign(theta) || 1;
      theta += (side * 1.4 - theta) * (1 - Math.exp(-3 * dt));
      phi += (FLOOR - phi) * (1 - Math.exp(-2.5 * dt));
      spread += (0.55 - spread) * (1 - Math.exp(-3 * dt));
      lift += (0 - lift) * (1 - Math.exp(-4 * dt));
      if (Math.abs(phi - FLOOR) < 0.05) {
        phase = 'down';
        status();
      }
      return;
    }
    if (phase !== 'flying') return;
    aloft += dt;
    // wind: wander plus gusts that get a little stronger the longer you fly
    const level = Math.min(1, 0.45 + aloft / 60);
    const wander = (Math.sin(time * 0.7 + phases[0]) + 0.6 * Math.sin(time * 1.9 + phases[1]) + 0.3 * Math.sin(time * 3.7 + phases[2])) * 0.55;
    nextGust -= dt;
    if (nextGust <= 0) {
      gustF = (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 1.3) * level;
      gustDecay = 0.6 + Math.random() * 0.6;
      nextGust = 1.8 + Math.random() * 2.6;
      playGust(Math.min(1, Math.abs(gustF) / 2.5));
    }
    gustF *= Math.exp(-dt / gustDecay);
    // the brakes must always be able to win against gravity + the worst gust
    const alpha = 2.1 * Math.sin(theta) + (wander * level + gustF) + 4.8 * u - 2.3 * omega;
    omega += alpha * dt;
    theta += omega * dt;
    // banked wings drop back downwind; centred they climb overhead
    const phiT = FLY + 0.45 * Math.abs(theta) + 0.12 * Math.abs(u);
    phiV += ((phiT - phi) * 18 - phiV * 6) * dt;
    phi += phiV * dt;
    spread += (1 - spread) * (1 - Math.exp(-4 * dt));
    if (Math.abs(theta) > 0.95) {
      collapse();
      return;
    }
    // steady → lift you off the floor
    if (Math.abs(theta) < 0.16 && Math.abs(omega) < 0.35) stable += dt;
    else stable = Math.max(0, stable - dt * 2.5);
    const liftT = stable > 3 ? Math.min(0.32, (stable - 3) * 0.12) : 0;
    const before = lift;
    lift += (liftT - lift) * (1 - Math.exp(-2.5 * dt));
    // the vario beeps faster and higher as you climb
    const climb = Math.max(0, (lift - before) / dt) * 4 + Math.min(1, stable / 5) * 0.5;
    nextBeep -= dt;
    if (stable > 0.8 && nextBeep <= 0) {
      playVario(Math.min(1, climb));
      nextBeep = 0.55 - 0.35 * Math.min(1, climb);
    }
  }

  function pose(): void {
    yawG.position.copy(HANDS).add(new THREE.Vector3(0, lift, 0));
    pitchG.rotation.x = phi;
    rollG.rotation.z = theta; // +θ moves the wing to +z, the right of the view
    holder.scale.set(spread, 1, 1);
    // a gentle breathing of the canopy
    holder.position.y = L + (REDUCED_MOTION ? 0 : Math.sin(time * 2.3) * 0.012);
    holder.rotation.x = REDUCED_MOTION ? 0 : Math.sin(time * 1.7) * 0.02;
    yawG.updateMatrixWorld(true);
    // hands: brakes pull a hand down
    // index 0 = right hand (+z), matching the carabiner at local −x
    const hands = [1, -1].map((side) => {
      const pull = Math.max(0, side * u);
      return new THREE.Vector3(HANDS.x + 0.08, HANDS.y + lift - pull * 0.16, side * 0.24);
    });
    const v = new THREE.Vector3();
    for (let i = 0; i < 2; i++) {
      v.copy(CARABINER[i]);
      wing.localToWorld(v);
      riserPos.set([v.x, v.y, v.z, hands[i].x, hands[i].y + 0.06, hands[i].z], i * 6);
      v.copy(TRAILING[i]);
      wing.localToWorld(v);
      brakePos.set([v.x, v.y, v.z, hands[i].x, hands[i].y, hands[i].z], i * 6);
    }
    risers.geometry.attributes.position.needsUpdate = true;
    brakes.geometry.attributes.position.needsUpdate = true;
  }

  return {
    id: 'wing',
    title: () => t().ui.wingTitle,
    hint: () => (IS_TOUCH ? t().ui.wingHintTouch : t().ui.wingHint),
    buttons(): ToolButton[] {
      const ui = t().ui;
      return [
        { act: 'left', text: '◀', label: ui.brakeLeft },
        { act: 'inflate', text: ui.inflate, label: ui.inflate, primary: true },
        { act: 'right', text: '▶', label: ui.brakeRight },
      ];
    },
    enter(c) {
      ctx = c;
      c.stage.scene.add(yawG, risers, brakes);
      borrowed.take(holder);
      wing.position.set(0, 0, 0);
      wing.rotation.set(0, 0, 0);
      wing.scale.setScalar(1);
      for (const cord of ceilingCords) cord.visible = false;
      phase = 'down';
      spread = 0.6;
      phi = FLOOR;
      theta = 0;
      lift = 0;
      time = 0;
      look.set(-0.6, 1.9, 0);
      c.camera.fov = c.camera.aspect < 1 ? 84 : 52;
      lastStatus = '';
      pose();
      window.setTimeout(() => {
        if (phase === 'down') inflate();
      }, REDUCED_MOTION ? 0 : 500);
      status();
    },
    exit() {
      if (aloft > best && phase === 'flying') {
        best = Math.round(aloft * 10) / 10;
        localStorage.setItem(BEST_KEY, String(best));
      }
      borrowed.giveBack();
      for (const cord of ceilingCords) cord.visible = true;
      yawG.removeFromParent();
      risers.removeFromParent();
      brakes.removeFromParent();
      keys.clear();
      phase = 'down';
    },
    update(dt) {
      const cam = ctx.camera;
      const el = ctx.stage.renderer.domElement;
      cam.aspect = el.clientWidth / el.clientHeight;
      cam.updateProjectionMatrix();
      ctx.handLight.intensity = 0;
      const n = Math.min(6, Math.ceil(dt / 0.008));
      for (let i = 0; i < n; i++) step(Math.min(dt, 0.05) / n);
      pose();
      status();
      // you look up at the wing; the view follows it a little
      const centre = new THREE.Vector3();
      holder.getWorldPosition(centre);
      const want = new THREE.Vector3(-0.7, 1.75, 0).lerp(centre, 0.5);
      look.lerp(want, 1 - Math.exp(-3 * dt));
      cam.position.copy(EYE).add(new THREE.Vector3(0, lift, 0));
      cam.lookAt(look);
    },
    pointerDown(e) {
      if (phase === 'down') {
        inflate();
        return;
      }
      if (e.pointerType === 'touch') {
        const r = ctx.layer.getBoundingClientRect();
        touchHold = e.clientX < r.left + r.width / 2 ? -1 : 1;
      }
    },
    pointerMove(e) {
      if (e.pointerType === 'touch') return;
      const r = ctx.layer.getBoundingClientRect();
      pointerU = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.28), -1, 1);
      pointerActive = true;
      ctx.layer.style.cursor = 'ew-resize';
    },
    pointerUp(e) {
      if (e.pointerType === 'touch') touchHold = 0;
    },
    key(e, down) {
      const k = e.key.toLowerCase();
      if (['a', 'd', 'arrowleft', 'arrowright'].includes(k)) {
        if (down) keys.add(k);
        else keys.delete(k);
        pointerActive = false;
        return true;
      }
      if (down && (k === ' ' || k === 'enter')) {
        inflate();
        return true;
      }
      return false;
    },
    action(act) {
      if (act === 'inflate') inflate();
      else if (act === 'left' || act === 'right') {
        // keyboard / screen reader: a firm pull on one brake
        pointerActive = false;
        touchHold = act === 'left' ? -1 : 1;
        window.setTimeout(() => (touchHold = 0), 450);
      }
    },
    press(act, down) {
      if (act !== 'left' && act !== 'right') return false;
      // held for as long as the button is pressed
      pointerActive = false;
      touchHold = down ? (act === 'left' ? -1 : 1) : 0;
      return true;
    },
    pointerLeave() {
      pointerActive = false;
    },
  };
}
