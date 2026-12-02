// Stores: where food dries, where fuel waits, and a pot that smokes. A store out in the dark is a meal or a
// nest for something, so where you stand it matters as much as having it.

export function storePieces() {
  return STORES;
}

const STORES = {
  rack: {
    name: 'DRYING RACK', cost: { wood: 4, fiber: 2 }, strength: 60, shadowHalfLength: 0.8, height: 1.5, blocksWalking: true, holds: 3,
    does: 'Dries food so it keeps. Casts a shadow.',
  },
  smokehouse: {
    name: 'SMOKEHOUSE', cost: { wood: 6, fiber: 2 }, strength: 110, shadowHalfLength: 0.9, height: 2.0, blocksWalking: true, holds: 3, sealed: true, driesFaster: 2,
    does: 'Dries twice as fast, shut to thieves.',
  },
  woodpile: {
    name: 'WOODPILE', cost: { wood: 4 }, strength: 70, shadowHalfLength: 0.6, height: 1.0, blocksWalking: true,
    does: 'Fuel kept off your belt: burn it for +53 s.',
  },
  smudgepot: {
    name: 'SMUDGE POT', cost: { clay: 2, peat: 2 }, strength: 40, height: 0.5, blocksWalking: false, smokes: 4.5,
    does: 'Peat smoke: nothing flies near it.',
  },
};
