// A gale on what you raised: kites and awnings tear.
import { roll } from '../world/dice.js';
import { push, note } from '../run/events.js';

const TEAR_PER_HOUR = 0.16;

/** Tear what a gale can tear on one tile. */
export function tearInGale(run, gx, gz, tile, hours) {
  if (run.weather.now !== 'gale' || run.weather.wind < 15) return;
  if (tile.fixture === 'kite' && roll(run) < TEAR_PER_HOUR * hours) {
    tile.fixture = null;
    lost(run, 'kite', gx, gz);
  }
  if (tile.roof === 'awning' && roll(run) < TEAR_PER_HOUR * hours) {
    tile.roof = false;
    lost(run, 'awning', gx, gz);
  }
}

function lost(run, piece, gx, gz) {
  push(run, { type: 'broke', piece, gx, gz, by: 'the gale' });
  push(run, { type: 'warn', text: 'The gale has torn your ' + piece + ' away' });
  note(run, 'The gale took the ' + piece + '.');
}
