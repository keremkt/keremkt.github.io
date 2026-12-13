import './styles/main.css';
import './styles/docs.css';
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
import { SLOTS } from './scene/layout';
import { STOPS } from './scene/layout';
import { LAST_STOP } from './scene/camera-path';
import { readScrollProgress, scrollToStop } from './scroll';
import { onLangChange, setLang, getLang } from './i18n';
import { buildRail, buildStops, renderChrome, renderRail, renderSoundButton, renderStopTexts, setActiveRail } from './ui';
import { DEBUG, setupDebug } from './debug';
import { REDUCED_MOTION } from './scene/renderer';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const main = document.getElementById('stops') as HTMLElement;
const nav = document.getElementById('rail') as HTMLElement;

// ── DOM ────────────────────────────────────────────────
const sections = buildStops(main);
const railLinks = buildRail(nav, (i) => goToStop(i));
let soundOn = false;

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
  soundOn = !soundOn;
  renderSoundButton(soundOn);
});

// ── 3D ─────────────────────────────────────────────────
const stage = new Stage(canvas);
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
setPaperAnisotropy(Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()));
const paper = createPaperObjects(fixtures.shelfTop);
stage.scene.add(paper.group);
for (const p of createAllPlaceholders(PAPER_SLOTS)) stage.scene.add(p);
// Temporary screen on the old-laptop placeholder until the model lands (phase 4).
{
  const s = SLOTS.find((x) => x.id === 'old-laptop')!;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), paper.codeScreen.material);
  scr.position.set(s.pos[0], s.pos[1] + 0.01, s.pos[2] + s.size[2] / 2 + 0.002);
  scr.name = 'old-laptop-screen';
  stage.scene.add(scr);
}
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
  }
}
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', updateScroll);

function goToStop(i: number): void {
  scrollToStop(sections, i, !REDUCED_MOTION);
  history.replaceState(history.state, '', `#${sections[i].id}`);
}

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
  stage.renderer.toneMappingExposure = PARAMS.exposure;
  // From above (finale) the ceiling and the outside backdrop are hidden.
  const above = stage.camera.position.y > 2.95;
  room.ceiling.visible = !above;
  sky.mesh.visible = !above;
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

Promise.all([furniture.ready, envReady, paper.ready]).then(() => {
  (window as unknown as { __kk: { ready: boolean } }).__kk.ready = true;
});
