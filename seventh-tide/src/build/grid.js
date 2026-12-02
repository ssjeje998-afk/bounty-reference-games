// The building grid: two-metre tiles round Hollin, and the three deck heights.
export const TILE = 2;
export const GRID_HALF = 12;
export const DECK_Y = [-9, 1.3, 2.4, 3.5];
export const EDGES = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
export const OPPOSITE = { n: 's', e: 'w', s: 'n', w: 'e' };

export const gridOf = (v) => Math.round(v / TILE);
export const keyOf = (gx, gz) => gx + ',' + gz;
export const tileOf = (run, gx, gz) => run.tiles[keyOf(gx, gz)] || null;
export const tileAt = (run, x, z) => tileOf(run, gridOf(x), gridOf(z));

/** A bare tile. */
export const newTile = () => ({ deck: 0, fixture: null, edges: { n: null, e: null, s: null, w: null }, hp: 0, ground: null, roof: false, fuel: 0, stock: 0, cure: 0, lit: false });

/** The tile at a key, made if it was not there. */
export function claimTile(run, gx, gz) {
  const key = keyOf(gx, gz);
  if (!run.tiles[key]) run.tiles[key] = newTile();
  return run.tiles[key];
}

/** Every tile as [gx, gz, tile]. */
export function allTiles(run) {
  return Object.entries(run.tiles).map(([key, tile]) => {
    const [gx, gz] = key.split(',').map(Number);
    return [gx, gz, tile];
  });
}
