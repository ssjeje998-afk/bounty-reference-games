// How a salt boat is cut: a tarred double-ended hull with an ochre sheer, mast, salt cargo and crew; its lug sail; its wake.
import * as THREE from 'three';
import { ball, cone, lathe, post } from '../shapes/solid.js';
import { sheet } from '../shapes/sheet.js';
import { tube } from '../shapes/tube.js';
import { place } from '../shapes/place.js';
import { rough } from '../shapes/rough.js';
import { paint, stripe } from '../print/paint.js';
import { weld } from '../print/weld.js';

/** Where the mast stands from amidships, and how high the boom rides. */
export const MAST_Z = 1.0;
export const BOOM_Y = 1.3;
const HALF = 3.8;
const ROWS = 22;
// Deep inks: the dawn mist lays a pale wash over anything out in the channel.
const INK = { tar: '#26222c', tarLow: '#17151e', band: '#b4782a', bandHigh: '#d9a24c', rim: '#ead09a', inside: '#5d4636', floor: '#7c5a3c', spar: '#4f382a', salt: '#f4f1e6', saltLow: '#bdb6a4', sack: '#d8cdb0', coat: '#28324e', skin: '#b07a58', pennant: '#c8372a' };

const sheer = (k) => 0.8 + 0.3 * k * k + 0.3 * Math.max(0, k) ** 3;
const beam = (k) => 1.22 * (1 - Math.abs(k) ** 2.2);
const keel = (k) => -0.62 * (1 - Math.abs(k) ** 2.6);

