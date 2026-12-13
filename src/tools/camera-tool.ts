import * as THREE from 'three';
import { Borrowed, Eye, type HoldContext, type HoldTool, type ToolButton } from '../hold';
import { IS_TOUCH } from '../scene/renderer';
import { play } from '../audio';
import { t, getLang } from '../i18n';
import { roll, addShot, removeShot } from '../photo-roll';

/**
 * The Fujifilm in your hands. The model sits at the bottom right of the
 * view with its back to you; its rear LCD shows a live render from where
 * you aim. The controls on the camera itself work:
 *   shutter button (top, on the shutter-speed dial) → take a photo
 *   left top dial → zoom out (W), right dials → zoom in (T)
 *   dial beside the screen → playback, hot shoe → flash, small dial → grid
 * Photos are real renders of the room at the chosen focal length.
 */

const FOCAL_MIN = 16;
const FOCAL_MAX = 120;
const LCD_W = 600;
const LCD_H = 400;

type Part = 'shutter' | 'zoomout' | 'zoomin' | 'play' | 'flash' | 'grid';
const PART_OF: [RegExp, Part][] = [
  [/^(dialButton01|dialTop02|underDial|dialBottom02)/, 'shutter'],
  [/^(dialTop03|dialButton02|dialBottom03)/, 'zoomout'],
  [/^(dialTop01|dialWithHole|dialBottom01|Disk1|SingleDial)/, 'zoomin'],
  [/^screenDial/, 'play'],
  [/^thingee/, 'flash'],
  [/^littleDialTop/, 'grid'],
];
/** Which mesh each floating label points at. */
const LABEL_AT: Record<Part, RegExp> = {
  shutter: /^dialButton01/,
  zoomout: /^dialTop03/,
  zoomin: /^SingleDial/,
  play: /^screenDial/,
  flash: /^thingee/,
  grid: /^littleDialTop/,
};

export interface CameraToolDeps {
  model: THREE.Object3D;
  flashAt(pos: THREE.Vector3, peak: number): void;
  dawn(): number;
}

