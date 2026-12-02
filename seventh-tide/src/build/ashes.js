// Ash: what a fire leaves, raked out for salve and garden beds.
const HOURS = 5;
const MOST = 3;

/** A fire that has burned for `hours` more. */
export function settleAsh(tile, hours) {
  tile.burned = (tile.burned || 0) + hours;
  if (tile.burned < HOURS) return;
  tile.burned -= HOURS;
  tile.ash = Math.min(MOST, (tile.ash || 0) + 1);
}
