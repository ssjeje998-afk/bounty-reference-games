// Walls. The taller and longer the wall, the wider the shadow lane it opens when it stands in the firelight:
// a low wall opens none, a wattle screen a narrow one, a wall a full one, a palisade the widest of all.
// `shadowHalfLength` is half the length of the edge that blocks light (and feet, and the wind).

export function wallPieces() {
  return WALLS;
}

const WALLS = {
  lowwall: {
    name: 'LOW WALL', cost: { wood: 2 }, strength: 60, halfLength: 1.0, height: 0.8, blocksWalking: true,
    does: 'Stops the pack. Too low to cast a lane.',
  },
  wattle: {
    name: 'WATTLE SCREEN', cost: { wood: 1, fiber: 3 }, strength: 35, shadowHalfLength: 0.7, height: 1.4, blocksWalking: true,
    does: 'A cheap windbreak. Narrow shadow, weak.',
  },
  wall: {
    name: 'WALL', cost: { wood: 3 }, strength: 100, shadowHalfLength: 1.0, height: 1.9, blocksWalking: true,
    does: 'Stops wind and claws. Casts a long shadow.',
  },
  palisade: {
    name: 'PALISADE', cost: { wood: 5, rope: 1 }, strength: 220, shadowHalfLength: 1.5, height: 2.7, blocksWalking: true,
    does: 'Twice a wall: the brunt tires. Widest lane.',
  },
  gate: {
    name: 'GATE', cost: { wood: 3, rope: 1 }, strength: 90, shadowHalfLength: 1.0, height: 1.9, blocksWalking: true, opensForYou: true,
    does: 'A wall you can walk through. They cannot.',
  },
};
