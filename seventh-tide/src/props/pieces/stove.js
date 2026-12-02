// A clay stove bound in iron: a pot on the plate, fire in the door, a chimney that really smokes.
import * as THREE from 'three';
import { ball, box, lathe, post, ring } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { buildFlame } from '../flame.js';
import { PROP } from '../inks.js';

function bodyParts() {
  const clay = paint(place(rough(lathe([[0, 0.06], [0.56, 0.06], [0.62, 0.34], [0.56, 0.66], [0.5, 0.74], [0, 0.74]], 14), 0.03, 3, 5), {}), PROP.clayDark, PROP.clay);
  stripe(clay, '#e9c79b', (x, y) => Math.abs(y - 0.5) < 0.05);
  const parts = [clay];
  for (const y of [0.14, 0.7]) parts.push(place(paint(ring(0.57, 0.03, 5, 18), PROP.iron), { turn: [Math.PI / 2, 0, 0], at: [0, y, 0] }));
  parts.push(paint(place(post(0.52, 0.52, 0.05, 14), { at: [0, 0.76, 0] }), PROP.iron, '#6d7891'));
  parts.push(paint(place(box(0.42, 0.34, 0.1), { at: [0, 0.34, 0.57] }), '#171a2c'));
  parts.push(paint(place(box(0.5, 0.05, 0.14), { at: [0, 0.53, 0.57] }), PROP.iron), paint(place(box(0.5, 0.05, 0.2), { at: [0, 0.15, 0.6] }), PROP.iron));
  parts.push(paint(place(lathe([[0, 0], [0.22, 0], [0.28, 0.12], [0.24, 0.3], [0.28, 0.32], [0.24, 0.34], [0, 0.3]], 12), { at: [0.12, 0.79, 0.1] }), '#2b3048', PROP.iron));
  parts.push(paint(place(post(0.22, 0.22, 0.03, 12), { at: [0.12, 1.1, 0.1] }), '#c98a3a'));
  parts.push(paint(tube([[-0.12, 1.1, 0.1], [0.12, 1.36, 0.1], [0.36, 1.1, 0.1]], 0.016, { seg: 10, sides: 4 }), PROP.iron));
  return parts;
}

const chimneyParts = () => [
  paint(tube([[-0.22, 0.72, -0.24], [-0.22, 1.6, -0.24], [-0.2, 2.46, -0.28]], 0.095, { seg: 8, sides: 8 }), '#3a4158', PROP.iron),
  ...[1.1, 1.7, 2.3].map((y) => place(paint(ring(0.1, 0.02, 4, 10), '#78839c'), { turn: [Math.PI / 2, 0, 0], at: [-0.21, y, -0.25] })),
  paint(place(lathe([[0.2, 0], [0.12, 0.1], [0, 0.16]], 8), { at: [-0.2, 2.56, -0.28] }), '#3a4158'),
];

/** Three printed puffs that climb and grow; drift(time) moves them. */
function smoke() {
  const g = new THREE.Group();
  const puffs = [0, 1, 2, 3].map((i) => {
    const m = printMesh([paint(rough(ball(0.16, 1), 0.2, 4, i), '#aeb6c4', '#e6e7e4')], { opacity: 0.75 });
    m.castShadow = false;
    g.add(m);
    return m;
  });
  g.position.set(-0.2, 2.6, -0.28);
  const drift = (t) => puffs.forEach((m, i) => {
    const k = (t * 0.22 + i / puffs.length) % 1;
    m.position.set(k * 0.75 + Math.sin(t + i) * 0.05, k * 1.35, -k * 0.2);
    m.scale.setScalar(0.45 + Math.sin(k * Math.PI) * 1.15);
  });
  drift(0.6);
  return { g, drift };
}

export function buildStove() {
  const g = new THREE.Group();
  g.add(printMesh([...bodyParts(), ...chimneyParts()], { side: THREE.DoubleSide }));
  const flame = buildFlame(0.42);
  flame.position.set(0, 0.18, 0.62);
  const puff = smoke();
  const flicker = flame.userData.flicker;
  flame.userData.flicker = (t) => { flicker(t); puff.drift(t); };
  g.add(flame, puff.g);
  g.userData = { flame, light: { x: 0, y: 0.7, z: 0.9, r: 6, k: 0.95 } };
  return g;
}
