// Tools take a whole belt slot each and work only in the hand (the selected slot). `tool` is the rule they
// follow: a torch is carried light, a spear thrusts, a shield throws firelight, an axe chops, a rattle scares.

export function toolThings() {
  return TOOLS;
}

const TOOLS = {
  spear: { name: 'SPEAR', stack: 1, colour: '#e6dcc0', tool: 'spear', reach: 2.8 },
  torch: { name: 'TORCH', stack: 1, colour: '#ffb648', tool: 'torch', lightRadius: 3.3, burnsFor: 55, timer: 'torchSeconds' },
  shield: { name: 'REFLECTOR SHIELD', stack: 1, colour: '#fff0c0', tool: 'shield', throws: 3, pool: 2.3 },
  axe: { name: 'FLINT AXE', stack: 1, colour: '#c9d0e0', icon: 'axe', tool: 'axe', chopsFaster: 2 },
  pick: { name: 'FLINT PICK', stack: 1, colour: '#aab4c8', icon: 'pick', tool: 'pick', findsQuartz: true },
  resinTorch: { name: 'RESIN TORCH', stack: 1, colour: '#ffd070', icon: 'flame', tool: 'torch', lightRadius: 4.3, burnsFor: 120, timer: 'resinSeconds', rainproof: true },
  longSpear: { name: 'LONG SPEAR', stack: 1, colour: '#f0e6d0', icon: 'longspear', tool: 'spear', reach: 3.7 },
  burningGlass: { name: 'BURNING GLASS', stack: 1, colour: '#d6f0ff', icon: 'glass', tool: 'shield', throws: 6, pool: 1.5 },
  rattle: { name: 'BONE RATTLE', stack: 1, colour: '#f0e6d0', icon: 'rattle', tool: 'rattle', heardWithin: 13 },
};
