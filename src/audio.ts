/**
 * Sound. Off by default; nothing is created until the visitor turns it on.
 *
 * Every sound has a meaningful name. If a recording with that name is listed
 * in SOUND_FILES (e.g. public/sounds/guitar-strum.mp3), it is played;
 * otherwise a temporary sound is synthesized with Web Audio. To use your own
 * recording: put the file in public/sounds/ and add its name below.
 */
export type SoundName =
  | 'guitar-note'
  | 'guitar-strum'
  | 'snare'
  | 'wind'
  | 'coins'
  | 'shutter'
  | 'waves'
  | 'pebbles'
  | 'lamp-click'
  | 'key'
  | 'paper'
  | 'ui-tick'
  | 'snare-rim'
  | 'ball-hit'
  | 'ball-bounce'
  | 'button'
  | 'sip'
  | 'vario'
  | 'gust'
  | 'inflate';

/** Recordings that exist in public/sounds/ (name → file). Empty = all synthesized. */
export const SOUND_FILES: Partial<Record<SoundName, string>> = {
  // 'guitar-strum': 'sounds/guitar-strum.mp3',
};

let ctx: AudioContext | null = null;
let master: GainNode;
let reverb: ConvolverNode;
let enabled = false;
let muffle: BiquadFilterNode | null = null;
let muffled = false;

/** Wearing the helmet: everything sounds a little muffled. */
export function setMuffled(on: boolean): void {
  muffled = on;
  if (muffle && ctx) muffle.frequency.setTargetAtTime(on ? 900 : 20000, ctx.currentTime, 0.08);
}
const fileBuffers = new Map<string, Promise<AudioBuffer | null>>();

function ensure(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    // muffled while the helmet is on
    muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = muffled ? 900 : 20000;
    master.connect(muffle).connect(comp).connect(ctx.destination);
    // small room reverb from a synthetic impulse
    reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.4);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    reverb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    reverb.connect(wet).connect(master);
  }
  return ctx;
}

const soundListeners: ((on: boolean) => void)[] = [];
/** Called whenever sound is turned on or off (header button, or a record being put on). */
export function onSoundChange(fn: (on: boolean) => void): void {
  soundListeners.push(fn);
}

/** Where music goes: through the helmet muffle and the compressor, without the room reverb. */
export function musicDestination(): { ctx: AudioContext; node: AudioNode } {
  const c = ensure();
  return { ctx: c, node: master };
}

export function setSoundEnabled(on: boolean): void {
  const changed = enabled !== on;
  enabled = on;
  if (changed) for (const fn of soundListeners) fn(on);
  if (on) {
    const c = ensure();
    if (c.state === 'suspended') void c.resume();
  } else if (ctx && ctx.state === 'running') {
    void ctx.suspend();
  }
}

export function soundEnabled(): boolean {
  return enabled;
}

/** Output with an optional reverb send. */
function out(send = 0.5): AudioNode {
  const c = ensure();
  const g = c.createGain();
  g.connect(master);
  if (send > 0) {
    const s = c.createGain();
    s.gain.value = send;
    g.connect(s).connect(reverb);
  }
  return g;
}

function noiseBuffer(seconds: number, brown = false): AudioBuffer {
  const c = ensure();
  const b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return b;
}

function playBuffer(buf: AudioBuffer, dest: AudioNode, when = 0, rate = 1): AudioBufferSourceNode {
  const c = ensure();
  const s = c.createBufferSource();
  s.buffer = buf;
  s.playbackRate.value = rate;
  s.connect(dest);
  s.start(c.currentTime + when);
  return s;
}

// ── Karplus–Strong electric guitar ───────────────────────
const ksCache = new Map<string, AudioBuffer>();
function ksBuffer(freq: number, seconds = 2.6, bright = 0.5): AudioBuffer {
  const key = `${freq.toFixed(2)}|${bright}`;
  const hit = ksCache.get(key);
  if (hit) return hit;
  const c = ensure();
  const sr = c.sampleRate;
  const n = Math.floor(sr * seconds);
  const b = c.createBuffer(1, n, sr);
  const d = b.getChannelData(0);
  const N = Math.max(2, Math.round(sr / freq));
  const line = new Float32Array(N);
  // pluck: noise burst shaped like a pick near the bridge
  for (let i = 0; i < N; i++) line[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin((i / N) * Math.PI));
  const decay = 0.998 - 0.00003 * (freq - 80);
  let idx = 0;
  for (let i = 0; i < n; i++) {
    const cur = line[idx];
    const next = line[(idx + 1) % N];
    d[i] = cur * Math.min(1, i / 40); // soften the attack click
    // classic KS averaging lowpass; `bright` mixes in less averaging
    line[idx] = decay * ((1 - bright) * cur + bright * next);
    idx = (idx + 1) % N;
  }
  ksCache.set(key, b);
  return b;
}

