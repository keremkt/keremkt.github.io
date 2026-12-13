import * as THREE from 'three';
import { FONTS, canvasTexture, paperBase, paperMesh, pushPin, softShadow } from './paper';

/** Cork face distance from the wall (see fixtures.ts). */
export const CORK_FACE = 0.0195;

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Simple silhouette instead of a face. */
function silhouette(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#c9d3dc');
  g.addColorStop(1, '#aebbc6');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7f8d99';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.4, w * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 1.02, w * 0.42, h * 0.4, 0, Math.PI, 0);
  ctx.fill();
}

/** A made-up university ID — no real logo. */
function studentIdTexture(): THREE.CanvasTexture {
  return canvasTexture(860, 540, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    rounded(ctx, 0, 0, w, h, 34);
    ctx.fill();
    // header band
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#16325c');
    g.addColorStop(1, '#2a5191');
    ctx.fillStyle = g;
    ctx.save();
    rounded(ctx, 0, 0, w, h, 34);
    ctx.clip();
    ctx.fillRect(0, 0, w, 118);
    // subtle guilloche pattern
    ctx.strokeStyle = 'rgba(42,81,145,0.08)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.ellipse(w * 0.7, h * 0.65, 60 + i * 9, 30 + i * 5, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#c8a24a';
    ctx.fillRect(0, h - 22, w, 22);
    ctx.restore();
    // emblem: an abstract open book
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(52, 60);
    ctx.quadraticCurveTo(70, 40, 92, 48);
    ctx.lineTo(92, 88);
    ctx.quadraticCurveTo(70, 80, 52, 98);
    ctx.closePath();
    ctx.moveTo(98, 48);
    ctx.quadraticCurveTo(120, 40, 138, 60);
    ctx.lineTo(138, 98);
    ctx.quadraticCurveTo(120, 80, 98, 88);
    ctx.closePath();
    ctx.fill();
    ctx.font = `700 36px ${FONTS.sans}`;
    ctx.fillText('ANKARA ÜNİVERSİTESİ', 165, 64);
    ctx.font = `400 22px ${FONTS.sans}`;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('ÖĞRENCİ KİMLİK KARTI · STUDENT ID CARD', 166, 98);
    silhouette(ctx, 48, 150, 190, 240);
    ctx.fillStyle = '#1b1b1b';
    ctx.font = `700 40px ${FONTS.sans}`;
    ctx.fillText('KEREM KARATAŞ', 270, 192);
    const rows: [string, string][] = [
      ['Fakülte / Faculty', 'Eğitim Bilimleri'],
      ['Bölüm / Dept.', 'Bilgisayar ve Öğretim Tekn. Eğt.'],
      ['Öğrenci No', '24 •• ••• ••'],
      ['Giriş / Since', '2024'],
    ];
    rows.forEach(([k, v], i) => {
      ctx.font = `400 19px ${FONTS.sans}`;
      ctx.fillStyle = '#6a6a6a';
      ctx.fillText(k, 272, 240 + i * 58);
      ctx.font = `600 26px ${FONTS.sans}`;
      ctx.fillStyle = '#1b1b1b';
      ctx.fillText(v, 272, 268 + i * 58);
    });
    // chip
    ctx.fillStyle = '#d7b765';
    rounded(ctx, 60, 420, 82, 64, 10);
    ctx.fill();
    ctx.strokeStyle = '#9c7f35';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(60, 452);
    ctx.lineTo(142, 452);
    ctx.moveTo(101, 420);
    ctx.lineTo(101, 484);
    ctx.stroke();
  });
}

