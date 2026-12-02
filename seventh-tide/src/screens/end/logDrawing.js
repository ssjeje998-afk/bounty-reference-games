// The log of the seven tides: for every night a column of water filled to its high water against the red line of the deck,
// the moon over it filling toward the seventh, the night's letter, who came most, and what the night cost.
import { picture } from '../../hud/icons/picture.js';
import { seal } from '../../hud/dom/seal.js';
import { moonPath } from '../../hud/tideScroll/skyGlyphs.js';
import { moonFullness } from '../../clock/moonPhase.js';
import { SEA } from '../watch/seaLayer.js';
import { word } from '../watch/nightScale.js';
import { NIGHTS } from './ledgerRead.js';

export const LOG_W = 668;
const GUT = 72;
const COL = (LOG_W - GUT) / NIGHTS;
const SKY = '#2b4276';
const AIR = '#d9e3df';
const INK = '#18233f';
const SOFT = '#4a4f5e';
const GREEN = '#2f7d48';
const RED = '#c8402a';
const LOW = 0;
const PAD = 11;

const at = (i) => GUT + i * COL;
const metres = (m) => (Math.round(Math.abs(m) * 10) / 10).toFixed(1);
const place = (svg, x, y, size) => svg.replace(/^<svg[^>]*?(?= viewBox)/, '<svg x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + size + '" height="' + size + '"');
const label = (s, y, fill = SOFT) => word(s, GUT - 10, y, 17, fill, { anchor: 'end' });

/** The rows of the drawing, from the top; a lost run's water is shorter so its warning has room. */
function rowsOf(won) {
  const top = 102;
  const bed = top + (won ? 150 : 74);
  return { num: 33, moon: 22, seal: 44, top, bed, dry: bed + 26, icons: bed + 37, count: bed + 90, blows: bed + 117, hurt: bed + 141, lit: bed + 165, h: bed + 173 };
}

/** The moon of a night: as full as the sky printed it, the seventh in vermilion when the light held. */
function moon(i, night, held, won) {
  const x = at(i) + COL * 0.68;
  const f = moonFullness((night - 1) * 24 + 13);
  const red = won && night === NIGHTS;
  return '<circle cx="' + x.toFixed(1) + '" cy="22" r="17" fill="' + (held ? SKY : '#cfc3a1') + '" stroke="' + INK + '" stroke-width="2.2"/><path d="' + moonPath(x, 22, 15.5, f) + '" fill="' + (red ? RED : held ? '#f4e6bd' : '#e8dcb9') + '"/>';
}

function water(r, i, R, yOf) {
  const x0 = at(i) + PAD;
  const w = COL - PAD * 2;
  const y = Math.max(R.top + 4, yOf(r.high));
  const wave = (dy, ink) => '<path d="M' + x0.toFixed(1) + ' ' + (y + dy).toFixed(1) + 'q' + (w / 4).toFixed(1) + ' -5 ' + (w / 2).toFixed(1) + ' 0t' + (w / 2).toFixed(1) + ' 0V' + R.bed + 'H' + x0.toFixed(1) + 'Z" fill="' + ink + '"/>';
  return '<clipPath id="lg' + i + '"><rect x="' + x0.toFixed(1) + '" y="' + R.top + '" width="' + w.toFixed(1) + '" height="' + (R.bed - R.top) + '"/></clipPath><g clip-path="url(#lg' + i + ')">'
    + '<rect x="' + x0.toFixed(1) + '" y="' + R.top + '" width="' + w.toFixed(1) + '" height="' + (R.bed - R.top) + '" fill="' + AIR + '"/>' + wave(0, SEA[0]) + wave(16, SEA[1]) + wave(36, SEA[2]) + wave(60, SEA[3])
    + '<path d="M' + x0.toFixed(1) + ' ' + y.toFixed(1) + 'q' + (w / 4).toFixed(1) + ' -5 ' + (w / 2).toFixed(1) + ' 0t' + (w / 2).toFixed(1) + ' 0" fill="none" stroke="#f1ead6" stroke-width="3.4"/></g>'
    + '<rect x="' + x0.toFixed(1) + '" y="' + R.top + '" width="' + w.toFixed(1) + '" height="' + (R.bed - R.top) + '" fill="none" stroke="' + INK + '" stroke-width="3"/>'
    + word(metres(r.high), x0 + w / 2, R.bed - 9, 21, '#f6ecd2', { anchor: 'middle', halo: 5 });
}

/** A night not held: an empty frame, and on the night that took the keeper, a red cross. */
function ghost(i, R, fatal) {
  const x0 = at(i) + PAD;
  const w = COL - PAD * 2;
  return '<rect x="' + x0.toFixed(1) + '" y="' + R.top + '" width="' + w.toFixed(1) + '" height="' + (R.bed - R.top) + '" fill="none" stroke="' + (fatal ? RED : '#a89a78') + '" stroke-width="3" stroke-dasharray="' + (fatal ? '0' : '9 7') + '"/>'
    + (fatal ? '<path d="M' + (x0 + 8) + ' ' + (R.top + 8) + 'L' + (x0 + w - 8) + ' ' + (R.bed - 8) + 'M' + (x0 + w - 8) + ' ' + (R.top + 8) + 'L' + (x0 + 8) + ' ' + (R.bed - 8) + '" stroke="' + RED + '" stroke-width="6" stroke-linecap="round"/>' : '');
}

/** One red line along every deck the keeper stood on, stepping up where the deck was raised. */
function deckLine(rows, yOf) {
  let d = '';
  rows.forEach((r, i) => {
    if (r.deck < LOW) return;
    const y = yOf(r.deck).toFixed(1);
    d += (d ? 'L' : 'M') + (at(r.night - 1) + PAD - 7).toFixed(1) + ' ' + y + 'L' + (at(r.night - 1) + COL - PAD + 7).toFixed(1) + ' ' + y;
  });
  return d ? '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#e0482c" stroke-width="5.5" stroke-linejoin="round"/>' : '';
}

/** The two that came in most, with how many. */
function came(r, i, R) {
  const two = r.met.slice(0, 2);
  const mid = at(i) + COL / 2;
  return two.map(([kind, n], k) => {
    const x = two.length === 1 ? mid : mid + (k ? 3 : -37);
    return place(picture(kind), x, R.icons, 34) + word('×' + n, x + 17, R.count, 18, INK, { anchor: 'middle' });
  }).join('');
}

function figures(r, i, R) {
  const x = at(i) + COL / 2;
  const dry = r.dry >= -0.04;
  return word(Math.abs(r.dry) < 0.05 ? 'level' : (dry ? '+' : '−') + metres(r.dry), x, R.dry, 21, dry ? GREEN : RED, { anchor: 'middle' })
    + word(String(r.struck), x, R.blows, 20, INK, { anchor: 'middle' }) + word(String(r.damage), x, R.hurt, 20, r.damage > 40 ? RED : INK, { anchor: 'middle' })
    + word(String(r.lightHours) + ' h', x, R.lit, 20, INK, { anchor: 'middle' });
}

/** logDrawing(rows, { won }) -> SVG text, LOG_W wide. */
export function logDrawing(rows, { won }) {
  const R = rowsOf(won);
  const top = Math.max(2.4, ...rows.map((r) => Math.max(r.high, r.deck))) + 0.35;
  const yOf = (m) => R.bed - ((Math.max(LOW, m) - LOW) / (top - LOW)) * (R.bed - R.top);
  const held = new Map(rows.map((r) => [r.night, r]));
  const fatal = won ? 0 : rows.length + 1;
  let out = label('NIGHT', R.num) + label('GRADE', R.seal + 30) + label('SEA', R.bed - 12, '#356690') + label('DRY BY', R.dry) + label('CAME', R.icons + 24) + label('BLOWS', R.blows) + label('HURT', R.hurt) + label('LIGHT', R.lit);
  for (let i = 0; i < NIGHTS; i++) {
    const night = i + 1;
    const r = held.get(night);
    out += word(String(night), at(i) + COL * 0.24, R.num, 29, r ? INK : night === fatal ? RED : '#a89a78', { anchor: 'middle' }) + moon(i, night, !!r, won);
    if (!r) { out += ghost(i, R, night === fatal); continue; }
    out += place(seal(r.grade, 50, 7 + night), at(i) + COL / 2 - 25, R.seal, 50) + water(r, i, R, yOf) + came(r, i, R) + figures(r, i, R);
  }
  out += deckLine(rows, yOf);
  const deck = rows.length ? rows[rows.length - 1].deck : LOW - 1;
  if (deck >= LOW) out += label('DECK', Math.max(R.top + 16, yOf(deck) + 6), RED);
  return '<svg class="end-log" viewBox="0 0 ' + LOG_W + ' ' + R.h + '" width="' + LOG_W + '" height="' + R.h + '" font-family="var(--face)">' + out + '</svg>';
}
