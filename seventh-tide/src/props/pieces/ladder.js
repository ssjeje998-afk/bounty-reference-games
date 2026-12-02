// A ladder from the deck edge to the mud (hangs on the +z edge at z = 1).
import * as THREE from 'three';
import { printMesh } from '../../render/print/mesh.js';
import { board, timberPost } from '../timber.js';

export function buildLadder(drop) {
  const parts = [timberPost(-0.32, 1.12, -drop - 0.2, 0.75, 0.05), timberPost(0.32, 1.12, -drop - 0.2, 0.75, 0.05)];
  for (let y = -drop + 0.2; y < 0.1; y += 0.34) parts.push(board(0, y, 1.12, 0.7, 0.1, Math.round(y * 10), 0, 0.05));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