/** Staff badge for the part-time web job, on a lanyard. */
function staffBadgeTexture(): THREE.CanvasTexture {
  return canvasTexture(540, 860, (ctx, w, h) => {
    ctx.fillStyle = '#fafafa';
    rounded(ctx, 0, 0, w, h, 30);
    ctx.fill();
    ctx.save();
    rounded(ctx, 0, 0, w, h, 30);
    ctx.clip();
    ctx.fillStyle = '#8c1d2c';
    ctx.fillRect(0, 0, w, 170);
    ctx.restore();
    // slot hole
    ctx.fillStyle = '#d9d9d9';
    rounded(ctx, w / 2 - 70, 30, 140, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 46px ${FONTS.sans}`;
    ctx.fillText('PERSONEL', 40, 128);
    silhouette(ctx, w / 2 - 120, 220, 240, 290);
    ctx.fillStyle = '#1b1b1b';
    ctx.font = `700 46px ${FONTS.sans}`;
    const name = 'Kerem Karataş';
    ctx.fillText(name, w / 2 - ctx.measureText(name).width / 2, 580);
    ctx.font = `400 28px ${FONTS.sans}`;
    ctx.fillStyle = '#555';
    const t1 = 'Web Birimi · Web Team';
    ctx.fillText(t1, w / 2 - ctx.measureText(t1).width / 2, 628);
    const t2 = 'Kısmi zamanlı · Part-time';
    ctx.fillText(t2, w / 2 - ctx.measureText(t2).width / 2, 668);
    // barcode
    ctx.fillStyle = '#1b1b1b';
    let x = 90;
    let s = 7;
    while (x < w - 90) {
      s = (s * 16807) % 2147483647;
      const bw = 2 + (s % 5);
      ctx.fillRect(x, 720, bw, 80);
      x += bw + 2 + (s % 4);
    }
  });
}

export async function createIdCards(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'student-id';
  // Student ID: credit-card size 85.6 × 54 mm.
  const id = paperMesh(0.0856, 0.054, studentIdTexture(), { curl: 0.0015, wave: 0.0004, roughness: 0.35, thickness: 0.0008, seed: 4 });
  id.position.set(-0.17, 0.1, CORK_FACE + 0.002);
  id.rotation.z = -0.06;
  g.add(id);
  const s1 = softShadow(0.0856, 0.054, 0.4);
  s1.position.set(-0.166, 0.094, CORK_FACE + 0.0005);
  s1.rotation.z = -0.06;
  g.add(s1);
  const p1 = pushPin(0x2e6fd1);
  p1.position.set(-0.17, 0.122, CORK_FACE + 0.0028);
  g.add(p1);

  // Staff badge (portrait 54 × 86 mm) hanging from a pin by its lanyard.
  const badge = paperMesh(0.054, 0.086, staffBadgeTexture(), { curl: 0.001, wave: 0.0003, roughness: 0.35, thickness: 0.0008, seed: 6 });
  badge.position.set(0.17, -0.09, CORK_FACE + 0.003);
  badge.rotation.z = 0.05;
  g.add(badge);
  const s2 = softShadow(0.054, 0.086, 0.4);
  s2.position.set(0.174, -0.098, CORK_FACE + 0.0005);
  g.add(s2);
  // Lanyard: a red strap looping up to a pin.
  const pinPos = new THREE.Vector3(0.16, 0.15, CORK_FACE + 0.003);
  const p2 = pushPin(0xe5b31b);
  p2.position.copy(pinPos);
  g.add(p2);
  const clip = new THREE.Vector3(0.168, -0.044, CORK_FACE + 0.004);
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x8c1d2c, roughness: 0.8, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      clip.clone().add(new THREE.Vector3(side * 0.004, 0, 0)),
      new THREE.Vector3(0.168 + side * 0.026, 0.05, CORK_FACE + 0.005),
      pinPos.clone().add(new THREE.Vector3(side * 0.008, -0.004, 0.001)),
    ]);
    const strap = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0035, 4, false), strapMat);
    strap.scale.z = 0.35;
    strap.position.z = CORK_FACE * 0.65;
    strap.castShadow = true;
    g.add(strap);
  }
  const clipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.004), new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.9, roughness: 0.3 }));
  clipMesh.position.copy(clip);
  clipMesh.castShadow = true;
  g.add(clipMesh);

  // A small printed timetable for colour.
  const tt = canvasTexture(800, 600, (ctx, W, H) => {
    paperBase(ctx, W, H, '#f7f5ef', 41, 0.5);
    ctx.scale(2, 2);
    const w = W / 2;
    ctx.fillStyle = '#222';
    ctx.font = `700 26px ${FONTS.sans}`;
    ctx.fillText('Ders Programı · Güz 2024', 20, 40);
    ctx.font = `400 16px ${FONTS.sans}`;
    const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'];
    days.forEach((d, i) => ctx.fillText(d, 70 + i * 64, 80));
    ctx.strokeStyle = '#999';
    for (let r = 0; r < 6; r++) {
      ctx.beginPath();
      ctx.moveTo(20, 90 + r * 34);
      ctx.lineTo(w - 20, 90 + r * 34);
      ctx.stroke();
    }
    const cols = ['#cfe3ff', '#ffe2b8', '#d8f1d0', '#f6d0e0'];
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = cols[k % 4];
      ctx.fillRect(66 + ((k * 3) % 5) * 64, 92 + ((k * 2) % 5) * 34, 58, 30);
    }
  });
  const sheet = paperMesh(0.2, 0.15, tt, { curl: 0.003, seed: 8 });
  sheet.position.set(-0.08, -0.08, CORK_FACE + 0.0006);
  sheet.rotation.z = 0.03;
  g.add(sheet);
  const p3 = pushPin(0xc0392b);
  p3.position.set(-0.08, -0.018, CORK_FACE + 0.0012);
  g.add(p3);
  return g;
}
