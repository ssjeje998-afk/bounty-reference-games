// The longshank's slow stalking walk: where a foot is at a point of the stride.
import { smooth } from '../shared/ease.js';

const DOWN = 0.64;

/** foot(phase 0..1, reach) -> { z, lift } ; on the ground for most of the stride, then one high deliberate step */
export function foot(phase, reach, high) {
  const p = phase - Math.floor(phase);
  if (p < DOWN) return { z: reach * (0.5 - p / DOWN), lift: 0 };
  const k = (p - DOWN) / (1 - DOWN);
  return { z: reach * (-0.5 + smooth(k)), lift: Math.sin(k * Math.PI) * high };
}
