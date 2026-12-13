import * as THREE from 'three';
import type { Stage } from './scene/stage';
import { REDUCED_MOTION } from './scene/renderer';
import { RECORDS, type RecordDef } from './content/records';
import type { RecordShelf } from './objects/records';
import type { PlayerParts } from './objects/physical';
import { asset } from './scene/assets';
import { musicDestination, onSoundChange, setSoundEnabled, soundEnabled } from './audio';
import { onLangChange, t } from './i18n';

/**
 * The gramophone. Take a record from the shelf, it flies onto the platter,
 * the platter turns and the song plays — and keeps playing while you walk
 * around the room. A small "now playing" control sits in the header.
 *
 * The song goes through the same audio graph as the room sounds, so the
 * Sound button and the helmet's muffling apply to it too. Putting a record on
 * turns sound on.
 */

export type MusicStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'nosong';

export interface Music {
  put(id: string): void;
  /** Lift a record by hand (from the shelf or the platter); returns its disc. */
  grab(id: string): THREE.Object3D | null;
  /** Let go of a lifted record: on the gramophone, back on the shelf, or anywhere else (it goes back). */
  drop(id: string, where: 'player' | 'shelf' | 'none'): void;
  /** World position of the record seat on the platter. */
  seatWorld(): THREE.Vector3 | null;
  toggle(): void;
  next(): void;
  takeOff(): void;
  current(): RecordDef | null;
  status(): MusicStatus;
  onChange(fn: () => void): void;
}

const RPM = 33.3;
const FLY_TIME = REDUCED_MOTION ? 0.01 : 1.15;

interface Flight {
  disc: THREE.Object3D;
  t: number;
  from: { pos: THREE.Vector3; quat: THREE.Quaternion; scale: number };
  /** Where it is going, recomputed each frame (the platter may be turning). */
  to: () => { parent: THREE.Object3D; pos: THREE.Vector3; quat: THREE.Quaternion; scale: number };
  done: () => void;
}

const ICON = {
  play: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 5v14l9-7zM16 5h2.5v14H16z" fill="currentColor"/></svg>',
};

