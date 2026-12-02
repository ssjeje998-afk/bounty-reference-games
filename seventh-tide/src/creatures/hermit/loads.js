// What a hermit may be wearing instead of its shell: a fixture it has carried off.
import * as THREE from 'three';
import { buildBrazier } from '../../props/pieces/brazier.js';
import { buildBunk } from '../../props/pieces/bunk.js';
import { buildSmokerack } from '../../props/pieces/smokerack.js';
import { buildBell } from '../../props/pieces/bell.js';
import { buildBench } from '../../props/pieces/bench.js';
import { buildLamppost } from '../../props/pieces/lamppost.js';
import { printMesh } from '../../render/print/mesh.js';
import { box } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

function buildChest() {
  const g = new THREE.Group();
  g.add(printMesh([
    paint(place(box(0.9, 0.5, 0.6), { at: [0, 0.3, 0] }), INK.woodDark, INK.wood),
    paint(place(box(0.94, 0.2, 0.64), { at: [0, 0.64, 0] }), INK.wood),
    ...[-0.3, 0.3].map((x) => paint(place(box(0.08, 0.78, 0.68), { at: [x, 0.38, 0] }), INK.pupil)),
    paint(place(box(0.14, 0.16, 0.06), { at: [0, 0.52, 0.34] }), INK.bone),
  ]));
  return g;
}

const WEAR = {
  brazier: [buildBrazier, 0.95, [0, 0.62, -0.3], [0, 0, 0]], bunk: [buildBunk, 0.82, [0, 0.62, -0.4], [0, 0, 0]],
  smokerack: [buildSmokerack, 0.78, [0, 0.56, -0.35], [0, 0, 0]], bell: [buildBell, 0.85, [0, 0.56, -0.3], [0, 0, 0]],
  bench: [buildBench, 0.82, [0, 0.6, -0.35], [0, 0, 0]], lamppost: [buildLamppost, 0.85, [0, 0.5, -0.35], [-0.12, 0, 0.08]],
  chest: [buildChest, 1.1, [0, 0.6, -0.3], [0, 0, 0]],
};

/** wear(kind) -> a Group set on the hermit's back, or null when it has only its shell */
export function wear(kind) {
  const w = WEAR[kind];
  if (!w) return null;
  const g = w[0]();
  g.scale.setScalar(w[1]);
  g.position.set(...w[2]);
  g.rotation.set(...w[3]);
  return g;
}
