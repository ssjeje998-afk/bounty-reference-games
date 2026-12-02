// The one vermilion seal: a square stamp with paper-coloured lettering or a picture.
import { cutEdge } from './cutEdge.js';

/** seal('4', 46) -> SVG text of a square stamp. */
export function seal(text, size = 46, seed = 3) {
  const d = cutEdge(48, 48, seed, 1.8);
  const len = String(text).length;
  const fs = len > 3 ? 13 : len > 2 ? 18 : len > 1 ? 25 : 34;
  return '<svg class="seal" width="' + size + '" height="' + size + '" viewBox="0 0 48 48"><path d="' + d + '" fill="var(--red)"/>'
    + '<path d="' + cutEdge(38, 38, seed + 2, 0.8) + '" transform="translate(5 5)" fill="none" stroke="var(--paper)" stroke-width="1.6"/>'
    + '<text x="24" y="' + (24 + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="var(--paper)">' + text + '</text></svg>';
}