export function createCameraTool(d: CameraToolDeps): HoldTool {
  const model = d.model;
  const borrowed = new Borrowed(model);
  const eye = new Eye();
  eye.minPitch = -1.3;
  eye.maxPitch = 1.3;
  let ctx: HoldContext;

  // The SD card lies next to the camera on the shelf: leave it there.
  const sd = model.getObjectByName('sd-card');
  if (sd && model.parent) model.parent.attach(sd);

  // ── Live view and HUD on the rear screen ─────────────────
  const rt = new THREE.WebGLRenderTarget(LCD_W, LCD_H, { type: THREE.HalfFloatType, samples: 4 });
  const lensCam = new THREE.PerspectiveCamera(50, LCD_W / LCD_H, 0.03, 60);
  const liveMat = new THREE.MeshBasicMaterial({ map: rt.texture });
  const playTex = new THREE.Texture();
  playTex.colorSpace = THREE.SRGBColorSpace;
  const playMat = new THREE.MeshBasicMaterial({ map: playTex, toneMapped: false });
  const blankMat = new THREE.MeshBasicMaterial({ color: 0x050505, toneMapped: false });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.069, 0.046), liveMat);
  lcd.rotation.y = Math.PI; // the camera's back faces −z in its own frame
  lcd.position.set(0.016, 0.028, -0.0402);
  const hudCanvas = document.createElement('canvas');
  hudCanvas.width = LCD_W;
  hudCanvas.height = LCD_H;
  const hudCtx = hudCanvas.getContext('2d')!;
  const hudTex = new THREE.CanvasTexture(hudCanvas);
  hudTex.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Mesh(
    new THREE.PlaneGeometry(0.069, 0.046),
    new THREE.MeshBasicMaterial({ map: hudTex, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  hud.rotation.y = Math.PI;
  hud.position.set(0.016, 0.028, -0.0404);
  hud.renderOrder = 2;
  lcd.visible = hud.visible = false;
  model.add(lcd, hud);

  // Clickable parts of the camera body.
  const parts: { mesh: THREE.Mesh; part: Part }[] = [];
  const labelMesh = new Map<Part, THREE.Mesh>();
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const [re, part] of PART_OF) if (re.test(m.name)) parts.push({ mesh: m, part });
    for (const [part, re] of Object.entries(LABEL_AT) as [Part, RegExp][]) if (re.test(m.name)) labelMesh.set(part, m);
  });

  // ── State ──────────────────────────────────────────────
  let focal = 23;
  let focalT = 23;
  let flashAuto = true;
  let grid = true;
  let review = -1; // index of the photo shown, −1 = live view
  let afLock = 0;
  let hover: Part | null = null;
  const pressed = new Map<THREE.Mesh, number>();

  // Floating labels that point at the controls.
  const labels = document.createElement('div');
  labels.className = 'camlabels';
  labels.setAttribute('aria-hidden', 'true');
  const labelEls = new Map<Part, HTMLElement>();
  for (const p of Object.keys(LABEL_AT) as Part[]) {
    const el = document.createElement('span');
    el.className = `camlabel camlabel--${p}`;
    labels.appendChild(el);
    labelEls.set(p, el);
  }

  function labelText(p: Part): string {
    const u = t().ui;
    return { shutter: u.camShutter, zoomout: 'W', zoomin: 'T', play: '▶', flash: 'ϟ', grid: '#' }[p];
  }

  /** Held at chest height in front of you, back towards you, top a little tilted up. */
  function placeModel(aspect: number): void {
    if (aspect < 1) model.position.set(0.0, -0.085, -0.34);
    else model.position.set(0.085, -0.082, -0.3);
    model.rotation.set(0.24, Math.PI, 0);
  }

  function vfov(f: number): number {
    return 2 * Math.atan(12 / f);
  }

  // ── HUD drawing ────────────────────────────────────────
  const SHUT = ['1/30', '1/60', '1/125', '1/250'];
  const APS = ['F2.8', 'F4.0', 'F5.6', 'F8.0'];
  const ISOS = ['3200', '1600', '400', '160'];
  function drawHud(): void {
    const g = hudCtx;
    g.clearRect(0, 0, LCD_W, LCD_H);
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,0.8)';
    g.shadowBlur = 4;
    const white = '#f2f2ea', amber = '#ffd23f';
    if (review >= 0 || roll.length === 0 && review === -2) {
      if (!roll.length) {
        g.fillStyle = white;
        g.font = '600 26px Inter Variable, sans-serif';
        g.textAlign = 'center';
        g.fillText(t().ui.noPhotos, LCD_W / 2, LCD_H / 2);
        return;
      }
      const s = roll[review];
      g.textAlign = 'left';
      g.font = '700 24px Inter Variable, sans-serif';
      g.fillStyle = white;
      g.fillText(`▶  ${review + 1}/${roll.length}`, 22, 30);
      g.textAlign = 'right';
      g.font = '600 22px Inter Variable, sans-serif';
      g.fillText(`${s.focal}mm   ${s.time.toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}`, LCD_W - 22, LCD_H - 28);
      return;
    }
    if (grid) {
      g.strokeStyle = 'rgba(255,255,255,0.35)';
      g.lineWidth = 1.5;
      g.shadowBlur = 0;
      for (const k of [1, 2]) {
        g.beginPath();
        g.moveTo((LCD_W * k) / 3, 0);
        g.lineTo((LCD_W * k) / 3, LCD_H);
        g.moveTo(0, (LCD_H * k) / 3);
        g.lineTo(LCD_W, (LCD_H * k) / 3);
        g.stroke();
      }
      g.shadowBlur = 4;
    }
    // AF frame (green when locked)
    g.strokeStyle = afLock > 0 ? '#49e06a' : white;
    g.lineWidth = 3;
    const cx = LCD_W / 2, cy = LCD_H / 2, w = 70, h = 52, c = 16;
    g.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = cx + (sx * w) / 2, y = cy + (sy * h) / 2;
      g.moveTo(x - sx * c, y);
      g.lineTo(x, y);
      g.lineTo(x, y - sy * c);
    }
    g.stroke();
    // level
    const deg = THREE.MathUtils.radToDeg(eye.pitch);
    g.strokeStyle = Math.abs(deg) < 1 ? '#49e06a' : 'rgba(255,255,255,0.8)';
    g.lineWidth = 2.5;
    const ly = cy + THREE.MathUtils.clamp(-deg * 4, -110, 110);
    g.beginPath();
    g.moveTo(cx - 120, cy);
    g.lineTo(cx - 92, cy);
    g.moveTo(cx + 92, cy);
    g.lineTo(cx + 120, cy);
    g.moveTo(cx - 70, ly);
    g.lineTo(cx + 70, ly);
    g.stroke();
    // top row
    g.fillStyle = white;
    g.font = '700 22px Inter Variable, sans-serif';
    g.textAlign = 'left';
    g.strokeStyle = white;
    g.lineWidth = 2;
    g.strokeRect(18, 16, 30, 28);
    g.fillText('P', 25, 31);
    g.font = '600 20px Inter Variable, sans-serif';
    g.fillText(`STD   ${flashAuto ? 'ϟA' : 'ϟ⊘'}`, 60, 31);
    g.textAlign = 'right';
    g.fillText(`[${String(Math.max(0, 999 - roll.length)).padStart(3, '0')}]`, LCD_W - 66, 31);
    g.strokeRect(LCD_W - 56, 21, 36, 18);
    g.fillRect(LCD_W - 53, 24, 24, 12);
    // bottom row
    const k = Math.min(3, Math.floor(d.dawn() * 3.999));
    g.font = '700 24px Inter Variable, sans-serif';
    g.textAlign = 'left';
    g.fillStyle = amber;
    g.fillText(`${SHUT[k]}   ${APS[k]}`, 20, LCD_H - 28);
    g.fillStyle = white;
    g.fillText(`ISO ${ISOS[k]}`, 230, LCD_H - 28);
    g.textAlign = 'right';
    g.fillStyle = amber;
    g.fillText(`${Math.round(focal)}mm`, LCD_W - 20, LCD_H - 28);
  }

  // ── Rendering the live view ────────────────────────────
  function renderLive(): void {
    const r = ctx.stage.renderer;
    lensCam.position.copy(ctx.camera.position);
    lensCam.quaternion.copy(ctx.camera.quaternion);
    lensCam.fov = THREE.MathUtils.radToDeg(vfov(focal));
    lensCam.aspect = LCD_W / LCD_H;
    lensCam.updateProjectionMatrix();
    const auto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    model.visible = false;
    r.setRenderTarget(rt);
    r.render(ctx.stage.scene, lensCam);
    r.setRenderTarget(null);
    model.visible = true;
    r.shadowMap.autoUpdate = auto;
  }

  /** Render a full-quality frame through the lens into the canvas and copy it out. */
  function capture(): string {
    const r = ctx.stage.renderer;
    const canvas = r.domElement;
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    let w = cw, h = cw / 1.5;
    if (h > ch) {
      h = ch;
      w = ch * 1.5;
    }
    const x = (cw - w) / 2, y = (ch - h) / 2;
    lensCam.aspect = 1.5;
    lensCam.updateProjectionMatrix();
    model.visible = false;
    r.setScissorTest(true);
    r.setViewport(x, y, w, h);
    r.setScissor(x, y, w, h);
    r.render(ctx.stage.scene, lensCam);
    const pr = r.getPixelRatio();
    const scale = Math.min(1, 2400 / (w * pr));
    const out = document.createElement('canvas');
    out.width = Math.round(w * pr * scale);
    out.height = Math.round(h * pr * scale);
    out.getContext('2d')!.drawImage(canvas, Math.round(x * pr), Math.round(y * pr), Math.round(w * pr), Math.round(h * pr), 0, 0, out.width, out.height);
    const url = out.toDataURL('image/jpeg', 0.92);
    r.setScissorTest(false);
    r.setViewport(0, 0, cw, ch);
    model.visible = true;
    // put the normal view back before the browser shows this frame
    r.render(ctx.stage.scene, ctx.camera);
    return url;
  }

  // ── Actions ────────────────────────────────────────────
  function press(part: Part): void {
    for (const p of parts) if (p.part === part) pressed.set(p.mesh, 0.12);
    play('button');
  }
  function shoot(): void {
    if (review >= 0) closeReview();
    press('shutter');
    afLock = 0.6;
    if (flashAuto && d.dawn() < 0.45) d.flashAt(ctx.camera.position.clone().add(new THREE.Vector3(0, 0.05, 0)), 1.3);
    const url = capture();
    play('shutter');
    addShot({ url, focal: Math.round(focal), time: new Date() });
    // brief blackout on the screen, then the shot flashes on it
    lcd.material = blankMat;
    window.setTimeout(() => showPhotoBriefly(roll.length - 1), 90);
    drawHud();
  }
  let briefTimer = 0;
  function showPhotoBriefly(i: number): void {
    loadPhoto(i);
    lcd.material = playMat;
    window.clearTimeout(briefTimer);
    briefTimer = window.setTimeout(() => {
      if (review < 0) lcd.material = liveMat;
    }, 900);
  }
  function loadPhoto(i: number): void {
    const s = roll[i];
    if (!s) return;
    const img = new Image();
    img.onload = () => {
      playTex.image = img;
      playTex.needsUpdate = true;
    };
    img.src = s.url;
  }
  function zoomBy(f: number): void {
    focalT = THREE.MathUtils.clamp(focalT * f, FOCAL_MIN, FOCAL_MAX);
  }
  function openReview(): void {
    review = Math.max(0, roll.length - 1);
    if (!roll.length) review = -2;
    if (review >= 0) {
      loadPhoto(review);
      lcd.material = playMat;
    } else lcd.material = blankMat;
    press('play');
    drawHud();
    ctx.refreshBar();
  }
  function closeReview(): void {
    review = -1;
    lcd.material = liveMat;
    drawHud();
    ctx.refreshBar();
  }
  function step(dir: number): void {
    if (review < 0 || !roll.length) return;
    review = (review + dir + roll.length) % roll.length;
    loadPhoto(review);
    drawHud();
  }
  function save(): void {
    const s = roll[review];
    if (!s) return;
    const a = document.createElement('a');
    a.href = s.url;
    a.download = `keremkaratas-room-${String(review + 1).padStart(3, '0')}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function del(): void {
    if (review < 0 || !roll.length) return;
    removeShot(review);
    if (!roll.length) {
      review = -2;
      lcd.material = blankMat;
    } else {
      review = Math.min(review, roll.length - 1);
      loadPhoto(review);
    }
    drawHud();
    ctx.refreshBar();
  }
  function doPart(p: Part): void {
    switch (p) {
      case 'shutter':
        shoot();
        break;
      case 'zoomout':
        press(p);
        if (review >= 0) step(-1);
        else zoomBy(1 / 1.35);
        break;
      case 'zoomin':
        press(p);
        if (review >= 0) step(1);
        else zoomBy(1.35);
        break;
      case 'play':
        if (review === -1) openReview();
        else closeReview();
        break;
      case 'flash':
        press(p);
        flashAuto = !flashAuto;
        drawHud();
        ctx.refreshBar();
        break;
      case 'grid':
        press(p);
        grid = !grid;
        drawHud();
        break;
    }
  }

  // ── Picking parts on the held camera ───────────────────
  function partAt(e: { clientX: number; clientY: number }): Part | null {
    const hits = ctx.raycaster(e).intersectObject(model, true);
    for (const h of hits) {
      const p = parts.find((x) => x.mesh === h.object);
      if (p) return p.part;
      if (h.object !== lcd && h.object !== hud) return null; // the body is in front
    }
    return null;
  }

  // ── Pointer state ──────────────────────────────────────
  const pointers = new Map<number, { x: number; y: number }>();
  let down: { x: number; y: number; part: Part | null; moved: boolean } | null = null;
  let pinch = 0;

  return {
    id: 'camera',
    title: () => t().objects.xs10 ?? 'Camera',
    hint: () => (IS_TOUCH ? t().ui.camHintTouchHeld : t().ui.camHintHeld),
    buttons(): ToolButton[] {
      const u = t().ui;
      if (review !== -1)
        return [
          { act: 'prev', text: '◀', label: u.prevPhoto },
          { act: 'next', text: '▶', label: u.nextPhoto },
          { act: 'save', text: u.savePhoto, label: u.savePhoto, primary: true },
          { act: 'delete', text: u.deletePhoto, label: u.deletePhoto },
          { act: 'back', text: u.backToShooting, label: u.backToShooting },
        ];
      return [
        { act: 'shutter', text: '◉', label: u.shutter, primary: true },
        { act: 'zoomout', text: 'W', label: u.camZoomOut },
        { act: 'zoomin', text: 'T', label: u.camZoomIn },
        { act: 'play', text: '▶', label: u.playback },
        { act: 'flash', text: flashAuto ? 'ϟA' : 'ϟ⊘', label: flashAuto ? u.flashAuto : u.flashOff },
      ];
    },
    enter(c) {
      ctx = c;
      eye.fromCamera(c.camera, 1.55);
      // a step back into the room, level
      const back = new THREE.Vector3(Math.sin(eye.yaw), 0, Math.cos(eye.yaw)).multiplyScalar(0.9);
      eye.pos.add(back);
      eye.pitch = eye.pitchT = -0.12;
      borrowed.take(c.hand);
      placeModel(c.camera.aspect);
      model.scale.setScalar(1);
      lcd.visible = hud.visible = true;
      lcd.material = liveMat;
      review = -1;
      focal = focalT = 23;
      c.camera.fov = 50;
      c.layer.appendChild(labels);
      for (const [p, el] of labelEls) el.textContent = labelText(p);
      drawHud();
      play('button');
    },
    exit() {
      lcd.visible = hud.visible = false;
      borrowed.giveBack();
      labels.remove();
      eye.clearKeys();
      pointers.clear();
    },
    update(dt) {
      eye.update(dt, ctx.camera);
      // the view itself stays at a natural field of view; zoom is the lens's
      const cam = ctx.camera;
      const fov = cam.aspect < 1 ? 62 : 50;
      if (cam.fov !== fov) {
        cam.fov = fov;
      }
      cam.aspect = ctx.stage.renderer.domElement.clientWidth / ctx.stage.renderer.domElement.clientHeight;
      cam.updateProjectionMatrix();
      placeModel(cam.aspect);
      focal += (focalT - focal) * (1 - Math.exp(-10 * dt));
      ctx.handLight.intensity = 0.25 + 0.5 * (1 - d.dawn());
      // pressed buttons spring back
      for (const [m, tt] of pressed) {
        const left = tt - dt;
        m.position.y = (m.userData.baseY ??= m.position.y) - (left > 0 ? 0.0012 : 0);
        if (left <= 0) {
          m.position.y = m.userData.baseY;
          pressed.delete(m);
        } else pressed.set(m, left);
      }
      if (afLock > 0) afLock -= dt;
      if (review === -1) renderLive();
      drawHud();
      hudTex.needsUpdate = true;
      // labels follow the controls on screen
      const rect = ctx.stage.renderer.domElement.getBoundingClientRect();
      const v = new THREE.Vector3();
      for (const [p, el] of labelEls) {
        const m = labelMesh.get(p);
        if (!m) continue;
        m.getWorldPosition(v);
        v.project(cam);
        el.style.transform = `translate(${((v.x + 1) / 2) * rect.width}px, ${((1 - v.y) / 2) * rect.height}px)`;
        el.classList.toggle('is-hover', hover === p);
      }
    },
    pointerDown(e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
        down = null;
        return;
      }
      down = { x: e.clientX, y: e.clientY, part: partAt(e), moved: false };
    },
    pointerMove(e) {
      const prev = pointers.get(e.pointerId);
      if (prev) {
        const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch > 0) zoomBy(dist / pinch);
          pinch = dist;
          return;
        }
        if (down) {
          if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.moved = true;
          if (down.moved && !down.part) eye.drag(dx, dy, 0.0032);
        }
        return;
      }
      const p = partAt(e);
      hover = p;
      ctx.layer.style.cursor = p ? 'pointer' : 'grab';
    },
    pointerUp(e) {
      pointers.delete(e.pointerId);
      pinch = 0;
      if (down && !down.moved && down.part && e.type === 'pointerup' && partAt(e) === down.part) doPart(down.part);
      if (pointers.size === 0) down = null;
    },
    wheel(e) {
      if (review >= 0) return;
      zoomBy(Math.exp(-e.deltaY * 0.0015));
    },
    key(e, isDown) {
      if (eye.key(e, isDown)) return true;
      if (!isDown) return false;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (review !== -1) {
          closeReview();
          return true;
        }
        return false;
      }
      if (k === ' ' || k === 'enter') shoot();
      else if (k === '+' || k === '=') zoomBy(1.2);
      else if (k === '-' || k === '_') zoomBy(1 / 1.2);
      else if (k === 'p') doPart('play');
      else if (k === 'f') doPart('flash');
      else if (k === 'g') doPart('grid');
      else if (review >= 0 && (k === 'arrowleft' || k === 'arrowright')) step(k === 'arrowleft' ? -1 : 1);
      else return false;
      return true;
    },
    action(act) {
      if (act === 'shutter') shoot();
      else if (act === 'prev') step(-1);
      else if (act === 'next') step(1);
      else if (act === 'save') save();
      else if (act === 'delete') del();
      else if (act === 'back') closeReview();
      else doPart(act as Part);
    },
  };
}