export function setupMusic(stage: Stage, gramophone: THREE.Object3D | undefined, shelfObj: THREE.Object3D | undefined): Music {
  const player = gramophone?.userData.player as PlayerParts | undefined;
  const shelf = shelfObj?.userData.shelf as RecordShelf | undefined;
  const listeners: (() => void)[] = [];
  const changed = () => {
    renderPill();
    updateMediaSession();
    for (const fn of listeners) fn();
  };

  let current: RecordDef | null = null;
  let status: MusicStatus = 'idle';
  let landed = false;
  /** Songs that turned out to be missing. */
  const missing = new Set<string>();
  /** Sound was switched off while a song played: carry on when it comes back. */
  let resumeOnSound = false;

  // ── Audio ───────────────────────────────────────────────
  const el = new Audio();
  el.preload = 'none';
  let wired = false;
  let crackle: GainNode | null = null;
  let actx: AudioContext | null = null;
  function wire(): void {
    if (wired) return;
    wired = true;
    const { ctx, node } = musicDestination();
    actx = ctx;
    const src = ctx.createMediaElementSource(el);
    const g = ctx.createGain();
    g.gain.value = 0.62;
    src.connect(g).connect(node);
    // surface noise: a soft hiss with the odd pop, only while a record turns
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.05;
      if (Math.random() < 0.00016) for (let k = 0; k < 40 && i + k < len; k++) d[i + k] += (Math.random() * 2 - 1) * Math.exp(-k / 6) * 0.9;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2600;
    band.Q.value = 0.6;
    crackle = ctx.createGain();
    crackle.gain.value = 0;
    noise.connect(band).connect(crackle).connect(node);
    noise.start();
  }
  function setCrackle(on: boolean): void {
    if (crackle && actx) crackle.gain.setTargetAtTime(on ? 0.05 : 0, actx.currentTime, 0.15);
  }
  /** The needle meeting the record: a soft thump and a burst of crackle. */
  function needleDrop(): void {
    if (!actx || !soundEnabled()) return;
    const ctx = actx;
    const { node } = musicDestination();
    const n = Math.floor(ctx.sampleRate * 0.35);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const tt = i / ctx.sampleRate;
      d[i] = Math.sin(2 * Math.PI * 70 * tt) * Math.exp(-tt * 30) * 0.5 + (Math.random() * 2 - 1) * Math.exp(-tt * 9) * 0.12;
    }
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(node);
    s.start();
  }

  el.addEventListener('playing', () => {
    status = 'playing';
    setCrackle(true);
    changed();
  });
  el.addEventListener('pause', () => {
    // (switching records sets 'loading' before this event arrives: leave that alone)
    if (status === 'playing') status = current ? 'paused' : 'idle';
    setCrackle(false);
    changed();
  });
  el.addEventListener('ended', () => next());
  el.addEventListener('error', () => {
    if (!current || !el.getAttribute('src')) return;
    missing.add(current.id);
    status = 'nosong';
    setCrackle(false);
    changed();
  });

  function startSong(): void {
    if (!current || missing.has(current.id)) {
      if (current) status = 'nosong';
      changed();
      return;
    }
    wire();
    needleDrop();
    void el.play().catch(() => {
      /* error event handles missing files; autoplay refusals leave it paused */
      if (status === 'loading') status = 'paused';
      changed();
    });
  }

  onSoundChange((on) => {
    if (!on && status === 'playing') {
      resumeOnSound = true;
      el.pause();
    } else if (on && resumeOnSound) {
      resumeOnSound = false;
      if (current && landed) void el.play().catch(() => {});
    }
  });

  // ── Records travelling between the shelf and the platter ─────
  const flights: Flight[] = [];
  const tmpQ = new THREE.Quaternion();
  const tmpV = new THREE.Vector3();
  const tmpS = new THREE.Vector3();

  function worldOf(o: THREE.Object3D) {
    o.updateWorldMatrix(true, false);
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), sc = new THREE.Vector3();
    o.matrixWorld.decompose(pos, quat, sc);
    return { pos, quat, scale: sc.x };
  }
  function fly(disc: THREE.Object3D, to: Flight['to'], done: () => void): void {
    // cancel a flight of the same disc
    const i = flights.findIndex((f) => f.disc === disc);
    if (i >= 0) flights.splice(i, 1);
    const from = worldOf(disc);
    stage.scene.attach(disc);
    flights.push({ disc, t: 0, from, to, done });
  }
  const toPlatter: Flight['to'] = () => ({ parent: player!.pivot, pos: player!.seat, quat: new THREE.Quaternion(), scale: player!.discScale });
  const toHome = (id: string): Flight['to'] => () => {
    const h = shelf!.homes.get(id)!;
    return { parent: h.parent, pos: h.pos, quat: h.quat, scale: 1 };
  };

  function sendHome(rec: RecordDef): void {
    const disc = shelf?.discs.get(rec.id);
    if (!disc || !shelf) return;
    fly(disc, toHome(rec.id), () => {});
  }

  // ── Controls ────────────────────────────────────────────
  function put(id: string): void {
    const rec = RECORDS.find((r) => r.id === id);
    if (!rec) return;
    if (current?.id === id) {
      if (landed) toggle();
      return;
    }
    // a record means music: turn sound on (this click is the user gesture)
    if (!soundEnabled()) setSoundEnabled(true);
    resumeOnSound = false;
    if (current) {
      el.pause();
      sendHome(current);
    }
    current = rec;
    landed = false;
    status = missing.has(id) ? 'nosong' : 'loading';
    if (!missing.has(id)) {
      wire();
      el.src = asset(encodeURI(rec.song));
      el.load();
    }
    changed();
    const disc = shelf?.discs.get(id);
    const land = () => {
      if (current?.id !== id) return;
      landed = true;
      startSong();
    };
    if (disc && player) fly(disc, toPlatter, land);
    else land();
  }

  /** The record on the platter, lifted by hand: needle up, music stops. */
  let lifted: { id: string; wasPlaying: boolean } | null = null;
  function grab(id: string): THREE.Object3D | null {
    const disc = shelf?.discs.get(id);
    if (!disc) return null;
    const i = flights.findIndex((f) => f.disc === disc);
    if (i >= 0) flights.splice(i, 1);
    if (current?.id === id) {
      lifted = { id, wasPlaying: status === 'playing' || status === 'loading' };
      landed = false;
      if (status !== 'nosong') status = 'paused';
      el.pause();
      setCrackle(false);
      changed();
    }
    stage.scene.attach(disc);
    return disc;
  }
  function drop(id: string, where: 'player' | 'shelf' | 'none'): void {
    const disc = shelf?.discs.get(id);
    if (!disc) return;
    if (current?.id === id) {
      const was = lifted?.wasPlaying ?? false;
      lifted = null;
      if (where === 'shelf') {
        takeOff();
        return;
      }
      // back onto the platter: the needle goes down again if it was playing
      fly(disc, toPlatter, () => {
        if (current?.id !== id) return;
        landed = true;
        if (was) startSong();
        else changed();
      });
      return;
    }
    if (where === 'player') put(id);
    else fly(disc, toHome(id), () => {});
  }

  function toggle(): void {
    if (!current) return;
    if (status === 'nosong') return;
    if (status === 'playing' || status === 'loading') {
      el.pause();
      status = 'paused';
      changed();
    } else {
      if (!soundEnabled()) setSoundEnabled(true);
      if (landed) startSong();
    }
  }

  function next(): void {
    const start = current ? RECORDS.findIndex((r) => r.id === current!.id) : -1;
    for (let k = 1; k <= RECORDS.length; k++) {
      const r = RECORDS[(start + k) % RECORDS.length];
      if (!missing.has(r.id) && r.id !== current?.id) {
        put(r.id);
        return;
      }
    }
  }

  function takeOff(): void {
    if (!current) return;
    el.pause();
    el.removeAttribute('src');
    el.load();
    sendHome(current);
    current = null;
    landed = false;
    status = 'idle';
    setCrackle(false);
    changed();
  }

  // ── Every frame: the platter turns, records fly ─────────────
  let spin = 0;
  stage.onFrame((dt) => {
    if (player) {
      const want = status === 'playing' ? (RPM / 60) * Math.PI * 2 : 0;
      // a turntable takes a moment to get up to speed and to stop
      spin += (want - spin) * (1 - Math.exp(-dt * (want > spin ? 2.2 : 1.4)));
      if (spin > 0.001) player.pivot.rotation.y -= spin * dt;
    }
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      f.t = Math.min(1, f.t + dt / FLY_TIME);
      const k = f.t * f.t * (3 - 2 * f.t);
      const dest = f.to();
      dest.parent.updateWorldMatrix(true, false);
      const wpos = dest.pos.clone().applyMatrix4(dest.parent.matrixWorld);
      const pq = new THREE.Quaternion();
      dest.parent.matrixWorld.decompose(tmpV, pq, tmpS);
      const wquat = pq.multiply(dest.quat.clone());
      const wscale = dest.scale * tmpS.x;
      f.disc.position.lerpVectors(f.from.pos, wpos, k);
      f.disc.position.y += Math.sin(Math.PI * k) * 0.22;
      tmpQ.slerpQuaternions(f.from.quat, wquat, k);
      f.disc.quaternion.copy(tmpQ);
      f.disc.scale.setScalar(f.from.scale + (wscale - f.from.scale) * k);
      if (f.t >= 1) {
        flights.splice(i, 1);
        dest.parent.add(f.disc);
        f.disc.position.copy(dest.pos);
        f.disc.quaternion.copy(dest.quat);
        f.disc.scale.setScalar(dest.scale);
        f.done();
      }
    }
  });

  // ── Header: now playing ─────────────────────────────────
  const pill = document.createElement('div');
  pill.className = 'np';
  pill.hidden = true;
  pill.setAttribute('role', 'group');
  const titleBtn = document.createElement('button');
  titleBtn.type = 'button';
  titleBtn.className = 'np__title';
  titleBtn.innerHTML = '<span class="np__disc" aria-hidden="true"></span><span class="np__text"></span>';
  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'np__btn';
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'np__btn';
  nextBtn.innerHTML = ICON.next;
  pill.append(titleBtn, playBtn, nextBtn);
  document.getElementById('lang-toggle')?.after(pill);
  titleBtn.addEventListener('click', () => {
    location.hash = '#/gramophone';
  });
  playBtn.addEventListener('click', () => toggle());
  nextBtn.addEventListener('click', () => next());

  function renderPill(): void {
    const c = t().ui;
    pill.hidden = !current;
    pill.setAttribute('aria-label', c.playerAria);
    if (!current) return;
    const name = `${current.title} · ${current.artist}`;
    const line = status === 'nosong' ? c.noSong : status === 'loading' ? c.loadingRecord : name;
    (titleBtn.querySelector('.np__text') as HTMLElement).textContent = line;
    titleBtn.setAttribute('aria-label', `${c.goToGramophone}: ${name}`);
    titleBtn.title = `${c.nowPlaying}: ${name}`;
    const playing = status === 'playing' || status === 'loading';
    pill.classList.toggle('is-playing', status === 'playing');
    playBtn.innerHTML = playing ? ICON.pause : ICON.play;
    playBtn.setAttribute('aria-label', playing ? c.pauseMusic : c.playMusic);
    playBtn.disabled = status === 'nosong';
    nextBtn.setAttribute('aria-label', c.nextRecord);
    nextBtn.title = c.nextRecord;
  }
  onLangChange(() => renderPill());

  // Media keys and the phone's lock screen.
  function updateMediaSession(): void {
    const ms = navigator.mediaSession;
    if (!ms || typeof MediaMetadata === 'undefined') return;
    if (!current) {
      ms.metadata = null;
      ms.playbackState = 'none';
      return;
    }
    ms.metadata = new MediaMetadata({ title: current.title, artist: current.artist, artwork: [{ src: asset(encodeURI(current.cover)) }] });
    ms.playbackState = status === 'playing' ? 'playing' : 'paused';
  }
  if (navigator.mediaSession) {
    try {
      // explicit play / pause: the browser may send 'play' while already playing
      navigator.mediaSession.setActionHandler('play', () => {
        if (status === 'paused') toggle();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (status === 'playing' || status === 'loading') toggle();
      });
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
    } catch {
      /* not supported */
    }
  }

  return {
    put,
    grab,
    drop,
    seatWorld: () => (player ? player.pivot.localToWorld(player.seat.clone()) : null),
    toggle,
    next,
    takeOff,
    current: () => current,
    status: () => status,
    onChange: (fn) => listeners.push(fn),
  };
}
