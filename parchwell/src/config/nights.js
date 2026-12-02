export const NIGHT_SCHEDULE = [
  { night: 1, weatherId: 'starlight_chill', bossId: null, lordOrder: 0, waves: [{ timeOffset: 6, spawns: [{ id: 'cinder_locust', count: 3 }, { id: 'glassjackal', count: 1 }] }, { timeOffset: 38, spawns: [{ id: 'glassjackal', count: 2 }] }], waterBudgetHint: { drink: 45, steam: 25, reserve: 30 } },
  { night: 2, weatherId: 'starlight_chill', bossId: null, lordOrder: 0, waves: [{ timeOffset: 5, spawns: [{ id: 'glassjackal', count: 2 }, { id: 'dunewraith', count: 1 }] }, { timeOffset: 36, spawns: [{ id: 'cinder_locust', count: 3 }, { id: 'mirage_hyena', count: 2 }] }], waterBudgetHint: { drink: 43, steam: 29, reserve: 28 } },
  { night: 3, weatherId: 'sandstorm', bossId: 'dune_stalker', lordOrder: 1, waves: [{ timeOffset: 4, spawns: [{ id: 'glassjackal', count: 2 }, { id: 'dunewraith', count: 1 }] }, { timeOffset: 24, spawns: [{ id: 'dune_stalker', count: 1 }, { id: 'cinder_locust', count: 3 }] }], waterBudgetHint: { drink: 40, steam: 36, reserve: 24 } },
  { night: 4, weatherId: 'sandstorm', bossId: 'sandmaw', lordOrder: 2, waves: [{ timeOffset: 3, spawns: [{ id: 'glassjackal', count: 3 }, { id: 'dunewraith', count: 1 }] }, { timeOffset: 22, spawns: [{ id: 'sandmaw', count: 1 }, { id: 'cinder_locust', count: 3 }] }], waterBudgetHint: { drink: 38, steam: 42, reserve: 20 } },
  { night: 5, weatherId: 'salt_squall', bossId: null, lordOrder: 0, waves: [{ timeOffset: 4, spawns: [{ id: 'brine_hound', count: 3 }, { id: 'dunewraith', count: 2 }] }, { timeOffset: 35, spawns: [{ id: 'obsidian_stalker', count: 1 }, { id: 'glassjackal', count: 3 }] }], waterBudgetHint: { drink: 37, steam: 42, reserve: 21 } },
  { night: 6, weatherId: 'sandstorm', bossId: 'sandmaw', lordOrder: 2, waves: [{ timeOffset: 3, spawns: [{ id: 'glassjackal', count: 3 }, { id: 'dunewraith', count: 2 }] }, { timeOffset: 20, spawns: [{ id: 'sandmaw', count: 1 }, { id: 'obsidian_stalker', count: 1 }] }], waterBudgetHint: { drink: 36, steam: 44, reserve: 20 } },
  { night: 7, weatherId: 'copper_eclipse', bossId: null, lordOrder: 0, waves: [{ timeOffset: 4, spawns: [{ id: 'sirocco_moth', count: 3 }, { id: 'mirage_hyena', count: 3 }] }, { timeOffset: 34, spawns: [{ id: 'obsidian_stalker', count: 2 }, { id: 'cinder_locust', count: 4 }] }], waterBudgetHint: { drink: 35, steam: 45, reserve: 20 } },
  { night: 8, weatherId: 'ash_monsoon', bossId: null, lordOrder: 0, waves: [{ timeOffset: 4, spawns: [{ id: 'ash_crawler', count: 4 }, { id: 'glassjackal', count: 3 }] }, { timeOffset: 32, spawns: [{ id: 'dunewraith', count: 3 }, { id: 'brine_hound', count: 2 }] }], waterBudgetHint: { drink: 35, steam: 46, reserve: 19 } },
  { night: 9, weatherId: 'copper_eclipse', bossId: 'silt_seraph', lordOrder: 3, waves: [{ timeOffset: 3, spawns: [{ id: 'sirocco_moth', count: 3 }, { id: 'dunewraith', count: 2 }] }, { timeOffset: 20, spawns: [{ id: 'silt_seraph', count: 1 }, { id: 'obsidian_stalker', count: 2 }] }], waterBudgetHint: { drink: 34, steam: 47, reserve: 19 } },
  { night: 10, weatherId: 'salt_squall', bossId: null, lordOrder: 0, waves: [{ timeOffset: 4, spawns: [{ id: 'brine_hound', count: 4 }, { id: 'glassjackal', count: 4 }] }, { timeOffset: 30, spawns: [{ id: 'obsidian_stalker', count: 2 }, { id: 'ash_crawler', count: 4 }] }], waterBudgetHint: { drink: 34, steam: 48, reserve: 18 } },
  { night: 11, weatherId: 'sandstorm', bossId: null, lordOrder: 0, waves: [{ timeOffset: 3, spawns: [{ id: 'glassjackal', count: 4 }, { id: 'dunewraith', count: 3 }, { id: 'obsidian_stalker', count: 2 }] }, { timeOffset: 30, spawns: [{ id: 'sirocco_moth', count: 3 }, { id: 'cinder_locust', count: 5 }] }], waterBudgetHint: { drink: 33, steam: 49, reserve: 18 } },
  { night: 12, weatherId: 'ash_monsoon', bossId: 'salt_colossus', lordOrder: 4, waves: [{ timeOffset: 3, spawns: [{ id: 'glassjackal', count: 4 }, { id: 'dunewraith', count: 3 }] }, { timeOffset: 18, spawns: [{ id: 'salt_colossus', count: 1 }, { id: 'obsidian_stalker', count: 2 }] }, { timeOffset: 48, spawns: [{ id: 'brine_hound', count: 3 }, { id: 'cinder_locust', count: 5 }] }], waterBudgetHint: { drink: 32, steam: 50, reserve: 18 } },
];

export const DUNE_LORDS = [
  { order: 1, night: 3, id: 'dune_stalker', name: 'Dune-Stalker' },
  { order: 2, night: 6, id: 'sandmaw', name: 'Sandmaw' },
  { order: 3, night: 9, id: 'silt_seraph', name: 'Silt-Seraph' },
  { order: 4, night: 12, id: 'salt_colossus', name: 'Salt-Colossus' },
];

export function getNightPlan(nightNumber) {
  const idx = Math.max(0, Math.min(NIGHT_SCHEDULE.length - 1, Math.floor((nightNumber || 1) - 1)));
  return NIGHT_SCHEDULE[idx];
}

export function getNextLordPreview(nightNumber) {
  return DUNE_LORDS.find((l) => l.night >= (nightNumber || 1)) || DUNE_LORDS[DUNE_LORDS.length - 1];
}
