// The ropefish's head: a hemp-coloured collar around a round lamprey mouth with rings of teeth.
import { lathe, ball, cone } from '../../render/shapes/solid.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Painted parts; the neck is at the origin and the mouth opens toward +z. */
export function mouthParts() {
  const cup = lathe([[0.15, -0.12], [0.21, 0.1], [0.3, 0.32], [0.33, 0.4], [0.27, 0.41], [0.16, 0.26], [0.05, 0.1], [0, 0.08]], 18);
  cup.deleteAttribute('uv');
  paint(cup, INK.rope);
  stripe(cup, INK.belly, (x, y, z) => y > 0.36 && Math.hypot(x, z) > 0.26);
  stripe(cup, INK.maw, (x, y, z) => y > 0.2 && Math.hypot(x, z) < 0.2);
  stripe(cup, INK.throat, (x, y, z) => Math.hypot(x, z) < 0.1);
  const parts = [cup];
  for (const [n, r, y, l] of [[12, 0.255, 0.4, 0.16], [9, 0.17, 0.29, 0.13]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const g = paint(place(cone(0.032, l, 4), { at: [0, l / 2, 0] }), INK.tooth);
    place(g, { turn: [-0.7, 0, 0] });
    parts.push(place(g, { turn: [0, a, 0], at: [Math.sin(a) * r, y - 0.02, Math.cos(a) * r] }));
  }
  for (const g of parts) g.rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    parts.push(paint(place(ball(0.055, 1), { at: [s * 0.2, 0.1, 0.12] }), INK.eye));
    for (let i = 0; i < 4; i++) parts.push(paint(place(ball(0.026, 0), { at: [s * 0.2, 0.0, 0.0 - i * 0.09] }), INK.throat));
  }
  return parts;
}
