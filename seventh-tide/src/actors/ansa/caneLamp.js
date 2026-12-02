// The bent cane over her shoulder, and the lamp that swings from its hook.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { box, cone, lathe, post } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { glow } from '../../render/lights/glow.js';
import { INK } from './inks.js';

/** A little caged lamp; userData.halo is its glow, userData.pane its lit glass. */
export function buildLamp(scale = 1) {
  const g = new THREE.Group();
  const parts = [];
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) parts.push(paint(place(box(0.02, 0.24, 0.02), { at: [x * 0.075, -0.2, z * 0.075] }), INK.iron));
  parts.push(paint(place(lathe([[0.0, 0.02], [0.06, 0.0], [0.13, -0.08], [0.1, -0.08]], 8), { at: [0, 0, 0] }), INK.iron));
  parts.push(paint(place(box(0.19, 0.03, 0.19), { at: [0, -0.33, 0] }), INK.iron));
  g.add(printMesh(parts));
  const pane = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.13), new THREE.MeshBasicMaterial({ color: '#ffd27a' }));
  pane.position.y = -0.2;
  g.add(pane);
  const halo = glow('#ff9a35', 1.7 * scale);
  halo.position.y = -0.2;
  g.add(halo);
  g.scale.setScalar(scale);
  g.userData = { pane, halo };
  return g;
}

export function buildCaneLamp() {
  const g = new THREE.Group();
  g.add(printMesh([paint(tube([[0.12, 0.98, -0.3], [0.22, 1.6, -0.34], [0.28, 2.2, -0.2], [0.3, 2.48, 0.16], [0.3, 2.42, 0.5]], [0.03, 0.028, 0.024, 0.02, 0.012], { seg: 16, sides: 6 }), INK.cane)]));
  const hook = new THREE.Group();
  hook.position.set(0.3, 2.42, 0.5);
  const cord = paint(place(post(0.008, 0.008, 0.18, 4), { at: [0, -0.09, 0] }), INK.rope);
  hook.add(printMesh([cord]));
  const lamp = buildLamp(1.15);
  lamp.position.y = -0.18;
  hook.add(lamp);
  g.add(hook);
  const ribbon = paint(place(cone(0.05, 0.22, 4), { at: [0.3, 2.3, 0.2], turn: [0.5, 0, 0] }), INK.band);
  g.add(printMesh([ribbon]));
  g.userData = { hook, lamp };
  return g;
}
