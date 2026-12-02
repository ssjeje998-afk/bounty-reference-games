// The brinehound's body: a wolf's deep chest, high shoulders and tucked waist on a seal's back end, with a torn sail down its spine.
import { tube } from '../../render/shapes/tube.js';
import { sheet } from '../../render/shapes/sheet.js';
import { egg } from '../shared/egg.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK, counter } from './inks.js';

const SAIL = [[0.62, 0.16], [0.6, 0.5], [0.47, 0.27], [0.4, 0.62], [0.24, 0.31], [0.12, 0.66], [0.0, 0.3], [-0.16, 0.58], [-0.28, 0.24], [-0.46, 0.44], [-0.56, 0.14], [-0.76, 0.26], [-0.98, 0.0], [-0.98, -0.06], [0.5, 0.0]];

/** Painted parts; the water line is y = 0 and the chest is at z = 0.5. */
export function hullParts() {
  const body = tube([[0, -0.1, -1.15], [0, -0.02, -0.75], [0, 0.04, -0.3], [0, -0.04, 0.15], [0, -0.04, 0.5], [0, 0.18, 0.78]], [0.05, 0.16, 0.2, 0.31, 0.33, 0.19], { seg: 18, sides: 14, squash: 0.8 });
  counter(paint(body, INK.belly));
  stripe(body, INK.mask, (x, y, z) => z > 0.45 && y < -0.16);
  const ridge = paint(sheet(SAIL, 0.05), INK.ridge, INK.tip);
  ridge.rotateY(-Math.PI / 2);
  const shoulders = [-1, 1].map((s) => place(counter(paint(egg([0.13, 0.24, 0.23], { w: 12, h: 10 }), INK.belly)), { turn: [0.3, 0, s * 0.2], at: [s * 0.19, 0.02, 0.44] }));
  return [body, ...shoulders, place(ridge, { at: [0, 0.2, -0.04] })];
}

/** The neck: a wolf's, carried low and forward, with a ragged ruff. */
export const neckParts = () => [
  counter(paint(tube([[0, -0.1, -0.12], [0, 0.04, 0.12], [0, 0.14, 0.34]], [0.25, 0.2, 0.15], { seg: 7, sides: 12 }), INK.belly)),
  ...[-1, 0, 1].map((i) => {
    const g = paint(sheet([[0.1, 0.04], [-0.04, 0.16], [-0.26, 0.18 - Math.abs(i) * 0.06], [-0.1, 0.0]], 0.04), INK.ridge, INK.tip);
    g.rotateY(-Math.PI / 2);
    return place(g, { turn: [0, 0, i * 0.7], at: [i * 0.1, 0.16, 0.06] });
  }),
];
