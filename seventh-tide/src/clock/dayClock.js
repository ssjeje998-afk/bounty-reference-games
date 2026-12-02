// The day: one game hour is fifteen real seconds, and day one begins at six in the morning.
export const HOURS_PER_SECOND = 1 / 15;

const ease = (a, b, v) => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Hour of the day, 0..24, at run time t. */
export const hourOfDay = (t) => (6 + t) % 24;

/** Day number from 1; the night that follows a day carries its number. */
export const dayOf = (t) => Math.floor(t / 24) + 1;

/** 'dawn' 5-7, 'day' 7-17, 'dusk' 17-19.5, 'night' the rest. */
export function phaseOf(t) {
  const h = hourOfDay(t);
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 19.5) return 'dusk';
  return 'night';
}

/** Daylight from 0 (night) to 1 (day). */
export function daylight(t) {
  const h = hourOfDay(t);
  return h < 12 ? ease(4.6, 7.4, h) : 1 - ease(17, 19.8, h);
}

/** Clock face, 'HH:MM'. */
export function clockText(t) {
  const h = hourOfDay(t);
  const m = Math.floor((h % 1) * 60);
  return String(Math.floor(h)).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
