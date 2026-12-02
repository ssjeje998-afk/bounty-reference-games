// Draw everything built: decks, edges, fixtures and ground works, rebuilt only where a tile changed.
import * as THREE from 'three';
import { groundAt } from '../../world/terrain.js';
import { PIECE_MODELS } from '../pieces/index.js';
import { buildHollinLight } from '../hollinLight.js';
import { forget } from '../../render/shapes/forget.js';

export const DECK_TOP = [0, 1.3, 2.4, 3.5];
const EDGE_TURN = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };
const keyOf = (t) => [t.deck, t.fixture, t.ground, t.edges && ['n', 'e', 's', 'w'].map((d) => t.edges[d] || '-').join(''), t.roof, t.rot].join('/');

/** createTileView() -> { group, update(run, time), lights: [{x,y,z,r,k}], rings: [{x,z,r,k}] } */
export function createTileView() {
  const group = new THREE.Group();
  const live = new Map();
  const view = { group, lights: [], rings: [], great: null, update };

  function build(key, t) {
    const [gx, gz] = key.split(',').map(Number);
    const x = gx * 2, z = gz * 2, y0 = groundAt(x, z);
    const g = new THREE.Group();
    const top = t.deck ? DECK_TOP[t.deck] : y0;
    g.position.set(x, top, z);
    const anim = { flames: [], lamps: [], birds: [], bells: [] };
    if (t.deck) g.add(PIECE_MODELS.deck(top - y0, gx * 3 + gz));
    for (const d of ['n', 'e', 's', 'w']) {
      const kind = t.edges && t.edges[d];
      if (!kind || !PIECE_MODELS[kind]) continue;
      const e = kind === 'ladder' ? PIECE_MODELS.ladder(top - y0) : PIECE_MODELS[kind]();
      e.rotation.y = EDGE_TURN[d];
      for (const l of e.userData.lamps || []) anim.lamps.push(l.userData);
      g.add(e);
    }
    for (const kind of [gx === 0 && gz === 0 ? 'light' : t.fixture, t.ground, t.roof ? (t.roof === 'awning' ? 'awning' : 'roof') : null]) {
      if (!kind) continue;
      const f = kind === 'light' ? buildHollinLight() : PIECE_MODELS[kind] ? PIECE_MODELS[kind]() : null;
      if (!f) continue;
      if (t.rot) f.rotation.y = t.rot * Math.PI / 2;
      g.add(f);
      if (kind === 'light') { view.great = f; anim.great = f; }
      if (f.userData.flame) anim.flames.push(f.userData.flame);
      for (const l of f.userData.lamps || []) anim.lamps.push(l.userData);
      if (f.userData.lamp) anim.lamps.push(f.userData.lamp.userData);
      if (f.userData.bird) anim.birds.push(f.userData.bird);
      if (f.userData.light) anim.light = { ...f.userData.light, x: x + f.userData.light.x, y: top + f.userData.light.y, z: z + f.userData.light.z };
    }
    group.add(g);
    return { g, key: keyOf(t), anim, x, z, top, y0 };
  }

  function update(run, time) {
    view.lights.length = 0;
    view.rings.length = 0;
    const water = view.waterY ?? -1.7;
    for (const [key, t] of Object.entries(run.tiles)) {
      let v = live.get(key);
      if (!v || v.key !== keyOf(t)) {
        if (v) forget(group, v.g);
        v = build(key, t);
        live.set(key, v);
      }
      const lit = !!t.lit;
      for (const f of v.anim.flames) { f.visible = lit; f.userData.flicker(time); }
      for (const l of v.anim.lamps) { l.halo.visible = lit; l.pane.material.color.set(lit ? '#ffe0a0' : '#39405a'); }
      for (const b of v.anim.birds) { b.rotation.z = Math.sin(time * 2.2) * 0.25; b.position.y = 5.1 + Math.sin(time * 1.3) * 0.3; }
      if (v.anim.light && lit) view.lights.push(v.anim.light);
      if (v.anim.great) {
        const on = !!(run.light && run.light.lit);
        v.anim.great.userData.setLit(on, time, on ? 0.75 + Math.min(0.4, (run.light.fuel || 0) / 30) : 0);
        if (on) view.lights.push({ x: v.x, y: v.top + v.anim.great.userData.top, z: v.z, r: 15, k: 1.5 });
      }
      if (t.deck && water > v.y0 + 0.05 && view.rings.length < 10) view.rings.push({ x: v.x + 0.88, z: v.z + 0.88, r: 0.34, k: 0.8 });
    }
    for (const [key, v] of live) if (!run.tiles[key]) { forget(group, v.g); live.delete(key); }
  }
  return view;
}
