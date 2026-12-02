// Parts: things made from what you gathered so that bigger things can be built. They live in the pouch.

export function partThings() {
  return PARTS;
}

const PARTS = {
  rope: { name: 'ROPE', stack: 9, pouch: true, colour: '#c9b070', icon: 'coil', use: 'gates, palisades, trap lines, the watch platform' },
  charcoal: { name: 'CHARCOAL', stack: 9, pouch: true, colour: '#4a4452', icon: 'lump', use: 'pitch' },
  pitch: { name: 'PITCH', stack: 9, pouch: true, colour: '#2c2430', icon: 'drop', use: 'the brazier and the rain cape' },
  tallow: { name: 'TALLOW', stack: 9, pouch: true, colour: '#f4e6b0', icon: 'brick', use: 'tallow lamps and salve' },
  brick: { name: 'BRICK', stack: 9, pouch: true, colour: '#b05a3a', icon: 'brick', use: 'the hearth ring' },
};
