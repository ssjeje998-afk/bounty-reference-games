// A row of shell spikes set outward in the mud.
import * as THREE from 'three';
import { cone } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';
import { board } from '../timber.js';

export function buildSpikes() {
  const parts = [board(0, 0.1, 0, 1.9, 0.14, 5, 0, 0.14)];
  for (let i = 0; i < 6; i++) {
    parts.push(paint(place(cone(0.12, 0.95 + (i % 2) * 0.2, 5), { turn: [0.55, 0, (i - 2.5) * 0.06], at: [-0.8 + i * 0.32, 0.5, 0.2] }), WOOD[1], PROP.shell));
  }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
