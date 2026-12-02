// The night voyage: on the late evenings the flood is a road, and staying to defend is the other choice.
import { dayOf, hourOfDay } from '../clock/dayClock.js';
import { BEACONS, beaconCost } from '../light/beaconPlaces.js';
import { hasAll } from '../inventory/belt.js';
import { boardPunt, puntInReach, underPunt } from '../punt/board.js';
import { nightCounts } from '../creatures/nightPlan.js';

/** Offered from dusk on days four to six, beside a floating punt, with the fuel for a beacon on the belt. */
export function voyageChoice(run) {
  const day = dayOf(run.t);
  const h = hourOfDay(run.t);
  if (day < 4 || day > 6 || (h < 18 && h > 4) || !run.punt || run.punt.aboard) return null;
  if (!puntInReach(run) || underPunt(run) < 0.4 || !hasAll(run, beaconCost(run))) return null;
  const dark = Object.values(BEACONS).find((b) => !run.beacons[b.id]);
  if (!dark) return null;
  const n = nightCounts(run, day);
  return {
    text: 'THE FLOOD IS A ROAD',
    a: { label: 'Pole out:', effect: 'light the ' + dark.name + ' tonight', do: () => boardPunt(run) },
    b: { label: 'Stay:', effect: (n.brinehound || 0) + ' hounds and ' + (n.rakecrab || 0) + ' crabs want your deck', do: () => false },
  };
}
