import './styles/main.css';
import './styles/docs.css';
import './styles/interact.css';
import './styles/hold.css';
import './styles/music.css';
import './styles/computer.css';
import * as THREE from 'three';
import { Stage } from './scene/stage';
import { createRoom } from './scene/room';
import { createLighting, PARAMS } from './scene/lighting';
import { createSky } from './scene/sky';
import { createFixtures } from './scene/fixtures';
import { createFurniture } from './scene/furniture';
import { setMaxAnisotropy } from './scene/assets';
import { createAllPlaceholders } from './objects/placeholders';
import { createPaperObjects, PAPER_SLOTS } from './objects/paper-objects';
import { setPaperAnisotropy } from './objects/paper';
import { createPhysical, PHYSICAL_SLOTS } from './objects/physical';
import { STOPS } from './scene/layout';
import { LAST_STOP } from './scene/camera-path';
import { readScrollProgress, scrollToStop } from './scroll';
import { onLangChange, setLang, getLang } from './i18n';
import { buildRail, buildStops, renderChrome, renderRail, renderSoundButton, renderStopTexts, setActiveRail } from './ui';
import { DEBUG, setupDebug } from './debug';
import { REDUCED_MOTION } from './scene/renderer';
import { setupInteract, type Interact } from './interact';
import { onSoundChange, play, setSoundEnabled } from './audio';
import { setupLoader } from './loader';
import { setupAdaptiveQuality } from './scene/quality';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const main = document.getElementById('stops') as HTMLElement;
const nav = document.getElementById('rail') as HTMLElement;

// ── DOM ────────────────────────────────────────────────
const sections = buildStops(main);
const railLinks = buildRail(nav, (i) => goToStop(i));
let soundOn = false;
/** Set up after all objects have loaded (see the end of this file). */
let interact: Interact | null = null;

function renderAll(): void {
  renderChrome(soundOn);
  renderStopTexts(sections);
  renderRail(nav, railLinks);
}
renderAll();
onLangChange(renderAll);

document.getElementById('lang-toggle')!.addEventListener('click', () => {
  setLang(getLang() === 'en' ? 'tr' : 'en');
});
document.getElementById('sound-toggle')!.addEventListener('click', () => {
  setSoundEnabled(!soundOn);
  if (soundOn) play('ui-tick');
});
// Sound can also be turned on by putting a record on the gramophone.
onSoundChange((on) => {
  soundOn = on;
  renderSoundButton(on);
});