function guitarChain(): AudioNode {
  const c = ensure();
  // clean single-coil tone: gentle drive, presence peak, cut above 4.5 kHz
  const drive = c.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) {
    const x = (i / 1023) * 2 - 1;
    curve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6);
  }
  drive.curve = curve;
  const peak = c.createBiquadFilter();
  peak.type = 'peaking';
  peak.frequency.value = 2400;
  peak.gain.value = 4;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4500;
  const g = c.createGain();
  g.gain.value = 0.32;
  drive.connect(peak).connect(lp).connect(g).connect(out(0.6));
  return drive;
}

/** Open strings E2 A2 D3 G3 B3 E4, indexed 0 (low E) … 5 (high e). */
const OPEN = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
/** A C-major-ish voicing so a strum sounds musical (frets per string). */
const CHORD = [-1, 3, 2, 0, 1, 0];

export function playString(stringIndex: number, fret = 0): void {
  if (!enabled) return;
  const f = OPEN[Math.max(0, Math.min(5, stringIndex))] * Math.pow(2, fret / 12);
  playBuffer(ksBuffer(f, 2.4, 0.45), guitarChain());
}

export function strum(down = true): void {
  if (!enabled) return;
  const chain = guitarChain();
  const order = down ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
  order.forEach((s, k) => {
    if (CHORD[s] < 0) return;
    playBuffer(ksBuffer(OPEN[s] * Math.pow(2, CHORD[s] / 12), 2.6, 0.45), chain, k * 0.016);
  });
}

/** Chord shapes (fret per string, low E → high e; -1 = muted). */
export const CHORDS: Record<string, number[]> = {
  Am: [-1, 0, 2, 2, 1, 0],
  F: [1, 3, 3, 2, 1, 1],
  C: [-1, 3, 2, 0, 1, 0],
  G: [3, 2, 0, 0, 0, 3],
  Em: [0, 2, 2, 0, 0, 0],
  D: [-1, -1, 0, 2, 3, 2],
};

export function strumChord(name: string, down = true): void {
  if (!enabled) return;
  const shape = CHORDS[name];
  if (!shape) return;
  const chain = guitarChain();
  const order = down ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
  order.forEach((s, k) => {
    if (shape[s] < 0) return;
    playBuffer(ksBuffer(OPEN[s] * Math.pow(2, shape[s] / 12), 2.6, 0.45), chain, k * 0.018);
  });
}

/** The chord sheet's progression: Am – F – C – G, one strum each. */
export function playProgression(onChord?: (name: string | null) => void): void {
  const seq = ['Am', 'F', 'C', 'G'];
  seq.forEach((ch, i) =>
    window.setTimeout(() => {
      strumChord(ch, true);
      onChord?.(ch);
    }, i * 850),
  );
  window.setTimeout(() => onChord?.(null), seq.length * 850);
}

/** A paraglider variometer beep; climb 0–1 raises pitch (and the caller's rate). */
function varioBeep(climb: number): void {
  const c = ensure();
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = 'square';
  o.frequency.setValueAtTime(620 + climb * 520, t);
  o.frequency.linearRampToValueAtTime(660 + climb * 560, t + 0.08);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2400;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.008);
  g.gain.setValueAtTime(0.12, t + 0.07);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(lp).connect(g).connect(out(0.05));
  o.start(t);
  o.stop(t + 0.1);
}
export function playVario(climb: number): void {
  if (!enabled) return;
  if (SOUND_FILES.vario) return play('vario');
  varioBeep(Math.max(0, Math.min(1, climb)));
}

/** A gust of wind through the window; strength 0–1. */
function gust(strength: number): void {
  swell(0.9 + strength, 260, 600 + strength * 1200, 0.15 + strength * 0.35, false, 0.15);
}
export function playGust(strength: number): void {
  if (!enabled) return;
  if (SOUND_FILES.gust) return play('gust');
  gust(Math.max(0, Math.min(1, strength)));
}

