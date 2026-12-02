// What each gatherable thing looks like lying on the flats.
import { ball, box, cone, lathe, post, ring } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { PROP, WOOD } from '../inks.js';
import { LATE_PARTS } from './kindsLate.js';
import { THIRD_PARTS } from './kindsThird.js';

// Salvage iron: a torn hull plate with its rivet heads proud of it, leaning out of the mud both ways round.
const RIVETS = [[-0.4, 0.6], [-0.41, 0.4], [-0.41, 0.22], [0.4, 0.38], [0.4, 0.22], [-0.14, 0.12], [0.14, 0.12], [0.02, 0.58]];
const leaning = (g) => place(g, { turn: [-0.42, 0.35, 0.14], at: [0, 0.02, 0] });
const hexBolt = (x, z, turn) => [
  place(place(paint(post(0.085, 0.085, 0.08, 6), '#2f2c2e', '#5d544f'), { turn: [0, 0, 1.45] }), { turn: [0, turn, 0], at: [x, 0.09, z] }),
  place(place(paint(post(0.04, 0.04, 0.3, 6), '#5a2c1c', '#8a4a2c'), { turn: [0, 0, 1.45], at: [0.18, 0, 0] }), { turn: [0, turn, 0], at: [x, 0.08, z] }),
];

export const NODE_PARTS = {
  ...LATE_PARTS,
  ...THIRD_PARTS,
  driftwood: () => [0, 1, 2].map((i) => paint(tube([[-0.8 + i * 0.2, 0.1 + i * 0.12, -0.2 + i * 0.2], [0, 0.2 + i * 0.1, i * 0.05], [0.8 - i * 0.1, 0.1 + i * 0.14, 0.25 - i * 0.25]], [0.13, 0.11, 0.06], { seg: 6, sides: 6 }), '#b7a88e', '#d6cab0')),
  reed: () => Array.from({ length: 11 }, (_, i) => paint(tube([[Math.sin(i) * 0.25, 0, Math.cos(i * 2) * 0.25], [Math.sin(i) * 0.4, 1.0, Math.cos(i * 2) * 0.4], [Math.sin(i) * 0.75, 1.75 + (i % 3) * 0.15, Math.cos(i * 2) * 0.7]], [0.04, 0.03, 0.01], { seg: 5, sides: 4 }), '#7d8446', '#dcc667')),
  clay: () => [paint(place(rough(ball(0.5, 2), 0.2, 2, 3), { scale: [1.2, 0.5, 1], at: [0, 0.08, 0] }), '#9a5a43', '#c98560'), paint(place(rough(ball(0.3, 1), 0.2, 2, 5), { scale: [1, 0.6, 1], at: [0.55, 0.06, 0.2] }), '#9a5a43', '#c98560')],
  clam: () => [0, 1, 2, 3].flatMap((i) => { const x = Math.sin(i * 1.7) * 0.42, z = Math.cos(i * 1.7) * 0.42; return [paint(place(ball(0.17, 1), { scale: [1.2, 0.55, 1], at: [x, 0.08, z], turn: [0, i, 0.25] }), '#8d95a8', '#f0e6d4')]; }).concat([paint(place(ball(0.5, 1), { scale: [1.3, 0.16, 1.3] }), '#77705f')]),
  kelp: () => Array.from({ length: 7 }, (_, i) => paint(tube([[Math.sin(i) * 0.1, 0.02, Math.cos(i) * 0.1], [Math.sin(i) * 0.5, 0.26, Math.cos(i) * 0.5], [Math.sin(i) * 1.0, 0.05, Math.cos(i) * 0.95]], [0.06, 0.15, 0.03], { seg: 7, sides: 5, squash: 0.35 }), '#3c4a2c', '#8a7a34')),
  tallow: () => [paint(place(rough(ball(0.42, 2), 0.14, 2, 2), { scale: [1.5, 0.7, 0.9], at: [0, 0.2, 0] }), '#d9b98c', '#fbe7b6'), paint(tube([[0.5, 0.2, 0], [0.9, 0.3, 0.1], [1.15, 0.1, 0.3]], [0.2, 0.1, 0.02], { seg: 5, sides: 6, squash: 0.5 }), '#b58a6a')],
  iron: () => [
    paint(place(rough(ball(0.55, 2), 0.18, 2.4, 7), { scale: [1.15, 0.22, 0.8], at: [0, 0.02, -0.04] }), '#4d4036', '#6f5d4a'),
    leaning(paint(sheet([[-0.5, -0.14], [0.47, -0.14], [0.5, 0.36], [0.37, 0.54], [0.26, 0.49], [0.2, 0.72], [-0.2, 0.67], [-0.49, 0.78]], 0.07), '#8a3216', '#d05a2c')),
    leaning(paint(place(box(0.96, 0.1, 0.12), { at: [-0.01, 0.12, 0] }), '#3a2a28', '#54362c')),
    ...RIVETS.flatMap(([x, y]) => [1, -1].map((s) => leaning(paint(place(ball(0.034, 1), { scale: [1, 1, 0.9], at: [x, y, s * (y < 0.15 ? 0.06 : 0.036)] }), '#9c5a3a', '#f0a070')))),
    paint(tube([[-0.75, 0.04, 0.34], [-0.4, 0.2, 0.46], [0.05, 0.24, 0.42], [0.22, 0.46, 0.4], [0.5, 0.6, 0.3]], 0.046, { seg: 14, sides: 6 }), '#3a3030', '#7a4530'),
    ...hexBolt(0.38, 0.55, 0.5), ...hexBolt(-0.28, 0.68, -0.8),
  ],
  glass: () => [paint(place(cone(0.16, 0.5, 5), { at: [0, 0.22, 0], turn: [0.2, 0, 0.3] }), '#3fa79c', '#b9f2e4'), paint(place(cone(0.12, 0.34, 5), { at: [0.24, 0.15, 0.1], turn: [-0.2, 0, -0.4] }), '#2f88a8', '#a9e2f2'), paint(place(ball(0.14, 1), { at: [-0.22, 0.1, 0.15] }), '#5fc0a8', '#d0fbe8')],
  rope: () => [paint(place(ring(0.36, 0.09, 6, 16), { turn: [Math.PI / 2, 0, 0], at: [0, 0.1, 0] }), PROP.rope), paint(place(ring(0.27, 0.08, 6, 14), { turn: [Math.PI / 2 - 0.1, 0, 0], at: [0.03, 0.24, 0] }), '#b0905a'), paint(tube([[0.36, 0.1, 0], [0.8, 0.06, 0.3], [1.1, 0.04, 0.1]], 0.06, { seg: 5, sides: 5 }), PROP.rope)],
  hide: () => [paint(place(sheet([[-0.6, -0.4], [-0.2, -0.5], [0.3, -0.4], [0.7, -0.5], [0.55, 0], [0.7, 0.45], [0.1, 0.5], [-0.55, 0.42], [-0.75, 0]], 0.06), { turn: [-1.35, 0, 0], at: [0, 0.16, 0] }), '#6b4a48', '#a0786a')],
  shell: () => [paint(place(rough(lathe([[0.0, 0.3], [0.3, 0.26], [0.5, 0.08], [0.52, 0], [0, 0.02]], 9), 0.05, 3, 1), { turn: [0.2, 0, 0.2] }), '#b08066', '#f0dcc0'), paint(place(lathe([[0, 0.2], [0.2, 0.16], [0.32, 0.0]], 8), { at: [0.55, 0.04, 0.25] }), '#b08066', '#f0dcc0')],
  feather: () => [0, 1, 2].map((i) => { const f = paint(place(sheet([[0, 0], [0.09, 0.2], [0.1, 0.6], [0, 0.85], [-0.07, 0.6], [-0.06, 0.2]], 0.02), { turn: [-0.4 - i * 0.3, i * 1.2, 0.3 - i * 0.3], at: [i * 0.15 - 0.15, 0.04, 0] }), '#dfe4ea'); return stripe(f, '#3a4666', (x, y) => y > 0.6); }),
  eel: () => [paint(tube([[-0.5, 0.06, 0], [-0.2, 0.08, 0.25], [0.1, 0.08, -0.2], [0.5, 0.06, 0.1]], [0.03, 0.09, 0.09, 0.03], { seg: 12, sides: 6 }), '#3d4a3c', '#8a8a5a')],
};
