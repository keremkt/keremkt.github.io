import { manager } from './scene/assets';
import { t } from './i18n';
import { REDUCED_MOTION } from './scene/renderer';

/**
 * Loading screen: real progress from the shared LoadingManager, a short
 * line that fits the room ("Turning on the lamp…"), then it fades away.
 */
export interface Loader {
  done(): Promise<void>;
}

export function setupLoader(): Loader {
  const el = document.getElementById('loader')!;
  const bar = el.querySelector<HTMLElement>('.loader__fill')!;
  const pctEl = el.querySelector<HTMLElement>('.loader__pct')!;
  const msgEl = el.querySelector<HTMLElement>('.loader__msg')!;
  el.setAttribute('aria-label', t().ui.loadingAria);
  document.documentElement.classList.add('is-loading');

  let shown = 0;
  let target = 0;
  let lastProgress = performance.now();
  manager.onProgress = (_url, loaded, total) => {
    lastProgress = performance.now();
    // The total grows while models discover their textures, so never go back,
    // and keep the last few percent for "everything is placed".
    target = Math.max(target, Math.min(0.96, loaded / Math.max(total, 1)));
  };

  const lines = t().ui.loading;
  let li = 0;
  msgEl.textContent = lines[0];
  const msgTimer = window.setInterval(() => {
    li = (li + 1) % lines.length;
    msgEl.classList.add('is-out');
    window.setTimeout(() => {
      msgEl.textContent = lines[li];
      msgEl.classList.remove('is-out');
    }, 220);
  }, 1500);

  let raf = 0;
  const tick = () => {
    // After the downloads, models are decoded and placed: creep on slowly.
    if (performance.now() - lastProgress > 400 && target < 0.96) target = Math.min(0.96, target + 0.0015);
    shown += (target - shown) * 0.12;
    if (target - shown < 0.001) shown = target;
    const pct = Math.round(shown * 100);
    bar.style.transform = `scaleX(${shown})`;
    pctEl.textContent = `${pct}%`;
    el.setAttribute('aria-valuenow', String(pct));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    done() {
      target = 1;
      return new Promise((resolve) => {
        window.setTimeout(
          () => {
            window.clearInterval(msgTimer);
            cancelAnimationFrame(raf);
            bar.style.transform = 'scaleX(1)';
            pctEl.textContent = '100%';
            el.setAttribute('aria-valuenow', '100');
            el.classList.add('is-done');
            document.documentElement.classList.remove('is-loading');
            window.setTimeout(() => {
              el.remove();
              resolve();
            }, REDUCED_MOTION ? 0 : 900);
          },
          REDUCED_MOTION ? 0 : 350,
        );
      });
    },
  };
}
