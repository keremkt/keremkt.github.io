import * as THREE from 'three';
import { manager } from '../scene/assets';

/**
 * Shared helpers for flat paper objects drawn with CanvasTexture
 * (photos, cards, sheets, tickets…): paper grain, gentle curl, soft contact
 * shadows, push pins, tape and clothes pegs.
 */

export const FONTS = {
  hand: '"Caveat", "Segoe Print", cursive',
  mono: '"JetBrains Mono", ui-monospace, Consolas, monospace',
  type: '"Special Elite", "Courier New", monospace',
  sans: '"Inter Variable", system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
};

let fontsReady: Promise<void> | null = null;
export function ensureFonts(): Promise<void> {
  if (!fontsReady) {
    const specs = [
      `400 40px ${FONTS.hand}`,
      `700 40px ${FONTS.hand}`,
      `400 20px ${FONTS.mono}`,
      `700 20px ${FONTS.mono}`,
      `400 20px ${FONTS.type}`,
      `400 20px ${FONTS.sans}`,
      `700 20px ${FONTS.sans}`,
    ];
    fontsReady = Promise.all(specs.map((s) => document.fonts.load(s, 'AaĞğŞşİıÖöÜüÇç'))).then(() => undefined).catch(() => undefined);
  }
  return fontsReady;
}

let maxAniso = 8;
export function setPaperAnisotropy(n: number): void {
  maxAniso = n;
}

/** Seeded random for stable paper noise. */
export function rng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export interface CanvasDraw {
  (ctx: CanvasRenderingContext2D, w: number, h: number): void;
}

export function canvasTexture(w: number, h: number, draw: CanvasDraw): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/** Off-white paper with fibres, faint stains and darker edges. */
export function paperBase(ctx: CanvasRenderingContext2D, w: number, h: number, tone = '#f3eee2', seed = 1, age = 1): void {
  ctx.fillStyle = tone;
  ctx.fillRect(0, 0, w, h);
  const r = rng(seed);
  // grain
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * 10 * age;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n * 0.9;
  }
  ctx.putImageData(img, 0, 0);
  // fibres
  ctx.strokeStyle = 'rgba(120,100,70,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i < (w * h) / 3000; i++) {
    const x = r() * w, y = r() * h, a = r() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
    ctx.stroke();
  }
  // stains
  for (let i = 0; i < 3 * age; i++) {
    const x = r() * w, y = r() * h, rad = (0.1 + r() * 0.3) * Math.max(w, h);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(150,120,70,${0.04 * age})`);
    g.addColorStop(1, 'rgba(150,120,70,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  // edge darkening
  const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(90,70,40,0)');
  v.addColorStop(1, `rgba(90,70,40,${0.12 * age})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

export interface PaperOptions {
  /** How far the bottom corners lift off the surface (m). */
  curl?: number;
  /** Gentle wave across the sheet (m). */
  wave?: number;
  roughness?: number;
  seed?: number;
  segments?: number;
  /** Thickness for card stock: adds an edge. */
  thickness?: number;
}

/**
 * A sheet facing +z, centred at the origin. Curl lifts the free edges
 * towards +z so the paper casts and catches light like the real thing.
 */
export function paperMesh(w: number, h: number, map: THREE.Texture, opts: PaperOptions = {}): THREE.Mesh {
  const seg = opts.segments ?? 12;
  const geo = new THREE.PlaneGeometry(w, h, seg, seg);
  const pos = geo.attributes.position;
  const r = rng(opts.seed ?? 3);
  const ph = r() * 6;
  const curl = opts.curl ?? 0.006;
  const wave = opts.wave ?? 0.0015;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / w + 0.5; // 0..1
    const y = pos.getY(i) / h + 0.5;
    const cornerL = Math.pow(Math.max(0, 1 - x * 2.2), 2) * Math.pow(Math.max(0, 1 - y * 1.6), 2);
    const cornerR = Math.pow(Math.max(0, x * 2.2 - 1.2), 2) * Math.pow(Math.max(0, 1 - y * 1.6), 2);
    const bottom = Math.pow(1 - y, 3) * 0.35;
    const z = curl * (cornerL * 2.2 + cornerR * 1.6 + bottom) + wave * 0.5 * (1 + Math.sin(x * 5.5 + ph) * Math.sin(y * 3.1 + ph * 0.7));
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    map,
    roughness: opts.roughness ?? 0.88,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (opts.thickness) {
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, opts.thickness),
      new THREE.MeshStandardMaterial({ color: 0xe8e3d8, roughness: 0.9 }),
    );
    edge.position.z = -opts.thickness / 2 - 0.0002;
    edge.castShadow = true;
    mesh.add(edge);
  }
  return mesh;
}

