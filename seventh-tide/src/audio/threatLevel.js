// How close the nearest hunting creature is, 0..1, for the drone and the melody.
/** threatLevel(run) -> 0..1 */
export function threatLevel(run) {
  let k = 0;
  for (const c of run.creatures) {
    if (c.mode === 'idle' || c.mode === 'roam' || c.mode === 'flee' || c.mode === 'dead') continue;
    const d = Math.hypot(c.x - run.player.x, c.z - run.player.z);
    k = Math.max(k, 1 - d / (c.kind === 'undertow' ? 120 : 40));
  }
  return Math.max(0, k);
}