/** Snare with dynamics (recording if one exists, then velocity is ignored). */
export function playSnare(vel: number, edge: number, rim: boolean): void {
  if (!enabled) return;
  if (SOUND_FILES[rim ? 'snare-rim' : 'snare']) return play(rim ? 'snare-rim' : 'snare');
  if (rim) snareRim(vel);
  else snare(vel, edge);
}

export function playBall(onFloor: boolean, power: number): void {
  if (!enabled) return;
  if (SOUND_FILES[onFloor ? 'ball-bounce' : 'ball-hit']) return play(onFloor ? 'ball-bounce' : 'ball-hit');
  if (onFloor) ballBounce(power);
  else ballHit(power);
}

// ── Synth voices ─────────────────────────────────────────
/**
 * Snare hit. vel 0–1 (how hard), edge 0 (centre) – 1 (near the rim):
 * the centre is fuller, the edge thinner and brighter.
 */
function snare(vel = 0.8, edge = 0.2): void {
  const c = ensure();
  const t = c.currentTime;
  const o = out(0.35);
  const v = 0.25 + 0.75 * vel;
  // body
  const osc = c.createOscillator();
  osc.type = 'triangle';
  const f0 = 210 + edge * 90;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(f0 * 0.66, t + 0.08);
  const og = c.createGain();
  og.gain.setValueAtTime(0.7 * v * (1 - 0.45 * edge), t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  osc.connect(og).connect(o);
  osc.start(t);
  osc.stop(t + 0.2);
  // wires
  const nf = c.createBiquadFilter();
  nf.type = 'highpass';
  nf.frequency.value = 1300 + edge * 1200;
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.75 * v, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.16 + 0.1 * vel);
  const src = playBuffer(noiseBuffer(0.3), nf);
  nf.connect(ng).connect(o);
  src.stop(t + 0.3);
}

/** Stick on the metal rim: a short, bright, pitched click. */
function snareRim(vel = 0.8): void {
  const c = ensure();
  const t = c.currentTime;
  const o = out(0.3);
  for (const [f, g] of [[1650, 0.35], [2470, 0.22], [3900, 0.12]] as const) {
    const osc = c.createOscillator();
    osc.type = 'square';
    osc.frequency.value = f;
    const gg = c.createGain();
    gg.gain.setValueAtTime(g * (0.3 + 0.7 * vel), t);
    gg.gain.exponentialRampToValueAtTime(0.0005, t + 0.06);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = 8;
    osc.connect(bp).connect(gg).connect(o);
    osc.start(t);
    osc.stop(t + 0.08);
  }
  click(0, 5000, 0.25 * vel, 0.006);
}

