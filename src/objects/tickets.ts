import * as THREE from 'three';
import { FONTS, canvasTexture, paperBase, paperMesh, softShadow } from './paper';

/**
 * Boarding passes and train tickets from the Erasmus trips, leaning against
 * the wall on the shelf below the map. Origin: shelf top at the wall, local
 * +z out of the wall, x along it.
 */

function barcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number): void {
  let s = seed;
  let cx = x;
  while (cx < x + w) {
    s = (s * 16807) % 2147483647;
    const bw = 1 + (s % 4);
    ctx.fillRect(cx, y, bw, h);
    cx += bw + 1 + (s % 3);
  }
}

function boardingPass(from: [string, string], to: [string, string], date: string, flight: string, seat: string, color: string, seed: number): THREE.CanvasTexture {
  return canvasTexture(1000, 400, (ctx, w, h) => {
    paperBase(ctx, w, h, '#fbfaf6', seed, 0.4);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, 70);
    ctx.fillStyle = '#fff';
    ctx.font = `700 30px ${FONTS.sans}`;
    ctx.fillText('BOARDING PASS', 30, 46);
    ctx.font = `500 22px ${FONTS.sans}`;
    ctx.fillText('ECONOMY', w - 300, 46);
    // stub perforation
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(w - 280, 70);
    ctx.lineTo(w - 280, h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#777';
    ctx.font = `500 18px ${FONTS.sans}`;
    ctx.fillText('PASSENGER', 30, 112);
    ctx.fillText('FROM', 30, 190);
    ctx.fillText('TO', 330, 190);
    ctx.fillText('FLIGHT', 30, 320);
    ctx.fillText('DATE', 200, 320);
    ctx.fillText('SEAT', 400, 320);
    ctx.fillStyle = '#111';
    ctx.font = `600 26px ${FONTS.sans}`;
    ctx.fillText('KARATAS / KEREM', 30, 142);
    ctx.font = `700 64px ${FONTS.sans}`;
    ctx.fillText(from[0], 30, 258);
    ctx.fillText(to[0], 330, 258);
    ctx.font = `400 20px ${FONTS.sans}`;
    ctx.fillText(from[1], 30, 285);
    ctx.fillText(to[1], 330, 285);
    ctx.font = `600 28px ${FONTS.sans}`;
    ctx.fillText(flight, 30, 352);
    ctx.fillText(date, 200, 352);
    ctx.fillText(seat, 400, 352);
    // plane glyph
    ctx.font = `400 46px ${FONTS.sans}`;
    ctx.fillText('✈', 238, 250);
    // stub
    ctx.font = `700 40px ${FONTS.sans}`;
    ctx.fillText(`${from[0]} → ${to[0]}`, w - 255, 150);
    ctx.font = `500 22px ${FONTS.sans}`;
    ctx.fillText(`${date} · ${seat}`, w - 255, 190);
    barcode(ctx, w - 255, 230, 220, 110, seed);
  });
}

function trainTicket(from: string, to: string, date: string, train: string, seed: number, tone = '#f2efe6', accent = '#b0122a'): THREE.CanvasTexture {
  return canvasTexture(860, 420, (ctx, w, h) => {
    paperBase(ctx, w, h, tone, seed, 0.6);
    // security pattern
    ctx.strokeStyle = 'rgba(176,18,42,0.08)';
    for (let i = -h; i < w; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 18, h);
    ctx.fillStyle = '#222';
    ctx.font = `700 28px ${FONTS.sans}`;
    ctx.fillText('FAHRKARTE · TICKET', 50, 54);
    ctx.font = `400 20px ${FONTS.mono}`;
    ctx.fillText(`2. Kl.   Erw. 1   ${train}`, 50, 96);
    ctx.font = `700 44px ${FONTS.sans}`;
    ctx.fillText(from, 50, 176);
    ctx.font = `400 32px ${FONTS.sans}`;
    ctx.fillText('→', 50, 226);
    ctx.font = `700 44px ${FONTS.sans}`;
    ctx.fillText(to, 100, 230);
    ctx.font = `400 22px ${FONTS.mono}`;
    ctx.fillText(`Gültig / valid: ${date}`, 50, 296);
    ctx.fillText('Preis EUR  ** 29,90', 50, 332);
    // QR-ish block
    let s = seed;
    for (let y = 0; y < 21; y++)
      for (let x = 0; x < 21; x++) {
        s = (s * 16807) % 2147483647;
        const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
        const on = finder ? x % 6 === 0 || y % 6 === 0 || (x % 7 > 1 && x % 7 < 5 && y % 7 > 1 && y % 7 < 5) || (x > 13 && (x - 14) % 6 === 0) || (y > 13 && (y - 14) % 6 === 0) : s % 2 === 0;
        if (on) ctx.fillRect(w - 290 + x * 11, 90 + y * 11, 11, 11);
      }
    // punch stamp
    ctx.strokeStyle = 'rgba(40,60,150,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w - 180, h - 70, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,60,150,0.6)';
    ctx.font = `600 18px ${FONTS.sans}`;
    ctx.fillText('ENTWERTET', w - 228, h - 64);
  });
}

export async function createTickets(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'tickets';
  const items: { tex: THREE.Texture; w: number; h: number; x: number; lean: number; rot: number; seed: number }[] = [
    { tex: trainTicket('Münster(Westf)Hbf', 'Paris Nord', '14.05.2026', 'ICE 945 / TGV', 111), w: 0.15, h: 0.073, x: -0.3, lean: 0.12, rot: 0.02, seed: 1 },
    { tex: boardingPass(['DUS', 'Düsseldorf'], ['DBV', 'Dubrovnik'], '29MAY', 'EW 9842', '17C', '#173b6c', 112), w: 0.2, h: 0.08, x: -0.12, lean: 0.16, rot: -0.03, seed: 2 },
    { tex: boardingPass(['BRI', 'Bari'], ['FCO', 'Roma Fiumicino'], '06JUN', 'AZ 1606', '22A', '#0b6b4b', 113), w: 0.2, h: 0.08, x: 0.1, lean: 0.14, rot: 0.025, seed: 3 },
    { tex: trainTicket('Napoli C.le', 'Roma Termini', '09.06.2026', 'FR 9512', 114, '#f6f1e2', '#1c7a3e'), w: 0.15, h: 0.073, x: 0.31, lean: 0.1, rot: -0.02, seed: 4 },
  ];
  items.forEach((it, i) => {
    const m = paperMesh(it.w, it.h, it.tex, { curl: 0.003, wave: 0.0015, seed: 120 + i, roughness: 0.8 });
    const pivot = new THREE.Group();
    pivot.position.set(it.x, 0, 0.012 + i * 0.004);
    pivot.rotation.x = -it.lean; // top leans back against the wall
    pivot.rotation.z = it.rot;
    m.position.y = it.h / 2;
    pivot.add(m);
    g.add(pivot);
  });
  // One boarding pass lying flat in front.
  const flat = paperMesh(0.2, 0.08, boardingPass(['BCN', 'Barcelona'], ['SDR', 'Santander'], '20JUN', 'VY 1592', '09F', '#7d1d2c', 115), { curl: 0.002, seed: 130 });
  flat.rotation.x = -Math.PI / 2;
  flat.rotation.z = 0.18;
  flat.position.set(0.02, 0.0012, 0.15);
  g.add(flat);
  const sh = softShadow(0.2, 0.08, 0.3);
  sh.rotation.x = -Math.PI / 2;
  sh.rotation.z = 0.18;
  sh.position.set(0.024, 0.0004, 0.154);
  g.add(sh);
  return g;
}
