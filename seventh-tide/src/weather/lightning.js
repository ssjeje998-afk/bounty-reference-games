// Lightning: in a squall it falls on the tallest thing you built, unless a storm rod stands near to take it.
import { allTiles, TILE, DECK_Y } from '../build/grid.js';
import { fixtureNear } from '../build/fixtureNear.js';
import { damageTile } from '../build/damage.js';
import { hurt } from '../body/health.js';
import { roll } from '../world/dice.js';
import { push, warn } from '../run/events.js';

const ROD_REACH = 10;
const WARNING = 1.2;
const TALL = { lamppost: 1.5, kite: 3, stormrod: 3.5, bell: 1.2, horn: 1 };

/** The tallest standing tile, or null. */
export function tallest(run) {
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    if (!tile.deck) continue;
    const h = DECK_Y[tile.deck] + (TALL[tile.fixture] || 0) + (tile.roof ? 0.8 : 0) + (gx === 0 && gz === 0 ? 2.6 : 0);
    if (!best || h > best.h) best = { gx, gz, h };
  }
  return best;
}

/** Advance the storm: a bolt is announced at a spot (run.bolt), then falls. */
export function stepLightning(run, dt, hours) {
  if (run.bolt) { fall(run, dt); return; }
  if (run.weather.now !== 'squall' || run.t < 24) { run.boltIn = 0.5; return; }
  run.boltIn -= hours;
  if (run.boltIn > 0) return;
  run.boltIn = 1.3 + roll(run) * 1.5;
  const t = tallest(run);
  if (!t) return;
  const rod = fixtureNear(run, 'stormrod', ROD_REACH, t.gx * TILE, t.gz * TILE);
  const at = rod || t;
  run.bolt = { x: at.gx * TILE, z: at.gz * TILE, gx: at.gx, gz: at.gz, rod: !!rod, t: 0, dur: WARNING };
  if (!rod) warn(run, 'bolt', 'Lightning is feeling for your tallest deck', 2);
}

function fall(run, dt) {
  const b = run.bolt;
  b.t += dt;
  if (b.t < b.dur) return;
  run.bolt = null;
  push(run, { type: 'lightning', x: b.x, z: b.z, rod: b.rod });
  if (b.rod) return;
  damageTile(run, b.gx, b.gz, 24, 'lightning');
  if (Math.hypot(run.player.x - b.x, run.player.z - b.z) < 1.6) hurt(run, 16, 'lightning');
}
