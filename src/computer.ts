import * as THREE from 'three';
import type { Stage } from './scene/stage';
import { IS_TOUCH } from './scene/renderer';
import { getLang, onLangChange, t } from './i18n';
import { COMPUTER_TEXT, type ComputerText } from './content/computers';
import { roll, onRollChange } from './photo-roll';
import { LINKS, email } from './ui';
import { play, strumChord } from './audio';

/**
 * Use the computers. The camera moves square in front of the laptop's
 * screen and a small HTML desktop is laid exactly over the screen in the
 * 3D view (a perspective transform from the screen's four corners), so it
 * looks like the laptop's own display, and it can be clicked and typed in.
 *   old-laptop: a 2018 desktop with a Python shell that runs simple code
 *   macbook:    today's desktop: Terminal, Notes, Photos (the shots you
 *               took with the camera), Music and Contact.
 */

export type ComputerId = 'old-laptop' | 'macbook';

export interface ComputerDeps {
  stage: Stage;
  objects: Map<string, THREE.Object3D>;
  lighting: { lampOn: boolean; setLampOn(on: boolean): void };
  /** Called after the computer closes (go back to the normal zoom). */
  onClose(id: ComputerId): void;
}

export interface Computers {
  open(id: ComputerId): void;
  close(): void;
  active(): ComputerId | null;
}

const ct = (): ComputerText => COMPUTER_TEXT[getLang()];
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// ── Screen geometry ─────────────────────────────────────────
interface Screen {
  corners: THREE.Vector3[]; // TL, TR, BR, BL (world)
  width: number;
  height: number;
}

function findScreen(id: ComputerId, root: THREE.Object3D): Screen | null {
  root.updateMatrixWorld(true);
  let mesh: THREE.Mesh | null = null;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || mesh) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (id === 'old-laptop' ? m.name === 'old-laptop-screen' : !!mat.emissiveMap) mesh = m;
  });
  if (!mesh) return null;
  const m = mesh as THREE.Mesh;
  const inv = root.matrixWorld.clone().invert();
  const p = m.geometry.attributes.position;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
  const box = new THREE.Box3().setFromPoints(pts);
  const size = box.getSize(new THREE.Vector3());
  const nx = (v: THREE.Vector3) => (v.x - box.min.x) / size.x;
  const ny = (v: THREE.Vector3) => (v.y - box.min.y) / size.y;
  const pick = (sx: number, sy: number) => pts.reduce((best, v) => (sx * nx(v) + sy * ny(v) > sx * nx(best) + sy * ny(best) ? v : best));
  // the display area sits a little inside the glass
  const inset = id === 'macbook' ? { x: 0.006, top: 0.006, bottom: 0.004 } : { x: 0.0, top: 0.0, bottom: 0.0 };
  const [tl, tr, br, bl] = [pick(-1, 1), pick(1, 1), pick(1, -1), pick(-1, -1)].map((v) => v.clone());
  const lerp = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
  const TL = lerp(lerp(tl, tr, inset.x), lerp(bl, br, inset.x), inset.top);
  const TR = lerp(lerp(tr, tl, inset.x), lerp(br, bl, inset.x), inset.top);
  const BR = lerp(lerp(br, bl, inset.x), lerp(tr, tl, inset.x), inset.bottom);
  const BL = lerp(lerp(bl, br, inset.x), lerp(tl, tr, inset.x), inset.bottom);
  const corners = [TL, TR, BR, BL].map((v) => v.applyMatrix4(root.matrixWorld));
  return { corners, width: corners[0].distanceTo(corners[1]), height: corners[0].distanceTo(corners[3]) };
}

/** CSS matrix3d that maps a w×h box onto four points (TL, TR, BR, BL). */
function homography(w: number, h: number, d: { x: number; y: number }[]): string {
  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const { x: X, y: Y } = d[i];
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]);
    b.push(X);
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]);
    b.push(Y);
  }
  // Gaussian elimination
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const [a1, b1, c1, d1, e1, f1, g1, h1] = b.map((v, i) => v / A[i][i]);
  return `matrix3d(${[a1, d1, 0, g1, b1, e1, 0, h1, 0, 0, 1, 0, c1, f1, 0, 1].map((v) => +v.toFixed(10)).join(',')})`;
}

