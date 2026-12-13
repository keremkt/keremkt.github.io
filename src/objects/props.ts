import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PHOTOS, type PhotoId } from '../content/photos';
import { asset } from '../scene/assets';
import { FONTS, canvasTexture, drawCover, loadImage, paperBase, rng } from './paper';

/**
 * Small physical things built in code with realistic materials: glass jars,
 * pebbles, dollar bills, picks, a cable, an SD card, chocolate, magnets,
 * a snare drum, a paraglider wing and its bag. All origins sit on the
 * surface they rest on (y = 0), facing +z.
 */

// ── Shared materials ────────────────────────────────────
export const glassMaterial = () =>
  new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    metalness: 0,
    transmission: 1,
    thickness: 0.004,
    ior: 1.5,
    transparent: true,
    side: THREE.DoubleSide,
    envMapIntensity: 1.4,
    specularIntensity: 1,
  });
const chrome = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.18 });
const blackPlastic = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.5 });

/** Lathe profile of a mason-style jar (radius r, height h). */
function jarGeometry(r: number, h: number, neck = 0.85): THREE.LatheGeometry {
  const t = 0.0025;
  const pts: THREE.Vector2[] = [];
  // outside, bottom → rim
  pts.push(new THREE.Vector2(0, 0));
  pts.push(new THREE.Vector2(r - 0.006, 0));
  pts.push(new THREE.Vector2(r, 0.006));
  pts.push(new THREE.Vector2(r, h * 0.78));
  pts.push(new THREE.Vector2(r * neck + 0.004, h * 0.9));
  pts.push(new THREE.Vector2(r * neck, h * 0.92));
  // threads
  for (let i = 0; i < 3; i++) {
    pts.push(new THREE.Vector2(r * neck + 0.0018, h * (0.94 + i * 0.018)));
    pts.push(new THREE.Vector2(r * neck, h * (0.95 + i * 0.018)));
  }
  pts.push(new THREE.Vector2(r * neck, h));
  // inside, rim → bottom
  pts.push(new THREE.Vector2(r * neck - t, h));
  pts.push(new THREE.Vector2(r * neck - t, h * 0.9));
  pts.push(new THREE.Vector2(r - t, h * 0.78));
  pts.push(new THREE.Vector2(r - t, 0.008));
  pts.push(new THREE.Vector2(0, t * 2));
  return new THREE.LatheGeometry(pts, 48);
}

/** Pebbles packed into a cylinder of radius r up to height h. */
function pebbles(r: number, h: number, count: number, seed: number, palette: number[]): THREE.InstancedMesh {
  const base = new THREE.IcosahedronGeometry(1, 3);
  const pos = base.attributes.position;
  const rr = rng(seed + 7);
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i);
    const n = 1 + 0.06 * Math.sin(v.x * 3 + rr() * 0.1) * Math.cos(v.z * 2.3);
    pos.setXYZ(i, v.x * n, v.y * n * 0.62, v.z * n);
  }
  base.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const mesh = new THREE.InstancedMesh(base, mat, count);
  const r2 = rng(seed);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const c = new THREE.Color();
  let y = 0.006;
  let layerCount = 0;
  for (let i = 0; i < count; i++) {
    const s = 0.008 + r2() * 0.011;
    const a = r2() * Math.PI * 2;
    const d = Math.sqrt(r2()) * (r - s * 1.05);
    q.setFromEuler(new THREE.Euler((r2() - 0.5) * 0.6, r2() * 6.28, (r2() - 0.5) * 0.6));
    m.compose(new THREE.Vector3(Math.cos(a) * d, Math.min(h, y + s * 0.5), Math.sin(a) * d), q, new THREE.Vector3(s * (1 + r2() * 0.4), s, s));
    mesh.setMatrixAt(i, m);
    c.setHex(palette[Math.floor(r2() * palette.length)]).offsetHSL(0, 0, (r2() - 0.5) * 0.08);
    mesh.setColorAt(i, c);
    if (++layerCount > (r * r) / 0.00025) {
      layerCount = 0;
      y += 0.011;
    }
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ── Pebble jar (Bartın) ─────────────────────────────────
export function createPebbleJar(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'pebble-jar';
  const r = 0.05, h = 0.15;
  const jar = new THREE.Mesh(jarGeometry(r, h), glassMaterial());
  jar.renderOrder = 2;
  g.add(jar);
  g.add(pebbles(r - 0.004, h * 0.62, 70, 3, [0x8d8a84, 0x6f6c68, 0xb9b2a6, 0x4a4845, 0xd6d0c4, 0x9c8a74, 0x5b5f63]));
  // metal lid with a linen-ish top, resting tilted against the jar
  const lid = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85 + 0.004, r * 0.85 + 0.004, 0.014, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 1, roughness: 0.35, side: THREE.DoubleSide }));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85 + 0.004, r * 0.85 + 0.004, 0.002, 40), new THREE.MeshStandardMaterial({ color: 0xb08d57, metalness: 1, roughness: 0.35 }));
  top.position.y = 0.007;
  lid.add(ring, top);
  lid.position.y = h + 0.007;
  ring.castShadow = top.castShadow = true;
  g.add(lid);
  // paper label: "Bartın · Karadeniz" handwritten
  const label = canvasTexture(512, 192, (ctx, w, hh) => {
    paperBase(ctx, w, hh, '#efe6d0', 201, 0.6);
    ctx.fillStyle = 'rgba(30,30,60,0.9)';
    ctx.font = `700 76px ${FONTS.hand}`;
    ctx.fillText('Bartın', 40, 92);
    ctx.font = `400 50px ${FONTS.hand}`;
    ctx.fillText('Karadeniz', 44, 160);
  });
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.0008, r + 0.0008, 0.04, 40, 1, true, -0.55, 1.1), new THREE.MeshStandardMaterial({ map: label, roughness: 0.9 }));
  lab.position.y = h * 0.42;
  g.add(lab);
  jar.castShadow = false;
  return g;
}

