import * as THREE from 'three';
import { FONTS, canvasTexture, paperBase, paperMesh, pushPin, softShadow } from './paper';
import { CORK_FACE } from './id-cards';

/** Punched time cards from the three summer jobs in Lincoln, NH. */
const JOBS: { name: string; role: string; week: string; tone: string; seed: number }[] = [
  { name: 'RIVERWALK RESORT', role: 'Housekeeping / Houseman', week: 'JUL 13, 2025', tone: '#efe8d2', seed: 61 },
  { name: 'RHYTHM TAP & GRILL', role: 'Busser / Line cook', week: 'AUG 03, 2025', tone: '#e7efe0', seed: 62 },
  { name: 'PEMI PUBLIC HOUSE', role: 'Busser', week: 'AUG 24, 2025', tone: '#f1e4e0', seed: 63 },
];

function cardTexture(job: (typeof JOBS)[number], k: number): THREE.CanvasTexture {
  return canvasTexture(430, 920, (ctx, w, h) => {
    paperBase(ctx, w, h, job.tone, job.seed, 0.7);
    ctx.fillStyle = '#3b3b3b';
    ctx.font = `400 34px ${FONTS.type}`;
    ctx.fillText('TIME CARD', 30, 60);
    ctx.font = `400 22px ${FONTS.type}`;
    ctx.fillText(job.name, 30, 100);
    ctx.fillText(`NAME  KEREM K.`, 30, 140);
    ctx.fillText(`DEPT  ${job.role}`.slice(0, 30), 30, 172);
    ctx.fillText(`WEEK ENDING ${job.week}`, 30, 204);
    ctx.strokeStyle = 'rgba(60,60,60,0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 225, w - 48, h - 280);
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    ctx.font = `400 18px ${FONTS.type}`;
    ctx.fillText('DAY    IN     OUT    IN     OUT', 34, 256);
    const ink = ['rgba(110,40,140,0.85)', 'rgba(170,30,30,0.85)'];
    days.forEach((d, i) => {
      const y = 300 + i * 82;
      ctx.strokeStyle = 'rgba(60,60,60,0.35)';
      ctx.beginPath();
      ctx.moveTo(24, y + 26);
      ctx.lineTo(w - 24, y + 26);
      ctx.stroke();
      ctx.fillStyle = '#3b3b3b';
      ctx.font = `400 20px ${FONTS.type}`;
      ctx.fillText(d, 34, y);
      if ((i + k) % 7 === 3) return; // day off
      const start = 6 + ((i + k) % 3);
      const times = [`${String(start).padStart(2, '0')}:5${(i * 3) % 10}`, `1${(i + 1) % 4}:0${i % 10}`, `1${3 + (i % 2)}:3${k}`, `${17 + ((i + k) % 5)}:1${i}`];
      ctx.font = `400 20px ${FONTS.mono}`;
      times.forEach((t, j) => {
        ctx.fillStyle = ink[j % 2 === 0 ? 0 : 1];
        ctx.save();
        ctx.translate(100 + j * 78, y + 2);
        ctx.rotate((((i * 7 + j * 3) % 5) - 2) * 0.01);
        ctx.fillText(t, 0, 0);
        ctx.restore();
      });
    });
    ctx.fillStyle = '#3b3b3b';
    ctx.font = `400 22px ${FONTS.type}`;
    ctx.fillText(`TOTAL HRS  ${46 + k * 3}.${5 - k}`, 34, h - 30);
    // punch notch at the top
    ctx.clearRect(w / 2 - 14, 0, 28, 10);
  });
}

export async function createTimecards(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'timecards';
  const cw = 0.086, ch = 0.184;
  JOBS.forEach((job, k) => {
    const x = (k - 1) * 0.085;
    const y = -0.03 + (k === 1 ? 0.03 : 0);
    const rot = (k - 1) * -0.07;
    const card = paperMesh(cw, ch, cardTexture(job, k), { curl: 0.006, seed: 70 + k, roughness: 0.85 });
    card.position.set(x, y, CORK_FACE + 0.0005 + k * 0.0012);
    card.rotation.z = rot;
    g.add(card);
    const sh = softShadow(cw, ch, 0.35);
    sh.position.set(x + 0.004, y - 0.007, CORK_FACE + 0.0002 + k * 0.0012);
    sh.rotation.z = rot;
    g.add(sh);
    const pin = pushPin([0xc0392b, 0x2e6fd1, 0x2f9e5b][k]);
    const top = new THREE.Vector3(0, ch / 2 - 0.014, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), rot);
    pin.position.set(x + top.x, y + top.y, CORK_FACE + 0.0006 + k * 0.0012);
    g.add(pin);
  });
  return g;
}

/** "KEREM" employee name tag (pinned on the apron). Facing +z, origin at centre. */
export function createNameTag(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'name-tag-badge';
  const tex = canvasTexture(700, 260, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#20201f');
    grad.addColorStop(1, '#2d2c2a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b89b5e';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#d9bf84';
    ctx.font = `600 34px ${FONTS.sans}`;
    const t = 'RIVERWALK RESORT';
    ctx.fillText(t, w / 2 - ctx.measureText(t).width / 2, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 104px ${FONTS.sans}`;
    const n = 'KEREM';
    ctx.fillText(n, w / 2 - ctx.measureText(n).width / 2, 170);
    ctx.fillStyle = '#d9bf84';
    ctx.font = `500 30px ${FONTS.sans}`;
    const c = 'TÜRKİYE';
    ctx.fillText(c, w / 2 - ctx.measureText(c).width / 2, 222);
  });
  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.076, 0.028, 0.002),
    [
      new THREE.MeshStandardMaterial({ color: 0x8c7440, metalness: 0.8, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x8c7440, metalness: 0.8, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x8c7440, metalness: 0.8, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x8c7440, metalness: 0.8, roughness: 0.35 }),
      new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.3, clearcoat: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x222222 }),
    ],
  );
  tag.castShadow = true;
  g.add(tag);
  return g;
}