/** Rows of [x, y, z, ink] stitched into one surface, each row closed on itself if `ring`. */
function loft(rows, ring) {
  const pos = [];
  const col = [];
  const idx = [];
  const c = new THREE.Color();
  const n = rows[0].length;
  for (const row of rows) for (const [x, y, z, ink] of row) { pos.push(x, y, z); c.set(ink).toArray(col, col.length); }
  const across = ring ? n : n - 1;
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < across; j++) {
    const a = i * n + j, b = i * n + ((j + 1) % n);
    idx.push(a, a + n, b, b, a + n, b + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const out = g.toNonIndexed();
  out.computeVertexNormals();
  return out;
}

/** The shell, lofted stern to bow: a pale rim, an ochre sheer strake, tar below it, and the wood inside. */
function hull() {
  const section = (k) => {
    const w = beam(k), top = sheer(k), low = keel(k), z = k * HALF;
    const band = top - 0.3;
    const side = (s) => [[s * w, top, z, INK.rim], [s * w * 0.99, top - 0.06, z, INK.bandHigh], [s * w * 0.95, band, z, INK.band], [s * w * 0.95, band - 0.01, z, INK.tar], [s * w * 0.68, low * 0.62, z, INK.tar]];
    const inner = [[w - 0.1, top - 0.04, z, INK.inside], [w * 0.55, 0.06, z, INK.floor], [-w * 0.55, 0.06, z, INK.floor], [-w + 0.1, top - 0.04, z, INK.inside]];
    return [...side(-1), [0, low, z, INK.tarLow], ...side(1).reverse(), ...inner];
  };
  return loft(Array.from({ length: ROWS + 1 }, (_, i) => section((i / ROWS) * 2 - 1)), true);
}

/** An outline [z, y] set in the boat's middle plane. */
const midSheet = (outline, depth, low, high) => { const g = paint(sheet(outline, depth), low, high); g.rotateY(-Math.PI / 2); return g; };

/** A crewman: a dark coat and hood and a face, standing at (x, z). */
const crew = (x, z, nod) => [
  paint(place(post(0.13, 0.22, 0.72, 6), { at: [x, 0.42, z] }), INK.coat),
  paint(place(ball(0.12, 1), { at: [x, 0.88, z] }), INK.skin),
  paint(place(cone(0.15, 0.24, 6), { turn: [nod, 0, 0], at: [x, 0.98, z - 0.03] }), INK.coat),
];

/** The hull with everything that does not turn with the sail: stem, rudder, mast and pennant, the salt, the crew. */
export function hullGeometry() {
  const parts = [hull()];
  parts.push(paint(tube([[0, -0.45, 3.55], [0, 0.7, 3.85], [0, 1.55, 3.98], [0, 1.85, 3.82]], [0.09, 0.09, 0.08, 0.05], { seg: 8, sides: 5 }), INK.tar, INK.spar));
  parts.push(paint(tube([[0, -0.4, -3.55], [0, 0.6, -3.8], [0, 1.3, -3.9]], 0.08, { seg: 5, sides: 5 }), INK.tar, INK.spar));
  parts.push(midSheet([[-3.8, 0.95], [-3.86, -0.6], [-4.45, -0.52], [-4.4, 0.55]], 0.08, INK.tarLow, INK.spar));
  parts.push(paint(tube([[0, 0.15, MAST_Z], [0, 3.8, MAST_Z - 0.06], [0, 7.5, MAST_Z - 0.14]], [0.12, 0.1, 0.06], { seg: 6, sides: 6 }), INK.spar, '#8a6440'));
  parts.push(midSheet([[MAST_Z - 0.14, 7.45], [MAST_Z - 1.4, 7.25], [MAST_Z - 1.05, 7.12], [MAST_Z - 1.5, 6.95], [MAST_Z - 0.14, 7.12]], 0.02, INK.pennant, '#e8503a'));
  const heap = rough(lathe([[0, 0.95], [0.5, 0.88], [0.95, 0.5], [1.05, 0.06], [0, 0.06]], 10), 0.06, 3, 7);
  parts.push(stripe(paint(place(heap, { scale: [0.85, 1, 1.55], at: [0, 0, -0.9] }), INK.saltLow, INK.salt), INK.salt, (x, y) => y > 0.5));
  for (let i = 0; i < 4; i++) parts.push(paint(place(rough(ball(0.26, 1), 0.12, 3, i), { scale: [1.3, 0.75, 1], at: [(i % 2 ? 0.45 : -0.45), 0.32, 1.9 - Math.floor(i / 2) * 0.55] }), INK.sack));
  parts.push(...crew(0.2, -2.9, -0.5), ...crew(-0.25, 2.6, -0.4));
  parts.push(paint(tube([[0.45, 1.0, -2.95], [0.75, 0.3, -3.6], [0.9, -0.5, -4.3]], [0.05, 0.05, 0.03], { seg: 4, sides: 4 }), INK.spar));
  return weld(parts);
}

// The lug sail's four corners, [z, y] from the mast foot: tack, throat (on the yard by the mast), peak, clew.
const TACK = [0.75, BOOM_Y], THROAT = [0.85, 4.5], PEAK = [-3.25, 7.0], CLEW = [-3.35, BOOM_Y + 0.15];
const COLS = 12, PANELS = 3, HIGH = 6;
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const SAIL_INKS = { red: { low: '#7e1d16', high: '#c9301e', seam: '#5e150f', band: '#efe0bc' }, tan: { low: '#8a5a1c', high: '#c8923e', seam: '#6e4614', band: '#5c3b12' } };

/** One lug sail on its yard and boom, bellied toward +x; red for the lead boat, tanned for the rest. */
export function sailGeometry(red) {
  const ink = SAIL_INKS[red ? 'red' : 'tan'];
  const low = new THREE.Color(ink.low), high = new THREE.Color(ink.high);
  const rows = Array.from({ length: HIGH + 1 }, (_, r) => Array.from({ length: COLS + 1 }, (_, q) => {
    const u = q / COLS, v = r / HIGH;
    const [z, y] = lerp2(lerp2(TACK, CLEW, u), lerp2(THROAT, PEAK, u), v);
    const belly = 0.5 * Math.sin(Math.PI * u) * (0.55 + 0.45 * Math.sin(Math.PI * v));
    const tone = q % PANELS === 2 ? ink.seam : r === HIGH - 1 ? ink.band : '#' + low.clone().lerp(high, v).getHexString();
    return [belly, y, z, tone];
  }));
  const cloth = loft(rows, false);
  const yard = paint(tube([[0, THROAT[1] - 0.15, THROAT[0] + 0.35], [0, (THROAT[1] + PEAK[1]) / 2, (THROAT[0] + PEAK[0]) / 2], [0, PEAK[1] + 0.12, PEAK[0] - 0.2]], 0.07, { seg: 4, sides: 5 }), INK.spar);
  const boom = paint(tube([[0, TACK[1] - 0.06, TACK[0] + 0.2], [0, CLEW[1] - 0.06, CLEW[0] - 0.15]], 0.06, { seg: 2, sides: 5 }), INK.spar);
  return weld([cloth, yard, boom]);
}

/** A boat's wake on the water, bow at +z: two pale arms spreading aft and a broad stern trail, fading to nothing. */
export function wakeGeometry() {
  const pos = [];
  const col = [];
  const strip = (from, to, w0, w1, a0) => {
    const n = 8;
    const dx = to[0] - from[0], dz = to[1] - from[1];
    const len = Math.hypot(dx, dz);
    const nx = dz / len, nz = -dx / len;
    const at = (k, s) => { const w = (w0 + (w1 - w0) * k) * s; return [from[0] + dx * k + nx * w, 0, from[1] + dz * k + nz * w]; };
    for (let i = 0; i < n; i++) {
      const k0 = i / n, k1 = (i + 1) / n;
      [[k0, -1], [k0, 1], [k1, 1], [k0, -1], [k1, 1], [k1, -1]].forEach(([k, s]) => { pos.push(...at(k, s)); col.push(0.96, 0.95, 0.9, a0 * (1 - k) ** 1.4); });
    }
  };
  for (const s of [-1, 1]) strip([s * 0.7, 3.4], [s * 5.4, -13], 0.12, 0.45, 0.85);
  strip([0, -3.6], [0, -12], 0.7, 1.7, 0.55);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return g;
}
