import { computeSurvivalGrade } from '../config/balance.js';
import { evaluateFeats, FEATS } from '../config/feats.js';

export function createJournalArchive(initialFeats = []) {
  return {
    discoveredRecipes: new Set(['build_steam_pylon', 'build_dew_catcher', 'build_mirror_lantern', 'build_reed_palisade', 'craft_flask']),
    discoveredCreatures: new Set(),
    discoveredLandmarks: new Set(['oasis_heart']),
    unlockedFeats: new Set(initialFeats),
    nightLogs: [],
  };
}

export function recordDiscovery(journal, kind, id) {
  if (!journal || !id) return false;
  if (kind === 'recipe') {
    const had = journal.discoveredRecipes.has(id);
    journal.discoveredRecipes.add(id);
    return !had;
  }
  if (kind === 'creature') {
    const had = journal.discoveredCreatures.has(id);
    journal.discoveredCreatures.add(id);
    return !had;
  }
  if (kind === 'landmark') {
    const had = journal.discoveredLandmarks.has(id);
    journal.discoveredLandmarks.add(id);
    return !had;
  }
  return false;
}

export function recordNightSurvived(journal, nightNumber, wellLevel, felledThisNight = 0) {
  if (!journal) return;
  journal.nightLogs.push({
    night: nightNumber,
    wellLevel: Math.round(wellLevel),
    felled: felledThisNight,
  });
}

export function buildDawnLedgerSummary(world, outcome = 'victory') {
  const journal = world?.journal;
  const stats = world?.stats || {};
  const wellLevel = Math.round(world?.well?.level ?? 0);
  const nightsSurvived = outcome === 'victory'
    ? 12
    : Math.max(0, (world?.clock?.nightNumber ?? 1) - (world?.clock?.phase === 'day' ? 1 : 0));

  const featInput = {
    ...stats,
    nightsSurvived,
    finalWellPct: wellLevel,
    chartedPct: world?.chartedPct ?? 0,
    landmarksFound: journal?.discoveredLandmarks?.size ?? 1,
  };
  const featEval = evaluateFeats(featInput, journal?.unlockedFeats || new Set());
  const gradeInfo = computeSurvivalGrade({
    nightsSurvived,
    wellLevel,
    felled: stats.felled || 0,
    built: stats.built || 0,
    gathered: stats.gathered || 0,
    featsCount: featEval.totalUnlocked,
  });

  return {
    seed: world?.seed ?? 42,
    outcome,
    headline: outcome === 'victory' ? 'DAWN OF DAY 13 — THE WELL HELD' : outcome === 'well_dry' ? 'WELL RAN DRY' : 'SLAIN IN THE DUNES',
    nightsText: `${nightsSurvived}/12 NIGHTS · 4 DUNE LORDS`,
    grade: gradeInfo.grade,
    score: gradeInfo.score,
    gathered: stats.gathered || 0,
    built: stats.built || 0,
    felled: stats.felled || 0,
    wellLevel,
    chartedPct: Math.round(world?.chartedPct ?? 0),
    featsCount: featEval.totalUnlocked,
    totalFeats: FEATS.length,
    unlockedFeats: [...(journal?.unlockedFeats || [])],
    nightLogs: Array.isArray(journal?.nightLogs) ? journal.nightLogs : [],
  };
}
