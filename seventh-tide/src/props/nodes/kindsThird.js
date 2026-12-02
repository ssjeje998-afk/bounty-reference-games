// What the trader's and the old places' goods look like: plank, netting, hook, eelskin, antler, samphire, cockle, pearl, ash, brine.
import { ball, box, cone, lathe, post, ring } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { PROP, WOOD } from '../inks.js';

const fan = (x, y, z, r, turn, low, high) => stripe(paint(place(rough(lathe([[0, 0.5], [0.4, 0.42], [0.85, 0.2], [1, 0], [0, 0.02]], 14), 0.04, 5, 2), { scale: [r, r * 0.8, r], turn, at: [x, y, z] }), low, high), low, (a, b, c) => Math.sin(Math.atan2(a - x, c - z) * 14) > 0.4);

export const THIRD_PARTS = {
  plank: () => [0, 1, 2].map((i) => paint(place(box(1.5, 0.09, 0.26), { turn: [0, 0.25 - i * 0.22, 0], at: [0.05 * i, 0.08 + i * 0.1, i * 0.06 - 0.06] }), WOOD[i], WOOD[(i + 2) % 4])),
  netting: () => [
    ...[0, 1, 2, 3].map((i) => place(paint(ring(0.42 - i * 0.07, 0.07, 5, 14), PROP.net, '#f0e2b4'), { turn: [Math.PI / 2 - 0.12 * (i % 2), 0, 0], at: [0, 0.07 + i * 0.09, 0] })),
    ...[0, 1, 2].map((i) => paint(place(ball(0.11, 1), { at: [Math.sin(i * 2.1) * 0.46, 0.14, Math.cos(i * 2.1) * 0.46] }), i % 2 ? PROP.cloth : PROP.float)),
  ],
  hook: () => [
    paint(tube([[0, 0.5, -0.3], [0, 0.18, -0.1], [0.06, 0.1, 0.24], [0.2, 0.34, 0.42], [0.28, 0.6, 0.28]], [0.07, 0.07, 0.075, 0.06, 0.015], { seg: 16, sides: 6 }), '#5a3a34', '#8d98ac'),
    paint(place(ring(0.13, 0.035, 5, 10), { at: [0, 0.62, -0.36] }), PROP.iron),
    place(paint(ring(0.28, 0.06, 5, 14), PROP.rope), { turn: [Math.PI / 2, 0, 0], at: [-0.3, 0.06, 0.1] }),
  ],
  eelskin: () => [0, 1, 2].map((i) => paint(tube([[-0.6, 0.05 + i * 0.06, i * 0.14 - 0.1], [0, 0.14 + i * 0.06, i * 0.16 - 0.2], [0.62, 0.05 + i * 0.06, i * 0.12 - 0.05]], [0.05, 0.14, 0.06], { seg: 10, sides: 6, squash: 0.3 }), '#2f3a44', i % 2 ? '#6d8a7a' : '#8fa06a')).concat([paint(place(box(0.1, 0.34, 0.5), { at: [0, 0.16, 0] }), PROP.rope)]),
  antler: () => [[0, 1], [0.5, -1]].flatMap(([dx, s]) => [
    paint(tube([[dx - 0.4, 0.05, 0.2 * s], [dx - 0.1, 0.2, 0], [dx + 0.3, 0.3, 0.1 * s], [dx + 0.55, 0.62, 0.2 * s]], [0.07, 0.065, 0.05, 0.015], { seg: 10, sides: 5 }), '#96805e', '#e6d8b8'),
    paint(tube([[dx - 0.1, 0.2, 0], [dx, 0.46, 0.16 * s], [dx - 0.04, 0.7, 0.24 * s]], [0.05, 0.04, 0.012], { seg: 6, sides: 5 }), '#96805e', '#e6d8b8'),
    paint(tube([[dx + 0.22, 0.27, 0.06 * s], [dx + 0.2, 0.56, -0.06 * s], [dx + 0.28, 0.76, -0.1 * s]], [0.045, 0.035, 0.012], { seg: 6, sides: 5 }), '#96805e', '#e6d8b8'),
  ]),
  samphire: () => Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = 0.08 + (i % 4) * 0.1; return paint(tube([[Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(a) * r * 1.4, 0.28, Math.cos(a) * r * 1.4], [Math.sin(a) * r * 2, 0.5 + (i % 3) * 0.12, Math.cos(a) * r * 2]], [0.035, 0.05, 0.02], { seg: 5, sides: 5 }), '#2f6b4c', i % 3 ? '#9ac46a' : '#d9805a'); }),
  cockle: () => [0, 1, 2, 3, 4].map((i) => fan(Math.sin(i * 1.5) * 0.36, 0.06 + (i === 4 ? 0.2 : 0), Math.cos(i * 1.5) * 0.36 * (i === 4 ? 0 : 1), 0.22, [0.2, i, 0.25 - i * 0.1], '#b07a5a', '#f5e6cf')),
  pearl: () => [
    fan(0, 0.02, 0, 0.5, [Math.PI, 0, 0], '#5a6270', '#d9dde4'),
    place(fan(0, 0, 0, 0.5, [0, 0, 0], '#dfe3e8', '#7f889c'), { turn: [-1.0, 0, 0], at: [0, 0.46, -0.2] }),
    paint(place(ball(0.15, 2), { at: [0, 0.24, 0.02] }), '#e9dcea', '#ffffff'),
  ],
  ash: () => [
    paint(place(rough(ball(0.5, 2), 0.16, 2.6, 6), { scale: [1.2, 0.42, 1], at: [0, 0.06, 0] }), '#6a6c78', '#c9c8c8'),
    ...[0, 1, 2].map((i) => paint(tube([[Math.sin(i * 2) * 0.1, 0.14, Math.cos(i * 2) * 0.1], [Math.sin(i * 2) * 0.55, 0.2, Math.cos(i * 2) * 0.55]], [0.07, 0.04], { seg: 2, sides: 5 }), '#1c1d2a', '#3a3c4c')),
    ...[0, 1, 2].map((i) => paint(place(ball(0.05, 0), { at: [Math.sin(i * 2.4) * 0.2, 0.24, Math.cos(i * 2.4) * 0.2] }), '#e0552a')),
  ],
  brine: () => [
    stripe(paint(place(lathe([[0, 0], [0.24, 0], [0.34, 0.26], [0.26, 0.5], [0.18, 0.56], [0.22, 0.62], [0.14, 0.62], [0, 0.54]], 12), {}), PROP.clayDark, PROP.clay), '#f4f2ea', (x, y) => y > 0.46),
    paint(place(post(0.13, 0.15, 0.09, 8), { at: [0, 0.65, 0] }), WOOD[2]),
    ...[0, 1, 2, 3].map((i) => paint(place(cone(0.1, 0.16, 5), { at: [Math.sin(i * 1.6) * 0.42, 0.06, Math.cos(i * 1.6) * 0.42] }), '#cfd6dc', '#ffffff')),
  ],
};
