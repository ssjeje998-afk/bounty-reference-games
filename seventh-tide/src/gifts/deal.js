// At a good dawn three gifts are laid out, dealt by the seed from those not taken.
import { GIFTS, has } from './table.js';
import { rng, seedOf } from '../world/hash.js';

const LAID_OUT = 3;

/** Lay out the gifts of the dawn after `night`. */
export function offerGifts(run, night) {
  const roll = rng(seedOf('gifts', run.seed * 37 + night));
  const left = GIFTS.filter((g) => !has(run, g.id)).map((g) => g.id);
  const offer = [];
  while (left.length && offer.length < LAID_OUT) offer.push(left.splice(Math.floor(roll() * left.length), 1)[0]);
  run.gifts.offer = offer.length ? offer : null;
  run.gifts.night = night;
}
