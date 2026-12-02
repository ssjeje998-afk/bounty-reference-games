// Page four: better tools for the day's work, traps for the night, and peat to bank the fire.

export function toolAndTrapRecipes() {
  return TOOLS_AND_TRAPS;
}

const TOOLS_AND_TRAPS = [
  { key: 'axe', name: 'FLINT AXE', short: 'AXE', vs: 'CHOPS FASTER', ink: '#ffd08a', makes: 'axe', cost: { wood: 2, flint: 2 }, answers: 'In hand: every chop takes half the time.' },
  { key: 'pick', name: 'FLINT PICK', short: 'PICK', vs: '+QUARTZ', ink: '#d6f0ff', makes: 'pick', cost: { wood: 1, flint: 3 }, answers: 'In hand: flint stones also give quartz.' },
  { key: 'longSpear', name: 'LONG SPEAR', short: 'LONG SPEAR', vs: 'REACH 3.7 m', ink: '#f6f1e4', makes: 'longSpear', cost: { wood: 3, flint: 1, rope: 1 }, answers: 'A spear that reaches a metre further into the dark.' },
  { key: 'rattle', name: 'BONE RATTLE', short: 'RATTLE', vs: 'vs DUSKFLOCK', ink: '#b8c0e0', makes: 'rattle', cost: { bone: 1, feather: 1 }, answers: 'In hand, [SPACE]: scatters the flock, startles thieves.' },
  { builds: 'snareline', short: 'SNARE LINE', vs: 'vs THE PACK', ink: '#7dffd0' },
  { builds: 'deadfall', short: 'DEADFALL', vs: 'vs RUNNER', ink: '#7dffd0' },
  { builds: 'smokehouse', short: 'SMOKEHOUSE', vs: 'vs THIEVES', ink: '#ffb347' },
  { builds: 'smudgepot', short: 'SMUDGE POT', vs: 'vs FLIERS', ink: '#a9d0ff' },
  { key: 'peatOnTheFire', name: 'PEAT ON THE FIRE', short: 'BANK FIRE', vs: 'FIRE +45 s', ink: '#ffb347', fuels: 45, atFire: true, cost: { peat: 2 }, answers: 'On the fire: 45 s of light without spending wood.' },
];
