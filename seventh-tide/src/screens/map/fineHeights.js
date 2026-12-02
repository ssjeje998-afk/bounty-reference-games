// The same heights drawn out smooth, four times as fine, for the printed coast lines.
import { heights, N } from './heights.js';

export const M = N * 4;
let fine = null;

/** Heights on an M by M grid, bilinear between the samples. */
export function fineHeights() {
  if (fine) return fine;
  const g = heights();
  fine = new Float32Array(M * M);
  for (let j = 0; j < M; j++) {
    const y = Math.max(0, Math.min(N - 1.001, (j + 0.5) / 4 - 0.5));
    const y0 = Math.floor(y);
    const fy = y - y0;
    for (let i = 0; i < M; i++) {
      const x = Math.max(0, Math.min(N - 1.001, (i + 0.5) / 4 - 0.5));
      const x0 = Math.floor(x);
      const fx = x - x0;
      const a = y0 * N + x0;
      fine[j * M + i] = (g[a] * (1 - fx) + g[a + 1] * fx) * (1 - fy) + (g[a + N] * (1 - fx) + g[a + N + 1] * fx) * fy;
    }
  }
  return fine;
}
