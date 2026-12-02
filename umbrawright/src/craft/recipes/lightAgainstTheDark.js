// Page two: light you carry, light you stand in the ground, light you bounce, and smoke.

export function lightRecipes() {
  return LIGHT;
}

const LIGHT = [
  { key: 'shield', name: 'REFLECTOR SHIELD', short: 'SHIELD', vs: 'vs LIEWOOD', ink: '#c9f08a', makes: 'shield', cost: { wood: 2, flint: 2 }, answers: 'In hand: throws firelight 3 m ahead of you.' },
  { key: 'burningGlass', name: 'BURNING GLASS', short: 'BURN GLASS', vs: 'LIGHT AT 6 m', ink: '#d6f0ff', makes: 'burningGlass', cost: { wood: 1, quartz: 1 }, answers: 'In hand: a small pool of firelight 6 m ahead.' },
  { key: 'resinTorch', name: 'RESIN TORCH', short: 'PINE TORCH', vs: '120 s IN RAIN', ink: '#ffe6a0', makes: 'resinTorch', cost: { wood: 1, resin: 1, bark: 1 }, answers: 'A wider torch that burns 120 s and ignores rain.' },
  { builds: 'glasslantern', short: 'GLASS LAMP', vs: 'vs LAMPEATER', ink: '#ffe9a8' },
  { builds: 'mirror', short: 'MIRROR', vs: 'vs GRUBBLE', ink: '#ffa9c4' },
  { builds: 'lenspost', short: 'LENS POST', vs: 'vs DIMWALKER', ink: '#c8b8ff' },
  { builds: 'brazier', short: 'BRAZIER', vs: 'vs MIREBACK', ink: '#8fd0c0' },
  { builds: 'tallowlamp', short: 'FAT LAMP', vs: 'vs TINDERGRUB', ink: '#ffd9a0' },
  { key: 'smudge', name: 'SMUDGE OF REEDS', short: 'SMUDGE', vs: 'vs MOTHS', ink: '#ffe9a8', smokes: 30, atFire: true, cost: { fiber: 3 }, answers: 'On the fire: 30 s of smoke takes what flies.' },
];