// ── Tip jar with dollars (Lincoln) ──────────────────────
function dollarTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 218, (ctx, w, h) => {
    ctx.fillStyle = '#d9dccb';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#4c6b4a';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.fillStyle = '#5c7a58';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 62, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9dccb';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 50, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c7a58';
    ctx.font = `700 54px ${FONTS.serif}`;
    ctx.fillText('1', 40, 76);
    ctx.fillText('1', w - 70, 76);
    ctx.fillText('1', 40, h - 34);
    ctx.fillText('1', w - 70, h - 34);
    ctx.font = `700 22px ${FONTS.serif}`;
    ctx.fillText('ONE DOLLAR', w / 2 - 70, h - 34);
    // portrait suggestion (no real likeness): engraved hatching
    ctx.strokeStyle = 'rgba(60,90,60,0.7)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(w / 2 - 40, h / 2 - 50 + i * 6);
      ctx.lineTo(w / 2 + 40, h / 2 - 50 + i * 6);
      ctx.stroke();
    }
  });
}

export function createTipJar(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'tip-jar';
  const r = 0.06, h = 0.17;
  const jar = new THREE.Mesh(jarGeometry(r, h, 0.88), glassMaterial());
  jar.renderOrder = 2;
  g.add(jar);
  const bill = dollarTexture();
  const billMat = new THREE.MeshStandardMaterial({ map: bill, roughness: 0.85, side: THREE.DoubleSide });
  const rr = rng(41);
  // rolled and folded bills
  for (let i = 0; i < 9; i++) {
    const a = rr() * Math.PI * 2;
    const d = rr() * (r - 0.02);
    if (i % 3 === 0) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.066, 20, 1, true, 0, Math.PI * 1.8), billMat);
      roll.position.set(Math.cos(a) * d, 0.02 + rr() * 0.05, Math.sin(a) * d);
      roll.rotation.set(rr() * 1.4, rr() * 3, Math.PI / 2 + (rr() - 0.5) * 0.8);
      roll.castShadow = true;
      g.add(roll);
    } else {
      const geo = new THREE.PlaneGeometry(0.078, 0.033, 6, 2);
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) p.setZ(k, Math.abs(p.getX(k)) * (0.25 + rr() * 0.3) + rr() * 0.002);
      geo.computeVertexNormals();
      const fold = new THREE.Mesh(geo, billMat);
      fold.position.set(Math.cos(a) * d * 0.6, 0.03 + rr() * 0.08, Math.sin(a) * d * 0.6);
      fold.rotation.set((rr() - 0.5) * 1.2, rr() * 6, (rr() - 0.5) * 2.2);
      fold.castShadow = true;
      g.add(fold);
    }
  }
  // quarters and pennies at the bottom
  const coinGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.0018, 24);
  const silver = new THREE.MeshStandardMaterial({ color: 0xc9c9c4, metalness: 1, roughness: 0.32 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xb06b3a, metalness: 1, roughness: 0.38 });
  for (let i = 0; i < 14; i++) {
    const coin = new THREE.Mesh(coinGeo, i % 3 ? silver : copper);
    const a = rr() * 6.28, d = rr() * (r - 0.016);
    coin.position.set(Math.cos(a) * d, 0.006 + rr() * 0.012, Math.sin(a) * d);
    coin.rotation.set((rr() - 0.5) * 0.8, 0, (rr() - 0.5) * 0.8);
    g.add(coin);
  }
  // handwritten label
  const label = canvasTexture(640, 220, (ctx, w, hh) => {
    paperBase(ctx, w, hh, '#f4efe2', 202, 0.5);
    ctx.fillStyle = '#1d1d1d';
    ctx.font = `700 120px ${FONTS.hand}`;
    ctx.fillText('TIPS', 40, 128);
    ctx.font = `400 56px ${FONTS.hand}`;
    ctx.fillText('thank you! :)', 300, 120);
    ctx.font = `400 44px ${FONTS.hand}`;
    ctx.fillText('— Rhythm Tap & Grill', 120, 196);
  });
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.0008, r + 0.0008, 0.055, 40, 1, true, -0.75, 1.5), new THREE.MeshStandardMaterial({ map: label, roughness: 0.9 }));
  lab.position.y = h * 0.45;
  g.add(lab);
  return g;
}

