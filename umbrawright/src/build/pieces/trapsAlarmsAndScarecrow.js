// Traps and alarms: things that act on a creature that comes near. None of them is a light, so each one only
// buys time, and each one stands where a shadow can fall.

export function trapPieces() {
  return TRAPS;
}

const TRAPS = {
  spikes: {
    name: 'SPIKE FENCE', cost: { wood: 2, flint: 1 }, strength: 90, height: 0.9, blocksWalking: false,
    does: 'Stops the brunt: it backs off hurt.',
  },
  snare: {
    name: 'SNARE', cost: { wood: 1, fiber: 2 }, strength: 20, height: 0.3, blocksWalking: false, snares: { reach: 0.85, uses: 1 },
    does: 'Catches a pilfer; trips a night runner.',
  },
  snareline: {
    name: 'SNARE LINE', cost: { wood: 2, rope: 2 }, strength: 30, halfLength: 1.5, height: 0.3, blocksWalking: false, snares: { reach: 1.7, uses: 3 },
    does: 'Three loops on one rope: trips a whole pack.',
  },
  deadfall: {
    name: 'DEADFALL', cost: { wood: 4, rope: 1 }, strength: 40, height: 1.2, blocksWalking: false, dropsOn: { reach: 1.0, heaviest: 1.3 },
    does: 'A propped log: drops on one small thing.',
  },
  bellline: {
    name: 'BELL LINE', cost: { wood: 1, rope: 1, bone: 1 }, strength: 20, halfLength: 1.5, height: 0.9, blocksWalking: false, rings: 3.2,
    does: 'Bones on a rope: rings at what hides.',
  },
  scarecrow: {
    name: 'SCARECROW', cost: { wood: 2, fiber: 3 }, strength: 30, height: 2.0, blocksWalking: false, watches: 6.5,
    does: 'Never looks away: holds the stockstill.',
  },
};
