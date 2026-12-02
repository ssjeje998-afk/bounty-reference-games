// What a breakwater takes: blows that come from its side of a tile fall on the rock instead.
import { damageTile } from './damage.js';
import { tileOf, TILE } from './grid.js';

/** The breakwater between a tile and the point a blow comes from: { gx, gz } or null. */
export function rockBetween(run, gx, gz, fx, fz) {
  const dx = fx - gx * TILE;
  const dz = fz - gz * TILE;
  const d = Math.hypot(dx, dz) || 1;
  for (let k = 1; k <= 2; k++) {
    for (const turn of [0, 0.5, -0.5]) {
      const a = Math.atan2(dx, dz) + turn;
      const x = gx + Math.round(Math.sin(a) * k);
      const z = gz + Math.round(Math.cos(a) * k);
      const tile = tileOf(run, x, z);
      if (tile && tile.ground === 'breakwater' && k * TILE - 1 < d) return { gx: x, gz: z };
    }
  }
  return null;
}

/** Damage a tile from a creature's side; a breakwater in the way takes half of it instead. */
export function damageFrom(run, c, gx, gz, n) {
  const rock = rockBetween(run, gx, gz, c.x, c.z);
  if (rock) return damageTile(run, rock.gx, rock.gz, n * 0.5, c.kind);
  return damageTile(run, gx, gz, n, c.kind);
}
