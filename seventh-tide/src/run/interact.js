// The use key: what it would do here, and doing it.
import { nodeInReach } from '../gather/harvest.js';
import { NODE_KINDS } from '../gather/nodeKinds.js';
import { itemName } from '../inventory/items.js';
import { groundAt } from '../world/terrain.js';
import { allTiles, TILE, DECK_Y, tileOf, EDGES } from '../build/grid.js';
import { beaconInReach, lightBeacon } from '../light/beacons.js';
import { beaconCost } from '../light/beaconPlaces.js';
import { feedLight, LIGHT_MAX } from '../light/greatLight.js';
import { atHand } from '../inventory/store.js';
import { hasAll } from '../inventory/belt.js';
import { useFixture, fixtureVerb, usableOn } from './fixtureUse.js';
import { handUse, hailHand } from './handUse.js';
import { puntUse, usePunt } from './puntUse.js';
import { lineUse, useLine } from './lineUse.js';
import { sleep } from '../body/sleep.js';
import { push } from './events.js';

/** { kind, id, x, y, z, label, verb } of the nearest thing to use, or null. */
export function nearestUse(run) {
  const p = run.player;
  const castaway = handUse(run);
  if (castaway) return castaway;
  const beacon = beaconInReach(run);
  if (beacon) {
    const cost = beaconCost(run);
    const ok = hasAll(run, cost);
    return { kind: 'beacon', id: beacon.id, x: beacon.x, y: groundAt(beacon.x, beacon.z) + 2, z: beacon.z, verb: ok ? 'Light' : 'Needs', label: ok ? beacon.name : cost.tallow + ' tallow, ' + cost.driftwood + ' driftwood' };
  }
  const boat = puntUse(run);
  const afloat = run.punt && run.punt.aboard;
  const fix = afloat ? null : nearestFixture(run);
  const node = nodeInReach(run);
  if (boat && !afloat && !boat.idle && (!node || far(p, boat) < far(p, node)) && (!fix || far(p, boat) < fix.d)) return boat;
  if (node && (!fix || fix.d > Math.hypot(node.x - p.x, node.z - p.z))) {
    return { kind: 'node', id: node.id, x: node.x, y: groundAt(node.x, node.z) + 0.6, z: node.z, verb: NODE_KINDS[node.kind].verb, label: itemName(node.kind) };
  }
  if (fix) return fix;
  if (afloat) return boat;
  return lineUse(run) || ladderUse(run) || lightUse(run) || boat;
}

const far = (p, at) => Math.hypot(at.x - p.x, at.z - p.z);

function nearestFixture(run) {
  const p = run.player;
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    const id = usableOn(tile);
    if (!id) continue;
    const d = Math.hypot(gx * TILE - p.x, gz * TILE - p.z);
    if (d > 2.1 || (best && d >= best.d)) continue;
    const v = fixtureVerb(run, id, tile);
    if (!v) continue;
    const y = (tile.deck ? DECK_Y[tile.deck] : groundAt(gx * TILE, gz * TILE)) + 1;
    best = { kind: 'fixture', id, gx, gz, d, x: gx * TILE, y, z: gz * TILE, verb: v.verb, label: v.label };
  }
  return best;
}

function lightUse(run) {
  const p = run.player;
  if (Math.hypot(p.x, p.z) > 2.6 || run.light.fuel > LIGHT_MAX - 0.7) return null;
  const item = ['driftwood', 'coal', 'tallow'].find((id) => atHand(run, id)) || null;
  return { kind: 'light', id: item, x: 0, y: DECK_Y[1] + 1.6, z: 0, verb: item ? 'Feed' : 'No fuel for', label: 'the Hollin Light' + (item ? ' (1 ' + item + ')' : '') };
}

function ladderUse(run) {
  const p = run.player;
  if (p.onDeck) return null;
  for (const [gx, gz, tile] of allTiles(run)) {
    for (const [e, [dx, dz]] of Object.entries(EDGES)) {
      if (tile.edges[e] !== 'ladder') continue;
      const x = gx * TILE + dx * 1.3;
      const z = gz * TILE + dz * 1.3;
      if (Math.hypot(x - p.x, z - p.z) < 1.4) return { kind: 'ladder', id: gx + ',' + gz, gx, gz, x, y: DECK_Y[tile.deck], z, verb: 'Climb', label: 'the ladder' };
    }
  }
  return null;
}

/** Do the thing once (nodes are held, not pressed). */
export function useOnce(run, u) {
  const p = run.player;
  if (u.kind === 'hand') return hailHand(run);
  if (u.kind === 'punt') return usePunt(run);
  if (u.kind === 'line') return useLine(run);
  if (u.kind === 'beacon') return lightBeacon(run, u.id);
  if (u.kind === 'light') return u.id ? feedLight(run, u.id) : false;
  if (u.kind === 'ladder') {
    const t = tileOf(run, u.gx, u.gz);
    p.x = u.gx * TILE;
    p.z = u.gz * TILE;
    p.y = DECK_Y[t.deck];
    return true;
  }
  if (u.id === 'bunk') return sleep(run);
  if (u.id === 'bench') { push(run, { type: 'open', what: 'craft' }); return true; }
  return useFixture(run, u);
}