let shadowTex: THREE.Texture | null = null;
function getShadowTexture(): THREE.Texture {
  if (!shadowTex) {
    shadowTex = canvasTexture(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.filter = 'blur(10px)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.fillRect(24, 24, w - 48, h - 48);
    });
    shadowTex.colorSpace = THREE.NoColorSpace;
  }
  return shadowTex;
}

/**
 * Soft contact shadow behind a flat object (the track spots don't cast
 * real shadows, so this gives paper on walls its depth).
 */
export function softShadow(w: number, h: number, opacity = 0.35, spread = 1.12): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w * spread * 1.6, h * spread * 1.6),
    new THREE.MeshBasicMaterial({ map: getShadowTexture(), transparent: true, opacity, depthWrite: false, color: 0x000000 }),
  );
  m.renderOrder = 1;
  return m;
}

const pinGeo = (() => {
  const head = new THREE.CylinderGeometry(0.0055, 0.0065, 0.008, 14).rotateX(Math.PI / 2).translate(0, 0, 0.009);
  const neck = new THREE.CylinderGeometry(0.0028, 0.004, 0.006, 10).rotateX(Math.PI / 2).translate(0, 0, 0.003);
  return { head, neck };
})();
const needleMat = new THREE.MeshStandardMaterial({ color: 0xbfbfbf, metalness: 0.9, roughness: 0.3 });

/** A push pin pointing into the wall (−z), head towards +z. */
export function pushPin(color: THREE.ColorRepresentation): THREE.Group {
  const g = new THREE.Group();
  const plastic = new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const head = new THREE.Mesh(pinGeo.head, plastic);
  const neck = new THREE.Mesh(pinGeo.neck, plastic);
  head.castShadow = neck.castShadow = true;
  g.add(head, neck);
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.006, 6).rotateX(Math.PI / 2).translate(0, 0, -0.002), needleMat);
  g.add(needle);
  return g;
}

/** Map pin: a ball head on a steel needle. */
export function mapPin(color: THREE.ColorRepresentation): THREE.Group {
  const g = new THREE.Group();
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.0065, 16, 12),
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 0.8 }),
  );
  head.position.z = 0.016;
  head.castShadow = true;
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.016, 6).rotateX(Math.PI / 2).translate(0, 0, 0.008), needleMat);
  needle.castShadow = true;
  g.add(head, needle);
  return g;
}

/** Semi-transparent strip of tape. */
export function tape(w: number, h: number, rot = 0): THREE.Mesh {
  const tex = canvasTexture(64, 32, (ctx, cw, ch) => {
    ctx.fillStyle = 'rgba(245,238,215,0.55)';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 6; i++) ctx.fillRect(0, (i * ch) / 6, cw, 1);
    // torn ends
    ctx.clearRect(0, 0, 2, ch);
    ctx.clearRect(cw - 2, 0, 2, ch);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, depthWrite: false }),
  );
  m.rotation.z = rot;
  m.renderOrder = 2;
  return m;
}

const woodPegMat = new THREE.MeshStandardMaterial({ color: 0xc9a476, roughness: 0.75 });
const springMat = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.9, roughness: 0.35 });
/** Wooden clothes peg, hanging down from y = 0 (the line), facing +z. */
export function clothesPeg(): THREE.Group {
  const g = new THREE.Group();
  const halfGeo = new THREE.BoxGeometry(0.0095, 0.072, 0.0045);
  const a = new THREE.Mesh(halfGeo, woodPegMat);
  const b = new THREE.Mesh(halfGeo, woodPegMat);
  a.position.set(0, -0.024, 0.0035);
  b.position.set(0, -0.024, -0.0012);
  const spring = new THREE.Mesh(new THREE.TorusGeometry(0.004, 0.0009, 6, 12), springMat);
  spring.rotation.y = Math.PI / 2;
  spring.position.set(0, -0.016, 0.0012);
  for (const m of [a, b, spring]) m.castShadow = true;
  g.add(a, b, spring);
  return g;
}

/** Fit an image into a canvas region like CSS object-fit: cover. */
export function drawCover(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, x: number, y: number, w: number, h: number): void {
  const ir = img.width / img.height;
  const r = w / h;
  let sw = img.width, sh = img.height, sx = 0, sy = 0;
  if (ir > r) {
    sw = img.height * r;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / r;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

const imgCache = new Map<string, Promise<HTMLImageElement>>();
const imageLoader = new THREE.ImageLoader(manager);
/** Load an image through the shared LoadingManager (counts towards the loading screen). */
export function loadImage(url: string): Promise<HTMLImageElement> {
  let p = imgCache.get(url);
  if (!p) {
    p = imageLoader.loadAsync(url);
    imgCache.set(url, p);
  }
  return p;
}

/** Wrap text into lines that fit `maxW`. */
export function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
