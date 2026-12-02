// A thatched roof tile: a pitched cap on four poles, its eaves ragged.
import * as THREE from 'three';
import { printMesh } from '../../render/print/mesh.js';
import { paint, stripe } from '../../render/print/paint.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

function slope(side) {
  const g = new THREE.PlaneGeometry(2.6, 1.75, 14, 5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const v = 0.5 - p.getY(i) / 1.75;
    const rag = v > 0.99 ? Math.sin(x * 19) * 0.06 + Math.sin(x * 7) * 0.05 : 0;
    const out = v * 1.42 + rag * 0.4;
    p.setXYZ(i, x, 1.02 - v * 1.02 - rag + Math.sin(v * 3) * 0.07, side * out);
  }
  if (side > 0) g.computeVertexNormals();
  else {
    const idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    g.computeVertexNormals();
  }
  paint(g, PROP.thatchLow, PROP.thatch);
  for (const at of [0.35, 0.68]) stripe(g, PROP.thatchLow, (x, y, z) => Math.abs(Math.abs(z) / 1.42 - at) < 0.06);
  return g;
}

export function buildRoof() {
  const parts = [];
  for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) parts.push(timberPost(x, z, 0, 1.75, 0.06));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  const cap = printMesh([slope(1), slope(-1)], { side: THREE.DoubleSide });
  cap.position.y = 1.55;
  g.add(cap);
  const ridge = printMesh([timberRidge()]);
  ridge.position.y = 2.6;
  g.add(ridge);
  return g;
}

function timberRidge() {
  const r = new THREE.CylinderGeometry(0.09, 0.09, 2.7, 6);
  r.rotateZ(Math.PI / 2);
  return paint(r, PROP.thatchLow);
}