// ── 3D ─────────────────────────────────────────────────
const loader = setupLoader();
const stage = new Stage(canvas);
// Nothing is drawn behind the loading screen until everything is in place.
stage.paused = !DEBUG;
setMaxAnisotropy(Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
const room = createRoom();
stage.scene.add(room.group);
const sky = createSky();
stage.scene.add(sky.mesh);
const fixtures = createFixtures();
stage.scene.add(fixtures.group);
const furniture = createFurniture();
stage.scene.add(furniture.group);
const lighting = createLighting();
stage.scene.add(lighting.group);
// The room starts dark; the lamp is switched on when loading finishes.
lighting.lampOn = false;
/** 0 → 1 as the room appears after loading. */
let reveal = REDUCED_MOTION ? 1 : 0;
let revealing = false;
setPaperAnisotropy(Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
const paper = createPaperObjects(fixtures.shelfTop);
stage.scene.add(paper.group);
const physical = createPhysical(fixtures.shelfTop, paper.codeScreen);
stage.scene.add(physical.group);
for (const p of createAllPlaceholders([...PAPER_SLOTS, ...PHYSICAL_SLOTS])) stage.scene.add(p);
furniture.ready.then(() => lighting.attachLamp(furniture.bulb, furniture.bulbDir, furniture.bulbMaterial));
const envReady = lighting.loadEnvironment(stage.renderer, stage.scene);

// ── Scroll → camera ────────────────────────────────────
let activeStop = -1;
function updateScroll(): void {
  stage.scrollTarget = readScrollProgress(sections);
  const active = Math.min(LAST_STOP, Math.round(stage.scrollTarget));
  if (active !== activeStop) {
    activeStop = active;
    setActiveRail(railLinks, active);
    sections.forEach((s, i) => s.classList.toggle('is-active', i === active));
    document.documentElement.dataset.stop = STOPS[active].id;
    interact?.refresh();
  }
}
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', updateScroll);

function goToStop(i: number, smooth = !REDUCED_MOTION): void {
  interact?.unzoom();
  scrollToStop(sections, i, smooth);
  history.replaceState(history.state, '', `#${sections[i].id}`);
  updateScroll();
  if (!smooth) stage.snap();
}

// "Skip to contact": go to the last stop and put focus on the first contact link.
document.querySelector<HTMLAnchorElement>('.skip-link')!.addEventListener('click', (e) => {
  e.preventDefault();
  goToStop(LAST_STOP);
  window.setTimeout(() => document.querySelector<HTMLElement>('.contact__link')?.focus({ preventScroll: true }), REDUCED_MOTION ? 0 : 900);
});

// Initial position: honour #stop in the URL.
const initialHash = location.hash.replace('#', '');
const initialIndex = sections.findIndex((s) => s.id === initialHash);
if (initialIndex > 0) scrollToStop(sections, initialIndex, false);
updateScroll();
stage.snap();

/** Scroll position → dawn: night on walls 1–2, blue hour on wall 3, sunrise at the empty wall. */
const DAWN_KEYS: [number, number][] = [
  [0, 0],
  [5, 0],
  [6, 0.18],
  [8, 0.38],
  [9, 0.52],
  [10, 1],
];
function dawnAt(p: number): number {
  for (let i = 0; i < DAWN_KEYS.length - 1; i++) {
    const [a, da] = DAWN_KEYS[i];
    const [b, db] = DAWN_KEYS[i + 1];
    if (p <= b) return da + (db - da) * THREE.MathUtils.clamp((p - a) / (b - a), 0, 1);
  }
  return 1;
}

stage.onFrame((_dt, t) => {
  const p = stage.progress;
  // Dawn: night for the first walls, blue hour from Lincoln on, sunrise at the last stop.
  const dawn = dawnAt(p);
  lighting.setDawn(dawn);
  lighting.update();
  sky.uniforms.uDawn.value = lighting.dawnOverride >= 0 ? lighting.dawnOverride : dawn;
  sky.uniforms.uTime.value = t;
  if (revealing && reveal < 1) reveal = Math.min(1, reveal + _dt / 2.2);
  const r = 1 - Math.pow(1 - reveal, 3);
  stage.renderer.toneMappingExposure = PARAMS.exposure * (0.12 + 0.88 * r);
  // From above (finale) the ceiling and the outside backdrop are hidden.
  const above = stage.camera.position.y > 2.95;
  room.ceiling.visible = !above;
  sky.mesh.visible = !above;
  for (const o of lighting.ceilingParts) o.visible = !above;
  const wing = physical.bySlot.get('wing');
  if (wing) wing.visible = !above;
});

stage.start();

if (DEBUG)
  setupDebug(stage, ({ gui }) => {
    const lf = gui.addFolder('lighting');
    lf.add(lighting, 'dawnOverride', -1, 1, 0.01).name('dawn (−1 = scroll)');
    for (const k of Object.keys(PARAMS) as (keyof typeof PARAMS)[]) lf.add(PARAMS, k, 0, k === 'exposure' ? 3 : 60, 0.01);
    lf.add({ print: () => console.log('export const PARAMS: LightingParams = ' + JSON.stringify(PARAMS, null, 2) + ';') }, 'print').name('print lighting params');
  });

// Expose for screenshots / debugging.
(window as unknown as { __kk: unknown }).__kk = {
  stage,
  lighting,
  ready: false,
  goToStop,
  sections,
  /** Jump to a stop (or a fractional scroll position) without animation. */
  jump(p: number) {
    const i = Math.floor(p);
    scrollToStop(sections, Math.min(i, sections.length - 1), false);
    if (p > LAST_STOP) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y0 = window.scrollY;
      window.scrollTo(0, y0 + (max - y0) * (p - LAST_STOP));
    }
    updateScroll();
    stage.snap();
  },
};

// Zoom and interactions start once every object is in place.
onLangChange(() => interact?.refresh());
Promise.all([furniture.ready, envReady, paper.ready, physical.ready]).then(() => {
  const objects = new Map<string, THREE.Object3D>([...paper.bySlot, ...physical.bySlot]);
  interact = setupInteract({
    stage,
    objects,
    codeScreen: paper.codeScreen,
    lighting,
    lamp: furniture.lamp,
    activeStop: () => Math.max(0, activeStop),
    goToStop,
  });
  (window as unknown as { __kk: { interact: Interact } }).__kk.interact = interact;
  // Compile every shader and upload every texture while the loading screen
  // is still up, so later stops don't stutter the first time they're seen.
  const textures = new Set<THREE.Texture>();
  stage.scene.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (!m) return;
    for (const mat of Array.isArray(m) ? m : [m])
      for (const v of Object.values(mat)) if ((v as THREE.Texture)?.isTexture) textures.add(v as THREE.Texture);
  });
  const warm = stage.renderer
    .compileAsync(stage.scene, stage.camera)
    .catch(() => undefined)
    .then(() => textures.forEach((tx) => stage.renderer.initTexture(tx)));
  // Then let one frame render with everything in place and reveal the room.
  void warm.then(() => requestAnimationFrame(() => {
    stage.paused = false;
    stage.snap();
    void loader.done().then(() => {
      (window as unknown as { __kk: { ready: boolean } }).__kk.ready = true;
    });
    revealing = true;
    if (!DEBUG) setupAdaptiveQuality(stage, (msg) => console.info(msg));
    // the lamp switches on with a small flicker, like an old bulb
    const flick = REDUCED_MOTION ? [0] : [250, 330, 420];
    flick.forEach((ms, i) => window.setTimeout(() => (lighting.lampOn = i % 2 === 0), ms));
  }));
});
