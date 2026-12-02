// Page one of the craft strip: what a first camp needs. `short` and `vs` are the two lines on the card (the
// thing, and the danger it answers); `builds` names a piece in build/pieces, whose cost and words are used.

export function campBasicRecipes() {
  return CAMP_BASICS;
}

const CAMP_BASICS = [
  { key: 'torch', name: 'TORCH', short: 'TORCH', vs: 'vs STILT', ink: '#ffe6a0', makes: 'torch', cost: { wood: 1, fiber: 1 }, answers: 'Carries 3 m of safe light for 55 s.' },
  { key: 'spear', name: 'SPEAR', short: 'SPEAR', vs: 'vs LUNGES', ink: '#f6f1e4', makes: 'spear', cost: { wood: 2, flint: 1 }, answers: 'Breaks a lunge. Lands more fish.' },
  { builds: 'wall', short: 'WALL', vs: 'vs CLAWS', ink: '#f6f1e4' },
  { builds: 'lantern', short: 'LANTERN', vs: 'vs THE PACK', ink: '#7dffd0' },
  { builds: 'spikes', short: 'SPIKES', vs: 'vs BRUNT', ink: '#ff8a7a' },
  { builds: 'roof', short: 'ROOF', vs: 'vs RAIN', ink: '#9fc4ff' },
  { builds: 'rack', short: 'RACK', vs: 'vs HUNGER', ink: '#ffb347' },
  { builds: 'snare', short: 'SNARE', vs: 'vs PILFER', ink: '#f0d9a0' },
  { builds: 'woodpile', short: 'WOODPILE', vs: 'FUEL STORE', ink: '#ffb347' },
];
