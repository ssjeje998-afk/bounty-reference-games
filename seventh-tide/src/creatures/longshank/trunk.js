// The longshank's trunk: a hunched barrel body, breast plumes and tail.
import { egg } from '../shared/egg.js';
import { feather } from '../shared/feather.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Painted parts around the hips (origin between the hip joints, +z forward). */
export function trunkParts() {
  const body = egg([0.56, 0.6, 1.18], {
    shape: (v, k) => { v.y += (1 - k * k) * 0.14; if (k < 0) { v.x *= 1 + k * 0.45; v.y *= 1 + k * 0.4; } },
  });
  const parts = [place(paint(body, INK.breast, INK.back), { turn: [-0.42, 0, 0], at: [0, 0.28, 0.12] })];
  const crop = egg([0.34, 0.46, 0.4], { w: 10, h: 8 });
  parts.push(place(paint(crop, INK.breast, INK.back), { turn: [0.5, 0, 0], at: [0, 0.78, 0.92] }));
  for (let i = -2; i <= 2; i++) {
    const l = 1.05 - Math.abs(i) * 0.14;
    parts.push(place(feather(l, 0.24, INK.breast, '#e9eef0'), { turn: [0.18, 0, i * 0.1], at: [i * 0.11, 0.72, 1.12 - Math.abs(i) * 0.05] }));
  }
  for (let i = -2; i <= 2; i++) {
    parts.push(place(feather(1.0 - Math.abs(i) * 0.1, 0.3, INK.shade, INK.quill), { turn: [1.05, 0, i * 0.13], at: [i * 0.09, 0.0, -0.78] }));
  }
  return parts;
}
