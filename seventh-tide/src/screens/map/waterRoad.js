// The punt's road: how far by pole every navigable cell lies from the mooring, at a given sea level.
import { heights, cellOf, N, CELL } from './heights.js';

export const DRAFT = 0.35;
const FAR = 65535;
const STEP = 5;
const SLANT = 7;
const NEAR_HOME = 16;

/** Cells the boat can start from: its own when it floats, else the water nearest Hollin. */
function starts(g, level, punt) {
  const out = [];
  if (punt && level - g[cellOf(punt.z) * N + cellOf(punt.x)] > DRAFT) out.push(cellOf(punt.z) * N + cellOf(punt.x));
  for (let r = 4; r <= NEAR_HOME && !out.length; r++) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const m = (cellOf(0) + j) * N + cellOf(0) + i;
      if (level - g[m] > DRAFT) out.push(m);
    }
  }
  return out;
}

/** waterRoad(level, punt) -> Uint16Array of pole distance in fifths of a cell (65535 where no boat can go). */
export function waterRoad(level, punt) {
  const g = heights();
  const dist = new Uint16Array(N * N).fill(FAR);
  const rings = [starts(g, level, punt)];
  for (const m of rings[0]) dist[m] = 0;
  for (let d = 0; d < rings.length; d++) {
    for (const m of rings[d] || []) {
      if (dist[m] !== d) continue;
      const x = m % N;
      const y = (m - x) / N;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        if ((!i && !j) || x + i < 0 || y + j < 0 || x + i >= N || y + j >= N) continue;
        const k = (y + j) * N + x + i;
        const to = d + (i && j ? SLANT : STEP);
        if (to >= dist[k] || level - g[k] <= DRAFT) continue;
        dist[k] = to;
        (rings[to] || (rings[to] = [])).push(k);
      }
    }
  }
  return dist;
}

/** Metres by pole to the nearest navigable water beside a place, or null when no water reaches it. */
export function poleMetres(dist, place) {
  const r = Math.ceil((place.r * 1.2) / CELL);
  let best = FAR;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const x = cellOf(place.x) + i;
    const y = cellOf(place.z) + j;
    if (x < 0 || y < 0 || x >= N || y >= N) continue;
    best = Math.min(best, dist[y * N + x]);
  }
  return best === FAR ? null : (best / STEP) * CELL;
}

export const onRoad = (dist, m) => dist[m] !== FAR;
