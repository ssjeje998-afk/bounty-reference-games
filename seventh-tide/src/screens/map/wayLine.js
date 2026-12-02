// The walk from the chosen place to Hollin, ruled on the chart in vermilion dashes.
import { SPAN } from './heights.js';

const at = (v) => ((v / SPAN + 0.5) * 100).toFixed(2);

/** wayLine(place, lost) -> SVG text over the whole chart */
export function wayLine(place, lost) {
  const d = 'M' + at(place.x) + ' ' + at(place.z) + ' L' + at(0) + ' ' + at(0);
  return '<svg class="way" viewBox="0 0 100 100"><path d="' + d + '" stroke="var(--paper)" stroke-width="1.3"/><path d="' + d + '" stroke="' + (lost ? 'var(--red)' : 'var(--ink)') + '" stroke-width="0.75" stroke-dasharray="2 1.1"/></svg>';
}
