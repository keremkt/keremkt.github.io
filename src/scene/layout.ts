import type { StopId } from '../content/types';

/**
 * Room coordinate system (metres):
 *   x: west (-) → east (+), z: north (-) → south (+), y: up.
 *   Wall 1 = north (z = -D/2), the camera faces it at the start.
 *   Wall 2 = east  (x = +W/2)
 *   Wall 3 = south (z = +D/2)
 *   Wall 4 = west  (x = -W/2), empty — only the window and a few nails.
 *   Desk sits in the south-west corner (between walls 3 and 4).
 */
export const ROOM = {
  width: 7.0, // x
  depth: 6.0, // z
  height: 3.0,
  window: {
    // on wall 4 (west)
    centerZ: 0.1,
    width: 1.5,
    height: 1.65,
    sill: 0.85,
  },
} as const;

export const HALF_W = ROOM.width / 2;
export const HALF_D = ROOM.depth / 2;

export type Wall = 1 | 2 | 3 | 4 | 'corner';

/** Rotation (y) that makes an object's local +z face into the room from a wall. */
export const WALL_ROT: Record<1 | 2 | 3 | 4, number> = {
  1: 0,
  2: -Math.PI / 2,
  3: Math.PI,
  4: Math.PI / 2,
};

export interface StopDef {
  id: StopId;
  wall: Wall;
  /** Rough centre of the stop's objects, used for focus and debugging. */
  focus: [number, number, number];
}

/** The desk in the south-west corner: long side against wall 4, so whoever sits there faces the empty wall. */
export const DESK = { pos: [-3.1, 0, 2.3] as [number, number, number], rotY: Math.PI / 2, top: 0.8 };
export const CHAIR = { pos: [-2.42, 0, 2.18] as [number, number, number], rotY: -Math.PI / 2 - 0.25 };

export const STOPS: StopDef[] = [
  { id: 'intro', wall: 1, focus: [-2.1, 1.15, -2.9] },
  { id: 'code', wall: 1, focus: [-0.1, 1.15, -2.85] },
  { id: 'guitar', wall: 1, focus: [2.2, 1.1, -2.8] },
  { id: 'ankara', wall: 2, focus: [3.3, 1.2, -1.9] },
  { id: 'sky', wall: 2, focus: [3.2, 1.7, 0.0] },
  { id: 'lincoln', wall: 2, focus: [3.35, 1.35, 1.95] },
  { id: 'camera', wall: 3, focus: [2.45, 1.4, 2.85] },
  { id: 'munster', wall: 3, focus: [0.7, 1.3, 2.85] },
  { id: 'surf', wall: 3, focus: [-1.0, 1.2, 2.75] },
  { id: 'now', wall: 'corner', focus: [-3.0, 0.95, 2.25] },
  { id: 'future', wall: 4, focus: [-3.5, 1.6, 0.1] },
];

export interface ObjectSlot {
  id: string;
  stop: StopId;
  /** Shown in the zoom bar. */
  zoomable: boolean;
  /** Centre of the placeholder box. */
  pos: [number, number, number];
  rotY: number;
  /** Placeholder box size (w, h, d) in local space. */
  size: [number, number, number];
}

const W1 = -HALF_D; // z of wall 1
const W2 = HALF_W; // x of wall 2
const W3 = HALF_D; // z of wall 3

