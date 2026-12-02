// The seven moons of the run, each fuller than the last, the seventh in vermilion.
import { moonPath } from '../../hud/tideScroll/skyGlyphs.js';

/** sevenMoons() -> SVG text */
export function sevenMoons() {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const x = 26 + i * 58;
    const full = i === 6;
    out += '<circle cx="' + x + '" cy="26" r="20" fill="var(--ink)"/><path d="' + moonPath(x, 26, 18, (i + 1) / 7) + '" fill="' + (full ? 'var(--red)' : '#f6e9c6') + '"/>';
  }
  return '<svg class="seven-moons" viewBox="0 0 400 52">' + out + '</svg>';
}
