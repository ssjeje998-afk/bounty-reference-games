// The trade-off of the moment: one resource, two needs, and what each choice would do.
import { count } from '../inventory/belt.js';
import { eat } from '../inventory/eat.js';
import { refuelLamp, LAMP_MAX } from '../light/lampFuel.js';
import { feedLight } from '../light/greatLight.js';
import { canCraft, craft } from '../craft/book.js';
import { canRepair, repair, worstTile } from '../build/repair.js';
import { isLampHour } from '../clock/lampHours.js';
import { hourOfDay } from '../clock/dayClock.js';
import { atHand } from '../inventory/store.js';
import { voyageChoice } from './voyageChoice.js';
import { moreChoices } from './choiceMore.js';
import { turnBack } from '../tide/turnBack.js';

const LAST = (n) => (n === 1 ? 'LAST' : 'LAST ' + n);

/** null, or { text, a: { label, effect, do }, b: { label, effect, do } }: the choice that matters most now. */
export function tradeOff(run) {
  if (run.over) return null;
  return voyageChoice(run) || tallowChoice(run) || woodChoice(run) || clamChoice(run) || eelChoice(run) || ironChoice(run) || moreChoices(run) || tideChoice(run);
}

function tallowChoice(run) {
  const n = count(run, 'tallow');
  const p = run.player;
  if (!n || n > 3) return null;
  const evening = hourOfDay(run.t) > 16 || isLampHour(run.t);
  if (p.hunger > 62 || p.lampFuel > 4 || !evening) return null;
  return {
    text: LAST(n) + ' TALLOW',
    a: { label: 'Eat one:', effect: 'fills 22 hunger', do: () => eat(run, 'tallow') },
    b: { label: 'Burn one:', effect: '+3 h of lantern', do: () => p.lampFuel < LAMP_MAX && refuelLamp(run) },
  };
}

function woodChoice(run) {
  const n = atHand(run, 'driftwood');
  const worst = worstTile(run);
  if (!n || n > 4 || !worst || run.light.fuel > 5 || !canRepair(run, worst.gx, worst.gz)) return null;
  return {
    text: LAST(n) + ' DRIFTWOOD',
    a: { label: 'Burn one:', effect: '+1.6 h of the Light', do: () => feedLight(run, 'driftwood') },
    b: { label: 'Mend with it:', effect: '+40 to the worst post', do: () => repair(run, worst.gx, worst.gz) },
  };
}

function clamChoice(run) {
  const n = count(run, 'clam');
  if (n < 3 || run.player.hunger > 66 || !canCraft(run, 'broth')) return null;
  return {
    text: '3 CLAMS',
    a: { label: 'Eat one raw:', effect: 'fills 10 hunger', do: () => eat(run, 'clam') },
    b: { label: 'Boil broth:', effect: '+34 hunger, +30 warmth, 1 driftwood', do: () => craft(run, 'broth') },
  };
}

function eelChoice(run) {
  const n = count(run, 'eel');
  if (!n || !canCraft(run, 'smoked') || run.player.hunger > 70) return null;
  return {
    text: LAST(n) + ' EEL',
    a: { label: 'Eat it raw:', effect: 'fills 18 hunger', do: () => eat(run, 'eel') },
    b: { label: 'Smoke it:', effect: '+40 that keeps, 1 driftwood', do: () => craft(run, 'smoked') },
  };
}

function ironChoice(run) {
  const n = atHand(run, 'iron');
  if (n < 1 || n > 3 || run.gear.harpoon || run.gear.ironspear) return null;
  if (!canCraft(run, 'harpoon') || !canCraft(run, 'ironspear')) return null;
  return {
    text: LAST(n) + ' IRON',
    a: { label: 'Harpoon', effect: 'hauls false lamps out', do: () => craft(run, 'harpoon') },
    b: { label: 'Iron spear', effect: '+55% to every thrust', do: () => craft(run, 'ironspear') },
  };
}

function tideChoice(run) {
  const far = Math.hypot(run.player.x, run.player.z);
  const h = hourOfDay(run.t);
  if (far < 45 || h < 15.5 || h > 20) return null;
  const t = turnBack(run);
  if (t.margin > 40 || t.cut) return null;
  return {
    text: 'THE FLOOD IS TURNING',
    a: { label: 'One more load', effect: Math.max(0, Math.round(t.margin)) + ' s to spare', do: () => false },
    b: { label: 'Walk home', effect: Math.round(t.walkSeconds) + ' s to Hollin', do: () => { run.heading = 'home'; return true; } },
  };
}
