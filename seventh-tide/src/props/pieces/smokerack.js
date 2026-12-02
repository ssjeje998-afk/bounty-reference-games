// A smoke rack: an A-frame hung with eels over a bed of embers.
import * as THREE from 'three';
import { box } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { brace } from '../timber.js';

export function buildSmokerack() {
  const parts = [];
  for (const z of [-0.7, 0.7]) parts.push(brace(-0.55, 0, 0.08, 1.6, z), brace(0.55, 0, -0.08, 1.6, z));
  parts.push(paint(place(box(0.07, 0.07, 1.6), { at: [0, 1.5, 0] }), '#5d4531'));
  for (let i = 0; i < 6; i++) parts.push(paint(tube([[0, 1.48, -0.6 + i * 0.24], [0.03, 1.1, -0.6 + i * 0.24], [-0.03 + (i % 2) * 0.1, 0.72, -0.58 + i * 0.24]], [0.02, 0.06, 0.02], { seg: 8, sides: 6 }), i % 2 ? '#6d4a35' : '#8a5f3e'));
  const embers = new THREE.Mesh(new THREE.CircleGeometry(0.4, 10), new THREE.MeshBasicMaterial({ color: '#e0552a' }));
  embers.rotation.x = -Math.PI / 2;
  embers.position.y = 0.03;
  const g = new THREE.Group();
  g.add(printMesh(parts), embers);
  return g;
}
