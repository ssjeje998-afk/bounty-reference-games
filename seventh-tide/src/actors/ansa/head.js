// Ansa's head: face, braid and the pale scarf.
import * as THREE from 'three';
import { ball, post } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { INK } from './inks.js';
import { buildHat } from './hat.js';

export function buildHead() {
  const g = new THREE.Group();
  const face = paint(place(ball(0.17, 2), { at: [0, 0.16, 0.01], scale: [0.92, 1.08, 0.95] }), INK.skin);
  const hair = paint(place(ball(0.185, 2), { at: [0, 0.19, -0.035], scale: [0.98, 1.0, 0.95] }), INK.hair);
  const braid = paint(tube([[0.06, 0.14, -0.16], [0.16, -0.02, -0.2], [0.2, -0.22, -0.12], [0.24, -0.38, -0.02]], [0.06, 0.055, 0.045, 0.015], { seg: 8, sides: 6 }), INK.hair);
  const scarf = paint(place(post(0.16, 0.2, 0.17, 10), { at: [0, 0.03, 0.01] }), INK.scarf);
  const tail = paint(tube([[-0.1, 0.05, -0.15], [-0.2, 0.0, -0.32], [-0.22, -0.06, -0.56]], [0.07, 0.08, 0.03], { seg: 6, sides: 5, squash: 0.35 }), INK.scarf);
  const eyes = paint(place(ball(0.02, 0), { at: [0.06, 0.2, 0.165] }), INK.hair);
  const eyes2 = paint(place(ball(0.02, 0), { at: [-0.06, 0.2, 0.165] }), INK.hair);
  g.add(printMesh([face, hair, braid, scarf, tail, eyes, eyes2]));
  const hat = buildHat();
  hat.position.set(0, 0.3, -0.03);
  hat.rotation.x = -0.24;
  g.add(hat);
  return g;
}
