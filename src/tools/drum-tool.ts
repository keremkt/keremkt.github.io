import * as THREE from 'three';
import type { HoldContext, HoldTool, ToolButton } from '../hold';
import { IS_TOUCH, REDUCED_MOTION } from '../scene/renderer';
import { playSnare, play } from '../audio';
import { t, getLang } from '../i18n';

/**
 * Pick up the drumsticks and play the snare. The sticks follow the pointer
 * over the drum; a click strikes with the next hand. Where you hit matters:
 * the centre is full, towards the edge brighter, the metal rim clicks.
 * Keys: F / J strike with the left / right hand, D / K hit the rim.
 */

const HEAD_Y = 0.772; // drum-local height of the batter head
const HEAD_R = 0.178;

interface Stick {
  rig: THREE.Group; // pivot at the grip
  lift: number; // radians the tip is raised (rest ≈ 0.55)
  strike: number; // seconds left of a strike, 0 = idle
  aim: THREE.Vector3; // where this tip comes down (world)
  side: number; // −1 left hand, +1 right hand
}

export function createDrumTool(drums: THREE.Object3D): HoldTool {
  let ctx: HoldContext;
  // The sticks lie on the drum: find them, then make a held copy of each.
  const originals: THREE.Mesh[] = [];
  drums.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && /^defaultMaterial/.test(o.name)) originals.push(o as THREE.Mesh);
  });

  const sticks: Stick[] = [];
  let length = 0.4;
  function buildSticks(): void {
    if (sticks.length || !originals.length) return;
    drums.updateMatrixWorld(true);
    const mesh = originals[0];
    // bake the mesh's world scale and find its long axis
    const geo = mesh.geometry.clone();
    const s = new THREE.Vector3();
    mesh.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), s);
    geo.scale(s.x, s.y, s.z);
    geo.computeBoundingBox();
    const bb = geo.boundingBox!;
    const size = bb.getSize(new THREE.Vector3());
    const axis = size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z';
    length = size[axis];
    // the tip is the thinner end
    const p = geo.attributes.position;
    const c = bb.getCenter(new THREE.Vector3());
    let rMin = 0, rMax = 0, nMin = 0, nMax = 0;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const along = (v[axis] - bb.min[axis]) / length;
      const r = Math.hypot(...(['x', 'y', 'z'] as const).filter((a) => a !== axis).map((a) => v[a] - c[a]));
      if (along < 0.08) {
        rMin += r;
        nMin++;
      } else if (along > 0.92) {
        rMax += r;
        nMax++;
      }
    }
    const tipAtMax = rMax / Math.max(1, nMax) < rMin / Math.max(1, nMin);
    // put the grip (a quarter of the way up from the butt) at the origin, tip along +z (lookAt aims +z)
    const grip = c.clone();
    grip[axis] = tipAtMax ? bb.min[axis] + length * 0.22 : bb.max[axis] - length * 0.22;
    geo.translate(-grip.x, -grip.y, -grip.z);
    const dir = new THREE.Vector3();
    dir[axis] = tipAtMax ? 1 : -1;
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(dir, new THREE.Vector3(0, 0, 1)));
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(geo, mesh.material);
      m.castShadow = true;
      const rig = new THREE.Group();
      rig.add(m);
      rig.visible = false;
      sticks.push({ rig, lift: 0.55, strike: 0, aim: new THREE.Vector3(), side });
    }
  }

  // drum frame helpers
  const centre = new THREE.Vector3();
  const toPlayer = new THREE.Vector3();
  const right = new THREE.Vector3();
  const plane = new THREE.Plane();
  function frame(): void {
    drums.updateMatrixWorld(true);
    centre.set(0, HEAD_Y, 0).applyMatrix4(drums.matrixWorld);
    // the player stands on the room side of the drum
    toPlayer.set(-centre.x, 0, -centre.z).normalize();
    right.crossVectors(new THREE.Vector3(0, 1, 0), toPlayer).negate().normalize();
    plane.set(new THREE.Vector3(0, 1, 0), -centre.y);
  }

  let next = 0; // which hand strikes next
  let pointer = new THREE.Vector3();
  let hasPointer = false;
  const hits: number[] = [];
  let ring = 0;
  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.02, 0.026, 40),
    new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: 0, depthWrite: false }),
  );
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.renderOrder = 3;

  /** Where a pointer is over the drum head plane (clamped near the drum). */
  function aimAt(e: { clientX: number; clientY: number }): THREE.Vector3 | null {
    const p = ctx.raycaster(e).ray.intersectPlane(plane, new THREE.Vector3());
    if (!p) return null;
    const off = p.sub(centre);
    off.y = 0;
    const r = off.length();
    if (r > HEAD_R * 1.6) off.multiplyScalar((HEAD_R * 1.6) / r);
    return off.add(centre);
  }

  function strike(side: number | null, at: THREE.Vector3 | null, rimOnly = false): void {
    const hand = side === null ? next : side < 0 ? 0 : 1;
    next = 1 - hand;
    const st = sticks[hand];
    if (!st) return;
    const target = at ? at.clone() : centre.clone().addScaledVector(right, st.side * 0.05).addScaledVector(toPlayer, 0.04);
    if (rimOnly) {
      // rim shot: the near edge of the drum
      target.copy(centre).addScaledVector(toPlayer, HEAD_R * 1.02).addScaledVector(right, st.side * 0.05);
    }
    st.aim.copy(target);
    st.strike = REDUCED_MOTION ? 0.01 : 0.16;
    const r = Math.hypot(target.x - centre.x, target.z - centre.z) / HEAD_R;
    // the sound comes when the tip lands (a few ms later)
    const now = performance.now();
    const vel = THREE.MathUtils.clamp(0.95 - (hits.length && now - hits[hits.length - 1] < 140 ? 0.25 : 0) + (Math.random() - 0.5) * 0.12, 0.3, 1);
    window.setTimeout(() => {
      if (r > 1.25) return; // missed the drum
      const rim = rimOnly || r > 0.94;
      playSnare(vel, Math.min(1, r), rim);
      ringMesh.position.copy(target).setY(centre.y + 0.002);
      ring = 1;
      wiggle = 0.18;
    }, REDUCED_MOTION ? 0 : 45);
    hits.push(now);
    while (hits.length > 6) hits.shift();
    updateTempo();
  }

  function updateTempo(): void {
    if (hits.length < 4) return;
    const gaps = hits.slice(1).map((h, i) => h - hits[i]).filter((g) => g < 1500);
    if (gaps.length < 3) return;
    const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    // two hands play eighths: a beat is two hits
    const bpm = Math.round(60000 / (avg * 2));
    if (bpm > 30 && bpm < 300) ctx.setStatus(`${t().ui.tempo}: ${bpm} BPM`);
  }

  let wiggle = 0;
  const drumBase = new THREE.Euler();

  // grip positions
  const tmp = new THREE.Vector3();
  function poseStick(st: Stick, dt: number): void {
    // where the tip would go: the pointer (shared), spread for each hand
    const aim = st.strike > 0 ? st.aim : hasPointer ? tmp.copy(pointer).addScaledVector(right, st.side * 0.045) : tmp.copy(centre).addScaledVector(right, st.side * 0.06).addScaledVector(toPlayer, 0.03);
    // the stick comes from the player's side, about 25° down
    const from = new THREE.Vector3().copy(toPlayer).multiplyScalar(Math.cos(0.42)).add(new THREE.Vector3(0, Math.sin(0.42), 0)).addScaledVector(right, st.side * 0.2).normalize();
    const grip = aim.clone().addScaledVector(from, length * 0.78);
    // lift: rest raised, strike swings down and back up
    let target = 0.55;
    if (st.strike > 0) {
      const total = 0.16;
      const k = 1 - st.strike / total;
      target = k < 0.3 ? 0.55 * (1 - k / 0.3) : 0.55 * ((k - 0.3) / 0.7) * 0.9;
      st.strike = Math.max(0, st.strike - dt);
      st.lift = target;
    } else st.lift += (target - st.lift) * (1 - Math.exp(-18 * dt));
    st.rig.position.copy(grip);
    st.rig.lookAt(aim);
    // raise the tip around the stick's side axis
    st.rig.rotateX(-st.lift);
  }

  return {
    id: 'drums',
    title: () => t().ui.sticksTitle,
    hint: () => (IS_TOUCH ? t().ui.sticksHintTouch : t().ui.sticksHint),
    buttons(): ToolButton[] {
      const u = t().ui;
      return [
        { act: 'left', text: getLang() === 'tr' ? 'Sol' : 'L', label: u.stickLeft },
        { act: 'right', text: getLang() === 'tr' ? 'Sağ' : 'R', label: u.stickRight, primary: true },
        { act: 'rim', text: getLang() === 'tr' ? 'Jant' : 'Rim', label: u.stickRim },
      ];
    },
    enter(c) {
      ctx = c;
      buildSticks();
      frame();
      for (const o of originals) o.visible = false;
      for (const st of sticks) {
        c.stage.scene.add(st.rig);
        st.rig.visible = true;
        st.lift = 0.55;
        st.strike = 0;
      }
      c.stage.scene.add(ringMesh);
      drumBase.copy(drums.rotation);
      // stand behind the drum, looking down at the head
      const eye = centre.clone().addScaledVector(toPlayer, 0.62);
      eye.y = centre.y + 0.62;
      c.camera.position.copy(eye);
      c.camera.lookAt(centre.clone().addScaledVector(toPlayer, -0.04));
      c.camera.fov = c.camera.aspect < 1 ? 66 : 48;
      c.camera.updateProjectionMatrix();
      hasPointer = false;
      hits.length = 0;
      c.setStatus('');
      play('ui-tick');
    },
    exit() {
      for (const st of sticks) {
        st.rig.removeFromParent();
        st.rig.visible = false;
      }
      ringMesh.removeFromParent();
      for (const o of originals) o.visible = true;
      drums.rotation.copy(drumBase);
    },
    update(dt) {
      const cam = ctx.camera;
      const el = ctx.stage.renderer.domElement;
      cam.aspect = el.clientWidth / el.clientHeight;
      cam.updateProjectionMatrix();
      ctx.handLight.intensity = 0.4;
      for (const st of sticks) poseStick(st, dt);
      if (ring > 0) {
        ring = Math.max(0, ring - dt * 3.5);
        const s = 1 + (1 - ring) * 2.2;
        ringMesh.scale.set(s, s, s);
        (ringMesh.material as THREE.MeshBasicMaterial).opacity = ring * 0.5;
      }
      if (wiggle > 0 && !REDUCED_MOTION) {
        wiggle = Math.max(0, wiggle - dt);
        drums.rotation.z = drumBase.z + Math.sin(wiggle * 90) * 0.004 * (wiggle / 0.18);
      }
    },
    pointerDown(e) {
      const p = aimAt(e);
      if (!p) return;
      pointer.copy(p);
      hasPointer = true;
      strike(null, p);
    },
    pointerMove(e) {
      const p = aimAt(e);
      if (!p) return;
      pointer.copy(p);
      hasPointer = true;
      ctx.layer.style.cursor = 'crosshair';
    },
    key(e, down) {
      if (!down || e.repeat) return false;
      const k = e.key.toLowerCase();
      if (k === 'f') strike(-1, null);
      else if (k === 'j' || k === ' ') strike(k === ' ' ? null : 1, null);
      else if (k === 'd') strike(-1, null, true);
      else if (k === 'k') strike(1, null, true);
      else return false;
      return true;
    },
    action(act) {
      if (act === 'left') strike(-1, null);
      else if (act === 'right') strike(1, null);
      else if (act === 'rim') strike(null, null, true);
    },
  };
}
