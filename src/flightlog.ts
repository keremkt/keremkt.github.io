import { FLIGHT_ROWS } from './objects/logbook';
import { playVario } from './audio';
import { REDUCED_MOTION } from './scene/renderer';
import { t } from './i18n';

/**
 * A flight from the logbook, replayed: the altitude trace draws itself
 * over a few seconds and the vario beeps while it climbs. The traces are
 * generated from the logbook's time and max altitude (deterministic per
 * flight), so they look like plausible flights, not recorded tracks.
 */

export const FLIGHTS = FLIGHT_ROWS.map((r, i) => ({
  index: i,
  date: r[0],
  launch: r[1],
  minutes: parseInt(r[2], 10) || 0,
  maxAlt: parseInt(r[3], 10) || 0,
})).filter((f) => f.minutes > 0);

export const KITING_ROW = 0;

function rng(seed: number): () => number {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Altitude above launch, 0..1 of time → metres. */
function trace(minutes: number, maxAlt: number, seed: number, n = 240): number[] {
  const r = rng(seed + 7);
  const pts: number[] = [];
  let alt = 0;
  let v = 0;
  // thermals: a few climbs, more for longer flights
  const thermals = Array.from({ length: Math.max(1, Math.round(minutes / 9)) }, () => ({ at: 0.08 + r() * 0.7, len: 0.06 + r() * 0.12, rate: 0.6 + r() }));
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    let climb = -0.35; // gliding: always sinking
    for (const th of thermals) if (x > th.at && x < th.at + th.len) climb += th.rate * 2.2;
    v += (climb - v) * 0.15 + (r() - 0.5) * 0.25;
    alt += v;
    pts.push(alt);
  }
  // launch is a hill: start a little above the landing, end on the ground
  const min = Math.min(...pts);
  const lifted = pts.map((a) => a - min);
  const peak = Math.max(...lifted) || 1;
  return lifted.map((a, i) => {
    const x = i / (n - 1);
    const land = Math.min(1, (1 - x) / 0.16); // glide down to land
    const launch = Math.min(1, x / 0.03 + 0.15);
    return (a / peak) * maxAlt * Math.min(land, launch);
  });
}

export interface FlightView {
  el: HTMLElement;
  dispose(): void;
}

export function buildFlightView(i: number, onFly: () => void): FlightView {
  const ui = t().ui;
  const row = FLIGHT_ROWS[i];
  const el = document.createElement('div');
  el.className = 'flight';
  const kiting = i === KITING_ROW;
  const f = FLIGHTS.find((x) => x.index === i);
  el.innerHTML = `
    <p class="flight__kicker">${ui.flightTitle.replace('{n}', String(i + 1))}</p>
    <h2 class="flight__title">${row[0]} · ${row[1]}</h2>
    ${kiting ? `<p class="flight__note">${ui.kitingNote}</p><button type="button" class="flight__fly">${ui.pickWing}</button>` : `
    <canvas class="flight__chart" width="900" height="360" role="img"></canvas>
    <dl class="flight__stats"><div><dt>${ui.duration}</dt><dd>${row[2]}</dd></div><div><dt>${ui.maxAlt}</dt><dd>${row[3]}</dd></div></dl>
    <button type="button" class="flight__replay">↻ ${ui.replay}</button>`}`;
  if (kiting || !f) {
    el.querySelector('.flight__fly')?.addEventListener('click', onFly);
    return { el, dispose: () => {} };
  }
  const canvas = el.querySelector<HTMLCanvasElement>('canvas')!;
  canvas.setAttribute('aria-label', `${ui.maxAlt} ${row[3]}, ${ui.duration} ${row[2]}`);
  const g = canvas.getContext('2d')!;
  const data = trace(f.minutes, f.maxAlt, i);
  const W = canvas.width, H = canvas.height;
  const pad = { l: 70, r: 24, t: 24, b: 44 };
  const top = Math.ceil((f.maxAlt * 1.1) / 100) * 100;
  const X = (k: number) => pad.l + (k / (data.length - 1)) * (W - pad.l - pad.r);
  const Y = (a: number) => H - pad.b - (a / top) * (H - pad.t - pad.b);
  let raf = 0;
  let start = 0;
  let lastBeep = 0;

  function draw(p: number): void {
    g.clearRect(0, 0, W, H);
    // grid
    g.font = '500 20px "Inter Variable", sans-serif';
    g.fillStyle = 'rgba(40,50,80,0.55)';
    g.strokeStyle = 'rgba(40,50,80,0.14)';
    g.lineWidth = 1;
    const step = top > 1000 ? 500 : top > 400 ? 100 : 50;
    for (let a = 0; a <= top; a += step) {
      g.beginPath();
      g.moveTo(pad.l, Y(a));
      g.lineTo(W - pad.r, Y(a));
      g.stroke();
      g.fillText(`${a} m`, 8, Y(a) + 6);
    }
    g.fillText('0', pad.l - 6, H - 12);
    g.fillText(`${f!.minutes} min`, W - pad.r - 70, H - 12);
    // trace
    const n = Math.max(2, Math.floor(p * (data.length - 1)) + 1);
    const grad = g.createLinearGradient(0, pad.t, 0, H - pad.b);
    grad.addColorStop(0, 'rgba(240,90,26,0.35)');
    grad.addColorStop(1, 'rgba(240,90,26,0.02)');
    g.beginPath();
    g.moveTo(X(0), Y(0));
    for (let k = 0; k < n; k++) g.lineTo(X(k), Y(data[k]));
    g.lineTo(X(n - 1), Y(0));
    g.closePath();
    g.fillStyle = grad;
    g.fill();
    g.beginPath();
    for (let k = 0; k < n; k++) (k ? g.lineTo : g.moveTo).call(g, X(k), Y(data[k]));
    g.strokeStyle = '#f05a1a';
    g.lineWidth = 3.5;
    g.lineJoin = 'round';
    g.stroke();
    // the pilot
    const k = n - 1;
    g.fillStyle = '#1d4f91';
    g.beginPath();
    g.arc(X(k), Y(data[k]), 7, 0, Math.PI * 2);
    g.fill();
  }

  function frame(now: number): void {
    if (!start) start = now;
    const dur = REDUCED_MOTION ? 1 : 6500;
    const p = Math.min(1, (now - start) / dur);
    draw(p);
    // vario: beep while climbing, faster when climbing harder
    const k = Math.floor(p * (data.length - 1));
    const climb = (data[Math.min(data.length - 1, k + 2)] - data[Math.max(0, k - 2)]) / (f!.maxAlt || 1);
    const period = 420 - Math.min(1, climb * 18) * 300;
    if (climb > 0.004 && now - lastBeep > period) {
      lastBeep = now;
      playVario(Math.min(1, climb * 18));
    }
    if (p < 1) raf = requestAnimationFrame(frame);
  }
  function replay(): void {
    cancelAnimationFrame(raf);
    start = 0;
    raf = requestAnimationFrame(frame);
  }
  el.querySelector('.flight__replay')!.addEventListener('click', replay);
  replay();
  return { el, dispose: () => cancelAnimationFrame(raf) };
}
