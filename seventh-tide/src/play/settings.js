// The player's settings, kept between visits.
const KEY = 'seventh-tide-settings';
const DEFAULTS = { volume: 0.7, textSize: 1, cameraLean: true, reduceFlashes: false };

/** loadSettings() -> settings object */
export function loadSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; }
}

/** Keep settings for the next visit. */
export function saveSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* a private window keeps nothing */ }
}
