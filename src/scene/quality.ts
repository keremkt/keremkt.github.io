import * as THREE from 'three';
import type { Stage } from './stage';

/**
 * Adaptive quality: if the frame rate stays low, first lower the pixel
 * ratio, then turn shadows off. Never raises quality again within a visit
 * (avoids flip-flopping). Logs each step for ?debug.
 */
export function setupAdaptiveQuality(stage: Stage, onChange?: (msg: string) => void): void {
  const r = stage.renderer;
  let frames = 0;
  let elapsed = 0;
  let warmup = 3; // seconds to ignore after start (shader compiles, loading)
  let step = 0;
  let lowWindows = 0;

  document.addEventListener('visibilitychange', () => {
    // After the tab comes back, the first frames are not representative.
    frames = 0;
    elapsed = 0;
    warmup = 1.5;
  });

  stage.onFrame((dt) => {
    if (warmup > 0) {
      warmup -= dt;
      return;
    }
    frames++;
    elapsed += dt;
    if (elapsed < 2) return;
    const fps = frames / elapsed;
    frames = 0;
    elapsed = 0;
    lowWindows = fps < 38 ? lowWindows + 1 : 0;
    if (lowWindows < 2) return;
    lowWindows = 0;
    warmup = 1.5;
    if (step === 0 && r.getPixelRatio() > 1) {
      r.setPixelRatio(Math.max(1, r.getPixelRatio() - 0.5));
      stage.resize();
      onChange?.(`quality: pixel ratio → ${r.getPixelRatio()} (${fps.toFixed(0)} fps)`);
      step = 1;
    } else if (step <= 1) {
      // Shadows off: lights stop casting, materials recompile without them.
      stage.scene.traverse((o) => {
        if ((o as THREE.Light).isLight) (o as THREE.Light).castShadow = false;
      });
      r.shadowMap.enabled = false;
      stage.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (m) (Array.isArray(m) ? m : [m]).forEach((x) => (x.needsUpdate = true));
      });
      onChange?.(`quality: shadows off (${fps.toFixed(0)} fps)`);
      step = 2;
    } else if (step === 2 && r.getPixelRatio() > 0.75) {
      r.setPixelRatio(0.75);
      stage.resize();
      onChange?.(`quality: pixel ratio → 0.75 (${fps.toFixed(0)} fps)`);
      step = 3;
    }
  });
}
