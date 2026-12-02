// Page five: parts that bigger things are built from, and clothing that is worn from then on.
// `count` is how many one making gives; `atFire` means you must stand at a lit fire to make it.

import { BUILDABLE_PIECES } from '../../build/buildablePieces.js';

export function partAndClothingRecipes() {
  return PARTS_AND_CLOTHES;
}

/** Counted from the pieces themselves, so the rope card cannot say more than is true. */
const PIECES_THAT_NEED_ROPE = Object.values(BUILDABLE_PIECES).filter((piece) => piece.cost.rope).length;

const PARTS_AND_CLOTHES = [
  { key: 'rope', name: 'ROPE', short: 'ROPE', vs: `FOR ${PIECES_THAT_NEED_ROPE} PIECES`, ink: '#e3d3b0', makes: 'rope', cost: { fiber: 3 }, answers: 'Twisted fiber: gates, palisades, trap lines, platform.' },
  { key: 'charcoal', name: 'CHARCOAL', short: 'CHARCOAL', vs: 'FOR PITCH', ink: '#e3d3b0', makes: 'charcoal', count: 2, atFire: true, cost: { wood: 1 }, answers: 'A log charred at the fire: two lumps.' },
  { key: 'pitch', name: 'PITCH', short: 'PITCH', vs: 'FOR BRAZIER', ink: '#e3d3b0', makes: 'pitch', atFire: true, cost: { resin: 1, charcoal: 1 }, answers: 'Resin boiled black: burns in rain, sheds water.' },
  { key: 'tallow', name: 'TALLOW', short: 'TALLOW', vs: 'FOR LAMPS', ink: '#e3d3b0', makes: 'tallow', count: 2, atFire: true, cost: { rawMeat: 1 }, answers: 'Fat rendered at the fire: lamp fuel and salve.' },
  { key: 'brick', name: 'BRICKS', short: 'BRICKS', vs: 'FOR HEARTH', ink: '#e3d3b0', makes: 'brick', count: 3, atFire: true, cost: { clay: 3 }, answers: 'Clay baked hard: three bricks ring the fire.' },
  { key: 'furCloak', name: 'FUR CLOAK', short: 'FUR CLOAK', vs: 'vs HOARBREATH', ink: '#bfe6ff', makes: 'furCloak', cost: { hide: 2, rope: 1 }, answers: 'Worn: you lose warmth half as fast; frost breath fails.' },
  { key: 'reedCape', name: 'REED CAPE', short: 'REED CAPE', vs: 'vs RAIN CHILL', ink: '#9fc4ff', makes: 'reedCape', cost: { fiber: 6, pitch: 1 }, answers: 'Worn: rain no longer chills you.' },
  { key: 'hideBoots', name: 'HIDE BOOTS', short: 'BOOTS', vs: 'WALK FASTER', ink: '#e3d3b0', makes: 'hideBoots', cost: { hide: 1, fiber: 2 }, answers: 'Worn: you walk 14% faster.' },
  { key: 'poultice', name: 'POULTICE', short: 'POULTICE', vs: '+28 HEALTH', ink: '#bfe08a', makes: 'poultice', cost: { herbs: 2, fiber: 1 }, answers: 'Medicine: select it and press Q for +28 health.' },
];
