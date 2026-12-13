import './styles/main.css';
import './styles/docs.css';
import * as THREE from 'three';
import { Stage } from './scene/stage';
import { createRoom } from './scene/room';
import { createLighting } from './scene/lighting';
import { createAllPlaceholders } from './objects/placeholders';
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
const room = createRoom();
stage.scene.add(room.group);
const lighting = createLighting();
stage.scene.add(lighting.group);
for (const p of createAllPlaceholders()) stage.scene.add(p);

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

stage.onFrame(() => {
  const p = stage.progress;
  // Dawn: night until the Lincoln stop, then blue dawn, then sunrise at the end.
  const dawn = THREE.MathUtils.clamp((p - 4.5) / (LAST_STOP - 4.5), 0, 1);
  lighting.setDawn(dawn);
});

stage.start();

if (DEBUG) setupDebug(stage);

// Expose for screenshots / debugging.
(window as unknown as { __kk: unknown }).__kk = {
  stage,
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
