import * as THREE from 'three';
import { PHOTOS, type PhotoId } from '../content/photos';
import { asset } from '../scene/assets';
import { canvasTexture, clothesPeg, drawCover, loadImage, paperMesh, softShadow, FONTS, paperBase } from './paper';

/**
 * Photo prints hanging from a line with clothes pegs. The line runs between
 * two nails (fixtures.ts) 0.12 m above the slot centre, sagging in the middle.
 * Origin: slot centre on the wall surface, facing +z.
 */
export const PRINT_IDS: PhotoId[] = ['wedding-1', 'travel-1', 'wedding-2', 'travel-2', 'wedding-3'];

export async function createPrints(span = 1.3): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'prints';
  const half = span / 2 + 0.04;
  const yTop = 0.12;
  const sag = 0.07;
  const z = 0.03;
  const lineAt = (x: number) => yTop - sag * (1 - (x / half) ** 2);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = -half + (2 * half * i) / 40;
    // ends tie onto the nail heads close to the wall
    const zz = 0.032 * Math.min(1, (half - Math.abs(x)) / 0.05);
    pts.push(new THREE.Vector3(x, lineAt(x), Math.max(0.004, Math.min(z, zz))));
  }
  const line = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0011, 5, false),
    new THREE.MeshStandardMaterial({ color: 0xcfc6b2, roughness: 0.9 }),
  );
  line.castShadow = true;
  g.add(line);

  const pw = 0.152, ph = 0.102; // 6×4"
  const imgs = await Promise.all(PRINT_IDS.map((id) => loadImage(asset(PHOTOS[id].src))));
  const n = PRINT_IDS.length;
  PRINT_IDS.forEach((id, i) => {
    const x = -span / 2 + 0.11 + (i * (span - 0.22)) / (n - 1);
    const portrait = false;
    const w = portrait ? ph : pw, h = portrait ? pw : ph;
    const tex = canvasTexture(760, 510, (ctx, cw, chh) => {
      ctx.fillStyle = '#f7f5f0';
      ctx.fillRect(0, 0, cw, chh);
      drawCover(ctx, imgs[i], 18, 18, cw - 36, chh - 36);
      // slight gloss falloff
      const gr = ctx.createLinearGradient(0, 0, cw, chh);
      gr.addColorStop(0, 'rgba(255,255,255,0.06)');
      gr.addColorStop(1, 'rgba(0,0,0,0.05)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, cw, chh);
    });
    const ly = lineAt(x);
    const rot = ((i * 37) % 7 - 3) * 0.012;
    const print = paperMesh(w, h, tex, { curl: 0.004, wave: 0.003, seed: 80 + i, roughness: 0.45 });
    print.position.set(x, ly - h / 2 - 0.006, z - 0.002);
    print.rotation.z = rot;
    print.rotation.x = -0.05;
    print.name = `print-${id}`;
    print.userData.photoId = id;
    g.add(print);
    const sh = softShadow(w, h, 0.28, 1.2);
    sh.position.set(x + 0.01, ly - h / 2 - 0.02, 0.001);
    g.add(sh);
    const peg = clothesPeg();
    peg.position.set(x, ly + 0.004, z + 0.001);
    peg.rotation.z = rot;
    g.add(peg);
  });
  return g;
}

/**
 * Contact sheet: a grid of small frames from the camera roll, some marked
 * with a red grease pencil. Lies flat (faces +y), origin at its centre.
 */
export async function createContactSheet(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'contact-sheet';
  const ids = Object.keys(PHOTOS) as PhotoId[];
  const imgs = await Promise.all(ids.map((id) => loadImage(asset(PHOTOS[id].src))));
  const tex = canvasTexture(1000, 800, (ctx, w, h) => {
    paperBase(ctx, w, h, '#f4f1ea', 91, 0.4);
    ctx.fillStyle = '#141414';
    ctx.fillRect(30, 30, w - 60, h - 110);
    const cols = 5, rows = 4;
    const fw = (w - 100) / cols, fh = (h - 170) / rows;
    for (let r = 0; r < rows; r++) {
      // film edge text
      ctx.fillStyle = '#d8a23a';
      ctx.font = `400 12px ${FONTS.mono}`;
      ctx.fillText(`FUJI  ${r * 5 + 1}  ▸  ${r * 5 + 2}A`, 46, 48 + r * fh);
      for (let c = 0; c < cols; c++) {
        const k = r * cols + c;
        const img = imgs[k % imgs.length];
        const x = 50 + c * fw, y = 54 + r * fh;
        drawCover(ctx, img, x, y, fw - 12, fh - 26);
        if ([2, 7, 13, 16].includes(k)) {
          ctx.strokeStyle = 'rgba(214,40,40,0.95)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(x + fw / 2 - 6, y + fh / 2 - 13, fw / 2 + 2, fh / 2 - 2, (k % 3) * 0.05, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(214,40,40,0.95)';
    ctx.font = `700 34px ${FONTS.hand}`;
    ctx.fillText('wedding — print 2, 8, 14, 17 ✓', 60, h - 30);
  });
  const sheet = paperMesh(0.25, 0.2, tex, { curl: 0.003, seed: 92, roughness: 0.5 });
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.y = 0.001;
  g.add(sheet);
  const sh = softShadow(0.25, 0.2, 0.35);
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.0004;
  g.add(sh);
  return g;
}