// ── Guitar picks ────────────────────────────────────────
export function createPicks(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'picks';
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.0145);
  shape.quadraticCurveTo(0.004, -0.012, 0.012, 0.002);
  shape.quadraticCurveTo(0.0145, 0.012, 0, 0.0135);
  shape.quadraticCurveTo(-0.0145, 0.012, -0.012, 0.002);
  shape.quadraticCurveTo(-0.004, -0.012, 0, -0.0145);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.0008, bevelEnabled: false }).rotateX(-Math.PI / 2);
  const tortoise = canvasTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#5a2a12';
    ctx.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(${200 + r() * 40},${110 + r() * 50},30,${0.3 + r() * 0.4})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 3 + r() * 8, 2 + r() * 4, r() * 3, 0, 7);
      ctx.fill();
    }
  });
  tortoise.wrapS = tortoise.wrapT = THREE.RepeatWrapping;
  tortoise.repeat.set(30, 30);
  const mats = [
    new THREE.MeshPhysicalMaterial({ map: tortoise, roughness: 0.3, clearcoat: 0.6 }),
    new THREE.MeshPhysicalMaterial({ color: 0xd12b2b, roughness: 0.35, clearcoat: 0.5 }),
    new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.4, clearcoat: 0.4 }),
  ];
  const spots: [number, number, number][] = [[0, 0, 0.3], [0.026, 0.011, -0.7], [0.014, -0.022, 1.9]];
  spots.forEach(([x, z, r], i) => {
    const m = new THREE.Mesh(geo, mats[i]);
    m.position.set(x, 0.0008 * i, z);
    m.rotation.y = r;
    m.castShadow = true;
    g.add(m);
  });
  return g;
}