export const SLOTS: ObjectSlot[] = [
  // ── Wall 1 ────────────────────────────────────────────
  { id: 'blacksea-photo', stop: 'intro', zoomable: true, pos: [-2.45, 1.62, W1 + 0.03], rotY: WALL_ROT[1], size: [0.62, 0.47, 0.04] },
  { id: 'gramophone', stop: 'intro', zoomable: true, pos: [-2.5, 0.85, W1 + 0.24], rotY: WALL_ROT[1], size: [0.5, 0.55, 0.42] },
  { id: 'records', stop: 'intro', zoomable: true, pos: [-1.62, 0.92, W1 + 0.06], rotY: WALL_ROT[1], size: [0.84, 0.36, 0.1] },
  { id: 'pebble-jar', stop: 'intro', zoomable: true, pos: [-1.75, 1.26, W1 + 0.15], rotY: WALL_ROT[1], size: [0.12, 0.17, 0.12] },
  { id: 'old-laptop', stop: 'code', zoomable: true, pos: [-0.1, 1.2, W1 + 0.2], rotY: WALL_ROT[1], size: [0.37, 0.24, 0.25] },
  { id: 'telecaster', stop: 'guitar', zoomable: true, pos: [2.15, 0.52, W1 + 0.25], rotY: WALL_ROT[1], size: [0.33, 1.0, 0.1] },
  { id: 'chord-sheets', stop: 'guitar', zoomable: true, pos: [2.25, 1.72, W1 + 0.02], rotY: WALL_ROT[1], size: [0.74, 0.5, 0.03] },
  { id: 'picks-capo', stop: 'guitar', zoomable: true, pos: [2.95, 1.2, W1 + 0.12], rotY: WALL_ROT[1], size: [0.2, 0.06, 0.1] },

  // ── Wall 2 ────────────────────────────────────────────
  { id: 'student-id', stop: 'ankara', zoomable: true, pos: [W2 - 0.02, 1.62, -1.75], rotY: WALL_ROT[2], size: [0.6, 0.44, 0.03] },
  { id: 'drums', stop: 'ankara', zoomable: true, pos: [W2 - 0.55, 0.45, -2.35], rotY: WALL_ROT[2] + 0.5, size: [0.4, 0.9, 0.4] },
  { id: 'wing', stop: 'sky', zoomable: true, pos: [W2 - 0.6, 2.55, 0.0], rotY: WALL_ROT[2], size: [2.4, 0.5, 0.9] },
  { id: 'helmet', stop: 'sky', zoomable: true, pos: [W2 - 0.14, 1.55, 0.55], rotY: WALL_ROT[2], size: [0.26, 0.22, 0.3] },
  { id: 'logbook', stop: 'sky', zoomable: true, pos: [W2 - 0.16, 1.14, -0.45], rotY: WALL_ROT[2], size: [0.22, 0.03, 0.3] },
  { id: 'name-tag', stop: 'lincoln', zoomable: true, pos: [W2 - 0.04, 1.35, 1.45], rotY: WALL_ROT[2], size: [0.5, 0.8, 0.05] },
  { id: 'tip-jar', stop: 'lincoln', zoomable: true, pos: [W2 - 0.16, 1.2, 2.25], rotY: WALL_ROT[2], size: [0.14, 0.2, 0.14] },
  { id: 'mountains-photo', stop: 'lincoln', zoomable: true, pos: [W2 - 0.03, 1.78, 2.25], rotY: WALL_ROT[2], size: [0.6, 0.42, 0.04] },
  { id: 'timecards', stop: 'lincoln', zoomable: true, pos: [W2 - 0.02, 1.62, 2.72], rotY: WALL_ROT[2], size: [0.3, 0.45, 0.02] },

  // ── Wall 3 ────────────────────────────────────────────
  { id: 'xs10', stop: 'camera', zoomable: true, pos: [2.6, 1.2, W3 - 0.16], rotY: WALL_ROT[3], size: [0.13, 0.09, 0.08] },
  { id: 'prints', stop: 'camera', zoomable: true, pos: [2.4, 1.72, W3 - 0.04], rotY: WALL_ROT[3], size: [1.3, 0.3, 0.02] },
  { id: 'europe-map', stop: 'munster', zoomable: true, pos: [0.75, 1.68, W3 - 0.02], rotY: WALL_ROT[3], size: [1.1, 0.8, 0.02] },
  { id: 'tickets', stop: 'munster', zoomable: true, pos: [0.75, 1.12, W3 - 0.15], rotY: WALL_ROT[3], size: [0.7, 0.08, 0.2] },
  { id: 'climbing', stop: 'munster', zoomable: true, pos: [0.25, 0.06, W3 - 0.35], rotY: WALL_ROT[3], size: [0.3, 0.12, 0.3] },
  { id: 'racket', stop: 'munster', zoomable: true, pos: [1.45, 0.35, W3 - 0.12], rotY: WALL_ROT[3], size: [0.27, 0.69, 0.04] },
  { id: 'surfboard', stop: 'surf', zoomable: true, pos: [-0.85, 1.2, W3 - 0.28], rotY: WALL_ROT[3], size: [0.56, 2.44, 0.09] },
  { id: 'wetsuit', stop: 'surf', zoomable: true, pos: [-1.75, 1.45, W3 - 0.08], rotY: WALL_ROT[3], size: [0.5, 1.3, 0.1] },

  // ── Corner (desk) ─────────────────────────────────────
  { id: 'macbook', stop: 'now', zoomable: true, pos: [-3.02, 0.81, 2.2], rotY: Math.PI / 2, size: [0.31, 0.02, 0.22] },
  { id: 'lamp', stop: 'now', zoomable: true, pos: [-3.3, 1.02, 2.72], rotY: Math.PI / 2, size: [0.2, 0.45, 0.2] },
  { id: 'mug', stop: 'now', zoomable: true, pos: [-2.86, 0.85, 1.86], rotY: 0, size: [0.09, 0.1, 0.09] },

  // ── Wall 4: nothing but the window and a few nails ────
];
