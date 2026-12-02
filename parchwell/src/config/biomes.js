export const BIOMES = {
  oasis_heart: {
    id: 'oasis_heart',
    name: 'Oasis Heart',
    minRadius: 0,
    maxRadius: 14.5,
    sandColor: '#d8b77c',
    rockColor: '#9c6340',
    heatMod: -4,
    resources: ['reeds', 'dates'],
    desc: 'Fertile palm ring encircling the Parchwell turquoise spring.',
  },
  salt_flats: {
    id: 'salt_flats',
    name: 'Salt Flats',
    minRadius: 14.5,
    maxRadius: 48,
    angleMin: -Math.PI * 0.25,
    angleMax: Math.PI * 0.35,
    sandColor: '#eadbc0',
    rockColor: '#b58d6b',
    heatMod: 3,
    resources: ['salt', 'flint'],
    desc: 'Blinding crusted basin rich in Brine Salt and chert nodules.',
  },
  obsidian_ridge: {
    id: 'obsidian_ridge',
    name: 'Obsidian Ridge',
    minRadius: 22,
    maxRadius: 48,
    angleMin: Math.PI * 0.35,
    angleMax: Math.PI * 0.9,
    sandColor: '#9b6447',
    rockColor: '#3a3242',
    heatMod: 2,
    resources: ['obsidian', 'copper', 'flint'],
    desc: 'Dark volcanic rim jutting over the northern canyon wall.',
  },
  sunken_aqueduct: {
    id: 'sunken_aqueduct',
    name: 'Sunken Aqueduct',
    minRadius: 14.5,
    maxRadius: 48,
    angleMin: -Math.PI * 0.85,
    angleMax: -Math.PI * 0.25,
    sandColor: '#c99c68',
    rockColor: '#7c4128',
    heatMod: 0,
    resources: ['copper', 'reeds', 'dates'],
    desc: 'Ancient terracotta sluice ruins holding buried copper pipes.',
  },
  sunglass_quarry: {
    id: 'sunglass_quarry',
    name: 'Sun-Glass Quarry',
    minRadius: 14.5,
    maxRadius: 48,
    angleMin: Math.PI * 0.9,
    angleMax: Math.PI * 1.15,
    sandColor: '#e8c589',
    rockColor: '#c96d44',
    heatMod: 4,
    resources: ['sunglass', 'flint'],
    desc: 'Lightning-fused fulgurite trenches glittering under noon heat.',
  },
};

export function getBiomeDef(id) {
  return BIOMES[id] || BIOMES.oasis_heart;
}

export function sampleBiomeAt(x, z) {
  const dist = Math.hypot(x, z);
  if (dist <= BIOMES.oasis_heart.maxRadius) return BIOMES.oasis_heart;
  const angle = Math.atan2(z, x);
  if (angle >= -Math.PI * 0.25 && angle < Math.PI * 0.35) return BIOMES.salt_flats;
  if (angle >= Math.PI * 0.35 && angle < Math.PI * 0.82) return BIOMES.obsidian_ridge;
  if (angle >= -Math.PI * 0.85 && angle < -Math.PI * 0.25) return BIOMES.sunken_aqueduct;
  return BIOMES.sunglass_quarry;
}
