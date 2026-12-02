// The run's own dice: a state kept in the run, so a saved game rolls on exactly where it stopped.
/** roll(run) -> 0..1 from the run's stream. */
export function roll(run) {
  run.dice = (run.dice + 0x6d2b79f5) | 0;
  let a = run.dice;
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a;
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

/** A number between a and b. */
export const between = (run, a, b) => a + (b - a) * roll(run);

/** A fresh id. */
export const newId = (run) => (run.nextId += 1);