// ── Guitar cable, coiled on the floor ───────────────────
export function createCable(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'cable';
  const pts: THREE.Vector3[] = [];
  const r = rng(13);
  const loops = 4;
  for (let i = 0; i <= loops * 40; i++) {
    const t = i / 40;
    const a = t * Math.PI * 2;
    const rad = 0.13 + 0.012 * Math.sin(t * 2.1) + (r() - 0.5) * 0.004;
    pts.push(new THREE.Vector3(Math.cos(a) * rad * 1.1, 0.0035 + t * 0.0045 + 0.002 * Math.sin(a * 3), Math.sin(a) * rad));
  }
  // tails leaving the coil
  const last = pts[pts.length - 1];
  pts.push(last.clone().add(new THREE.Vector3(0.05, -0.004, 0.06)));
  pts.push(last.clone().add(new THREE.Vector3(0.14, -0.006, 0.08)));
  const curve = new THREE.CatmullRomCurve3(pts);
  const mat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.55 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 0.0035, 8, false), mat);
  tube.castShadow = tube.receiveShadow = true;
  g.add(tube);
  // 1/4" jack at the end
  const end = curve.getPoint(1), dir = curve.getTangent(1);
  const jack = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0055, 0.05, 20), blackPlastic);
  body.position.y = 0.025;
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.03, 16), chrome);
  tip.position.y = 0.064;
  jack.add(body, tip);
  jack.position.copy(end);
  jack.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.setY(0).normalize());
  jack.position.y = 0.0075;
  body.castShadow = tip.castShadow = true;
  g.add(jack);
  return g;
}

// ── SD card ─────────────────────────────────────────────
export function createSdCard(): THREE.Mesh {
  const tex = canvasTexture(256, 340, (ctx, w, h) => {
    ctx.fillStyle = '#1b1b1d';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#b5121b');
    g.addColorStop(1, '#7a0c12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 90, w, 120);
    ctx.fillStyle = '#fff';
    ctx.font = `700 64px ${FONTS.sans}`;
    ctx.fillText('64GB', 40, 175);
    ctx.font = `600 28px ${FONTS.sans}`;
    ctx.fillText('SDXC  I  ③', 40, 270);
    ctx.font = `600 22px ${FONTS.sans}`;
    ctx.fillText('V30   U3', 40, 310);
  });
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  const side = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.5 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0021, 0.032), [side, side, face, side, side, side]);
  m.position.y = 0.00105;
  m.castShadow = true;
  m.name = 'sd-card';
  return m;
}

