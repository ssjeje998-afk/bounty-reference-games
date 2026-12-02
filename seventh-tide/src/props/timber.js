// Posts and planks, the timber everything is made of.
import { plank, post } from '../render/shapes/solid.js';
import { place } from '../render/shapes/place.js';
import { paint, stripe } from '../render/print/paint.js';
import { PROP, WOOD } from './inks.js';

/** A round post from y0 up to y1, dark where the sea has been. */
export function timberPost(x, z, y0, y1, r = 0.085) {
  const g = paint(place(post(r * 0.86, r, y1 - y0, 7), { at: [x, (y0 + y1) / 2, z] }), PROP.post);
  return stripe(g, PROP.postWet, (a, b) => b < y0 + (y1 - y0) * 0.35);
}

/** A board lying along x at a height. */
export function board(x, y, z, w, d, seed, turn = 0, thick = 0.06) {
  return paint(place(plank(w, thick, d, 0.012, seed), { turn: [0, turn, 0], at: [x, y, z] }), WOOD[Math.abs(seed) % WOOD.length]);
}

/** A slanted brace between two points in the xy plane at depth z (or turned a quarter). */
export function brace(ax, ay, bx, by, z, turned = false, r = 0.045) {
  const len = Math.hypot(bx - ax, by - ay);
  const g = place(post(r, r, len, 5), { turn: [0, 0, Math.atan2(by - ay, bx - ax) - Math.PI / 2], at: [(ax + bx) / 2, (ay + by) / 2, z] });
  if (turned) g.rotateY(Math.PI / 2);
  return paint(g, PROP.post);
}
