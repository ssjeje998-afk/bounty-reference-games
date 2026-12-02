// What the land gives. Wood, flint and fiber ride on the belt; the small things (a lump of resin, a strip of
// bark, a handful of clay) go in the pouch, which holds a few of each and takes no belt slot. Each line says
// where it is found and what it is for.

export function gatheredThings() {
  return GATHERED;
}

const GATHERED = {
  wood: { name: 'WOOD', stack: 12, colour: '#b9834a', from: 'pines, anywhere in the wood', use: 'fuel, walls and tools' },
  flint: { name: 'FLINT', stack: 8, colour: '#8f97a8', from: 'stones on the flint scree', use: 'lights the fire, tips and lamp panes' },
  fiber: { name: 'FIBER', stack: 10, colour: '#9fb35a', from: 'reeds by the stream', use: 'lashings, rope and thatch' },
  resin: { name: 'RESIN', stack: 9, pouch: true, colour: '#e0a030', icon: 'drop', from: 'every pine you fell', use: 'resin torches and pitch' },
  bark: { name: 'BIRCH BARK', stack: 9, pouch: true, colour: '#e9e2d0', icon: 'sheet', from: 'birches in the birch grove', use: 'torch wrap and salve' },
  clay: { name: 'CLAY', stack: 9, pouch: true, colour: '#b0704a', icon: 'lump', from: 'clay banks in the peat bog', use: 'bricks, lamps and pots' },
  peat: { name: 'PEAT', stack: 9, pouch: true, colour: '#6a5038', icon: 'brick', from: 'cuttings in the peat bog', use: 'slow fuel and smudge pots' },
  herbs: { name: 'HERBS', stack: 9, pouch: true, colour: '#6fc27a', icon: 'leaf', from: 'the herb meadow', use: 'poultice, tonic, tea and stew' },
  quartz: { name: 'QUARTZ', stack: 6, pouch: true, colour: '#d6f0ff', icon: 'gem', from: 'veins on the ash flat, or a pick on flint stones', use: 'lenses that throw firelight far' },
  salt: { name: 'SALT', stack: 9, pouch: true, colour: '#f4f4f0', icon: 'pile', from: 'salt licks on the ash flat', use: 'keeps fish with no rack and no smell' },
  feather: { name: 'FEATHER', stack: 6, pouch: true, colour: '#a9d0ff', icon: 'leaf', from: 'a hushwing or a flock you turned', use: 'the bone rattle' },
  hide: { name: 'HIDE', stack: 6, pouch: true, colour: '#a8744a', icon: 'sheet', from: 'a brunt on your spikes, a pilfer in a snare', use: 'fur cloak and boots' },
  bone: { name: 'BONE', stack: 6, pouch: true, colour: '#f0e6d0', icon: 'bone', from: 'what the light or a trap took', use: 'rattle, bell line and broth' },
};
