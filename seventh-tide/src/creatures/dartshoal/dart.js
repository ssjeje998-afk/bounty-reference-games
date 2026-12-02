// One dart: a needle-nosed silver fish with a forked tail and a raised fin.
import { tube } from '../../render/shapes/tube.js';
import { sheet } from '../../render/shapes/sheet.js';
import { ball } from '../../render/shapes/solid.js';
import { weld } from '../../render/print/weld.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';

export const INK = { back: '#2f5f8c', silver: '#eef6f4', fin: '#7fd3e6', beak: '#c9d6d8', eye: '#141a2c' };

/** One welded geometry, nose along +z, 0.95 m long. */
export function dartGeometry() {
  const up = (pts, low, high) => { const g = paint(sheet(pts, 0.02), low, high); g.rotateY(-Math.PI / 2); return g; };
  return weld([
    paint(tube([[0, 0, -0.42], [0, 0, -0.2], [0, 0, 0.1], [0, 0.0, 0.28]], [0.02, 0.07, 0.095, 0.045], { seg: 10, sides: 7, squash: 1.3 }), INK.silver, INK.back),
    paint(tube([[0, 0, 0.26], [0, -0.01, 0.6]], [0.035, 0.004], { seg: 3, sides: 5 }), INK.beak),
    up([[-0.38, 0.02], [-0.6, 0.2], [-0.5, 0.0], [-0.6, -0.18], [-0.38, -0.02]], INK.fin, INK.fin),
    up([[0.08, 0.07], [0.02, 0.3], [-0.1, 0.18], [-0.2, 0.06]], INK.back, INK.fin),
    ...[-1, 1].map((s) => place(paint(sheet([[0, 0.02], [s * 0.24, -0.04], [0, -0.06]], 0.015), INK.fin), { turn: [1.2, 0, 0], at: [s * 0.06, -0.02, 0.1] })),
    ...[-1, 1].map((s) => paint(place(ball(0.025, 0), { at: [s * 0.055, 0.02, 0.25] }), INK.eye)),
  ]);
}
