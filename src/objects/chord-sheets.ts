import * as THREE from 'three';
import { FONTS, canvasTexture, paperBase, paperMesh, pushPin, softShadow, rng } from './paper';

/** Handwritten chord charts and a tab, pinned to the cork board above the guitar. */

const INK = 'rgba(28,40,110,0.92)'; // blue ballpoint
const PENCIL = 'rgba(60,60,60,0.85)';

function chordBox(ctx: CanvasRenderingContext2D, x: number, y: number, name: string, frets: (number | 'x')[], r: () => number): void {
  const w = 120, h = 140, sx = w / 5, sy = h / 5;
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = 2.2;
  const j = () => (r() - 0.5) * 2.5;
  ctx.font = `700 46px ${FONTS.hand}`;
  ctx.fillText(name, x + w / 2 - ctx.measureText(name).width / 2, y - 34);
  // nut
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + j(), y);
  ctx.lineTo(x + w + j(), y + j());
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = 0; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * sx + j(), y);
    ctx.lineTo(x + i * sx + j(), y + h + j());
    ctx.stroke();
  }
  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + j(), y + i * sy + j());
    ctx.lineTo(x + w + j(), y + i * sy + j());
    ctx.stroke();
  }
  frets.forEach((f, s) => {
    const cx = x + s * sx;
    if (f === 'x') {
      ctx.font = `700 26px ${FONTS.hand}`;
      ctx.fillText('x', cx - 6, y - 8);
    } else if (f === 0) {
      ctx.beginPath();
      ctx.arc(cx, y - 14, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx + j() * 0.5, y + (f - 0.5) * sy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function sheetChords(): THREE.CanvasTexture {
  return canvasTexture(620, 840, (ctx, w, h) => {
    paperBase(ctx, w, h, '#f4f0e4', 11);
    // ruled lines
    ctx.strokeStyle = 'rgba(80,120,190,0.22)';
    ctx.lineWidth = 1.5;
    for (let y = 120; y < h - 30; y += 42) {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(w - 30, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,70,70,0.35)';
    ctx.beginPath();
    ctx.moveTo(70, 0);
    ctx.lineTo(70, h);
    ctx.stroke();
    const r = rng(5);
    ctx.fillStyle = INK;
    ctx.font = `700 60px ${FONTS.hand}`;
    ctx.save();
    ctx.translate(90, 82);
    ctx.rotate(-0.02);
    ctx.fillText('Chords to learn', 0, 0);
    ctx.restore();
    chordBox(ctx, 100, 230, 'Am', ['x', 0, 2, 2, 1, 0], r);
    chordBox(ctx, 370, 230, 'F', [1, 3, 3, 2, 1, 1], r);
    chordBox(ctx, 100, 540, 'C', ['x', 3, 2, 0, 1, 0], r);
    chordBox(ctx, 370, 540, 'G', [3, 2, 0, 0, 0, 3], r);
    ctx.font = `400 36px ${FONTS.hand}`;
    ctx.fillText('Am – F – C – G  (x4)', 110, 780);
    // underline + star
    ctx.strokeStyle = 'rgba(190,40,40,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(108, 795);
    ctx.quadraticCurveTo(300, 805, 440, 792);
    ctx.stroke();
  });
}

function sheetTab(): THREE.CanvasTexture {
  return canvasTexture(620, 840, (ctx, w, h) => {
    paperBase(ctx, w, h, '#f6f3ea', 23);
    ctx.fillStyle = PENCIL;
    ctx.font = `700 54px ${FONTS.hand}`;
    ctx.fillText('riff #3 — clean, bridge pickup', 40, 80);
    const r = rng(9);
    const tabs = [
      ['', '', '', '7', '', '5', '', '', '', '7', '', '5', '', '8', '', '7'],
      ['', '8', '', '', '', '', '8', '', '', '', '', '', '', '', '', ''],
      ['7', '', '', '', '7', '', '', '', '7', '', '', '', '7', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['5', '', '', '', '', '', '', '', '3', '', '', '', '', '', '', ''],
    ];
    const names = ['e', 'B', 'G', 'D', 'A', 'E'];
    for (let block = 0; block < 2; block++) {
      const y0 = 170 + block * 320;
      ctx.strokeStyle = PENCIL;
      ctx.lineWidth = 1.6;
      for (let s = 0; s < 6; s++) {
        const y = y0 + s * 34;
        ctx.beginPath();
        ctx.moveTo(70, y + (r() - 0.5) * 2);
        ctx.lineTo(w - 40, y + (r() - 0.5) * 2);
        ctx.stroke();
        ctx.font = `400 30px ${FONTS.hand}`;
        ctx.fillText(names[s], 36, y + 9);
      }
      ctx.font = `700 34px ${FONTS.hand}`;
      tabs.forEach((row, s) =>
        row.forEach((f, i) => {
          if (!f) return;
          const x = 90 + i * 31 + (block ? 6 : 0);
          ctx.fillStyle = '#f6f3ea';
          ctx.fillRect(x - 4, y0 + s * 34 - 14, 24, 26);
          ctx.fillStyle = PENCIL;
          ctx.fillText(f, x, y0 + s * 34 + 10);
        }),
      );
    }
    ctx.font = `400 34px ${FONTS.hand}`;
    ctx.fillText('slow → 90 bpm, then 120', 60, 790);
  });
}

function sheetLyrics(): THREE.CanvasTexture {
  return canvasTexture(560, 420, (ctx, w, h) => {
    paperBase(ctx, w, h, '#fbe9a9', 31, 0.4); // a sticky note
    ctx.fillStyle = 'rgba(20,20,20,0.85)';
    ctx.font = `700 48px ${FONTS.hand}`;
    ctx.fillText('practice:', 34, 76);
    ctx.font = `400 40px ${FONTS.hand}`;
    ['• alternate picking 10 min', '• barre chords (F!!)', '• learn one full song', '• record it'].forEach((t, i) => ctx.fillText(t, 40, 150 + i * 62));
  });
}

export async function createChordSheets(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'chord-sheets';
  const items: [THREE.Texture, number, number, number, number, number, number][] = [
    // tex, w, h, x, y, rot, seed
    [sheetChords(), 0.21, 0.285, -0.2, -0.01, 0.035, 1],
    [sheetTab(), 0.21, 0.285, 0.035, 0.0, -0.025, 2],
    [sheetLyrics(), 0.15, 0.112, 0.25, 0.12, 0.06, 3],
  ];
  const pinColors = [0xc0392b, 0x2e6fd1, 0xe5b31b];
  items.forEach(([tex, w, h, x, y, rot, seed], i) => {
    const sheet = paperMesh(w, h, tex, { curl: 0.0035, seed, wave: 0.0012 });
    sheet.position.set(x, y, 0.0198 + i * 0.0012);
    sheet.rotation.z = rot;
    g.add(sheet);
    const sh = softShadow(w, h, 0.35);
    sh.position.set(x + 0.004, y - 0.008, 0.0193);
    sh.rotation.z = rot;
    g.add(sh);
    const pin = pushPin(pinColors[i]);
    const top = new THREE.Vector3(0, h / 2 - 0.016, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), rot);
    pin.position.set(x + top.x, y + top.y, 0.0198 + i * 0.0012);
    g.add(pin);
  });
  return g;
}
