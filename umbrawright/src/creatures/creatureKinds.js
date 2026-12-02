// Sixteen creatures, told apart by silhouette, by colour, by the set of their eyes, and above all by what each
// does about light and shadow. Each has its own file in this folder for its behaviour, and its own counter.
// `crossesLight` means light does not burn it; `own` means its file says what it is doing and how long you have.

export function newCreature(kind, x, z, pack = 0) {
  const k = CREATURE_KINDS[kind];
  return { kind, x, z, facing: Math.atan2(-z, -x), health: k.health, state: 'approach', stateFor: 0, cooldown: 1.5, side: pack % 2 === 0 ? 1 : -1, pack, stride: 0, flinch: 0, scorch: 0, stunned: 0, gone: false, homeX: x, homeZ: z, carrying: null, target: null, doing: '', urgent: false };
}

export const CREATURE_KINDS = {
  stilt: {
    name: 'STILT', warnAs: 'STILT', speed: 2.5, health: 42, weight: 1.2, girth: 0.4, eyeHeight: 3.0, eyeColour: 0xffe6a0, ink: '#c9b6ff',
    lungeReach: 3.4, lungeDamage: 16, burnPerSecond: 14,
    habit: 'Tall and thin. Waits at the edge of the light and reaches in when the light shrinks.',
    does: 'WAITS AT THE EDGE, REACHES IN', counter: 'A TORCH TURNS IT', made: 'torch',
  },
  runner: {
    name: 'LANE RUNNER', warnAs: 'PACK', speed: 4.3, health: 16, weight: 0.7, girth: 0.35, eyeHeight: 0.45, eyeColour: 0x7dffd0, ink: '#6ff0cc',
    lungeReach: 2.4, lungeDamage: 7, burnPerSecond: 16,
    habit: 'Low and fast, in threes. Runs down the shadow lanes your walls open.',
    does: 'RUNS THE SHADOW LANES IN THREES', counter: 'A LANTERN LIGHTS ITS LANE', made: 'lantern',
  },
  brunt: {
    name: 'BRUNT', warnAs: 'BRUNT', speed: 1.8, health: 110, weight: 4, girth: 0.9, eyeHeight: 1.5, eyeColour: 0xff5a4a, ink: '#ff8a7a',
    lungeReach: 2.0, lungeDamage: 22, burnPerSecond: 3.5, ramForce: 34,
    habit: 'Heavy. Shoulders through the light to knock down lantern posts, roofs and walls.',
    does: 'WALKS THROUGH LIGHT, BREAKS WALLS', counter: 'SPIKES STOP IT', made: 'spikes',
  },
  pilfer: {
    name: 'PILFER', warnAs: 'PILFER', speed: 4.6, health: 8, weight: 0.5, girth: 0.3, eyeHeight: 0.4, eyeColour: 0x1b1420, ink: '#f0d9a0',
    byDay: true,
    habit: 'Small and quick. Comes by day to steal from the drying rack and strip the bushes.',
    does: 'STEALS YOUR FOOD BY DAY', counter: 'A SNARE CATCHES IT: +MEAT', made: 'snare',
  },
  lampeater: {
    name: 'LAMPEATER', warnAs: 'LAMPEATERS', speed: 3.4, health: 10, weight: 0.4, girth: 0.5, eyeHeight: 1.7, eyeColour: 0xfff0b8, ink: '#ffe9a8',
    crossesLight: true, eatsPerSecond: 0.1,
    habit: 'A swarm of pale moths. Flies into the light to eat a lantern dim or drain your torch.',
    does: 'A SWARM THAT EATS LAMPLIGHT', counter: 'GLASS SHUTS THEM OUT', made: 'glasslantern',
  },
  grubble: {
    name: 'GRUBBLE', warnAs: 'GRUBBLE', speed: 2.3, health: 34, weight: 2, girth: 0.6, eyeHeight: 0.9, eyeColour: 0xffb0c8, ink: '#ffa9c4',
    crossesLight: true, biteDamage: 12, biteReach: 2.3,
    habit: 'Digs under the lit ground and comes up inside the circle, but only in a roof\'s shadow.',
    does: 'DIGS UNDER, RISES IN ROOF SHADE', counter: 'A LAMP AT THE ROOF STOPS IT', made: 'lantern',
  },
  hushwing: {
    name: 'HUSHWING', warnAs: 'HUSHWING', speed: 11, health: 18, weight: 0.8, girth: 0.7, eyeHeight: 2.2, eyeColour: 0xffc04a, ink: '#a9d0ff',
    crossesLight: true, rakeDamage: 9,
    habit: 'Glides straight across the light for one second and rakes you on the way through.',
    does: 'CROSSES THE LIGHT FOR ONE SECOND', counter: 'A ROOF OVER YOU TURNS IT', made: 'roof',
  },
  liewood: {
    name: 'LIEWOOD', warnAs: 'LIEWOOD', speed: 2.0, health: 30, weight: 2.5, girth: 0.6, eyeHeight: 0.7, eyeColour: 0xb8ff6a, ink: '#c9f08a',
    lungeReach: 1.9, lungeDamage: 18, burnPerSecond: 12,
    habit: 'Sits in shadow just past the edge, posing as a pile of logs, and bites the hand that reaches.',
    does: 'POSES AS A LOG PILE IN SHADOW', counter: 'ANY LIGHT ON IT UNMASKS IT', made: 'mirror',
  },
  stockstill: {
    name: 'STOCKSTILL', warnAs: 'STOCKSTILL', speed: 3.3, health: 60, weight: 3, girth: 0.45, eyeHeight: 2.0, eyeColour: 0xe6f0ff, ink: '#d9d9e6',
    crossesLight: true, own: true, strikeDamage: 14,
    habit: 'A standing stone. On lit ground it only moves while you look away; in the dark, always.',
    does: 'MOVES ONLY WHEN UNWATCHED', counter: 'A SCARECROW NEVER LOOKS AWAY', made: 'scarecrow',
  },
  soothound: {
    name: 'SOOTHOUND', warnAs: 'SOOTHOUND', speed: 3.6, health: 24, weight: 1, girth: 0.4, eyeHeight: 0.8, eyeColour: 0xff7a30, ink: '#c9c2d6',
    own: true, lungeReach: 2.3, lungeDamage: 12, burnPerSecond: 14,
    habit: 'Walks up the smoke your fire lays downwind. Inside smoke, light cannot burn it.',
    does: 'WALKS UP YOUR SMOKE DOWNWIND', counter: 'A WINDBREAK CUTS THE PLUME', made: 'wattle',
  },
  tindergrub: {
    name: 'TINDERGRUB', warnAs: 'TINDERGRUB', speed: 2.0, health: 20, weight: 1.2, girth: 0.4, eyeHeight: 0.5, eyeColour: 0xffb050, ink: '#ffd9a0',
    own: true, biteDamage: 8, gnawsPerSecond: 4.5, burnPerSecond: 12,
    habit: 'Nests in built wood the light does not reach, a woodpile first, and eats it hollow.',
    does: 'NESTS IN AN UNLIT WOODPILE', counter: 'A LAMP ON THE PILE BURNS IT OUT', made: 'tallowlamp',
  },
  greasemaw: {
    name: 'GREASEMAW', warnAs: 'GREASEMAW', speed: 3.0, health: 28, weight: 1.6, girth: 0.55, eyeHeight: 0.8, eyeColour: 0xf0ff8a, ink: '#f0b8a0',
    own: true, lungeReach: 3.2, lungeDamage: 5, burnPerSecond: 13,
    habit: 'Smells warm cooked food on your belt and snatches it from three metres out.',
    does: 'SMELLS AND STEALS COOKED FOOD', counter: 'DRIED OR SALT FOOD HAS NO SMELL', made: 'rack',
  },
  mireback: {
    name: 'MIREBACK', warnAs: 'MIREBACK', speed: 1.5, health: 170, weight: 6, girth: 1.1, eyeHeight: 1.6, eyeColour: 0x9fffd8, ink: '#8fd0c0',
    crossesLight: true, own: true, trampleDamage: 14, dousesPerSecond: 5, burnPerSecond: 20,
    habit: 'The biggest. Soaked by rain it cannot burn: it wades across your light and sits on the fire.',
    does: 'CROSSES ONLY IN RAIN, SITS ON FIRE', counter: 'A PITCH BRAZIER TURNS IT', made: 'brazier',
  },
  duskflock: {
    name: 'DUSKFLOCK', warnAs: 'DUSKFLOCK', speed: 7, health: 12, weight: 0.4, girth: 0.9, eyeHeight: 3.2, eyeColour: 0xffffff, ink: '#b8c0e0',
    crossesLight: true, own: true, wheelsFor: 40,
    habit: 'A flock that wheels over the fire and dims the stars. It never hurts you: you see eyes at half the distance.',
    does: 'A FLOCK THAT DIMS THE STARLIGHT', counter: 'A BONE RATTLE SCATTERS IT', made: 'rattle',
  },
  dimwalker: {
    name: 'DIMWALKER', warnAs: 'DIMWALKER', speed: 2.2, health: 26, weight: 1, girth: 0.4, eyeHeight: 2.3, eyeColour: 0xc8b8ff, ink: '#c8b8ff',
    own: true, lungeReach: 2.3, lungeDamage: 12, burnPerSecond: 15,
    habit: 'Only bright light burns it. It walks the dim outer ring of every open flame.',
    does: 'WALKS THE DIM OUTER RING OF LIGHT', counter: 'A LENS POST IS BRIGHT TO THE EDGE', made: 'lenspost',
  },
  hoarbreath: {
    name: 'HOARBREATH', warnAs: 'HOARBREATH', speed: 2.4, health: 36, weight: 1.8, girth: 0.6, eyeHeight: 1.1, eyeColour: 0xbfe6ff, ink: '#bfe6ff',
    own: true, breathReach: 10.5, chillPerSecond: 7.5, breathesFor: 30, burnPerSecond: 12,
    habit: 'Never enters the light. Sits at the edge and breathes frost: your warmth falls at the fire.',
    does: 'BREATHES FROST ACROSS THE LIGHT', counter: 'A FUR CLOAK STOPS THE COLD', made: 'furCloak',
  },
};

export const NIGHT_KINDS = Object.keys(CREATURE_KINDS).filter((kind) => !CREATURE_KINDS[kind].byDay);
export const ALL_KINDS = Object.keys(CREATURE_KINDS);