// ── A very small Python, enough for a first program ────────
type PyVal = number | string;
function runPython(line: string, vars: Map<string, PyVal>): { out?: string; exit?: boolean; zen?: boolean; help?: boolean } {
  const src = line.trim();
  if (!src) return {};
  if (/^(exit|quit)\(\)$/.test(src)) return { exit: true };
  if (/^help(\(\))?$/.test(src)) return { help: true };
  if (src === 'import this') return { zen: true };
  const repr = (v: PyVal) => (typeof v === 'string' ? `'${v}'` : fmt(v));
  const fmt = (v: PyVal) => (typeof v === 'number' ? (Number.isInteger(v) && !String(v).includes('e') ? String(v) : String(+v.toPrecision(15))) : v);
  try {
    const asg = /^([A-Za-z_]\w*)\s*=(?!=)\s*(.+)$/.exec(src);
    if (asg) {
      vars.set(asg[1], evalExpr(asg[2], vars));
      return {};
    }
    const pr = /^print\s*\((.*)\)$/.exec(src);
    if (pr) {
      if (!pr[1].trim()) return { out: '' };
      return { out: splitArgs(pr[1]).map((a) => fmt(evalExpr(a, vars))).join(' ') };
    }
    if (/^print\s+/.test(src)) return { out: "  File \"<stdin>\", line 1\n    " + src + "\n        ^\nSyntaxError: Missing parentheses in call to 'print'" };
    return { out: repr(evalExpr(src, vars)) };
  } catch (e) {
    return { out: `Traceback (most recent call last):\n  File "<stdin>", line 1, in <module>\n${(e as Error).message}` };
  }
}
function splitArgs(s: string): string[] {
  const out: string[] = [];
  let depth = 0, q = '', cur = '';
  for (const ch of s) {
    if (q) {
      if (ch === q) q = '';
    } else if (ch === '"' || ch === "'") q = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) {
      out.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}
function evalExpr(s: string, vars: Map<string, PyVal>): PyVal {
  const toks = s.match(/\s*(\d+\.?\d*|\.\d+|"[^"]*"|'[^']*'|\*\*|\/\/|[A-Za-z_]\w*|[-+*/%()])/g);
  if (!toks || toks.join('').replace(/\s/g, '') !== s.replace(/\s/g, '')) throw new Error('SyntaxError: invalid syntax');
  const tk = toks.map((x) => x.trim());
  let i = 0;
  const peek = () => tk[i];
  const take = () => tk[i++];
  const num = (v: PyVal, op: string): number => {
    if (typeof v !== 'number') throw new Error(`TypeError: unsupported operand type(s) for ${op}: 'str'`);
    return v;
  };
  function atom(): PyVal {
    const x = take();
    if (x === undefined) throw new Error('SyntaxError: unexpected EOF while parsing');
    if (x === '(') {
      const v = add();
      if (take() !== ')') throw new Error('SyntaxError: invalid syntax');
      return v;
    }
    if (x === '-') return -num(power(), '-');
    if (x === '+') return num(power(), '+');
    if (/^["']/.test(x)) return x.slice(1, -1);
    if (/^[\d.]/.test(x)) return parseFloat(x);
    if (/^[A-Za-z_]/.test(x)) {
      if (x === 'True') return 1;
      if (x === 'False') return 0;
      const v = vars.get(x);
      if (v === undefined) throw new Error(`NameError: name '${x}' is not defined`);
      return v;
    }
    throw new Error('SyntaxError: invalid syntax');
  }
  function power(): PyVal {
    const a = atom();
    if (peek() === '**') {
      take();
      return Math.pow(num(a, '**'), num(power(), '**'));
    }
    return a;
  }
  function mul(): PyVal {
    let a = power();
    while (['*', '/', '//', '%'].includes(peek())) {
      const op = take();
      const b = power();
      if (op === '*' && typeof a === 'string' && typeof b === 'number') a = a.repeat(Math.max(0, b));
      else if (op === '*' && typeof b === 'string' && typeof a === 'number') a = b.repeat(Math.max(0, a));
      else {
        const x = num(a, op), y = num(b, op);
        if (op !== '*' && y === 0) throw new Error('ZeroDivisionError: division by zero');
        a = op === '*' ? x * y : op === '/' ? x / y : op === '//' ? Math.floor(x / y) : ((x % y) + y) % y;
      }
    }
    return a;
  }
  function add(): PyVal {
    let a = mul();
    while (peek() === '+' || peek() === '-') {
      const op = take();
      const b = mul();
      if (op === '+' && typeof a === 'string' && typeof b === 'string') a = a + b;
      else if (typeof a === 'string' || typeof b === 'string') throw new Error(`TypeError: can only concatenate str (not "${typeof a === 'string' ? 'int' : 'str'}") to str`);
      else a = op === '+' ? a + b : a - b;
    }
    return a;
  }
  const v = add();
  if (i < tk.length) throw new Error('SyntaxError: invalid syntax');
  return v;
}

// ── Icons (simple line drawings) ─────────────────────────
const ico = (d: string, extra = '') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${extra}><path d="${d}"/></svg>`;

export function setupComputers(d: ComputerDeps): Computers {
  const { stage } = d;
  let current: ComputerId | null = null;
  let screen: Screen | null = null;
  let pxW = 960;
  let pxH = 600;

  const el = document.createElement('div');
  el.className = 'pc';
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'false');
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'pc-close';
  closeBtn.hidden = true;
  closeBtn.addEventListener('click', () => close());
  document.body.append(el, closeBtn);

  // ── Old laptop ────────────────────────────────────────
  const pyVars = new Map<string, PyVal>();
  function buildHp(): void {
    const c = ct();
    el.innerHTML = `
      <div class="hp">
        <div class="hp__desk">
          <button type="button" class="hp__icon" data-open="py">${ico('M8 3h5a3 3 0 0 1 3 3v4H8a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h1 M16 21h-5a3 3 0 0 1-3-3v-4h8a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-1')}<span>Python</span></button>
          <button type="button" class="hp__icon" data-open="notes">${ico('M6 3h9l3 3v15H6z M9 9h6 M9 13h6 M9 17h4')}<span>${esc(c.notesFile)}</span></button>
        </div>
        <section class="hp__win hp__win--py" data-app="py" aria-label="${esc(c.pythonShell)}">
          <header class="hp__title"><span>${esc(c.pythonShell)}</span><button type="button" class="hp__x" data-close="py" aria-label="${esc(c.close)}">✕</button></header>
          <div class="hp__py"><pre class="hp__out"></pre><label class="hp__prompt"><span>&gt;&gt;&gt;</span><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Python"></label></div>
        </section>
        <section class="hp__win hp__win--notes" data-app="notes" hidden aria-label="${esc(c.notesName)}">
          <header class="hp__title"><span>${esc(c.notesName)}</span><button type="button" class="hp__x" data-close="notes" aria-label="${esc(c.close)}">✕</button></header>
          <textarea class="hp__notes" spellcheck="false" aria-label="${esc(c.notesFile)}">${esc(c.oldNotes)}</textarea>
        </section>
        <div class="hp__menu" hidden>
          <button type="button" data-open="py">Python</button>
          <button type="button" data-open="notes">${esc(c.notesFile)}</button>
          <button type="button" data-shutdown>${esc(c.shutDown)}</button>
        </div>
        <footer class="hp__task">
          <button type="button" class="hp__start" aria-haspopup="true">${esc(c.start)}</button>
          <span class="hp__tasks"></span>
          <span class="hp__clock">16:20</span>
        </footer>
      </div>`;
    const out = el.querySelector<HTMLElement>('.hp__out')!;
    const input = el.querySelector<HTMLInputElement>('.hp__prompt input')!;
    out.textContent = `${c.pyBanner}\n>>> print("Hello, world!")\nHello, world!\n`;
    const history: string[] = [];
    let hi = 0;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && history.length) {
        hi = Math.max(0, hi - 1);
        input.value = history[hi];
        e.preventDefault();
      } else if (e.key === 'ArrowDown' && history.length) {
        hi = Math.min(history.length, hi + 1);
        input.value = history[hi] ?? '';
        e.preventDefault();
      } else if (e.key === 'Enter') {
        const line = input.value;
        input.value = '';
        if (line.trim()) history.push(line);
        hi = history.length;
        const r = runPython(line, pyVars);
        out.textContent += `>>> ${line}\n`;
        if (r.exit) {
          showWin('py', false);
          out.textContent = `${ct().pyBanner}\n`;
          return;
        }
        if (r.help) out.textContent += `${ct().pyHelp}\n`;
        if (r.zen) out.textContent += `${ct().pyZen}\n`;
        if (r.out !== undefined) out.textContent += `${r.out}\n`;
        out.parentElement!.scrollTop = out.parentElement!.scrollHeight;
      } else play('key');
    });
    const menu = el.querySelector<HTMLElement>('.hp__menu')!;
    el.querySelector('.hp__start')!.addEventListener('click', () => (menu.hidden = !menu.hidden));
    el.querySelector('[data-shutdown]')!.addEventListener('click', () => close());
    el.querySelector('.hp__clock')!.textContent = new Date().toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    updateTasks();
  }

  // ── MacBook ───────────────────────────────────────────
  type MacApp = 'terminal' | 'notes' | 'photos' | 'music' | 'contact';
  const MAC_APPS: [MacApp, string][] = [
    ['terminal', 'M4 5h16v14H4z M7 9l3 3-3 3 M12 15h5'],
    ['notes', 'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4'],
    ['photos', 'M4 6h16v12H4z M7 15l3-4 3 3 2-2 3 3 M15.5 9.5h.01'],
    ['music', 'M9 18V6l10-2v12 M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0z M19 16a2 2 0 1 1-4 0 2 2 0 0 1 4 0z'],
    ['contact', 'M3 6h18v12H3z M3 6l9 7 9-7'],
  ];
  let macApp: MacApp | null = 'terminal';
  let photoIndex = -1;
  const termLines: string[] = [];
  function buildMac(): void {
    const c = ct();
    const name = (a: MacApp) => ({ terminal: c.terminal, notes: c.notes, photos: c.photos, music: c.music, contact: c.contact })[a];
    el.innerHTML = `
      <div class="mac">
        <header class="mac__menubar"><span class="mac__logo" aria-hidden="true">●</span><strong class="mac__appname"></strong><span class="mac__clock"></span></header>
        <section class="mac__win" hidden>
          <header class="mac__title"><button type="button" class="mac__dot mac__dot--close" aria-label="${esc(c.close)}"></button><span class="mac__dot"></span><span class="mac__dot"></span><span class="mac__wintitle"></span></header>
          <div class="mac__body"></div>
        </section>
        <nav class="mac__dock">
          ${MAC_APPS.map(([a, icon]) => `<button type="button" class="mac__app mac__app--${a}" data-app="${a}" aria-label="${esc(name(a))}" title="${esc(name(a))}">${ico(icon)}</button>`).join('')}
        </nav>
      </div>`;
    el.querySelector('.mac__dot--close')!.addEventListener('click', () => openMac(null));
    el.querySelectorAll<HTMLElement>('.mac__app').forEach((b) => b.addEventListener('click', () => openMac(b.dataset.app as MacApp)));
    el.querySelector('.mac__clock')!.textContent = new Date().toLocaleString(getLang() === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    openMac(macApp);
  }

  function openMac(app: MacApp | null): void {
    macApp = app;
    const c = ct();
    const win = el.querySelector<HTMLElement>('.mac__win');
    if (!win) return;
    const body = win.querySelector<HTMLElement>('.mac__body')!;
    el.querySelectorAll<HTMLElement>('.mac__app').forEach((b) => b.classList.toggle('is-open', b.dataset.app === app));
    const name = app ? ({ terminal: c.terminal, notes: c.notes, photos: c.photos, music: c.music, contact: c.contact })[app] : 'Finder';
    el.querySelector('.mac__appname')!.textContent = name;
    if (!app) {
      win.hidden = true;
      return;
    }
    win.hidden = false;
    win.dataset.app = app;
    win.querySelector('.mac__wintitle')!.textContent = name;
    if (app === 'terminal') {
      body.innerHTML = `<div class="term"><pre class="term__out"></pre><label class="term__prompt"><span>kerem@macbook ~ %</span><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="${esc(c.terminal)}"></label></div>`;
      const out = body.querySelector<HTMLElement>('.term__out')!;
      const input = body.querySelector<HTMLInputElement>('input')!;
      if (!termLines.length) termLines.push(c.termWelcome);
      out.textContent = termLines.join('\n');
      const hist: string[] = [];
      let hi = 0;
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && hist.length) {
          hi = Math.max(0, hi - 1);
          input.value = hist[hi];
          e.preventDefault();
          return;
        }
        if (e.key === 'ArrowDown' && hist.length) {
          hi = Math.min(hist.length, hi + 1);
          input.value = hist[hi] ?? '';
          e.preventDefault();
          return;
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          const m = /^(cat\s+)(\S*)$/.exec(input.value);
          if (m) {
            const f = Object.keys(ct().files).find((k) => k.startsWith(m[2]));
            if (f) input.value = m[1] + f;
          }
          return;
        }
        if (e.key !== 'Enter') {
          play('key');
          return;
        }
        const cmd = input.value.trim();
        input.value = '';
        if (cmd) hist.push(cmd);
        hi = hist.length;
        termLines.push(`kerem@macbook ~ % ${cmd}`);
        const res = runTerminal(cmd);
        if (res === null) return; // the command switched apps
        if (res === '\f') termLines.length = 0;
        else if (res) termLines.push(res);
        out.textContent = termLines.join('\n');
        body.querySelector('.term')!.scrollTop = 1e6;
      });
      body.querySelector('.term')!.scrollTop = 1e6;
      if (!IS_TOUCH) input.focus({ preventScroll: true });
    } else if (app === 'notes') {
      const notes = [c.nowNote, c.todoNote];
      body.innerHTML = `<div class="notes"><ul class="notes__list">${notes
        .map((n, i) => `<li><button type="button" data-i="${i}"${i === 0 ? ' aria-current="true"' : ''}>${esc(n.split('\n')[0])}</button></li>`)
        .join('')}</ul><article class="notes__text"></article></div>`;
      const text = body.querySelector<HTMLElement>('.notes__text')!;
      const show = (i: number) => {
        const [title, ...rest] = notes[i].split('\n');
        text.innerHTML = `<h3>${esc(title)}</h3>${rest.map((l) => (l ? `<p>${esc(l)}</p>` : '')).join('')}`;
        body.querySelectorAll('.notes__list button').forEach((b, k) => b.toggleAttribute('aria-current', k === i));
      };
      body.querySelectorAll<HTMLElement>('.notes__list button').forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.i))));
      show(0);
    } else if (app === 'photos') {
      renderPhotos(body);
    } else if (app === 'music') {
      const chords = ['Am', 'F', 'C', 'G'];
      body.innerHTML = `<div class="music"><p>${esc(c.musicIntro)}</p><div class="music__chords">${chords
        .map((ch) => `<button type="button" data-chord="${ch}">${ch}</button>`)
        .join('')}</div><button type="button" class="music__play">▶ ${esc(c.musicPlay)}</button></div>`;
      body.querySelectorAll<HTMLElement>('[data-chord]').forEach((b) => b.addEventListener('click', () => strumChord(b.dataset.chord!)));
      body.querySelector('.music__play')!.addEventListener('click', () => playProgression(body));
    } else if (app === 'contact') {
      const mail = email();
      body.innerHTML = `<div class="contactapp"><p>${esc(c.contactIntro)}</p><ul>
        <li><a href="${LINKS.github}" target="_blank" rel="noopener">GitHub</a></li>
        <li><a href="${LINKS.instagram}" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a class="contactapp__mail">${esc(t().ui.emailLabel)}</a></li></ul></div>`;
      const a = body.querySelector<HTMLAnchorElement>('.contactapp__mail')!;
      a.href = `mailto:${mail}`;
      a.textContent = mail;
    }
  }

  function playProgression(body?: HTMLElement): void {
    const chords = ['Am', 'F', 'C', 'G'];
    chords.forEach((ch, i) =>
      window.setTimeout(() => {
        strumChord(ch);
        body?.querySelectorAll<HTMLElement>('[data-chord]').forEach((b) => b.classList.toggle('is-on', b.dataset.chord === ch));
      }, i * 900),
    );
    window.setTimeout(() => body?.querySelectorAll('[data-chord]').forEach((b) => b.classList.remove('is-on')), chords.length * 900);
  }

  function renderPhotos(body: HTMLElement): void {
    const c = ct();
    if (!roll.length) {
      body.innerHTML = `<div class="photos photos--empty"><p>${esc(c.photosEmpty)}</p></div>`;
      return;
    }
    if (photoIndex >= roll.length) photoIndex = -1;
    if (photoIndex >= 0) {
      body.innerHTML = `<div class="photos photos--one"><button type="button" class="photos__back">‹ ${esc(c.photos)}</button><img alt="" src="${roll[photoIndex].url}"></div>`;
      body.querySelector('.photos__back')!.addEventListener('click', () => {
        photoIndex = -1;
        renderPhotos(body);
      });
      return;
    }
    body.innerHTML = `<div class="photos"><p class="photos__count">${esc(c.photosCount.replace('{n}', String(roll.length)))}</p><div class="photos__grid">${roll
      .map((s, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}"><img alt="" src="${s.url}"></button>`)
      .join('')}</div></div>`;
    body.querySelectorAll<HTMLElement>('.photos__grid button').forEach((b) =>
      b.addEventListener('click', () => {
        photoIndex = Number(b.dataset.i);
        renderPhotos(body);
      }),
    );
  }
  onRollChange(() => {
    if (current === 'macbook' && macApp === 'photos') {
      const body = el.querySelector<HTMLElement>('.mac__body');
      if (body) renderPhotos(body);
    }
  });

  function runTerminal(cmd: string): string | null {
    const c = ct();
    const [name, ...args] = cmd.split(/\s+/);
    switch (name) {
      case '':
        return '';
      case 'help':
        return c.termHelp;
      case 'whoami':
        return c.whoami;
      case 'ls':
        return Object.keys(c.files).join('   ');
      case 'cat': {
        const f = c.files[args[0] ?? ''];
        return f ?? `cat: ${args[0] ?? ''}: No such file or directory`;
      }
      case 'date':
        return new Date().toString();
      case 'echo':
        return args.join(' ');
      case 'clear':
        return '\f';
      case 'pwd':
        return '/Users/kerem';
      case 'sudo':
        return c.sudo;
      case 'lamp': {
        const on = !d.lighting.lampOn;
        d.lighting.setLampOn(on);
        play('lamp-click');
        return on ? c.lampOn : c.lampOff;
      }
      case 'play':
        playProgression();
        return c.playing;
      case 'photos':
        openMac('photos');
        return null;
      case 'contact':
        openMac('contact');
        return null;
      case 'exit':
        openMac(null);
        return null;
      default:
        return `zsh: ${c.termNotFound}: ${name}`;
    }
  }

  // ── Old laptop windows ────────────────────────────────
  function showWin(app: string, on: boolean): void {
    const w = el.querySelector<HTMLElement>(`.hp__win[data-app="${app}"]`);
    if (!w) return;
    w.hidden = !on;
    if (on) {
      el.querySelectorAll('.hp__win').forEach((x) => x.classList.remove('is-front'));
      w.classList.add('is-front');
      if (!IS_TOUCH) w.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true });
    }
    el.querySelector<HTMLElement>('.hp__menu')!.hidden = true;
    updateTasks();
  }
  function updateTasks(): void {
    const tasks = el.querySelector<HTMLElement>('.hp__tasks');
    if (!tasks) return;
    tasks.innerHTML = '';
    el.querySelectorAll<HTMLElement>('.hp__win').forEach((w) => {
      if (w.hidden) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = w.querySelector('.hp__title span')!.textContent;
      b.addEventListener('click', () => showWin(w.dataset.app!, true));
      tasks.appendChild(b);
    });
  }
  el.addEventListener('click', (e) => {
    if (current !== 'old-laptop') return;
    const tgt = e.target as HTMLElement;
    const open = tgt.closest<HTMLElement>('[data-open]');
    const shut = tgt.closest<HTMLElement>('[data-close]');
    if (open) showWin(open.dataset.open!, true);
    else if (shut) showWin(shut.dataset.close!, false);
    const win = tgt.closest<HTMLElement>('.hp__win');
    if (win && !win.classList.contains('is-front')) {
      el.querySelectorAll('.hp__win').forEach((x) => x.classList.remove('is-front'));
      win.classList.add('is-front');
    }
  });

  // ── Placement ─────────────────────────────────────────
  function poseFor(s: Screen): { pos: THREE.Vector3; target: THREE.Vector3 } {
    const centre = s.corners.reduce((a, v) => a.add(v), new THREE.Vector3()).multiplyScalar(0.25);
    const right = s.corners[1].clone().sub(s.corners[0]);
    const up = s.corners[0].clone().sub(s.corners[3]);
    const n = right.clone().cross(up).normalize();
    const cam = stage.camera;
    const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const fill = cam.aspect < 1 ? 0.98 : 0.8;
    const dist = Math.max(s.height / (2 * tanV * fill), s.width / (2 * tanV * cam.aspect * fill));
    return { pos: centre.clone().addScaledVector(n, dist), target: centre };
  }

  const v = new THREE.Vector3();
  stage.onFrame(() => {
    if (!current || !screen) return;
    const cam = stage.camera;
    cam.updateMatrixWorld();
    const r = stage.renderer.domElement.getBoundingClientRect();
    const pts: { x: number; y: number }[] = [];
    for (const c of screen.corners) {
      v.copy(c).project(cam);
      if (v.z > 1) {
        el.style.visibility = 'hidden';
        return;
      }
      pts.push({ x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height });
    }
    el.style.visibility = '';
    el.style.transform = homography(pxW, pxH, pts);
  });

  function build(): void {
    el.dataset.pc = current!;
    if (current === 'old-laptop') buildHp();
    else buildMac();
    closeBtn.textContent = `✕  ${ct().close}`;
    el.setAttribute('aria-label', t().objects[current!] ?? current!);
  }
  onLangChange(() => {
    if (current) build();
  });

  function open(id: ComputerId): void {
    const obj = d.objects.get(id);
    if (!obj) return;
    screen = findScreen(id, obj);
    if (!screen) return;
    current = id;
    // narrow screens: a smaller desktop, so its text ends up larger
    pxW = stage.camera.aspect < 1 ? 600 : 960;
    pxH = Math.round((pxW * screen.height) / screen.width);
    el.toggleAttribute('data-narrow', pxW < 900);
    el.style.width = `${pxW}px`;
    el.style.height = `${pxH}px`;
    stage.override = poseFor(screen);
    document.documentElement.classList.add('is-computing');
    build();
    el.hidden = false;
    closeBtn.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-on'));
    if (id === 'old-laptop' && !IS_TOUCH) window.setTimeout(() => el.querySelector<HTMLInputElement>('.hp__prompt input')?.focus({ preventScroll: true }), 50);
  }

  function close(): void {
    if (!current) return;
    const was = current;
    current = null;
    el.classList.remove('is-on');
    el.hidden = true;
    closeBtn.hidden = true;
    el.innerHTML = '';
    document.documentElement.classList.remove('is-computing');
    d.onClose(was);
  }

  window.addEventListener(
    'keydown',
    (e) => {
      if (!current || e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    },
    true,
  );

  return { open, close, active: () => current };
}
