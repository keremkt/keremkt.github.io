import * as THREE from 'three';
import { FONTS } from './paper';

/**
 * The old laptop's screen: a 2018-era Python IDLE window with the first
 * line of code. `type(t)` (0..1) reveals the code letter by letter (phase 6
 * plays it on click); `t = 1` shows the finished program and its output.
 */
export const FIRST_CODE = 'print("Hello, world!")';

export interface CodeScreen {
  texture: THREE.CanvasTexture;
  material: THREE.MeshStandardMaterial;
  /** 0..1 typing progress. */
  type(t: number): void;
  /** Cursor blink, call every frame with seconds. */
  tick(seconds: number): void;
}

export function createCodeScreen(w = 1024, h = 640): CodeScreen {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  let progress = 1;
  let blinkOn = true;

  const draw = () => {
    // Windows 10 desktop blue behind the window
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0a3f8f');
    bg.addColorStop(1, '#06244f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // taskbar
    ctx.fillStyle = '#101418';
    ctx.fillRect(0, h - 40, w, 40);
    ctx.fillStyle = '#3a8ee6';
    ctx.fillRect(14, h - 30, 20, 20);
    ctx.fillStyle = '#ddd';
    ctx.font = `400 16px ${FONTS.sans}`;
    ctx.fillText('14:07', w - 70, h - 14);
    // IDLE window
    const x = 60, y = 40, ww = w - 120, wh = h - 110;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 6, y + 8, ww, wh);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, ww, wh);
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(x, y, ww, 34);
    ctx.fillStyle = '#222';
    ctx.font = `400 16px ${FONTS.sans}`;
    ctx.fillText('*hello.py - C:\\Users\\Kerem\\Desktop\\hello.py (3.6.4)*', x + 40, y + 23);
    ctx.fillStyle = '#3776ab';
    ctx.fillRect(x + 12, y + 10, 16, 16);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(x + 18, y + 16, 10, 10);
    ['—', '☐', '✕'].forEach((s, i) => ctx.fillText(s, x + ww - 110 + i * 38, y + 23));
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(x, y + 34, ww, 26);
    ctx.fillStyle = '#333';
    ['File', 'Edit', 'Format', 'Run', 'Options', 'Window', 'Help'].forEach((s, i) => ctx.fillText(s, x + 12 + i * 70, y + 52));
    // code
    const n = Math.round(FIRST_CODE.length * progress);
    const shown = FIRST_CODE.slice(0, n);
    ctx.font = `400 34px ${FONTS.mono}`;
    const cx = x + 24, cy = y + 112;
    // syntax colours like IDLE: builtin purple, string green
    const parts: [string, string][] = [];
    const m = /^(print)?(\(?)("?[^"]*"?)?(\)?)$/.exec(shown);
    if (m) {
      parts.push([m[1] ?? '', '#900090']);
      parts.push([m[2] ?? '', '#000000']);
      parts.push([m[3] ?? '', '#00aa00']);
      parts.push([m[4] ?? '', '#000000']);
    } else parts.push([shown, '#000']);
    let px = cx;
    for (const [t, col] of parts) {
      ctx.fillStyle = col;
      ctx.fillText(t, px, cy);
      px += ctx.measureText(t).width;
    }
    if (progress < 1 ? true : blinkOn) {
      ctx.fillStyle = '#000';
      ctx.fillRect(px + 2, cy - 28, 2, 36);
    }
    // status bar
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(x, y + wh - 24, ww, 24);
    ctx.fillStyle = '#444';
    ctx.font = `400 14px ${FONTS.sans}`;
    ctx.fillText(`Ln: 1   Col: ${n}`, x + ww - 130, y + wh - 7);
    // shell output once finished
    if (progress >= 1) {
      const sx = x + ww * 0.42, sy = y + 170, sw = ww * 0.55, shh = wh - 210;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(sx + 5, sy + 6, sw, shh);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx, sy, sw, shh);
      ctx.strokeStyle = '#999';
      ctx.strokeRect(sx, sy, sw, shh);
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(sx, sy, sw, 28);
      ctx.fillStyle = '#222';
      ctx.font = `400 14px ${FONTS.sans}`;
      ctx.fillText('Python 3.6.4 Shell', sx + 12, sy + 19);
      ctx.font = `400 18px ${FONTS.mono}`;
      ctx.fillStyle = '#000';
      ctx.fillText('==== RESTART: hello.py ====', sx + 12, sy + 62);
      ctx.fillStyle = '#0000c0';
      ctx.font = `400 30px ${FONTS.mono}`;
      ctx.fillText('Hello, world!', sx + 12, sy + 106);
      ctx.fillStyle = '#000';
      ctx.font = `400 18px ${FONTS.mono}`;
      ctx.fillText('>>> ', sx + 12, sy + 146);
    }
    // LCD subpixel-ish soft vignette
    const v = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.7);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
    texture.needsUpdate = true;
  };
  draw();

  const material = new THREE.MeshStandardMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: texture,
    emissiveIntensity: 0.9,
    roughness: 0.25,
    metalness: 0,
  });

  let lastBlink = -1;
  return {
    texture,
    material,
    type(t: number) {
      const p = Math.max(0, Math.min(1, t));
      if (Math.round(FIRST_CODE.length * p) !== Math.round(FIRST_CODE.length * progress) || (p >= 1) !== (progress >= 1)) {
        progress = p;
        draw();
      } else progress = p;
    },
    tick(seconds: number) {
      const b = Math.floor(seconds * 1.8) % 2;
      if (b !== lastBlink) {
        lastBlink = b;
        blinkOn = b === 0;
        draw();
      }
    },
  };
}
