// Damage to what you built: a tile loses health, then its pieces come down one by one.
import { giftOf } from '../gifts/table.js';
import { tileOf, DECK_Y } from './grid.js';
import { push, warn, note } from '../run/events.js';

/** Hurt the tile at gx,gz by n. Returns true when something came down. */
export function damageTile(run, gx, gz, n, by) {
  const tile = tileOf(run, gx, gz);
  if (!tile || (!tile.deck && !tile.ground && !tile.fixture)) return false;
  tile.hp -= (tile.pitched ? n * 0.5 : n) * (1 - giftOf(run, 'tarredposts'));
  tile.shook = run.t;
  warn(run, 'tile' + gx + ',' + gz, 'Your ' + (tile.deck ? 'deck' : tile.ground || tile.fixture) + ' is being broken', 1.5);
  if (tile.hp > 0) return false;
  const lost = tile.deck ? 'deck' : tile.ground || tile.fixture;
  push(run, { type: 'broke', piece: lost, gx, gz, by });
  note(run, 'Lost a ' + lost + (by ? ' to a ' + by : '') + '.');
  run.stats.night.lost += 1;
  if (tile.deck) lowerDeck(run, gx, gz, tile);
  else { tile.ground = null; tile.fixture = null; tile.hp = 0; }
  return true;
}

function lowerDeck(run, gx, gz, tile) {
  tile.deck -= 1;
  tile.pitched = false;
  if (tile.deck > 0) { tile.hp = 80; return; }
  tile.hp = 0;
  tile.fixture = null;
  tile.roof = false;
  tile.edges = { n: null, e: null, s: null, w: null };
  if (gx === 0 && gz === 0) { run.light.hp = 0; run.light.lit = false; }
}

/** The sea's own wear: a deck under water loses health by the hour. */
export function floodWear(run, gx, gz, tile, level, hours) {
  if (!tile.deck) return;
  const over = level - DECK_Y[tile.deck];
  if (over > 0.15 && !tile.pitched) damageTile(run, gx, gz, over * 3.2 * hours, 'the sea');
}
