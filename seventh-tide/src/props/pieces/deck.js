// A deck tile on four posts: six boards, two joists, braces down to the mud.
import * as THREE from 'three';
import { printMesh } from '../../render/print/mesh.js';
import { board, brace, timberPost } from '../timber.js';

/** Origin at the deck top's centre; foot = metres down to the mud. */
export function buildDeck(foot, seed = 1) {
  const parts = [];
  for (let i = 0; i < 6; i++) parts.push(board(0, -0.04, -0.83 + i * 0.333, 2.0 + ((i * 7 + seed) % 3) * 0.03, 0.29, seed + i));
  parts.push(board(0, -0.14, -0.72, 1.96, 0.12, seed + 9, 0, 0.13), board(0, -0.14, 0.72, 1.96, 0.12, seed + 3, 0, 0.13));
  for (const x of [-0.88, 0.88]) for (const z of [-0.88, 0.88]) parts.push(timberPost(x, z, -foot - 0.4, -0.06));
  if (foot > 0.9) {
    parts.push(brace(-0.88, -foot * 0.75, 0.88, -0.25, 0.9));
    parts.push(brace(-0.88, -foot * 0.75, 0.88, -0.25, 0.9, true));
  }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
