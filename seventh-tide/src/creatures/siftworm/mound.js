// What gives the siftworm away: a ring of burst mud and a collar of bubbles.
import { dome } from '../../render/shapes/solid.js';
import { lathe } from '../../render/shapes/solid.js';
import { rough } from '../../render/shapes/rough.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export function moundParts() {
  const rim = lathe([[1.0, -0.06], [0.86, 0.1], [0.66, 0.2], [0.48, 0.14], [0.36, -0.1]], 18);
  rim.deleteAttribute('uv');
  return [paint(rough(rim, 0.1, 5, 3), INK.mud, INK.mudTop)];
}

export function bubbleParts() {
  const parts = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39996;
    const r = 0.3 + (i % 5) * 0.16;
    const s = 0.06 + (i % 4) * 0.034;
    parts.push(paint(place(dome(s, 8, 4), { at: [Math.cos(a) * r, 0.02, Math.sin(a) * r] }), INK.bubble, '#f2ecd8'));
  }
  return parts;
}
