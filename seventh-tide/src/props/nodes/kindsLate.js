// What the rarer gatherables look like: salt, tar, sailcloth, cork, bone, coal, kale, egg, dulse, amber and the rest.
import { ball, box, cone, lathe, post } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';

const heap = (n, r, low, high, seed) => Array.from({ length: n }, (_, i) => paint(place(rough(ball(r * (0.7 + (i % 3) * 0.2), 1), 0.2, 2.4, seed + i), { at: [Math.sin(i * 2.2) * r * 1.5, r * 0.45, Math.cos(i * 2.2) * r * 1.5] }), low, high));

export const LATE_PARTS = {
  salt: () => [paint(place(cone(0.55, 0.6, 9), { at: [0, 0.26, 0] }), '#d9d4c8', '#ffffff'), paint(place(cone(0.3, 0.34, 8), { at: [0.6, 0.14, 0.2] }), '#d9d4c8', '#ffffff')],
  tar: () => [paint(place(lathe([[0, 0], [0.34, 0], [0.42, 0.3], [0.36, 0.62], [0.3, 0.62], [0, 0.5]], 11), { turn: [0.35, 0.5, 0.2], at: [0, 0.05, 0] }), '#5d4836', '#7c5f44'), paint(place(ball(0.4, 1), { scale: [1.5, 0.12, 1.1], at: [0.5, 0.04, 0.35] }), '#15131c')],
  sailcloth: () => [paint(place(rough(box(1.2, 0.34, 0.8), 0.2, 1.4, 3), { at: [0, 0.16, 0] }), '#c9b98f', '#efe3c4'), paint(place(box(1.22, 0.06, 0.2), { at: [0, 0.32, 0.1], turn: [0, 0.2, 0] }), '#cf4327')],
  cork: () => [0, 1, 2, 3].map((i) => paint(place(lathe([[0.06, 0], [0.16, 0.06], [0.16, 0.2], [0.06, 0.26]], 9), { turn: [1.3, i * 1.3, 0.2], at: [Math.sin(i * 1.6) * 0.36, 0.12, Math.cos(i * 1.6) * 0.36] }), '#b5793e', '#e0a862')),
  bone: () => [paint(tube([[-0.7, 0.05, 0.2], [-0.3, 0.55, 0], [0.2, 0.62, -0.1], [0.6, 0.1, -0.2]], [0.04, 0.08, 0.08, 0.03], { seg: 12, sides: 6 }), '#e6dcc4'), paint(tube([[-0.5, 0.05, 0.5], [-0.15, 0.45, 0.35], [0.3, 0.48, 0.25], [0.65, 0.05, 0.15]], [0.04, 0.07, 0.07, 0.03], { seg: 12, sides: 6 }), '#d8cdb2'), paint(place(rough(ball(0.26, 1), 0.15, 2, 4), { at: [-0.75, 0.18, -0.2], scale: [1.4, 0.9, 1] }), '#efe6d0')],
  coal: () => heap(6, 0.26, '#15161f', '#4a4f60', 3),
  kale: () => Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; return paint(place(sheet([[0, 0], [0.16, 0.14], [0.2, 0.34], [0.1, 0.5], [-0.1, 0.5], [-0.2, 0.34], [-0.16, 0.14]], 0.02), { turn: [-0.85 - (i % 2) * 0.3, a, 0], at: [Math.sin(a) * 0.12, 0.02, Math.cos(a) * 0.12], scale: 1.25 }), '#2f5a44', '#7fae7a'); }),
  egg: () => [paint(place(lathe([[0.1, 0], [0.4, 0.1], [0.5, 0.24], [0.42, 0.22], [0.1, 0.1]], 11), {}), '#6b543a', '#a4845a'), ...[0, 1, 2].map((i) => stripe(paint(place(ball(0.14, 2), { scale: [1, 1.25, 1], at: [Math.sin(i * 2.1) * 0.17, 0.24, Math.cos(i * 2.1) * 0.17] }), '#cfe0dc', '#f0f6ee'), '#6f7f86', (x, y, z) => Math.sin(x * 60 + z * 50 + y * 40) > 0.86))],
  crabmeat: () => [paint(place(rough(ball(0.3, 1), 0.2, 2, 4), { scale: [1.4, 0.5, 0.8], at: [0, 0.12, 0] }), '#d98a6a', '#f7d9bf'), paint(tube([[0.3, 0.1, 0], [0.6, 0.25, 0.1], [0.85, 0.1, 0.2]], [0.09, 0.08, 0.02], { seg: 6, sides: 6 }), '#b5482f')],
  dulse: () => Array.from({ length: 8 }, (_, i) => paint(tube([[0, 0.03, 0], [Math.sin(i * 0.8) * 0.4, 0.3, Math.cos(i * 0.8) * 0.4], [Math.sin(i * 0.8) * 0.8, 0.04, Math.cos(i * 0.8) * 0.8]], [0.03, 0.13, 0.04], { seg: 6, sides: 5, squash: 0.3 }), '#5a1f38', '#a8475f')),
  amber: () => [paint(place(rough(ball(0.26, 1), 0.25, 2.2, 8), { at: [0, 0.18, 0] }), '#c9741c', '#ffcf5a'), paint(place(rough(ball(0.15, 1), 0.25, 2.2, 3), { at: [0.32, 0.1, 0.14] }), '#c9741c', '#ffcf5a')],
  ink: () => [paint(place(lathe([[0, 0], [0.16, 0.02], [0.24, 0.2], [0.14, 0.4], [0.08, 0.44], [0.1, 0.54], [0, 0.54]], 10), {}), '#14182e', '#33406e')],
  down: () => heap(5, 0.22, '#d9dde4', '#ffffff', 9),
  kalesoup: () => [paint(place(lathe([[0.1, 0], [0.36, 0.06], [0.42, 0.28], [0.36, 0.28], [0.1, 0.1]], 12), {}), '#7c5a3c'), paint(place(post(0.36, 0.36, 0.04, 12), { at: [0, 0.22, 0] }), '#6f9a5a')],
};
