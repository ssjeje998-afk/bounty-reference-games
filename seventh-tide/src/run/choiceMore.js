// More trade-offs: amber, salt, coal, bone and what to wear on your hands.
import { count } from '../inventory/belt.js';
import { atHand } from '../inventory/store.js';
import { canCraft, craft } from '../craft/book.js';
import { worn, wear } from '../inventory/wear.js';
import { feedLight } from '../light/greatLight.js';
import { fixtureNear } from '../build/fixtureNear.js';
import { useFixture } from './fixtureUse.js';
import { isLampHour } from '../clock/lampHours.js';

/** The first of these that applies, or null. */
export function moreChoices(run) {
  return handsChoice(run) || coalChoice(run) || saltChoice(run) || boneChoice(run);
}

function handsChoice(run) {
  const g = run.gear;
  if (!g.gloves || !g.shield) return null;
  const night = isLampHour(run.t);
  if (night === worn(run, 'shield')) return null;
  return {
    text: 'ONE PAIR OF HANDS',
    a: { label: 'Gloves', effect: 'gather a third faster', do: () => wear(run, 'gloves') },
    b: { label: 'Shield', effect: 'half the harm from the front', do: () => wear(run, 'shield') },
  };
}

function coalChoice(run) {
  const n = atHand(run, 'coal');
  const b = fixtureNear(run, 'brazier', 5);
  if (!n || n > 4 || !b || b.tile.fuel > 5 || run.light.fuel > 7 || !isLampHour(run.t)) return null;
  if (Math.hypot(run.player.x, run.player.z) > 4.5) return null;
  return {
    text: n === 1 ? 'LAST COAL' : 'LAST ' + n + ' COAL',
    a: { label: 'Stoke the brazier', effect: '+4 h of warmth', do: () => useFixture(run, { id: 'brazier', gx: b.gx, gz: b.gz }) },
    b: { label: 'Feed the Light', effect: '+2.4 h of the Light', do: () => feedLight(run, 'coal') },
  };
}

function saltChoice(run) {
  if (atHand(run, 'salt') !== 1 || !canCraft(run, 'saltfish') || !canCraft(run, 'eggpan')) return null;
  return {
    text: 'LAST SALT',
    a: { label: 'Salt the eel', effect: '+32 hunger that keeps', do: () => craft(run, 'saltfish') },
    b: { label: 'Fry the eggs', effect: '+36 hunger and full strength now', do: () => craft(run, 'eggpan') },
  };
}

function boneChoice(run) {
  if (run.gear.gaff || run.placed.horn || count(run, 'bone') < 1 || atHand(run, 'bone') > 2 || !canCraft(run, 'gaff')) return null;
  return {
    text: 'A LITTLE BONE',
    a: { label: 'Gaff', effect: 'tears ropefish off', do: () => craft(run, 'gaff') },
    b: { label: 'Keep it', effect: 'two make a fog horn', do: () => false },
  };
}
