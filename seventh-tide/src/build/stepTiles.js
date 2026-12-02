// Every standing tile, once a step: lamps and braziers burn, racks cure, traps fill, the flood and the gale wear.
import { allTiles, TILE, DECK_Y } from './grid.js';
import { floodWear } from './damage.js';
import { fillTrap, drySalt, catches } from './traps.js';
import { settleAsh } from './ashes.js';
import { burnLines } from './lampLines.js';
import { tearInGale } from './gale.js';
import { waterLevel } from '../tide/tideTable.js';
import { groundAt } from '../world/terrain.js';
import { isLampHour } from '../clock/lampHours.js';
import { weatherNow } from '../weather/stepWeather.js';
import { push } from '../run/events.js';

export const CURE_HOURS = 6;

/** Advance all tiles by `hours`. */
export function stepTiles(run, hours) {
  const level = waterLevel(run);
  const dark = isLampHour(run.t);
  const w = weatherNow(run);
  for (const [gx, gz, tile] of allTiles(run)) {
    const top = tile.deck ? DECK_Y[tile.deck] : groundAt(gx * TILE, gz * TILE);
    if (tile.fixture === 'lamppost') burn(run, tile, dark && level < top + 1.7, hours * w.lampDrain);
    else if (tile.fixture === 'brazier') burn(run, tile, dark && level < top + 0.45, hours * w.fireDrain);
    else if (tile.fixture === 'stove') burn(run, tile, dark && level < top + 0.6, hours * 0.8 * w.fireDrain);
    else if (tile.fixture === 'smokerack' && tile.stock > 0 && tile.cure < CURE_HOURS) tile.cure += hours;
    else if (tile.fixture === 'saltrack') drySalt(run, tile, hours);
    if (tile.lit && tile.fixture !== 'lamppost') settleAsh(tile, hours);
    burnLines(tile, dark, hours);
    if (catches(tile.ground)) fillTrap(tile, level - top, hours);
    floodWear(run, gx, gz, tile, level, hours);
    tearInGale(run, gx, gz, tile, hours);
  }
}

function burn(run, tile, up, hours) {
  const was = tile.lit;
  tile.lit = up && tile.fuel > 0;
  if (tile.lit) tile.fuel = Math.max(0, tile.fuel - hours);
  if (was && !tile.lit && isLampHour(run.t)) push(run, { type: 'warn', text: (tile.fixture === 'lamppost' ? 'A lamp post' : 'A ' + tile.fixture) + ' has gone out' });
}
