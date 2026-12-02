// Is what answers a beast standing or carried, and what is it, in a few words.
import { supply } from '../craft/supplies.js';
import { slingShotItem } from '../combat/slingShot.js';
import { spearHeld, SPEARS } from '../combat/spears.js';
import { hourText, DAWN } from './nightClock.js';

/** A longshank is gone by five in the morning; until then it waits for the lamps to fail. */
const SHANKS_LEAVE = 29;

const ground = (run, ...ids) => Object.values(run.tiles).filter((t) => ids.includes(t.ground)).length;
const standing = (run, id) => Object.values(run.tiles).filter((t) => t.fixture === id).length;
const burning = (run) => Object.values(run.tiles).some((t) => (t.fixture === 'brazier' || t.fixture === 'stove') && t.fuel > 0);
const brand = (run) => run.gear.brand && run.player.brandFuel > 0;
const sling = (run) => run.gear.sling && slingShotItem(run) !== null;
const yes = (why, word) => ({ ready: true, why, word, breaks: null });
const no = (why, word) => ({ ready: false, why, word, breaks: null });

/** The first answer that stands or is carried: offers are [there, why, word]. */
function pick(...offers) {
  const found = offers.find(([ok]) => ok);
  return found ? yes(found[1], found[2]) : null;
}

const spikes = (run) => [ground(run, 'spikes'), 'spikes x' + ground(run, 'spikes'), 'spikes'];

const ANSWERS = {
  longshank(run, { light, lamp, now, hour }) {
    if (light.burnsTill >= SHANKS_LEAVE) return yes(light.burnsTill >= DAWN ? 'Light till dawn' : 'Light till ' + hourText(light.burnsTill), 'lamp');
    if (Math.max(now, hour) + lamp.hours >= SHANKS_LEAVE) return yes('your lamp, ' + Math.floor(lamp.hours) + ' h', 'lamp');
    return { ...no('dark after ' + hourText(Math.max(18, light.burnsTill)), 'dark'), breaks: light.burnsTill };
  },
  brinehound(run) {
    const nets = ground(run, 'netfence', 'gate');
    return pick([nets, (ground(run, 'netfence') ? 'net fence x' : 'net gate x') + nets, 'net'], [brand(run), 'firebrand', 'fire'], [burning(run), 'a fire burning', 'fire']) || no('no net, no fire', 'net');
  },
  rakecrab: (run) => pick(spikes(run)) || no('no spikes', 'spikes'),
  ropefish: (run) => pick([run.gear.gaff, 'gaff', 'gaff'], [brand(run), 'firebrand', 'fire'], [supply(run, 'firepot'), 'fire pot', 'fire'], [run.gear.eelboots, 'eel boots', 'boots']) || no('no gaff, no fire', 'gaff'),
  falselamp: (run) => pick([run.gear.harpoon, 'harpoon', 'harpoon'], [sling(run), 'sling', 'sling']) || no('no harpoon, no sling', 'harpoon'),
  tidebell: (run) => pick([supply(run, 'decoy'), 'decoy x' + supply(run, 'decoy'), 'decoy'], [sling(run), 'sling', 'sling']) || no('no decoy, no sling', 'decoy'),
  hermit: (run) => pick(spikes(run)) || yes('three blows of a spear', 'blows'),
  moonmoth: (run) => pick([supply(run, 'smokepot'), 'smoke pot x' + supply(run, 'smokepot'), 'smoke']) || no('no smoke pot', 'smoke'),
  keener: (run) => pick([standing(run, 'horn'), 'horn', 'horn'], [sling(run), 'sling', 'sling']) || no('no horn, no sling', 'horn'),
  fogwalker: (run) => pick([standing(run, 'horn'), 'horn', 'horn'], [burning(run), 'a fire burning', 'fire']) || no('no horn, no fire', 'horn'),
  undertow: (run) => pick([spearHeld(run) !== 'wood', SPEARS[spearHeld(run)].name.toLowerCase(), 'spear']) || no('only a wooden spear', 'spear'),
};

/**
 * { ready, why, word, breaks } for a kind: word is the answer in one word (the one that is there, or the one that is
 * missing; 'dark' when the fault is the Light going out, and then breaks is the hour it does).
 * ctx: { light, lamp, now, hour } from the bill.
 */
export const answerFor = (run, kind, ctx) => (ANSWERS[kind] ? ANSWERS[kind](run, ctx) : yes('a spear', 'spear'));
