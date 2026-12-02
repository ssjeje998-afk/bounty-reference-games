// The measures of the night's drawing: hours run right from dusk to dawn, metres run up, and where each layer sits.
import { hourText } from '../../watch/nightClock.js';
export const W = 1188;
export const H = 428;
export const FROM = 18;
export const TO = 30;
export const SKY_TOP = 48;
export const BED = 358;
export const BAR = { y: 358, h: 44 };
export const CROWN = 208;
const LOW = -1.9;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const xOf = (h) => ((clamp(h, FROM, TO) - FROM) / (TO - FROM)) * W;

/** Metres to rows: the taller of the high water and the deck always stands at the crown. */
export function rowScale(bill) {
  const top = Math.max(bill.high, bill.deck === null ? -9 : bill.deck, 0.8);
  return (m) => BED - 6 - ((clamp(m, LOW, top + 1) - LOW) / (top - LOW)) * (BED - 6 - CROWN);
}

/** The sea's level at an hour, read between the bill's points. */
export function levelAtHour(sea, h) {
  if (!sea.length) return LOW;
  if (h <= sea[0].h) return sea[0].y;
  for (let i = 1; i < sea.length; i++) {
    if (h > sea[i].h) continue;
    const a = sea[i - 1];
    return a.y + ((sea[i].y - a.y) * (h - a.h)) / Math.max(0.01, sea[i].h - a.h);
  }
  return sea[sea.length - 1].y;
}

/** Hours counted on past midnight as a clock time. */
export const clockOf = hourText;

/** How wide a line of the bold face runs at a size, near enough to lay things out by. */
export const textWidth = (s, size) => [...String(s)].reduce((w, c) => w + (/[A-Z]/.test(c) ? 0.72 : /[0-9]/.test(c) ? 0.52 : /[.,:' il]/.test(c) ? 0.29 : /[mw]/.test(c) ? 0.85 : 0.54), 0) * size;

/** One line of lettering; halo is an ink edge for letters laid on the picture. */
export function word(s, x, y, size, fill, { anchor = 'start', halo = 0 } = {}) {
  return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + size + '" font-weight="700" text-anchor="' + anchor + '" fill="' + fill + '"'
    + (halo ? ' stroke="#141d38" stroke-width="' + halo + '" paint-order="stroke" stroke-linejoin="round"' : '') + '>' + s + '</text>';
}
