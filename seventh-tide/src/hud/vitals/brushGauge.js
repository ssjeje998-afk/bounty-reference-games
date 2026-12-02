// A gauge drawn as one stroke of a dry brush, inked up to its value.
import { attr } from '../dom/keep.js';

let serial = 0;
const STROKE = 'M2 9 Q6 2 18 3 L60 1.6 Q84 1 97 3.4 L91 5 L99 7 L90 9.4 L98 12 L86 13.6 Q60 15.6 22 15 Q6 15.4 2 9 Z';

/** brushGauge(ink) -> { svg, set(0..1) } */
export function brushGauge(ink = 'var(--ink)') {
  const id = 'bg' + (++serial);
  const host = document.createElement('div');
  host.className = 'gauge';
  host.innerHTML = '<svg viewBox="0 0 100 17" preserveAspectRatio="none"><clipPath id="' + id + '"><rect x="0" y="0" width="100" height="17"/></clipPath>'
    + '<path class="gauge-dry" d="' + STROKE + '"/><path class="gauge-ink" d="' + STROKE + '" clip-path="url(#' + id + ')" style="fill:' + ink + '"/></svg>';
  const rect = host.querySelector('rect');
  return { el: host, set: (k) => attr(rect, 'width', Math.round(Math.max(0, Math.min(1, k)) * 100)) };
}
