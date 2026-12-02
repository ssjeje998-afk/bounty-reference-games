// The tidebell's parts: a ribbed bell, its lit rim, the heart inside and the strands below.
import * as THREE from 'three';
import { lathe, ring, ball } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { sheet } from '../../render/shapes/sheet.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export function bellParts() {
  const g = lathe([[0, 0.62], [0.2, 0.6], [0.42, 0.5], [0.58, 0.34], [0.68, 0.14], [0.72, -0.04], [0.64, -0.1]], 32);
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i));
    const k = 1 + 0.05 * Math.sin(a * 8) * (0.65 - p.getY(i));
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  paint(g, INK.bell, INK.crown);
  stripe(g, INK.heart, (x, y, z) => y > 0.2 && y < 0.55 && Math.sin(Math.atan2(x, z) * 8) > 0.82);
  return [g];
}

/** Lit parts: the scalloped rim, rib lights and the four-lobed heart. */
export function litParts() {
  const parts = [place(paint(ring(0.71, 0.05, 6, 32), INK.rim), { turn: [Math.PI / 2, 0, 0], at: [0, -0.05, 0] })];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    parts.push(paint(place(ball(0.055, 0), { at: [Math.sin(a) * 0.73, -0.1, Math.cos(a) * 0.73] }), INK.heart));
  }
  return parts;
}

export const heartParts = () => [0, 1, 2, 3].map((i) => place(place(paint(ring(0.12, 0.035, 5, 12), INK.heart), { turn: [Math.PI / 2 + 0.42, 0, 0], at: [0, 0.55, 0.24] }), { turn: [0, i * 1.571, 0] }));

/** A trailing quarter of strands. */
export function strandParts(q) {
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const a = (q * 4 + i) * (Math.PI / 8) + 0.2;
    const l = 1.5 + (i % 2) * 0.8;
    const x = Math.sin(a), z = Math.cos(a);
    parts.push(paint(tube([[x * 0.6, 0, z * 0.6], [x * 0.8, -0.25, z * 0.8 - 0.2], [x * 0.7, -l * 0.5, z * 0.7 - 0.6], [x * 0.9, -l, z * 0.7 - 1.0]], [0.045, 0.035, 0.03, 0.008], { seg: 10, sides: 4 }), INK.strand, INK.rim));
  }
  return parts;
}

/** The frilled arms under the bell. */
export function frillParts() {
  return [0, 1, 2, 3].map((i) => place(paint(sheet([[-0.12, 0], [0.12, 0], [0.2, -0.3], [0.08, -0.5], [0.18, -0.8], [0, -1.2], [-0.14, -0.8], [-0.05, -0.5], [-0.2, -0.3]], 0.03), INK.strand, INK.bell), { turn: [0.1, i * 1.571, 0], at: [Math.sin(i * 1.571) * 0.15, -0.02, Math.cos(i * 1.571) * 0.15] }));
}
