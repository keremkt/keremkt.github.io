import * as THREE from 'three';

export const IS_TOUCH = matchMedia('(pointer: coarse)').matches;
/** Phone-sized screen (short side under 500 CSS px). */
export const IS_SMALL = Math.min(window.innerWidth, window.innerHeight) < 500;
export const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  const maxDpr = IS_TOUCH || IS_SMALL ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  return renderer;
}