/** Tennis ball on the strings: a hollow "pock". */
function ballHit(power = 0.7): void {
  const c = ensure();
  const t = c.currentTime;
  const o = out(0.15);
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(820, t);
  osc.frequency.exponentialRampToValueAtTime(380, t + 0.05);
  const g = c.createGain();
  g.gain.setValueAtTime(0.55 * (0.4 + 0.6 * power), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  osc.connect(g).connect(o);
  osc.start(t);
  osc.stop(t + 0.1);
  click(0, 1900, 0.2 * power, 0.012);
}

/** Ball on the wooden floor: low thud. */
function ballBounce(power = 0.7): void {
  const c = ensure();
  const t = c.currentTime;
  const o = out(0.12);
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(180, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.07);
  const g = c.createGain();
  g.gain.setValueAtTime(0.6 * power, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  osc.connect(g).connect(o);
  osc.start(t);
  osc.stop(t + 0.14);
  click(0, 700, 0.15 * power, 0.02);
}

function swell(seconds: number, from: number, to: number, gain: number, brown: boolean, send = 0.3): void {
  const c = ensure();
  const t = c.currentTime;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(from, t);
  lp.frequency.exponentialRampToValueAtTime(to, t + seconds * 0.45);
  lp.frequency.exponentialRampToValueAtTime(from, t + seconds);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + seconds * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  playBuffer(noiseBuffer(seconds + 0.1, brown), lp);
  lp.connect(g).connect(out(send));
}

function wind(): void {
  swell(2.8, 300, 1400, 0.5, false, 0.2);
  swell(2.2, 200, 700, 0.35, true, 0);
}

function waves(soft = false): void {
  // two overlapping breakers, then the hiss of foam
  swell(3.6, 220, soft ? 900 : 1800, soft ? 0.35 : 0.7, true, 0.25);
  const c = ensure();
  window.setTimeout(() => {
    if (!enabled) return;
    swell(2.6, 900, soft ? 2500 : 5000, soft ? 0.12 : 0.22, false, 0.2);
  }, 900);
  void c;
}

function ping(freq: number, when: number, dur: number, gain: number, dest: AudioNode): void {
  const c = ensure();
  const t = c.currentTime + when;
  for (const [mul, g] of [[1, 1], [2.76, 0.5], [5.4, 0.25]] as const) {
    const o = c.createOscillator();
    o.frequency.value = freq * mul;
    const gg = c.createGain();
    gg.gain.setValueAtTime(gain * g, t);
    gg.gain.exponentialRampToValueAtTime(0.0001, t + dur / mul);
    o.connect(gg).connect(dest);
    o.start(t);
    o.stop(t + dur);
  }
}

function coins(): void {
  const o = out(0.3);
  for (let i = 0; i < 7; i++) ping(2600 + Math.random() * 2600, i * 0.045 + Math.random() * 0.03, 0.35, 0.09, o);
}

function click(when: number, freq: number, gain: number, len = 0.02, dest?: AudioNode): void {
  const c = ensure();
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 1.2;
  const g = c.createGain();
  const t = c.currentTime + when;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  const s = c.createBufferSource();
  s.buffer = noiseBuffer(len + 0.02);
  s.connect(bp).connect(g).connect(dest ?? out(0.15));
  s.start(t);
}

function shutter(): void {
  click(0, 3200, 0.9, 0.025);
  click(0.065, 2200, 0.7, 0.035);
}

function pebbles(): void {
  waves(true);
  const o = out(0.2);
  for (let i = 0; i < 5; i++) ping(1800 + Math.random() * 900, 0.15 + i * 0.07 + Math.random() * 0.05, 0.06, 0.05, o);
}

function paper(): void {
  const c = ensure();
  const t = c.currentTime;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1200, t);
  bp.frequency.exponentialRampToValueAtTime(4200, t + 0.25);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  playBuffer(noiseBuffer(0.35), bp);
  bp.connect(g).connect(out(0.1));
}

const SYNTH: Record<SoundName, () => void> = {
  'guitar-note': () => playString(3),
  'guitar-strum': () => strum(true),
  snare: () => snare(),
  'snare-rim': () => snareRim(),
  'ball-hit': () => ballHit(),
  'ball-bounce': () => ballBounce(),
  button: () => click(0, 4200, 0.18, 0.008),
  vario: () => varioBeep(0.6),
  gust: () => gust(0.7),
  inflate: () => {
    swell(1.6, 250, 2200, 0.45, false, 0.15);
    swell(1.2, 120, 500, 0.3, true, 0);
  },
  sip: () => {
    // a short slurp: noise through a band-pass that slides up
    const c = ensure();
    const t = c.currentTime;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3;
    bp.frequency.setValueAtTime(500, t);
    bp.frequency.exponentialRampToValueAtTime(1600, t + 0.35);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    const src = playBuffer(noiseBuffer(0.5), bp);
    bp.connect(g).connect(out(0.1));
    src.stop(t + 0.5);
  },
  wind,
  coins,
  shutter,
  waves: () => waves(false),
  pebbles,
  'lamp-click': () => {
    click(0, 1800, 0.6, 0.015);
    click(0.04, 1200, 0.3, 0.02);
  },
  key: () => click(0, 2600 + Math.random() * 600, 0.25, 0.012),
  paper,
  'ui-tick': () => click(0, 3500, 0.12, 0.01),
};

async function loadFile(path: string): Promise<AudioBuffer | null> {
  const c = ensure();
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}${path}`);
    if (!r.ok) return null;
    return await c.decodeAudioData(await r.arrayBuffer());
  } catch {
    return null;
  }
}

/** Play a named sound (recording if available, otherwise synthesized). */
export function play(name: SoundName): void {
  if (!enabled) return;
  const file = SOUND_FILES[name];
  if (file) {
    let p = fileBuffers.get(file);
    if (!p) {
      p = loadFile(file);
      fileBuffers.set(file, p);
    }
    void p.then((buf) => (buf ? playBuffer(buf, out(0.15)) : SYNTH[name]()));
    return;
  }
  SYNTH[name]();
}
