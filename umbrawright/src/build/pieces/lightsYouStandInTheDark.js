// Lights. Each is a second circle of safe ground, and each has a weakness of its own: an open flame feeds the
// lampeaters, a mirror or a lens only shines while the fire can see it, a tallow lamp is small.
// `lightRadius` is metres of safe ground; `needsFirelight` means it bounces the fire and burns nothing;
// `bright` means its light is as strong at the edge as at the middle (the dimwalker cannot stand in it).

export function lightPieces() {
  return LIGHTS;
}

const LIGHTS = {
  lantern: {
    name: 'LANTERN POST', cost: { wood: 3, flint: 1 }, strength: 50, lightRadius: 4.2, height: 2.2, blocksWalking: false, openFlame: true,
    does: 'A second light: closes a shadow lane.',
  },
  glasslantern: {
    name: 'GLASS LANTERN', cost: { wood: 2, flint: 3 }, strength: 40, lightRadius: 3.4, height: 1.3, blocksWalking: false, bright: true,
    does: 'A shut light: lampeaters cannot eat it.',
  },
  mirror: {
    name: 'MIRROR POST', cost: { wood: 2, flint: 2 }, strength: 40, lightRadius: 3.0, height: 2.0, blocksWalking: false, needsFirelight: true,
    does: 'Bounces firelight into a lane. No fuel.',
  },
  lenspost: {
    name: 'LENS POST', cost: { wood: 2, quartz: 1 }, strength: 40, lightRadius: 4.4, height: 2.0, blocksWalking: false, needsFirelight: true, bright: true,
    does: 'Firelight through quartz: bright to its edge.',
  },
  brazier: {
    name: 'PITCH BRAZIER', cost: { wood: 2, clay: 2, pitch: 1 }, strength: 70, lightRadius: 5.0, height: 1.0, blocksWalking: false, openFlame: true, warms: 3, turnsTheMireback: true,
    does: 'Burns in rain, warms you. Moths love it.',
  },
  tallowlamp: {
    name: 'TALLOW LAMP', cost: { tallow: 1, clay: 1 }, strength: 20, lightRadius: 2.3, height: 0.4, blocksWalking: false,
    does: 'A small light for a woodpile or a roof.',
  },
};