// ── German chocolate (generic, no brand) ────────────────
export function createChocolate(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'chocolate';
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#5b3a8c');
    bg.addColorStop(1, '#3e2466');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(0, 0, w, 120);
    ctx.fillStyle = '#3e2466';
    ctx.font = `700 54px ${FONTS.serif}`;
    ctx.fillText('Alpenmilch', 60, 84);
    // stylised mountains and a cow-free meadow
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(140, 230);
    ctx.lineTo(220, 300);
    ctx.lineTo(330, 180);
    ctx.lineTo(512, 360);
    ctx.lineTo(512, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    ctx.fillStyle = '#6ea84a';
    ctx.fillRect(0, 400, w, 112);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 46px ${FONTS.sans}`;
    ctx.fillText('VOLLMILCH', 60, 470);
    ctx.font = `600 28px ${FONTS.sans}`;
    ctx.fillText('Schokolade · 100 g', 60, 160);
  });
  const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.35, metalness: 0.15, clearcoat: 0.3 });
  const foil = new THREE.MeshStandardMaterial({ color: 0x4a2d77, roughness: 0.4, metalness: 0.3 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.1), [foil, foil, face, foil, foil, foil]);
  bar.position.y = 0.006;
  bar.castShadow = bar.receiveShadow = true;
  g.add(bar);
  return g;
}

// ── City magnets ────────────────────────────────────────
export async function createMagnets(): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'magnets';
  const list: [PhotoId, string, string][] = [
    ['paris', 'PARIS', '#1f4e9c'],
    ['rome', 'ROMA', '#a3271f'],
    ['dubrovnik', 'DUBROVNIK', '#1d7a8c'],
    ['barcelona', 'BARCELONA', '#d88a12'],
  ];
  const imgs = await Promise.all(list.map(([id]) => loadImage(asset(PHOTOS[id].src))));
  list.forEach(([, name, col], i) => {
    const tex = canvasTexture(400, 300, (ctx, w, h) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      drawCover(ctx, imgs[i], 14, 14, w - 28, h - 90);
      ctx.fillStyle = col;
      ctx.fillRect(14, h - 76, w - 28, 62);
      ctx.fillStyle = '#fff';
      ctx.font = `800 44px ${FONTS.sans}`;
      ctx.fillText(name, w / 2 - ctx.measureText(name).width / 2, h - 28);
      // glossy resin highlight
      const gl = ctx.createLinearGradient(0, 0, w, h);
      gl.addColorStop(0, 'rgba(255,255,255,0.25)');
      gl.addColorStop(0.4, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(0, 0, w, h);
    });
    const face = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
    const edge = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.054, 0.006), [edge, edge, edge, edge, face, edge]);
    // leaning against the wall in a little overlapping row
    const pivot = new THREE.Group();
    pivot.position.set(i * 0.06, 0, 0.012 + (i % 2) * 0.012);
    pivot.rotation.x = -0.16;
    pivot.rotation.z = (i % 2 ? -1 : 1) * 0.04;
    m.position.y = 0.027;
    m.castShadow = true;
    pivot.add(m);
    g.add(pivot);
  });
  return g;
}

// ── Snare drum on a stand ───────────────────────────────
export function createSnare(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'drums';
  const R = 0.178, H = 0.14; // 14" × 5.5"
  const drum = new THREE.Group();
  const wrap = canvasTexture(1024, 64, (ctx, w, h) => {
    // black sparkle wrap
    ctx.fillStyle = '#121214';
    ctx.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 2500; i++) {
      ctx.fillStyle = `rgba(255,255,255,${r() * 0.35})`;
      ctx.fillRect(r() * w, r() * h, 1, 1);
    }
  });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 64, 1, true), new THREE.MeshPhysicalMaterial({ map: wrap, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, metalness: 0.3 }));
  const head = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ece9e2';
    ctx.fillRect(0, 0, w, h);
    const r = rng(6);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(120,110,100,${r() * 0.12})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
    // stick marks in the centre
    const gr = ctx.createRadialGradient(w / 2, h / 2 + 20, 0, w / 2, h / 2 + 20, 90);
    gr.addColorStop(0, 'rgba(90,80,70,0.35)');
    gr.addColorStop(1, 'rgba(90,80,70,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
  });
  const top = new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: head, roughness: 0.7 }));
  top.position.y = H / 2 + 0.004;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.5, transparent: true, opacity: 0.9 }));
  bottom.position.y = -H / 2 - 0.004;
  drum.add(shell, top, bottom);
  for (const y of [H / 2 + 0.004, -H / 2 - 0.004]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.006, 10, 64).rotateX(Math.PI / 2), chrome);
    hoop.position.y = y;
    drum.add(hoop);
  }
  const lugGeo = mergeGeometries([new THREE.BoxGeometry(0.014, 0.05, 0.014), new THREE.CylinderGeometry(0.003, 0.003, H + 0.02, 8)]);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, chrome);
    lug.position.set(Math.cos(a) * (R + 0.009), 0, Math.sin(a) * (R + 0.009));
    drum.add(lug);
  }
  // strainer
  const strainer = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.02), chrome);
  strainer.position.set(0, 0, R + 0.02);
  drum.add(strainer);
  drum.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  const standH = 0.58;
  drum.position.y = standH + H / 2 + 0.02;
  drum.rotation.x = 0.12; // tilted towards the player
  g.add(drum);
  // stand: tripod, pole, basket arms
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9c9c9, metalness: 1, roughness: 0.25 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, standH, 16), metal);
  pole.position.y = standH / 2;
  g.add(pole);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 10), metal);
    leg.position.set(Math.cos(a) * 0.13, 0.12, Math.sin(a) * 0.13);
    leg.lookAt(Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26);
    leg.rotateX(Math.PI / 2);
    leg.position.set(Math.cos(a) * 0.13, 0.12, Math.sin(a) * 0.13);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), blackPlastic);
    foot.position.set(Math.cos(a) * 0.255, 0.008, Math.sin(a) * 0.255);
    g.add(leg, foot);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 8), metal);
    arm.position.set(Math.cos(a + 1) * 0.09, standH + 0.02, Math.sin(a + 1) * 0.09);
    arm.rotation.z = Math.PI / 2 - 0.25;
    arm.rotation.y = -(a + 1);
    g.add(arm);
  }
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  return g;
}

// ── Paraglider wing hanging from the ceiling ────────────
/**
 * A canopy hung up like a trophy: an arched wing of cells with an airfoil
 * profile, panels in three colours, and a fan of lines gathering to the
 * risers. Origin: centre of the arch top, span along x, chord along z.
 */
export function createWing(span = 2.6, chord = 0.85): THREE.Group {
  const g = new THREE.Group();
  g.name = 'wing';
  const cells = 30;
  const tex = canvasTexture(2048, 256, (ctx, w, h) => {
    const cols = ['#f05a1a', '#f4f1ea', '#1d4f91'];
    for (let i = 0; i < cells; i++) {
      const c = i < 6 || i >= cells - 6 ? cols[2] : i % 2 ? cols[0] : i % 5 === 0 ? cols[1] : cols[0];
      ctx.fillStyle = c;
      ctx.fillRect((i / cells) * w, 0, w / cells + 1, h);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect((i / cells) * w, 0, 2, h);
    }
    // leading edge band and ripstop grid
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(0, h * 0.06, w, h * 0.06);
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    for (let x = 0; x < w; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  });
  const segU = cells * 3, segV = 24;
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  // Airfoil thickness (fraction of chord) along chord s∈[0,1].
  const thick = (s: number) => 0.13 * (2.97 * Math.sqrt(s) - 1.26 * s - 3.52 * s * s + 2.84 * s ** 3 - 1.0 * s ** 4) * 0.6;
  const arch = (t: number) => {
    // t ∈ [-1, 1] across the span; the hanging wing droops at the tips
    const a = t * 1.15;
    return { x: Math.sin(a) * span * 0.5 / Math.sin(1.15), y: -(1 - Math.cos(a)) * 0.55, roll: a };
  };
  for (let side = 0; side < 2; side++) {
    const base = pos.length / 3;
    for (let i = 0; i <= segU; i++) {
      const t = (i / segU) * 2 - 1;
      const { x, y, roll } = arch(t);
      const taper = 1 - 0.45 * t * t;
      // cell billow: ribs pull the fabric in between cells
      const billow = 1 + 0.08 * Math.abs(Math.sin(((i / segU) * cells) * Math.PI));
      for (let j = 0; j <= segV; j++) {
        const s = j / segV;
        const z = (s - 0.3) * chord * taper;
        const th = thick(s) * chord * taper * (side ? -0.35 : 1) * billow;
        // offset along the local "up" of the rolled section
        pos.push(x - Math.sin(roll) * th, y + Math.cos(roll) * th, z);
        uv.push(i / segU, s);
      }
    }
    for (let i = 0; i < segU; i++)
      for (let j = 0; j < segV; j++) {
        const a = base + i * (segV + 1) + j, b = a + segV + 1;
        if (side) idx.push(a, a + 1, b, b, a + 1, b + 1);
        else idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // Ripstop nylon is translucent: the track spot above glows through the
  // canopy, faked with a faint emissive copy of the panel colours.
  const cloth = new THREE.MeshPhysicalMaterial({
    map: tex,
    roughness: 0.55,
    sheen: 0.6,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffffff),
    side: THREE.DoubleSide,
    emissive: 0xffc890,
    emissiveMap: tex,
    emissiveIntensity: 0.22,
  });
  const canopy = new THREE.Mesh(geo, cloth);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  g.add(canopy);
  // lines: from the underside of every 3rd cell down to two riser points
  const lineMat = new THREE.LineBasicMaterial({ color: 0x5f5a52, transparent: true, opacity: 0.4 });
  const lp: number[] = [];
  const risers = [new THREE.Vector3(-0.3, -0.62, 0.1), new THREE.Vector3(0.3, -0.62, 0.1)];
  for (let i = 1; i < cells; i += 3) {
    const t = (i / cells) * 2 - 1;
    const { x, y } = arch(t);
    const r = t < 0 ? risers[0] : risers[1];
    for (const s of [0.12, 0.5]) {
      const z = (s - 0.3) * chord * (1 - 0.45 * t * t);
      lp.push(x, y - 0.01, z, r.x, r.y, r.z);
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  g.add(new THREE.LineSegments(lineGeo, lineMat));
  // risers with carabiners
  for (const r of risers) {
    const webbing = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.22, 0.004), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.8 }));
    webbing.position.copy(r).add(new THREE.Vector3(0, -0.11, 0));
    const biner = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 8, 20), chrome);
    biner.position.copy(r).add(new THREE.Vector3(0, -0.24, 0));
    biner.scale.y = 1.6;
    webbing.castShadow = biner.castShadow = true;
    g.add(webbing, biner);
  }
  // suspension cords to the ceiling hooks
  const sus: number[] = [];
  for (const x of [-0.75, 0, 0.75]) sus.push(x, arch(x / (span * 0.5)).y + 0.02, 0, x, 0.42, 0);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sus, 3));
  g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0x4a463f })));
  return g;
}

// ── Wing bag (rucksack) ─────────────────────────────────
export function createWingBag(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'wing-bag';
  const body = new THREE.SphereGeometry(1, 40, 28);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    // a soft, overstuffed box: superellipsoid-ish
    const k = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.55);
    const sag = y < 0 ? 1 + 0.08 * (1 + y) : 1 - 0.05 * y * y;
    p.setXYZ(i, k(x) * 0.22 * sag, k(y) * 0.34, k(z) * 0.15 * sag);
  }
  body.computeVertexNormals();
  const fabric = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2b2f36';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < w; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
  });
  fabric.wrapS = fabric.wrapT = THREE.RepeatWrapping;
  fabric.repeat.set(6, 6);
  const mat = new THREE.MeshPhysicalMaterial({ map: fabric, roughness: 0.75, sheen: 0.4, sheenColor: new THREE.Color(0x8899aa) });
  const bag = new THREE.Mesh(body, mat);
  bag.position.y = 0.32;
  bag.rotation.x = -0.12;
  bag.castShadow = bag.receiveShadow = true;
  g.add(bag);
  // straps and an orange zipper pull
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.85 });
  for (const y of [0.18, 0.42]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 48), strapMat);
    strap.scale.set(0.225, 0.155, 1);
    strap.rotation.x = Math.PI / 2;
    strap.position.y = y;
    g.add(strap);
  }
  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.006), new THREE.MeshStandardMaterial({ color: 0xf05a1a, roughness: 0.5 }));
  accent.position.set(0.08, 0.5, 0.15);
  g.add(accent);
  return g;
}

// ── Chalk bag ───────────────────────────────────────────
/** Cylindrical climbing chalk bag: fabric body, fleece rim, drawstring, brush loop. */
export function createChalkBag(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'chalk-bag';
  const R = 0.062, H = 0.15;
  const fabricTex = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2f6d5a';
    ctx.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = `rgba(255,255,255,${r() * 0.06})`;
      ctx.fillRect(r() * w, r() * h, 2, 1);
    }
    // chalk smudges
    for (let i = 0; i < 6; i++) {
      const x = r() * w, y = r() * h * 0.5;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, 30);
      gr.addColorStop(0, 'rgba(240,240,235,0.35)');
      gr.addColorStop(1, 'rgba(240,240,235,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);
    }
  });
  fabricTex.wrapS = fabricTex.wrapT = THREE.RepeatWrapping;
  fabricTex.repeat.set(2, 1);
  const fabric = new THREE.MeshPhysicalMaterial({ map: fabricTex, roughness: 0.85, sheen: 0.5, sheenColor: new THREE.Color(0x9fd0c0) });
  // slightly slouched body
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const y = (i / 12) * H;
    pts.push(new THREE.Vector2(R * (0.92 + 0.08 * Math.sin((i / 12) * Math.PI)) - (i === 0 ? 0.004 : 0), y));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, 0), ...pts], 40), fabric);
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  // fleece rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 0.98, 0.011, 10, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 1 }));
  rim.position.y = H + 0.004;
  g.add(rim);
  // chalk inside
  const chalk = new THREE.Mesh(new THREE.CircleGeometry(R * 0.9, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf1f0ea, roughness: 1 }));
  chalk.position.y = H * 0.82;
  g.add(chalk);
  // drawstring + toggle
  const cord = new THREE.Mesh(new THREE.TorusGeometry(R * 1.01, 0.0022, 6, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe36b1e, roughness: 0.7 }));
  cord.position.y = H - 0.012;
  g.add(cord);
  const toggle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.018, 10), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }));
  toggle.position.set(0, H - 0.03, R + 0.008);
  g.add(toggle);
  // brush loop on the side
  const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.6 }));
  brush.position.set(R + 0.008, H * 0.55, 0);
  brush.rotation.z = 0.15;
  brush.castShadow = true;
  g.add(brush);
  return g;
}
