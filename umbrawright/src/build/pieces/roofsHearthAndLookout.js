// Shelter and the hearth. A roof keeps rain off the fire (and its four posts throw thin shadows); a ring of
// bricks makes the fuel last; a watch platform lets you see eyes further off, on legs that throw shadows too.

export function shelterPieces() {
  return SHELTER;
}

const SHELTER = {
  roof: {
    name: 'ROOF', cost: { wood: 4, fiber: 2 }, strength: 80, shadowPosts: 0.95, height: 2.3, blocksWalking: false, roofs: true,
    does: 'Keeps rain off the fire. Thin post shadows.',
  },
  thatch: {
    name: 'THATCH LEAN-TO', cost: { wood: 2, fiber: 5 }, strength: 50, shadowPosts: 0.8, height: 1.9, blocksWalking: false, roofs: true,
    does: 'A cheap roof of reeds: turns the hushwing.',
  },
  hearthring: {
    name: 'HEARTH RING', cost: { brick: 3 }, strength: 150, height: 0.4, blocksWalking: false, ringsTheFire: true, fuelLasts: 1.3,
    does: 'Bricks round the fire: fuel lasts 30% longer.',
  },
  watchplatform: {
    name: 'WATCH PLATFORM', cost: { wood: 5, rope: 1 }, strength: 90, shadowPosts: 0.7, height: 2.6, blocksWalking: false, seesFurther: 1.5,
    does: 'Eyes are seen half as far again. Post shadows.',
  },
};
