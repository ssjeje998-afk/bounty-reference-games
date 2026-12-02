export const FEATS = [
  { id: 'first_night', name: 'First Moonrise', key: 'nightsSurvived', target: 1, desc: 'Survive Night 1.' },
  { id: 'midway_watch', name: 'Halfway Vigil', key: 'nightsSurvived', target: 6, desc: 'Survive Night 6 Sandmaw siege.' },
  { id: 'dawn_keeper', name: 'Keeper of Day 13', key: 'nightsSurvived', target: 12, desc: 'Reach Dawn of Day 13 with the well alive.' },
  { id: 'well_steward', name: 'Turquoise Reserve', key: 'finalWellPct', target: 25, desc: 'Finish with at least 25% Well water.' },
  { id: 'gatherer_35', name: 'Dune Scavenger', key: 'gathered', target: 35, desc: 'Gather 35 canyon resources.' },
  { id: 'gatherer_95', name: 'Basin Prospector', key: 'gathered', target: 95, desc: 'Gather 95 canyon resources.' },
  { id: 'gatherer_165', name: 'Sun-Glass Baron', key: 'gathered', target: 165, desc: 'Gather 165 canyon resources.' },
  { id: 'builder_6', name: 'Oasis Mason', key: 'built', target: 6, desc: 'Construct 6 camp structures.' },
  { id: 'builder_20', name: 'Canyon Artificer', key: 'built', target: 20, desc: 'Construct 20 camp structures.' },
  { id: 'slayer_15', name: 'Lance Initiate', key: 'felled', target: 15, desc: 'Defeat 15 canyon creatures.' },
  { id: 'slayer_40', name: 'Dune Warden', key: 'felled', target: 40, desc: 'Defeat 40 canyon creatures.' },
  { id: 'slayer_65', name: 'Shatter Sovereign', key: 'felled', target: 65, desc: 'Defeat 65 canyon creatures.' },
  { id: 'steam_master', name: 'Boilermaker', key: 'pylonVents', target: 10, desc: 'Vent Steam Pylons 10 times.' },
  { id: 'scald_crusher', name: 'Shell Breaker', key: 'scaldCrits', target: 12, desc: 'Land 12 Scald Crit strikes.' },
  { id: 'dew_harvest', name: 'Mist Weaver', key: 'dewRecovered', target: 36, desc: 'Recover 36% Well via Dew Catchers.' },
  { id: 'lantern_guard', name: 'Light Bearer', key: 'wraithsRepelled', target: 8, desc: 'Repel 8 Dunewraiths with lanterns.' },
  { id: 'boss_bane', name: 'Lord Breaker', key: 'bossesFelled', target: 4, desc: 'Slay all 4 Dune Lords across 12 nights.' },
  { id: 'cartographer_50', name: 'Trailblazer', key: 'chartedPct', target: 50, desc: 'Chart 50% of Parchwell Canyon.' },
  { id: 'cartographer_80', name: 'Master Surveyor', key: 'chartedPct', target: 80, desc: 'Chart 80% of Parchwell Canyon.' },
  { id: 'all_landmarks', name: 'Basin Chronicler', key: 'landmarksFound', target: 5, desc: 'Discover all 5 canyon landmarks.' },
  { id: 'crafter_12', name: 'Workbench Hand', key: 'crafted', target: 12, desc: 'Craft 12 recipes in the Almanac.' },
  { id: 'crafter_32', name: 'Grand Smith', key: 'crafted', target: 32, desc: 'Craft 32 items or upgrades.' },
  { id: 'dodge_dancer', name: 'Sand Dancer', key: 'dodges', target: 16, desc: 'Execute 16 dodge rolls.' },
  { id: 'no_dry_flask', name: 'Measured Sip', key: 'flasksDrunk', target: 18, desc: 'Drink 18 measured Water Flasks.' },
];

export function getFeatProgress(feat, stats) {
  const val = Number(stats?.[feat.key] ?? 0);
  const pct = Math.min(1, Math.max(0, val / Math.max(1, feat.target)));
  return { current: val, target: feat.target, unlocked: val >= feat.target, pct };
}

export function evaluateFeats(stats, unlockedSet = new Set()) {
  const newlyUnlocked = [];
  for (const feat of FEATS) {
    const progress = getFeatProgress(feat, stats);
    if (progress.unlocked && !unlockedSet.has(feat.id)) {
      unlockedSet.add(feat.id);
      newlyUnlocked.push(feat);
    }
  }
  return { totalUnlocked: unlockedSet.size, totalFeats: FEATS.length, newlyUnlocked };
}

export function listUnlockedFeats(unlockedSet = new Set()) {
  return FEATS.filter((feat) => unlockedSet.has(feat.id));
}

export function getNextMilestoneFeat(stats, unlockedSet = new Set()) {
  let best = null;
  let bestPct = -1;
  for (const feat of FEATS) {
    if (unlockedSet.has(feat.id)) continue;
    const p = getFeatProgress(feat, stats);
    if (p.pct > bestPct) {
      bestPct = p.pct;
      best = { ...feat, ...p };
    }
  }
  return best;
}
