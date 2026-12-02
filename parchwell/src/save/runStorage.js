export const STORAGE_KEY = 'parchwell_basin_ledger_v1';

const memoryFallback = new Map();

function readRawStorage(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback when storage is blocked
  }
  return memoryFallback.get(key) ?? null;
}

function writeRawStorage(key, value) {
  memoryFallback.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore quota or private-mode restrictions
  }
}

export function loadRunLedger() {
  const raw = readRawStorage(STORAGE_KEY);
  if (!raw) {
    return {
      runs: [],
      bestGrade: null,
      bestScore: 0,
      bestNights: 0,
      totalRuns: 0,
      unlockedFeats: [],
    };
  }
  try {
    const parsed = JSON.parse(raw);
    return {
      runs: Array.isArray(parsed.runs) ? parsed.runs.slice(0, 20) : [],
      bestGrade: parsed.bestGrade || null,
      bestScore: Number(parsed.bestScore || 0),
      bestNights: Number(parsed.bestNights || 0),
      totalRuns: Number(parsed.totalRuns || 0),
      unlockedFeats: Array.isArray(parsed.unlockedFeats) ? parsed.unlockedFeats : [],
    };
  } catch {
    return { runs: [], bestGrade: null, bestScore: 0, bestNights: 0, totalRuns: 0, unlockedFeats: [] };
  }
}

export function saveRunResult(summary) {
  const ledger = loadRunLedger();
  const entry = {
    seed: summary?.seed ?? 42,
    outcome: summary?.outcome ?? 'victory',
    grade: summary?.grade ?? 'B',
    score: Number(summary?.score ?? 0),
    nightsSurvived: Number(summary?.nightsSurvived ?? 0),
    wellLevel: Math.round(summary?.wellLevel ?? 0),
    gathered: Number(summary?.gathered ?? 0),
    built: Number(summary?.built ?? 0),
    felled: Number(summary?.felled ?? 0),
    chartedPct: Math.round(summary?.chartedPct ?? 0),
    featsCount: Number(summary?.featsCount ?? 0),
  };
  ledger.runs.unshift(entry);
  ledger.runs = ledger.runs.slice(0, 20);
  ledger.totalRuns += 1;
  ledger.bestScore = Math.max(ledger.bestScore, entry.score);
  ledger.bestNights = Math.max(ledger.bestNights, entry.nightsSurvived);
  const rankOrder = { S: 5, A: 4, B: 3, C: 2, D: 1 };
  if (!ledger.bestGrade || (rankOrder[entry.grade] || 0) >= (rankOrder[ledger.bestGrade] || 0)) {
    ledger.bestGrade = entry.grade;
  }
  if (Array.isArray(summary?.unlockedFeats)) {
    const merged = new Set([...ledger.unlockedFeats, ...summary.unlockedFeats]);
    ledger.unlockedFeats = [...merged];
  }
  writeRawStorage(STORAGE_KEY, JSON.stringify(ledger));
  return ledger;
}

export function clearRunLedger() {
  memoryFallback.delete(STORAGE_KEY);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore restricted localStorage
  }
}

export function getBestRunStats() {
  const ledger = loadRunLedger();
  return {
    totalRuns: ledger.totalRuns,
    bestGrade: ledger.bestGrade || '--',
    bestScore: ledger.bestScore,
    bestNights: ledger.bestNights,
    unlockedFeats: ledger.unlockedFeats.length,
  };
}
