export const WEATHERS = {
  heatwave: {
    id: 'heatwave',
    label: 'HEATWAVE',
    tempOffsetC: 6,
    evaporationMult: 1.75,
    dewYieldMult: 0.7,
    windStrength: 0.35,
    visibility: 0.92,
    skyTop: '#2b6b99',
    skyHorizon: '#f0cc8b',
    fogColor: '#e8c589',
    fogDensity: 0.01,
  },
  sirocco_gale: {
    id: 'sirocco_gale',
    label: 'SIROCCO GALE',
    tempOffsetC: 2,
    evaporationMult: 1.3,
    dewYieldMult: 0.85,
    windStrength: 0.78,
    visibility: 0.82,
    skyTop: '#3a759c',
    skyHorizon: '#e5ba7d',
    fogColor: '#dfc08b',
    fogDensity: 0.012,
  },
  starlight_chill: {
    id: 'starlight_chill',
    label: 'STARLIGHT CHILL',
    tempOffsetC: -8,
    evaporationMult: 0.25,
    dewYieldMult: 1.35,
    windStrength: 0.18,
    visibility: 0.96,
    skyTop: '#131b36',
    skyHorizon: '#23325c',
    fogColor: '#192344',
    fogDensity: 0.011,
  },
  sandstorm: {
    id: 'sandstorm',
    label: 'SANDSTORM',
    tempOffsetC: -6,
    evaporationMult: 0.45,
    dewYieldMult: 0.65,
    windStrength: 0.95,
    visibility: 0.66,
    skyTop: '#111936',
    skyHorizon: '#5c3c34',
    fogColor: '#3f2c2a',
    fogDensity: 0.018,
  },
  copper_eclipse: {
    id: 'copper_eclipse',
    label: 'COPPER ECLIPSE',
    tempOffsetC: -3,
    evaporationMult: 0.55,
    dewYieldMult: 1.15,
    windStrength: 0.42,
    visibility: 0.88,
    skyTop: '#272f5c',
    skyHorizon: '#de713c',
    fogColor: '#b7623f',
    fogDensity: 0.011,
  },
  dawn_mist: {
    id: 'dawn_mist',
    label: 'DAWN MIST',
    tempOffsetC: -2,
    evaporationMult: 0.3,
    dewYieldMult: 1.5,
    windStrength: 0.15,
    visibility: 0.9,
    skyTop: '#2f4b78',
    skyHorizon: '#ffc066',
    fogColor: '#d9ad7e',
    fogDensity: 0.012,
  },
  salt_squall: {
    id: 'salt_squall',
    label: 'SALT SQUALL',
    tempOffsetC: -5,
    evaporationMult: 0.5,
    dewYieldMult: 0.8,
    windStrength: 0.82,
    visibility: 0.72,
    skyTop: '#182447',
    skyHorizon: '#6b666d',
    fogColor: '#3d3c47',
    fogDensity: 0.016,
  },
  ash_monsoon: {
    id: 'ash_monsoon',
    label: 'ASH MONSOON',
    tempOffsetC: -4,
    evaporationMult: 0.4,
    dewYieldMult: 0.95,
    windStrength: 0.88,
    visibility: 0.68,
    skyTop: '#14172b',
    skyHorizon: '#59342d',
    fogColor: '#362324',
    fogDensity: 0.017,
  },
};

const WEATHER_ALIASES = {
  clear_sun: 'sirocco_gale',
  amber_dusk: 'copper_eclipse',
  starlight_frost: 'starlight_chill',
};

export function getWeatherDef(id) {
  const key = WEATHER_ALIASES[id] || id;
  return WEATHERS[key] || WEATHERS.heatwave;
}

export function pickWeatherForPhase(phase, nightNumber, rng) {
  const n = Math.max(1, nightNumber || 1);
  if (phase === 'dusk') return 'copper_eclipse';
  if (phase === 'dawn') return 'dawn_mist';
  if (phase === 'night') {
    if (n === 4 || n === 6 || n === 11) return 'sandstorm';
    if (n === 8 || n === 12) return 'ash_monsoon';
    if (n === 5 || n === 10) return 'salt_squall';
    if (rng && rng.chance(0.45)) return 'sandstorm';
    return 'starlight_chill';
  }
  if (n >= 4 || (rng && rng.chance(0.55))) return 'heatwave';
  return 'sirocco_gale';
}
