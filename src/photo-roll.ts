/** Photos taken with the camera during this visit (kept in memory only). */
export interface Shot {
  /** JPEG data URL. */
  url: string;
  focal: number;
  time: Date;
}

export const roll: Shot[] = [];
const listeners = new Set<() => void>();

export function addShot(s: Shot): void {
  roll.push(s);
  listeners.forEach((f) => f());
}
export function removeShot(i: number): void {
  roll.splice(i, 1);
  listeners.forEach((f) => f());
}
export function onRollChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}
