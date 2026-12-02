// Supplies: pots and floats made in batches and used up one by one.
/** How many of a supply are left. */
export const supply = (run, id) => run.supplies[id] || 0;

/** Use one up. */
export function useSupply(run, id) {
  if (!supply(run, id)) return false;
  run.supplies[id] -= 1;
  return true;
}
