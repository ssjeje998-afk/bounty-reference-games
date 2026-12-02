// Top centre, the signature piece: tonight's tide on a scroll, with the moment marked and your deck ruled across it.
import { make } from '../dom/make.js';
import { text, flag, attr, html } from '../dom/keep.js';
import { metres, hoursText } from '../dom/figures.js';
import { moonFullness } from '../../clock/moonPhase.js';
import { tideRead } from '../read/tideRead.js';
import { clockText } from '../../clock/dayClock.js';
import { isLampHour } from '../../clock/lampHours.js';
import { tideWave, waveScale, BOX } from './tideWave.js';
import { nightBlock, sunMoon } from './skyGlyphs.js';
import { scrollPaper, W, H } from './scrollPaper.js';

const clampX = (x) => Math.max(BOX.x0 + 2, Math.min(BOX.x1 - 2, x));

function scrollMarkup() {
  const frame = 'x="' + BOX.x0 + '" y="4" width="' + (BOX.x1 - BOX.x0) + '" height="' + (BOX.y1 - 4) + '"';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + scrollPaper()
    + '<clipPath id="tide-box"><rect ' + frame + '/></clipPath>'
    + '<g clip-path="url(#tide-box)"><rect ' + frame + ' fill="#c9d8c8"/>' + nightBlock()
    + '<g class="ts-sky"></g><path class="ts-wave" fill="#3f6f96"/><path class="ts-crest" fill="none" stroke="#e8eef0" stroke-width="2.2"/>'
    + '<path class="ts-deck" fill="none" stroke="#8a5a32" stroke-width="4.5"/><path class="ts-deck2" fill="none" stroke="var(--paper)" stroke-width="1.2" stroke-dasharray="9 5"/></g>'
    + '<text class="ts-night" x="' + (BOX.x0 + 8) + '" y="41" font-size="21" font-weight="700" fill="var(--ink)"></text>'
    + '<text class="ts-hour" x="' + (BOX.x1 - 8) + '" y="24" font-size="21" font-weight="700" text-anchor="end" fill="#f6ecd2"></text>'
    + '<rect ' + frame + ' fill="none" stroke="var(--ink)" stroke-width="1.8"/>'
    + '<g class="ts-now"><path d="M0 4 L0 50" stroke="var(--red)" stroke-width="3.4"/><path d="M-9 -1 L9 -1 L0 12 Z" fill="var(--red)" stroke="var(--ink)" stroke-width="1.6"/></g></svg>'
    + '<div class="ts-row ts-row1"><b class="ts-high"></b><b class="ts-in"></b></div><div class="ts-row ts-row2"><b class="ts-deckm"></b><b class="ts-dry"></b></div>';
}

/** What the sea is doing, as the right-hand end of the first line. */
function whenText(r) {
  if (r.inHours > 0 && r.label !== 'HIGH WATER') return 'IN ' + hoursText(r.inHours);
  return r.label;
}

export function createTideScroll() {
  const el = make('div', 'tide-scroll', scrollMarkup());
  const part = Object.fromEntries(['sky', 'wave', 'crest', 'deck', 'deck2', 'now', 'night', 'hour', 'high', 'in', 'deckm', 'dry'].map((k) => [k, el.querySelector('.ts-' + k)]));
  let drawn = '';

  function drawDay(run, r) {
    const key = [r.day, r.high.toFixed(2), r.deck].join('|');
    if (key === drawn) return;
    drawn = key;
    const yOf = waveScale(r.high, r.deck);
    const w = tideWave(run, r.day, yOf);
    attr(part.wave, 'd', w.fill);
    attr(part.crest, 'd', w.crest);
    html(part.sky, sunMoon(moonFullness(run.t)));
    const y = r.deck === null ? -20 : yOf(r.deck);
    const line = 'M' + BOX.x0 + ' ' + y.toFixed(1) + 'L' + BOX.x1 + ' ' + y.toFixed(1);
    attr(part.deck, 'd', line);
    attr(part.deck2, 'd', line);
  }

  return {
    el,
    update(run) {
      const r = tideRead(run);
      drawDay(run, r);
      attr(part.now, 'transform', 'translate(' + clampX(BOX.x0 + (((r.hour + 18) % 24) / 24) * (BOX.x1 - BOX.x0)).toFixed(1) + ' 0)');
      const flood = r.dryBy === null || r.dryBy < 0;
      const name = (isLampHour(run.t) ? 'NIGHT ' : 'DAY ') + r.day;
      text(part.night, r.day > 7 ? name : name + ' OF 7');
      text(part.hour, clockText(run.t));
      text(part.high, 'HIGH WATER ' + metres(r.high));
      text(part.in, whenText(r));
      text(part.deckm, r.deck === null ? 'NO DECK' : 'YOUR DECK ' + metres(r.deck));
      text(part.dry, r.deck === null ? 'BUILD ONE' : (flood ? 'FLOODS BY ' : 'DRY BY ') + metres(Math.abs(r.dryBy)));
      flag(part.dry, 'bad', flood);
      flag(part.deckm, 'bad', flood);
      flag(part.in, 'bad', r.rising && r.level > -0.4);
    },
  };
}
