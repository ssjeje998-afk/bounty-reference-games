// Using what you built: refuel a lamp, feed a fire, hang eels, empty a trap, blow the horn.
import { tileOf, TILE } from '../build/grid.js';
import { CURE_HOURS } from '../build/stepTiles.js';
import { catches, catchItem } from '../build/traps.js';
import { add, count, take } from '../inventory/belt.js';
import { atHand, spendAtHand } from '../inventory/store.js';
import { itemName } from '../inventory/items.js';
import { blowHorn, hornReady } from './hornBlast.js';
import { push } from './events.js';
import { tally } from '../score/nightStats.js';

const LAMP_FULL = 14;
const FULL = { brazier: 12, stove: 16 };
const FIRE_FEED = { driftwood: 2, coal: 4 };

/** What on a tile answers the use key: its fixture, or a trap on its ground. */
export const usableOn = (tile) => tile.fixture || (catches(tile.ground) ? tile.ground : null);

const fireFuel = (run) => (atHand(run, 'coal') ? 'coal' : atHand(run, 'driftwood') ? 'driftwood' : null);
const hours = (tile) => tile.fuel.toFixed(0) + ' h left';

/** { verb, label } for a fixture or trap, or null when it has nothing to offer. */
export function fixtureVerb(run, id, tile) {
  if (catches(id)) return tile.stock > 0 ? { verb: 'Empty', label: tile.stock + ' ' + itemName(catchItem(tile)).toLowerCase() } : null;
  if (id === 'lamppost') return tile.fuel < LAMP_FULL - 3 ? { verb: atHand(run, 'tallow') ? 'Refill' : 'No tallow for', label: 'lamp post, ' + hours(tile) } : null;
  if (id === 'brazier' || id === 'stove') return fireVerb(run, id, tile);
  if (id === 'smokerack') return rackVerb(run, tile);
  if (id === 'saltrack') return tile.stock > 0 ? { verb: 'Scrape', label: tile.stock + ' salt' } : null;
  if (id === 'horn') return hornReady(run, tile) ? { verb: 'Blow', label: 'the horn' } : null;
  if (id === 'chest') return { verb: 'Open', label: 'the chest' };
  if (id === 'bunk') return { verb: 'Sleep', label: 'in the bunk' };
  if (id === 'bench') return { verb: 'Work', label: 'at the bench' };
  return null;
}

function fireVerb(run, id, tile) {
  if (tile.fuel < FULL[id] - 2 && fireFuel(run)) return { verb: 'Stoke', label: id + ', ' + hours(tile) };
  if (tile.ash > 0) return { verb: 'Rake out', label: tile.ash + ' ash' };
  return tile.fuel < 3 ? { verb: 'No fuel for', label: id + ', ' + hours(tile) } : null;
}

function rackVerb(run, tile) {
  if (tile.stock > 0 && tile.cure >= CURE_HOURS) return { verb: 'Take', label: tile.stock + ' smoked eel' };
  if (count(run, 'eel') > 0 && tile.stock < 4) return { verb: 'Hang', label: 'eels to smoke' };
  return tile.stock > 0 ? { verb: 'Smoking', label: Math.ceil(CURE_HOURS - tile.cure) + ' h to go' } : null;
}

/** Use a fixture once. */
export function useFixture(run, u) {
  const tile = tileOf(run, u.gx, u.gz);
  if (!tile) return false;
  if (u.id === 'lamppost') return feedTile(run, tile, 'tallow', 4, LAMP_FULL);
  if (u.id === 'brazier' || u.id === 'stove') return useFire(run, tile, u);
  if (catches(u.id)) return emptyInto(run, tile, catchItem(tile), u);
  if (u.id === 'saltrack') return emptyInto(run, tile, 'salt', u);
  if (u.id === 'horn') return blowHorn(run, tile, u.gx * TILE, u.gz * TILE);
  if (u.id === 'chest') { push(run, { type: 'open', what: 'store' }); return true; }
  return u.id === 'smokerack' ? useRack(run, tile, u) : false;
}

function useFire(run, tile, u) {
  const f = fireFuel(run);
  if (f && feedTile(run, tile, f, FIRE_FEED[f], FULL[u.id])) return true;
  if (!tile.ash) return false;
  const got = add(run, 'ash', tile.ash);
  tile.ash -= got;
  if (got) push(run, { type: 'pickup', item: 'ash', n: got, x: u.x, y: u.y, z: u.z });
  return got > 0;
}

function useRack(run, tile, u) {
  if (tile.stock > 0 && tile.cure >= CURE_HOURS) return emptyInto(run, tile, 'smoked', u);
  const n = Math.min(count(run, 'eel'), 4 - tile.stock);
  if (n <= 0 || !take(run, 'eel', n)) return false;
  tile.stock += n;
  tile.cure = 0;
  push(run, { type: 'hang', n });
  return true;
}

function feedTile(run, tile, item, worth, full) {
  if (tile.fuel > full - worth * 0.5 || !atHand(run, item)) return false;
  spendAtHand(run, { [item]: 1 });
  tile.fuel = Math.min(full, tile.fuel + worth);
  push(run, { type: 'fuel', n: worth });
  return true;
}

function emptyInto(run, tile, item, u) {
  const got = add(run, item, tile.stock);
  if (!got) return false;
  tile.stock -= got;
  if (!tile.stock) tile.stockItem = null;
  if (item !== 'smoked') tally(run, 'gathered', got);
  push(run, { type: 'pickup', item, n: got, x: u.x, y: u.y, z: u.z });
  return true;
}
