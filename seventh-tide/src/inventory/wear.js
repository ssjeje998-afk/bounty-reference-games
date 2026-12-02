// Clothing: one garment to a slot, so every warm thing is a choice against a useful one.
import { push } from '../run/events.js';

export const SLOTS_WORN = ['head', 'body', 'hands', 'feet'];
export const GARMENTS = {
  mantle: { slot: 'head', effect: 'rain runs off, warmth falls a sixth slower' },
  hood: { slot: 'head', effect: 'fog and frost bite a third as deep' },
  waxcoat: { slot: 'body', effect: 'rain does not reach you, and you walk a little slower' },
  oilskin: { slot: 'body', effect: 'half the cold, a third of the rain' },
  corkvest: { slot: 'body', effect: 'floats you: swimming costs a third, and is half as fast again' },
  plates: { slot: 'body', effect: 'a quarter less damage' },
  gloves: { slot: 'hands', effect: 'gathers a third faster' },
  shield: { slot: 'hands', effect: 'half the damage of anything in front of you' },
  boards: { slot: 'feet', effect: 'siftworms cannot feel you' },
  eelboots: { slot: 'feet', effect: 'wading slows you less, and nothing keeps its grip' },
};

/** The garment in a slot: the chosen one, or while nothing is chosen the first one owned. 'none' means bare. */
export function wornIn(run, slot) {
  const chosen = run.wear[slot];
  if (chosen) return chosen === 'none' ? null : chosen;
  return Object.keys(GARMENTS).find((id) => GARMENTS[id].slot === slot && run.gear[id]) || null;
}

/** Is this garment on? */
export const worn = (run, id) => wornIn(run, GARMENTS[id].slot) === id;

/** Put a garment on. */
export function wear(run, id) {
  const g = GARMENTS[id];
  if (!g || !run.gear[id]) return false;
  run.wear[g.slot] = id;
  push(run, { type: 'wear', id, slot: g.slot });
  return true;
}

/** Take off whatever is in a slot. */
export function takeOff(run, slot) {
  if (!wornIn(run, slot)) return false;
  run.wear[slot] = 'none';
  push(run, { type: 'wear', id: null, slot });
  return true;
}

/** What could go in a slot now. */
export const wardrobe = (run, slot) => Object.keys(GARMENTS).filter((id) => GARMENTS[id].slot === slot && run.gear[id]);
