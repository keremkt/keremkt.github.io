import * as THREE from 'three';

/**
 * Camera keyframes along the scroll. `at` is the scroll position measured in
 * stops: 0 = first stop (intro), 10 = last stop (future), 11 = the finale
 * (view from above). Whole numbers are the stops; fractional keyframes are
 * waypoints — e.g. pulling back to the middle of the room before turning to
 * a new wall.
 *
 * Tune these with `?debug` (the GUI prints copy-pasteable values).
 */
export interface Keyframe {
  at: number;
  pos: [number, number, number];
  target: [number, number, number];
  note?: string;
}

export const KEYFRAMES: Keyframe[] = [
  { at: 0, note: 'intro', pos: [-0.9, 1.6, 0.4], target: [-2.0, 1.35, -3.0] },
  { at: 1, note: 'code', pos: [-0.1, 1.45, -1.35], target: [-0.1, 1.12, -3.0] },
  { at: 2, note: 'guitar', pos: [1.8, 1.25, -1.2], target: [2.3, 1.0, -3.0] },
  { at: 2.5, note: 'pull back, turn to wall 2', pos: [1.0, 1.6, 0.0], target: [3.5, 1.4, -1.4] },
  { at: 3, note: 'ankara', pos: [1.45, 1.4, -1.3], target: [3.5, 1.05, -2.05] },
  { at: 4, note: 'sky', pos: [0.55, 1.3, 0.1], target: [3.5, 2.0, 0.0] },
  { at: 5, note: 'lincoln', pos: [1.55, 1.45, 1.75], target: [3.5, 1.42, 2.15] },
  { at: 5.5, note: 'pull back, turn to wall 3', pos: [0.8, 1.6, 0.0], target: [2.0, 1.3, 3.0] },
  { at: 6, note: 'camera', pos: [2.3, 1.45, 1.45], target: [2.5, 1.35, 3.0] },
  { at: 7, note: 'munster', pos: [0.75, 1.35, 0.55], target: [0.75, 1.05, 3.0] },
  { at: 8, note: 'surf', pos: [-0.6, 1.4, -0.45], target: [-1.15, 1.2, 3.0] },
  { at: 9, note: 'now', pos: [-1.35, 1.5, 1.0], target: [-2.9, 0.9, 2.5] },
  { at: 9.5, note: 'pull back, turn to wall 4', pos: [-0.6, 1.6, 0.6], target: [-3.5, 1.4, 1.3] },
  { at: 10, note: 'future', pos: [2.0, 1.55, -0.35], target: [-3.5, 1.35, 0.25] },
  { at: 10.5, note: 'rise', pos: [1.6, 4.2, 0.3], target: [-1.0, 0.8, 0.1] },
  { at: 11, note: 'from above', pos: [0.05, 13.0, 1.2], target: [0.05, 0.0, -0.25] },
];

export const LAST_STOP = 10;
export const FINALE_END = 11;

/** Hold still around each stop so the text can be read, ease between. */
const DWELL = 0.14;

function smootherstep(x: number): number {
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeScroll(p: number): number {
  const base = Math.floor(p);
  const f = p - base;
  const u = THREE.MathUtils.clamp((f - DWELL) / (1 - 2 * DWELL), 0, 1);
  return base + smootherstep(u);
}

export class CameraPath {
  readonly posCurve: THREE.CatmullRomCurve3;
  readonly targetCurve: THREE.CatmullRomCurve3;
  private keyframes: Keyframe[];

  constructor(keyframes: Keyframe[] = KEYFRAMES) {
    this.keyframes = keyframes;
    this.posCurve = new THREE.CatmullRomCurve3(
      keyframes.map((k) => new THREE.Vector3(...k.pos)),
      false,
      'centripetal',
    );
    this.targetCurve = new THREE.CatmullRomCurve3(
      keyframes.map((k) => new THREE.Vector3(...k.target)),
      false,
      'centripetal',
    );
  }

  /** Rebuild after keyframes were edited (debug). */
  refresh(): void {
    this.keyframes.forEach((k, i) => {
      this.posCurve.points[i].set(...k.pos);
      this.targetCurve.points[i].set(...k.target);
    });
  }

  /** Convert an (eased) scroll position into a curve parameter t ∈ [0, 1]. */
  private toCurveT(p: number): number {
    const k = this.keyframes;
    const n = k.length;
    if (p <= k[0].at) return 0;
    if (p >= k[n - 1].at) return 1;
    let i = 0;
    while (i < n - 2 && p > k[i + 1].at) i++;
    const f = (p - k[i].at) / (k[i + 1].at - k[i].at);
    return (i + f) / (n - 1);
  }

  /** `p` is the eased scroll position (0 … FINALE_END). */
  evaluate(p: number, outPos: THREE.Vector3, outTarget: THREE.Vector3): void {
    const t = this.toCurveT(p);
    this.posCurve.getPoint(t, outPos);
    this.targetCurve.getPoint(t, outTarget);
  }

  keyframeFor(at: number): Keyframe | undefined {
    return this.keyframes.find((k) => Math.abs(k.at - at) < 1e-6);
  }

  get all(): Keyframe[] {
    return this.keyframes;
  }
}
