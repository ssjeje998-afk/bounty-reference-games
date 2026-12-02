// Where saves live: one slot a mode, written at dawn; a drowner's save is gone when the drowner is.
import { serialise, restore } from './snapshot.js';

const KEY = 'seventh-tide-';
const shelf = () => (typeof localStorage === 'undefined' ? null : localStorage);

/** Save the run. */
export function saveRun(run) {
  const s = shelf();
  if (!s) return false;
  try {
    if (run.over && run.mode === 'drowner') s.removeItem(KEY + run.mode);
    else if (!run.over) s.setItem(KEY + run.mode, serialise(run));
    return true;
  } catch {
    return false;
  }
}

/** Load the save of a mode, or null. */
export function loadRun(mode) {
  const s = shelf();
  const text = s ? s.getItem(KEY + mode) : null;
  return text ? restore(text) : null;
}

/** The saves that exist: [{ mode, day, run }]. */
export function savedRuns() {
  return ['calm', 'working', 'drowner'].map((mode) => ({ mode, run: loadRun(mode) })).filter((s) => s.run).map((s) => ({ mode: s.mode, day: Math.floor(s.run.t / 24) + 1, run: s.run }));
}
