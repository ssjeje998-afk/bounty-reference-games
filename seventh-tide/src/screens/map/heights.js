// The flats sampled once for the chart.
import { groundAt } from '../../world/terrain.js';

export const N = 190;
export const SPAN = 560;
export const CELL = SPAN / N;
let grid = null;

/** Ground heights on an N by N grid, row by row from the north. */
export function heights() {
  if (grid) return grid;
  grid = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid[j * N + i] = groundAt(((i + 0.5) / N - 0.5) * SPAN, ((j + 0.5) / N - 0.5) * SPAN);
  return grid;
}

/** World metres to grid cell. */
export const cellOf = (v) => Math.max(0, Math.min(N - 1, Math.floor((v / SPAN + 0.5) * N)));
