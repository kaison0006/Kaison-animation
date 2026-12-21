import { SLOTS } from '../constants';
import type { CameraShot } from '../types';

export type V3 = [number, number, number];

export interface ShotResult {
  pos: V3;
  look: V3;
}

const smooth = (t: number): number => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

const WIDE: ShotResult = { pos: [0, 1.75, 6.6], look: [0, 1.15, 0] };

export function computeShot(shot: CameraShot, targetIndex: number, castSize: number, elapsedMs: number): ShotResult {
  if (shot === 'panLeft' || shot === 'panRight') {
    const p = smooth(elapsedMs / 6500);
    const x = shot === 'panRight' ? -1.6 + 3.2 * p : 1.6 - 3.2 * p;
    return { pos: [x, 1.7, 5.9], look: [x * 0.7, 1.2, 0] };
  }

  if (targetIndex < 0 || targetIndex >= castSize || shot === 'wide') return WIDE;

  const slot = SLOTS[targetIndex % SLOTS.length];
  const [px, , pz] = slot.pos;

  if (shot === 'overShoulder' && castSize > 1) {
    const listenerIndex = targetIndex === 0 ? 1 : 0;
    const l = SLOTS[listenerIndex % SLOTS.length].pos;
    let dx = px - l[0];
    let dz = pz - l[2];
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    let sx = -dz;
    let sz = dx;
    if (sz < 0) {
      sx = -sx;
      sz = -sz;
    }
    return {
      pos: [l[0] - dx * 1.4 + sx * 0.45, 1.7, l[2] - dz * 1.4 + sz * 0.45],
      look: [px, 1.45, pz],
    };
  }

  const rot = slot.rot;
  const candidates: V3[] = [rot + 0.8, rot - 0.8].map((a) => [px + Math.sin(a) * 1.9, 1.6, pz + Math.cos(a) * 1.9] as V3);
  const pos = candidates[0][2] >= candidates[1][2] ? candidates[0] : candidates[1];
  return { pos, look: [px, 1.5, pz] };
}
