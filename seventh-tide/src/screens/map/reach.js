// Which ground can still be walked to from Hollin when the sea stands at a given level.
import { heights, cellOf, N } from './heights.js';

const DEEP = 0.8;

/** reach(level) -> Uint8Array: 1 where the bank at Hollin can be walked to without deep water. */
export function reach(level) {
  const g = heights();
  const out = new Uint8Array(N * N);
  const start = cellOf(0) * N + cellOf(0);
  const todo = [start];
  out[start] = 1;
  while (todo.length) {
    const k = todo.pop();
    const x = k % N;
    const y = (k - x) / N;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx;
      const b = y + dy;
      if (a < 0 || b < 0 || a >= N || b >= N) continue;
      const m = b * N + a;
      if (out[m] || level - g[m] > DEEP) continue;
      out[m] = 1;
      todo.push(m);
    }
  }
  return out;
}
