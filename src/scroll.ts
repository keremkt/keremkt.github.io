import { STOP_IDS } from './content/types';
import { FINALE_END, LAST_STOP } from './scene/camera-path';

/**
 * Scroll position measured in stops. Stop i is "reached" when the centre of
 * its section crosses the centre of the viewport. The last section is taller:
 * the part below its centre drives the finale (LAST_STOP → FINALE_END).
 */
export function readScrollProgress(sections: HTMLElement[]): number {
  const vc = window.scrollY + window.innerHeight / 2;
  const centres = sections.map((s) => s.offsetTop + s.offsetHeight * anchorRatio(s));
  if (vc <= centres[0]) return 0;
  for (let i = 0; i < centres.length - 1; i++) {
    if (vc <= centres[i + 1]) {
      return i + (vc - centres[i]) / (centres[i + 1] - centres[i]);
    }
  }
  // Finale: from the last stop's anchor to the bottom of the page.
  const end = document.documentElement.scrollHeight - window.innerHeight / 2;
  const start = centres[centres.length - 1];
  const f = Math.min(1, Math.max(0, (vc - start) / Math.max(1, end - start)));
  return LAST_STOP + f * (FINALE_END - LAST_STOP);
}

/** Where inside a section its stop anchor sits (0 = top, 1 = bottom). */
function anchorRatio(s: HTMLElement): number {
  return s.id === STOP_IDS[STOP_IDS.length - 1] ? 0.25 : 0.5;
}

/** Scroll so that the given stop is exactly reached. */
export function scrollToStop(sections: HTMLElement[], index: number, smooth: boolean): void {
  const s = sections[index];
  const y = s.offsetTop + s.offsetHeight * anchorRatio(s) - window.innerHeight / 2;
  window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
}
