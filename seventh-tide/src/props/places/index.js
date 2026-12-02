// Set every place's scenery on the ground.
import * as THREE from 'three';
import { placeById } from '../../world/places.js';
import { groundAt } from '../../world/terrain.js';
import { buildChapel } from './chapel.js';
import { buildClaycut } from './claycut.js';
import { buildFarstake } from './farstake.js';
import { buildPans } from './pans.js';
import { buildRookery } from './rookery.js';
import { buildStakes } from './stakes.js';
import { buildWreck } from './wreck.js';
import { buildWhaleroad } from './whaleroad.js';
import { buildGlassreef } from './glassreef.js';
import { buildOldpier } from './oldpier.js';

const BUILDERS = { wreck: buildWreck, chapel: buildChapel, pans: buildPans, stakes: buildStakes, rookery: buildRookery, claycut: buildClaycut, farstake: buildFarstake, whaleroad: buildWhaleroad, glassreef: buildGlassreef, oldpier: buildOldpier };

/** buildPlaces() -> { group, byId } */
export function buildPlaces() {
  const group = new THREE.Group();
  const byId = {};
  for (const [id, make] of Object.entries(BUILDERS)) {
    const p = placeById[id];
    if (!p) continue;
    const g = make();
    g.position.set(p.x, groundAt(p.x, p.z), p.z);
    group.add(g);
    byId[id] = g;
  }
  return { group, byId };
}
