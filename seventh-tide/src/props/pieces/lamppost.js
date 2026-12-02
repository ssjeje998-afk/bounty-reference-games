// A lamp post: a leaning pole, a small shingle cap and a burning glass.
import * as THREE from 'three';
import { cone } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { buildLamp } from '../../actors/ansa/caneLamp.js';
import { PROP } from '../inks.js';
import { brace, timberPost } from '../timber.js';

export function buildLamppost() {
  const g = new THREE.Group();
  g.add(printMesh([timberPost(0, 0, 0, 2.5, 0.07), brace(0, 2.1, 0.5, 2.42, 0), paint(place(cone(0.36, 0.26, 4), { at: [0.46, 2.6, 0], turn: [0, Math.PI / 4, 0] }), PROP.clayDark)]));
  const lamp = buildLamp(1.7);
  lamp.position.set(0.46, 2.46, 0);
  g.add(lamp);
  g.userData = { lamp, light: { x: 0.46, y: 2.1, z: 0, r: 8, k: 1 } };
  return g;
}
