// What one moonmoth is cut from: a bordered, eyed wing hinged on the z axis, and a furred body with feelers.
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { ball } from '../../render/shapes/solid.js';
import { weld } from '../../render/print/weld.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';

// A swarm draws the wing 32 times and the body 16: every triangle here counts for dozens.
export const INK = { wing: '#eef3fb', root: '#b9c8ea', edge: '#4b5c9c', spot: '#39457f', fur: '#8f86b4', furDark: '#4a4270', glow: '#cfe0ff' };

const FORE = [[0, -0.02], [0.03, 0.15], [0.2, 0.28], [0.36, 0.32], [0.34, 0.16], [0.26, 0.04], [0.1, -0.02]];
const HIND = [[0, 0.02], [0.14, 0.02], [0.26, -0.02], [0.27, -0.14], [0.2, -0.24], [0.15, -0.36], [0.1, -0.25], [0.03, -0.14]];
const flat = (g) => { g.rotateX(-Math.PI / 2); return g; };
/** The same outline pulled in toward its own middle, for the pale field inside the border. */
const inset = (pts, k) => { const n = pts.length, x = pts.reduce((a, p) => a + p[0], 0) / n, y = pts.reduce((a, p) => a + p[1], 0) / n; return pts.map(([px, py]) => [x + (px - x) * k, y + (py - y) * k]); };
const eye = (x, y, r) => paint(place(ball(r, 0), { scale: [1, 0.35, 1], at: [x, 0, -y] }), INK.spot);

/** A welded wing lying flat, reaching out along +x from the body. */
export const wingGeometry = () => weld([
  ...[FORE, HIND].map((o) => flat(paint(sheet(o, 0.006), INK.edge))),
  ...[FORE, HIND].map((o) => flat(paint(sheet(inset(o, 0.8), 0.016), INK.root, INK.wing))),
  eye(0.22, 0.16, 0.048), eye(0.16, -0.11, 0.036),
]);

/** A welded body along z, head at +z. */
export function bodyGeometry() {
  const fur = paint(tube([[0, 0, -0.2], [0, 0.006, -0.08], [0, 0.012, 0.04], [0, 0.01, 0.14]], [0.014, 0.044, 0.056, 0.036], { seg: 6, sides: 5, cap: false }), INK.furDark, INK.fur);
  stripe(fur, INK.wing, (x, y, z) => z > 0.02 && z < 0.1);
  return weld([fur, paint(place(ball(0.04, 0), { at: [0, 0.012, 0.15] }), INK.furDark),
    ...[-1, 1].map((s) => paint(tube([[0, 0.02, 0.17], [s * 0.05, 0.05, 0.25], [s * 0.12, 0.05, 0.29]], [0.012, 0.012, 0.004], { seg: 2, sides: 3, cap: false }), INK.fur))]);
}
