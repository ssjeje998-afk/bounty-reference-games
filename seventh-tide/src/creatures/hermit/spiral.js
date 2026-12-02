// The hermit's own house: a spiral turban shell banded in sea-green.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { cone } from '../../render/shapes/solid.js';
import { barnacles } from '../shared/barnacle.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Painted parts; the mouth of the shell sits at the origin facing +z. */
export function spiralParts() {
  const pts = [];
  const rad = [];
  for (let i = 0; i <= 30; i++) {
    const k = i / 30;
    const a = k * Math.PI * 5.2 - 0.3;
    const r = 0.58 * Math.pow(1 - k, 1.1) + 0.02;
    pts.push([Math.sin(a) * r + k * 0.5, 0.56 + Math.cos(a) * r * 0.82 + k * 0.42, 0.1 - k * 1.05]);
    rad.push(0.62 * Math.pow(1 - k, 0.95) + 0.03);
  }
  const g = paint(tube(pts, rad, { seg: 120, sides: 12 }), INK.shell);
  const p = g.attributes.position;
  const col = g.attributes.color;
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const ringAt = Math.floor(i / 12);
    const side = i % 12;
    const ink = side === 2 || side === 3 || side === 8 ? INK.band : ringAt % 9 === 0 ? INK.boneShade : null;
    if (ink) { c.set(ink); col.setXYZ(i, c.r, c.g, c.b); }
  }
  const parts = [g];
  for (let i = 0; i < 5; i++) parts.push(place(paint(cone(0.1, 0.34, 5), INK.boneShade, INK.bone), { turn: [-0.5, 0, 0.3 - i * 0.1], at: [0.02 + i * 0.08, 1.62 - i * 0.02, 0.0 - i * 0.22] }));
  parts.push(...barnacles([[0.62, 0.8, 0.1, 1, 0.3, 0.2, 0.1], [-0.6, 0.9, -0.1, -1, 0.4, 0, 0.12], [-0.3, 1.45, 0.2, -0.4, 1, 0.3, 0.1]]));
  return parts;
}
