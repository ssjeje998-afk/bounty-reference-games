// Lamp lines: small lamps strung on deck edges, with a little oil in each string.
import { allTiles, EDGES, TILE, DECK_Y } from './grid.js';

export const LINE_FULL = 22;
export const LINE_FEED = 11;

/** Every lamp line: { gx, gz, edge, tile, x, z, y, fuel }. */
export function lampLines(run) {
  const out = [];
  for (const [gx, gz, tile] of allTiles(run)) {
    if (!tile.line) continue;
    for (const edge of Object.keys(tile.line)) {
      if (tile.edges[edge] !== 'lampline') continue;
      const [dx, dz] = EDGES[edge];
      out.push({ gx, gz, edge, tile, x: gx * TILE + dx, z: gz * TILE + dz, y: DECK_Y[tile.deck] + 1.6, fuel: tile.line[edge] });
    }
  }
  return out;
}

/** Give a new line its first oil. */
export function rigLine(tile, edge) {
  tile.line = tile.line || {};
  tile.line[edge] = LINE_FEED;
}

/** Burn one tile's lines. */
export function burnLines(tile, dark, hours) {
  if (!tile.line || !dark) return;
  for (const edge of Object.keys(tile.line)) {
    if (tile.edges[edge] !== 'lampline') delete tile.line[edge];
    else tile.line[edge] = Math.max(0, tile.line[edge] - hours);
  }
}

/** The line nearest the player that wants oil, or null. */
export function thirstyLine(run) {
  const p = run.player;
  if (!p.onDeck) return null;
  return lampLines(run).find((l) => l.fuel < LINE_FULL - LINE_FEED && Math.hypot(l.x - p.x, l.z - p.z) < 1.6) || null;
}

/** One oil into a line. */
export function oilLine(l) {
  l.tile.line[l.edge] = Math.min(LINE_FULL, l.fuel + LINE_FEED);
}
