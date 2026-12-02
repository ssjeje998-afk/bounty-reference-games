// Print the chart: drained sand, wading water, water a punt can pole, deep water, and land that is cut off.
import { N } from './heights.js';
import { fineHeights, M } from './fineHeights.js';
import { reach } from './reach.js';
import { onRoad } from './waterRoad.js';

const INK = [24, 35, 63];
const SAND = [224, 199, 146];
const HIGH = [200, 172, 112];
const TOP = [181, 148, 88];
const WADE = [168, 198, 196];
const ROAD = [118, 163, 186];
const STROKE = [226, 236, 234];
const DEEP = [72, 119, 154];
const BLACK = [40, 70, 112];
const LOST = [222, 178, 140];
const RED = [200, 64, 42];

/** The band a depth falls in: 0 dry, 1 wading, 2 wading and pole-able, 3 drowned, 4 deep. */
const bandOf = (d) => (d > 1.7 ? 4 : d > 0.8 ? 3 : d > 0.35 ? 2 : d > 0.05 ? 1 : 0);

const landInk = (h) => (h > 0.12 ? TOP : h > -0.3 ? HIGH : SAND);
const waterInk = [null, WADE, ROAD, DEEP, BLACK];

/** The pole's mark: short pale dashes on staggered rows wherever a punt can go. */
function dash(x, y) {
  const row = Math.floor(y / 14);
  return Math.abs((y % 14) - 7 + Math.sin((x + row * 37) * 0.1) * 1.8) < 0.95 && (x + row * 53) % 74 < 26;
}

/** inkChart(canvas, level, road): draw the flats at a sea level, with the punt's road printed over the water. */
export function inkChart(canvas, level, road) {
  canvas.width = M;
  canvas.height = M;
  const g = canvas.getContext('2d');
  const img = g.createImageData(M, M);
  const h = fineHeights();
  const ok = reach(level);
  for (let m = 0; m < M * M; m++) {
    const x = m % M;
    const y = (m - x) / M;
    const band = bandOf(level - h[m]);
    const cell = (y >> 2) * N + (x >> 2);
    const home = ok[cell];
    let c = band === 0 ? landInk(h[m]) : waterInk[band];
    if (!home && band === 0) c = (x + y) % 14 < 6 ? RED : LOST;
    else if (!home && band === 1) c = (x + y) % 14 < 4 ? [186, 112, 100] : c;
    if (band >= 2 && onRoad(road, cell) && dash(x, y)) c = STROKE;
    const right = x + 1 < M ? bandOf(level - h[m + 1]) : band;
    const down = y + 1 < M ? bandOf(level - h[m + M]) : band;
    if ((band === 0) !== (right === 0) || (band === 0) !== (down === 0) || (band >= 3) !== (right >= 3) || (band >= 3) !== (down >= 3)) c = INK;
    img.data.set([c[0], c[1], c[2], 255], m * 4);
  }
  g.putImageData(img, 0, 0);
}
