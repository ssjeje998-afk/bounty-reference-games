// The undertow's arched back in three lengths, and what it has taken: plates, keel spines, barnacles, weed, a mast and a wreck's ribs.
import { band, flesh, onBand } from './band.js';
import { egg } from '../shared/egg.js';
import { barnacles } from '../shared/barnacle.js';
import { weed } from '../shared/weed.js';
import { cone, post } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

const PLATES = [
  [{ w: 2.6, h: 4.4, len: 2.8, z: 2.9 }, { w: 3.5, h: 6.1, len: 2.8, z: 1.4 }],
  [{ w: 4.0, h: 7.0, len: 2.8, z: -0.5 }, { w: 3.9, h: 6.7, len: 2.8, z: -2.4 }],
  [{ w: 3.2, h: 5.2, len: 2.6, z: -4.4 }, { w: 2.3, h: 3.6, len: 2.4, z: -6.2 }, { w: 1.4, h: 2.2, len: 2.0, z: -7.7 }],
];
// The right-hand plates of the fore and middle lengths are hung apart: they are what it loses.
const LOST = 0.41;

/** A plate's crust of barnacles between two shares of its arch. */
const crust = (p, seed, n, from, to) => barnacles(Array.from({ length: n }, (_, b) => [...onBand(p, from + ((b * 0.618 + seed * 0.37) % 1) * (to - from), (((b * 0.414 + seed * 0.21) % 1) - 0.5) * p.len * 0.5), 0.2 + (b % 3) * 0.09]), INK.bone);

/** Painted parts of one length of the back: 0 fore, 1 middle, 2 aft. Weed hangs only abaft the face. */
export function backParts(i) {
  const parts = [];
  PLATES[i].forEach((p, n) => {
    const seed = i * 3 + n;
    parts.push(band({ ...p, seed }, i < 2 ? LOST : 0, 1));
    parts.push(place(paint(cone(0.36, 1.1, 5), INK.boneShade, INK.rim), { turn: [-0.55, 0, 0], at: [0, p.h * 1.08 - 0.45, p.z - p.len * 0.2] }));
    parts.push(...crust(p, seed, i === 2 ? 1 : 2, 0.5, 0.9));
    if (i === 0) return;
    const hang = [0.1, 0.24, 0.74, 0.9].filter((a) => i === 2 || a > LOST).map((a) => {
      const [x, y, z] = onBand(p, a, -p.len * 0.4, 1.06);
      return [x, y, z, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0.9 + ((a * 13 + seed) % 1) * 1.1, 0.4];
    });
    parts.push(...weed(hang));
  });
  if (i === 0) parts.push(paint(place(egg([2.2, 1.7, 1.1], { w: 12, h: 8 }), { at: [0, 0.9, 3.5] }), INK.hull, INK.belly));
  if (i === 2) for (const s of [-1, 0, 1]) parts.push(place(paint(sheet([[-0.3, 0], [0.3, 0], [0.75, -1.4], [0.3, -2.0], [0, -1.6], [-0.35, -2.1], [-0.7, -1.3]], 0.14), INK.hull, INK.plate), { turn: [1.15, s * 0.6, 0], at: [s * 0.5, 0.6, -8.2] }));
  return parts;
}

/** The right-hand plates of a length, which fall from it when it is nearly done. */
export const armourParts = (i) => PLATES[i].flatMap((p, n) => [band({ ...p, seed: i * 3 + n }, 0, LOST), ...crust(p, i * 3 + n, 1, 0.12, 0.36)]);

/** What shows where they were: pale flesh, and two ribs of a wreck grown into it. */
export function woundParts() {
  const ribs = [PLATES[0][1], PLATES[1][0]].flatMap((p) => {
    const pts = [0.56, 0.44, 0.3, 0.16, 0.03].map((a) => onBand(p, a, -0.5, a > 0.5 ? 1.1 : 1.0).slice(0, 3));
    return [paint(tube(pts, [0.16, 0.26, 0.28, 0.24, 0.12], { seg: 10, sides: 5 }), INK.timber, INK.timberLight)];
  });
  const planks = [[0.2, 1.0], [0.32, 0.2]].map(([a, z]) => { const [x, y] = onBand(PLATES[1][0], a, 0, 1.0); return place(paint(post(0.1, 0.13, 2.8, 4), INK.timberLight), { turn: [Math.PI / 2, 0.08, 0.1], at: [x, y, z] }); });
  return [flesh([...PLATES[0], ...PLATES[1]], LOST + 0.1), ...ribs, ...planks];
}

/** A broken mast with a yard and a rag of sail, edged white, and ropes caught across the back; all of it abaft the head. */
export function riggingParts() {
  const mast = [[0.5, 5.2, -1.0], [0.9, 8.2, -1.6], [1.4, 11.2, -2.3]];
  const parts = [paint(tube(mast, [0.4, 0.32, 0.22], { seg: 6, sides: 6 }), INK.timber, INK.timberLight)];
  parts.push(paint(tube(mast.map(([x, y, z], i) => [x - 0.3 + i * 0.08, y, z + 0.16]), 0.07, { seg: 6, sides: 4, cap: false }), INK.rim));
  const yard = { turn: [0, 0.25, 1.2], at: [1.2, 9.9, -1.95] };
  parts.push(place(paint(post(0.17, 0.17, 6.2, 5), INK.timber, INK.timberLight), yard), place(place(paint(post(0.06, 0.06, 6.2, 4), INK.rim), { at: [-0.2, 0, 0.04] }), yard));
  const rag = paint(sheet([[-1.9, 0.0], [1.2, 0.0], [1.0, -0.9], [0.75, -0.5], [0.5, -1.5], [0.1, -0.9], [-0.3, -2.1], [-0.6, -1.1], [-1.1, -1.6], [-1.3, -0.7], [-1.8, -0.9]], 0.06), INK.sailLow, INK.sail);
  parts.push(place(rag, { turn: [0, 0.25, -0.35], scale: [1.35, 1.5, 1], at: [1.2, 9.7, -1.85] }));
  const rope = (pts) => parts.push(paint(tube(pts, 0.08, { seg: 10, sides: 4, cap: false }), INK.rope));
  rope([[1.35, 10.8, -2.2], [2.6, 7.2, -2.6], [3.9, 2.2, -3.0], [4.0, 0.0, -3.2]]);
  rope([[1.3, 10.6, -2.2], [-0.6, 8.2, -2.8], [-3.0, 4.6, -3.2], [-4.2, 0.2, -3.4]]);
  return parts;
}
