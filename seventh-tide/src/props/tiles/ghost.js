// The ghost of the piece about to be built, inked green where it can stand and vermilion where it cannot.
import * as THREE from 'three';
import { groundAt } from '../../world/terrain.js';
import { PIECE_MODELS } from '../pieces/index.js';
import { DECK_TOP } from './tileView.js';

const OK = new THREE.MeshBasicMaterial({ color: '#7fd6a2', transparent: true, opacity: 0.55, depthWrite: false });
const NO = new THREE.MeshBasicMaterial({ color: '#e0553a', transparent: true, opacity: 0.5, depthWrite: false });
const TURN = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };

/** createGhost() -> { group, show({ piece, gx, gz, rot, edge, deck, ok } | null) } */
export function createGhost() {
  const group = new THREE.Group();
  let key = '';
  function show(g) {
    group.visible = !!g;
    if (!g) return;
    const k = [g.piece, g.gx, g.gz, g.rot, g.edge, g.deck, g.ok].join('/');
    if (k === key) return;
    key = k;
    group.clear();
    const x = g.gx * 2, z = g.gz * 2, y0 = groundAt(x, z);
    const top = g.deck ? DECK_TOP[g.deck] : y0;
    const m = g.piece === 'deck' ? PIECE_MODELS.deck(top - y0, 1) : g.piece === 'ladder' ? PIECE_MODELS.ladder(top - y0) : PIECE_MODELS[g.piece] ? PIECE_MODELS[g.piece]() : new THREE.Group();
    m.traverse((o) => { if (o.isMesh) { if (o.material.uniforms) o.visible = false; else o.material = g.ok ? OK : NO; o.castShadow = false; } });
    m.position.set(x, top + 0.02, z);
    m.rotation.y = g.edge ? TURN[g.edge] : (g.rot || 0) * Math.PI / 2;
    group.add(m);
  }
  return { group, show };
}
