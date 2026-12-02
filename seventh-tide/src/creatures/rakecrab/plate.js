// The rakecrab's plate: a heavy ridged dome with a rim of its own shade, barnacles and a skirt of weed.
import * as THREE from 'three';
import { barnacles } from '../shared/barnacle.js';
import { weed } from '../shared/weed.js';
import { egg } from '../shared/egg.js';
import { rough } from '../../render/shapes/rough.js';
import { cone, ring } from '../../render/shapes/solid.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

function shell() {
  const g = new THREE.SphereGeometry(1, 24, 9, 0, Math.PI * 2, 0, Math.PI / 2);
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const rib = 1 + 0.07 * Math.max(0, Math.sin(Math.atan2(x, z) * 8)) * (1 - y * 0.6);
    p.setXYZ(i, x * 1.2 * rib, y * 0.92 + (z > 0 ? 0 : -z * 0.06), z * 0.92 * rib);
  }
  return rough(g, 0.045, 3, 4);
}

/** Painted parts; the rim is 0.62 up, and the model sets how low the whole plate is carried. */
export function plateParts() {
  const dome = paint(place(shell(), { at: [0, 0.62, 0] }), INK.shade, INK.plate);
  stripe(dome, INK.ridge, (x, y, z) => y > 0.95 && Math.sin(Math.atan2(x, z) * 8) > 0.35);
  const parts = [dome];
  parts.push(place(paint(ring(1, 0.1, 6, 24), INK.under, INK.shade), { turn: [Math.PI / 2, 0, 0], scale: [1.2, 1, 0.94], at: [0, 0.62, 0] }));
  parts.push(place(paint(egg([1.0, 0.3, 0.78], { w: 12, h: 6 }), INK.under, INK.shade), { at: [0, 0.55, 0.02] }));
  for (let i = -2; i <= 2; i++) parts.push(place(paint(cone(0.14, 0.42, 5), INK.plate, INK.bone), { turn: [0.55, 0, -i * 0.3], at: [i * 0.36, 1.46 - Math.abs(i) * 0.17, 0.12 - Math.abs(i) * 0.06] }));
  parts.push(...barnacles([[0.55, 1.36, 0.25, 0.4, 1, 0.3, 0.14], [-0.5, 1.34, -0.35, -0.4, 1, -0.3, 0.17], [-0.85, 1.1, 0.2, -0.8, 0.8, 0.2, 0.13], [0.8, 1.12, -0.35, 0.8, 0.8, -0.3, 0.15], [0.1, 1.3, -0.65, 0, 0.8, -0.7, 0.15], [0.25, 1.42, 0.5, 0.1, 0.9, 0.5, 0.1]]));
  const skirt = [];
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * 0.42 + (i / 12) * Math.PI * 1.16;
    skirt.push([Math.sin(a) * 1.22, 0.66, Math.cos(a) * 0.95, a, 0.42 + (i % 3) * 0.1, 0.34]);
  }
  parts.push(...weed(skirt));
  return parts;
}
