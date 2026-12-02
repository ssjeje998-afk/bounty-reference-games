// Is there a burning fire close enough to warm hands and boil a pot?
import { allTiles, TILE } from '../build/grid.js';

const WIDE = { brazier: 1, stove: 1.5 };

/** True near a fuelled brazier or stove, a fire pot's patch, or beside the Hollin Light's own hearth. */
export function fireNear(run, x, z, reach = 5) {
  if (run.light.fuel > 0 && run.light.hp > 0 && Math.hypot(x, z) < Math.min(reach, 3.4)) return true;
  for (const [gx, gz, tile] of allTiles(run)) {
    const wide = WIDE[tile.fixture];
    if (wide && tile.fuel > 0 && Math.hypot(gx * TILE - x, gz * TILE - z) < reach * wide) return true;
  }
  return run.fires.some((f) => Math.hypot(f.x - x, f.z - z) < 4);
}
