// The lamps that burn this instant, gathered once a step so every creature can ask how bright a point is.
import { allTiles, TILE } from '../build/grid.js';
import { lampLines } from '../build/lampLines.js';
import { isLampHour } from '../clock/lampHours.js';
import { giftOf } from '../gifts/table.js';
import { BEACONS } from './beaconPlaces.js';

export const RADIUS = { player: 7, twin: 9, lamppost: 8, brazier: 6, stove: 6.5, light: 14, brand: 4.5, beacon: 12, decoy: 3, lampline: 3.2, fire: 5 };

const cache = new WeakMap();

/** [{ x, z, r, full, kind, eaten }] for every burning lamp; moonmoths on one halve its radius. */
export function lampList(run) {
  const hit = cache.get(run);
  if (hit && hit.tick === run.tick && hit.lit === run.player.lampLit) return hit.list;
  const list = [];
  const add = (x, z, r, kind) => list.push({ x, z, r, full: r, kind, eaten: false });
  const p = run.player;
  if (p.lampLit) add(p.x, p.z, (run.gear.twinlamp ? RADIUS.twin : RADIUS.player) + giftOf(run, 'widelamp'), 'player');
  if (p.tool === 'brand' && p.brandFuel > 0) add(p.x, p.z, RADIUS.brand, 'brand');
  if (run.light.lit) add(0, 0, RADIUS.light, 'light');
  for (const [gx, gz, tile] of allTiles(run)) if (tile.lit) add(gx * TILE, gz * TILE, RADIUS[tile.fixture] || 5, tile.fixture);
  if (run.placed.lampline && isLampHour(run.t)) for (const l of lampLines(run)) if (l.fuel > 0) add(l.x, l.z, RADIUS.lampline, 'lampline');
  for (const f of run.floats) add(f.x, f.z, RADIUS.decoy, 'decoy');
  for (const f of run.fires) add(f.x, f.z, RADIUS.fire, 'fire');
  for (const id of Object.keys(BEACONS)) if (run.beacons[id]) add(BEACONS[id].x, BEACONS[id].z, RADIUS.beacon, 'beacon');
  for (const c of run.creatures) if (c.kind === 'moonmoth' && c.on && c.mode === 'dig') dim(list, c.on);
  cache.set(run, { tick: run.tick, lit: p.lampLit, list });
  return list;
}

/** Halve the lamp the moths are on. */
function dim(list, on) {
  for (const l of list) {
    if (l.eaten || l.kind !== on.kind || Math.hypot(l.x - on.x, l.z - on.z) > 1.6) continue;
    l.r = l.full * 0.5;
    l.eaten = true;
    return;
  }
}
