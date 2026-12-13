import * as THREE from 'three';
import { FONTS, canvasTexture, paperBase, softShadow } from './paper';

/**
 * Flight logbook lying open on the shelf. Origin at the bottom centre,
 * pages facing up, the long side along local x.
 */
export const FLIGHT_ROWS: [string, string, string, string][] = [
  ['12.10.2024', 'Gölbaşı · ground', '—', 'kiting'],
  ['26.10.2024', 'Ayaş · training hill', '4 min', '60 m'],
  ['09.11.2024', 'Ayaş · training hill', '6 min', '85 m'],
  ['23.11.2024', 'Ayaş', '11 min', '140 m'],
  ['15.03.2025', 'Kızılcahamam', '18 min', '320 m'],
  ['05.04.2025', 'Kızılcahamam', '26 min', '410 m'],
  ['19.04.2025', 'Ayaş · thermals!', '34 min', '520 m'],
  ['03.05.2025', 'Babadağ · Ölüdeniz', '41 min', '1700 m'],
];

function pageTexture(left: boolean): THREE.CanvasTexture {
  return canvasTexture(560, 760, (ctx, w, h) => {
    paperBase(ctx, w, h, '#f5f1e4', left ? 51 : 52, 0.6);
    ctx.fillStyle = '#2b3e64';
    ctx.font = `700 26px ${FONTS.sans}`;
    if (left) ctx.fillText('FLIGHT LOG · UÇUŞ DEFTERİ', 30, 52);
    else ctx.fillText('Pilot: K. Karataş · P1', 30, 52);
    const cols = left ? [30, 170, 400] : [30, 170, 330];
    const heads = left ? ['Date / Tarih', 'Launch / Kalkış', ''] : ['Time / Süre', 'Max alt. / İrtifa', 'Notes'];
    ctx.font = `600 17px ${FONTS.sans}`;
    ctx.fillStyle = '#4a5a7a';
    heads.forEach((t, i) => ctx.fillText(t, cols[i], 100));
    ctx.strokeStyle = 'rgba(43,62,100,0.45)';
    ctx.lineWidth = 1.2;
    for (let r = 0; r <= 14; r++) {
      const y = 115 + r * 44;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();
    }
    for (const x of cols.slice(1)) {
      ctx.beginPath();
      ctx.moveTo(x - 10, 80);
      ctx.lineTo(x - 10, 115 + 14 * 44);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(25,35,110,0.9)';
    ctx.font = `400 30px ${FONTS.hand}`;
    FLIGHT_ROWS.forEach((row, i) => {
      const y = 148 + i * 44;
      if (left) {
        ctx.fillText(row[0], cols[0], y);
        ctx.fillText(row[1], cols[1], y);
      } else {
        ctx.fillText(row[2], cols[0], y);
        ctx.fillText(row[3], cols[1], y);
        if (i === 2) ctx.fillText('first solo!', cols[2], y);
        if (i === 6) ctx.fillText('cloud base', cols[2], y);
        if (i === 7) ctx.fillText('wow.', cols[2], y);
      }
    });
    if (!left) {
      ctx.save();
      ctx.translate(380, 650);
      ctx.rotate(-0.2);
      ctx.strokeStyle = 'rgba(170,40,40,0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(170,40,40,0.8)';
      ctx.font = `700 22px ${FONTS.sans}`;
      ctx.fillText('KULÜP', -34, -4);
      ctx.font = `400 15px ${FONTS.sans}`;
      ctx.fillText('ONAY', -20, 18);
      ctx.restore();
    }
    // gutter shading
    const g = ctx.createLinearGradient(left ? w : 0, 0, left ? w - 60 : 60, 0);
    g.addColorStop(0, 'rgba(70,50,20,0.28)');
    g.addColorStop(1, 'rgba(70,50,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export async function createLogbook(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'logbook';
  const pw = 0.105, ph = 0.148; // A6-ish page
  const cover = new THREE.MeshStandardMaterial({ color: 0x23324f, roughness: 0.7 });
  const coverMesh = new THREE.Mesh(new THREE.BoxGeometry(pw * 2 + 0.01, 0.003, ph + 0.008), cover);
  coverMesh.position.y = 0.0015;
  coverMesh.castShadow = coverMesh.receiveShadow = true;
  g.add(coverMesh);
  // Page block with a slight rise towards the spine.
  for (const left of [true, false]) {
    const geo = new THREE.PlaneGeometry(pw, ph, 10, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / pw + 0.5; // 0..1 from outer to spine for left
      const t = left ? x : 1 - x;
      pos.setZ(i, 0.004 + 0.006 * Math.sin(t * Math.PI * 0.5) - 0.004 * Math.pow(t, 6));
    }
    geo.computeVertexNormals();
    const page = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pageTexture(left), roughness: 0.9 }));
    page.rotation.x = -Math.PI / 2;
    page.position.set(left ? -pw / 2 : pw / 2, 0.003, 0);
    page.receiveShadow = true;
    page.castShadow = true;
    g.add(page);
    // page edges
    const block = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.004, 0.005, ph - 0.003), new THREE.MeshStandardMaterial({ color: 0xece6d6, roughness: 1 }));
    block.position.set(left ? -pw / 2 : pw / 2, 0.0055, 0);
    g.add(block);
  }
  // Pen resting on the page.
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0x1d3f8f, roughness: 0.35, metalness: 0.2 }));
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.5;
  pen.position.set(0.05, 0.016, 0.02);
  pen.castShadow = true;
  g.add(pen);
  const sh = softShadow(pw * 2, ph, 0.4);
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.0005;
  g.add(sh);
  return g;
}
