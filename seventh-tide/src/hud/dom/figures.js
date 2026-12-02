// How numbers are lettered: metres, hours and minutes, plain counts.
export const metres = (m) => (Math.round(m * 10) / 10).toFixed(1) + ' m';
export const whole = (n) => String(Math.max(0, Math.round(n)));

/** Game hours as "2 h 10". */
export function hoursText(h) {
  const m = Math.max(0, Math.round(h * 60));
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return hh > 0 ? hh + ' h ' + String(mm).padStart(2, '0') : mm + ' min';
}

/** Real seconds as "1:24". */
export function secondsText(s) {
  const v = Math.max(0, Math.round(s));
  return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
}

export const signed = (n, unit = '') => (n >= 0 ? '+' : '-') + Math.abs(n) + unit;
