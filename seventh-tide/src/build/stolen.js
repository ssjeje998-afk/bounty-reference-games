// Fixtures that walk: lifting one off its tile, and putting it back where it stood.
import { allTiles, tileOf, TILE } from './grid.js';
import { pieceById } from './catalog.js';
import { dropAt } from '../gather/pickups.js';
import { push, note } from '../run/events.js';

/** The nearest fixture to a point: { gx, gz, d } or null. */
export function nearestFixtureTo(run, x, z, reach = 60) {
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    if (!tile.fixture) continue;
    const d = Math.hypot(gx * TILE - x, gz * TILE - z);
    if (d < reach && (!best || d < best.d)) best = { gx, gz, d };
  }
  return best;
}

/** Take a fixture off its tile: { piece, name, gx, gz, fuel, stock }. */
export function liftFixture(run, gx, gz) {
  const tile = tileOf(run, gx, gz);
  const s = { piece: tile.fixture, name: pieceById[tile.fixture].name.toLowerCase(), gx, gz, fuel: tile.fuel, stock: tile.stock };
  Object.assign(tile, { fixture: null, fuel: 0, stock: 0, lit: false });
  run.stats.night.lost += 1;
  note(run, 'A hermit took the ' + s.name + '.');
  return s;
}

/** Give it back: on its own tile if that is free, else as half of what it was made of. */
export function returnFixture(run, s, x, z) {
  const tile = tileOf(run, s.gx, s.gz);
  if (tile && tile.deck && !tile.fixture) Object.assign(tile, { fixture: s.piece, fuel: s.fuel, stock: s.stock });
  else for (const [item, n] of Object.entries(pieceById[s.piece].needs)) dropAt(run, item, Math.ceil(n / 2), x, z);
  note(run, 'Got the ' + s.name + ' back.');
  push(run, { type: 'returned', piece: s.piece, gx: s.gx, gz: s.gz, x, z });
}
