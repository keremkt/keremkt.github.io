import * as THREE from 'three';
import { PHOTOS, type PhotoId } from '../content/photos';
import { asset, pbrMaterial } from '../scene/assets';
import { canvasTexture, drawCover, loadImage, softShadow } from './paper';

export interface FrameOptions {
  /** Outer size of the frame (m). */
  w: number;
  h: number;
  style: 'oak' | 'black';
  /** Mat (passe-partout) width (m). */
  mat?: number;
}

/**
 * A wall frame with mat board, the photo and a thin sheet of glass.
 * Origin at the centre of the frame's back, facing +z.
 */
export async function createFramedPhoto(id: PhotoId, o: FrameOptions): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = `frame-${id}`;
  const fw = o.style === 'oak' ? 0.032 : 0.018; // moulding width
  const fd = o.style === 'oak' ? 0.03 : 0.022; // depth
  const mat = o.mat ?? 0.05;

  const frameMat =
    o.style === 'oak'
      ? pbrMaterial('oak', 'oak', { roughness: 1, normalStrength: 0.4 })
      : new THREE.MeshStandardMaterial({ color: 0x151413, roughness: 0.55, metalness: 0.4 });
  if (o.style === 'oak') frameMat.color.setRGB(0.78, 0.66, 0.52);

  const parts: [number, number, number, number][] = [
    [o.w, fw, 0, o.h / 2 - fw / 2],
    [o.w, fw, 0, -o.h / 2 + fw / 2],
    [fw, o.h - 2 * fw, -o.w / 2 + fw / 2, 0],
    [fw, o.h - 2 * fw, o.w / 2 - fw / 2, 0],
  ];
  for (const [w, h, x, y] of parts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, fd), frameMat);
    m.position.set(x, y, fd / 2);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  // inner lip (darker bevel)
  const lipMat = new THREE.MeshStandardMaterial({ color: o.style === 'oak' ? 0x6d5338 : 0x0d0d0d, roughness: 0.7 });
  const iw = o.w - 2 * fw, ih = o.h - 2 * fw;
  const lip = 0.004;
  for (const [w, h, x, y] of [
    [iw, lip, 0, ih / 2 - lip / 2],
    [iw, lip, 0, -ih / 2 + lip / 2],
    [lip, ih, -iw / 2 + lip / 2, 0],
    [lip, ih, iw / 2 - lip / 2, 0],
  ] as [number, number, number, number][]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, fd * 0.7), lipMat);
    m.position.set(x, y, fd * 0.35);
    g.add(m);
  }

  // Mat board + photo drawn into one texture (bevelled mat window).
  const pxPerM = 1400;
  const cw = Math.round(iw * pxPerM), ch = Math.round(ih * pxPerM);
  const img = await loadImage(asset(PHOTOS[id].src));
  const tex = canvasTexture(cw, ch, (ctx, w, h) => {
    ctx.fillStyle = '#f2efe8';
    ctx.fillRect(0, 0, w, h);
    const m = mat * pxPerM;
    // bevel highlight
    ctx.fillStyle = '#fbfaf6';
    ctx.fillRect(m - 6, m - 6, w - 2 * m + 12, h - 2 * m + 12);
    ctx.fillStyle = '#d9d4c8';
    ctx.fillRect(m - 2, m - 2, w - 2 * m + 4, h - 2 * m + 4);
    drawCover(ctx, img, m, m, w - 2 * m, h - 2 * m);
    // subtle print toning
    ctx.fillStyle = 'rgba(255,236,200,0.05)';
    ctx.fillRect(m, m, w - 2 * m, h - 2 * m);
  });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(iw, ih), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  photo.position.z = 0.008;
  photo.receiveShadow = true;
  photo.name = 'photo';
  g.add(photo);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(iw, ih),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false, envMapIntensity: 1.2 }),
  );
  glass.position.z = 0.014;
  glass.renderOrder = 3;
  g.add(glass);

  const sh = softShadow(o.w, o.h, 0.45);
  sh.position.set(0.006, -0.012, 0.001);
  g.add(sh);
  g.userData.alt = PHOTOS[id].alt;
  return g;
}
