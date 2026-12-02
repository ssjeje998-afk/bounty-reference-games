// Ansa as a flat woodcut paper doll, dressed in what is worn.
import { INK } from '../../hud/icons/ink.js';
import { waxcoat, plates, hood } from './dollLate.js';

const s = (d, fill, w = 4) => '<path d="' + d + '" fill="' + fill + '" stroke="' + INK.line + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>';

const FEET = {
  bare: () => s('M118 424 L150 424 L150 548 L104 548 Q104 530 120 526 Z M166 424 L198 424 L196 526 Q212 530 212 548 L166 548 Z', '#33415f'),
  boards: () => s('M118 424 L150 424 L150 540 L118 540 Z M166 424 L198 424 L198 540 L166 540 Z', '#33415f') + s('M72 538 Q80 530 160 534 L158 552 L80 552 Q68 548 72 538 Z M158 538 L232 534 Q250 536 248 548 L240 554 L160 552 Z', INK.wood),
  eelboots: () => s('M112 420 L154 420 L152 526 L152 550 L96 550 Q96 530 116 524 Z M162 420 L204 420 L200 524 Q220 530 220 550 L164 550 Z', INK.eel) + s('M113 446 L153 446 M114 472 L153 472 M163 446 L203 446 M163 472 L201 472', 'none', 3),
};

const BODY = {
  bare: () => s('M112 176 L204 176 L232 430 Q158 452 84 430 Z', INK.red) + s('M158 182 L158 440 M112 214 Q158 232 204 214', 'none', 3) + s('M96 330 Q158 350 220 330', 'none', 3),
  oilskin: () => s('M108 170 L208 170 L252 468 Q158 496 64 468 Z', '#d9a13a') + s('M158 180 L158 484 M104 226 Q158 246 212 226 M80 400 Q158 426 236 400', 'none', 3) + s('M150 250 L166 250 M150 300 L166 300 M150 350 L166 350', 'none', 4),
  corkvest: () => s('M112 176 L204 176 L226 430 Q158 448 90 430 Z', INK.red) + s('M112 178 L204 178 L214 320 L102 320 Z', INK.rope) + s('M158 178 L158 320 M108 226 L209 226 M105 272 L212 272 M132 178 L128 320 M184 178 L188 320', 'none', 3),
  waxcoat, plates,
};

const SLEEVE = { oilskin: '#d9a13a', waxcoat: '#4a4636', plates: '#33415f' };
const arm = (x, flip, fill) => '<g transform="translate(' + x + ' 0)' + (flip ? ' scale(-1 1)' : '') + '">' + s('M0 188 Q-36 200 -46 300 L-18 310 L4 250 Z', fill) + '</g>';
const HAND = '#e3b48c';

const HANDS = {
  bare: () => s('M62 300 Q54 322 64 336 Q82 338 88 308 Z M254 300 Q262 322 252 336 Q234 338 228 308 Z', HAND),
  gloves: () => s('M60 288 L94 300 Q94 336 72 346 Q48 342 52 316 Z M256 288 L222 300 Q222 336 244 346 Q268 342 264 316 Z', INK.hide) + s('M58 304 L92 314 M258 304 L224 314', 'none', 3),
  shield: () => s('M62 300 Q54 322 64 336 Q82 338 88 308 Z', HAND) + s('M250 232 Q306 244 308 300 Q304 360 250 392 Q196 360 192 300 Q194 244 250 232 Z', INK.rose) + s('M250 238 L250 386 M214 254 L228 372 M286 254 L272 372', 'none', 3) + '<circle cx="250" cy="306" r="16" fill="' + INK.amber + '" stroke="' + INK.line + '" stroke-width="4"/>',
};

const FACE = s('M128 104 Q126 156 158 168 Q190 156 188 104 Z', HAND) + s('M128 108 Q122 148 134 170 Q140 150 138 112 Z M188 108 Q194 148 182 170 Q176 150 178 112 Z', '#3b2a22') + s('M146 128 L147 129 M169 128 L170 129', 'none', 6) + s('M152 148 Q158 152 165 148', 'none', 3);

const HEAD = {
  bare: () => s('M54 108 Q80 60 158 34 Q236 60 262 108 Q158 84 54 108 Z', INK.rope) + s('M104 74 Q158 52 212 74 M82 92 Q158 64 234 92', 'none', 3) + s('M112 68 Q158 50 204 68 L206 76 Q158 58 110 76 Z', INK.red, 3),
  mantle: () => s('M158 30 Q214 38 212 104 Q212 150 242 222 Q158 248 74 222 Q104 150 104 104 Q102 38 158 30 Z M158 72 Q126 74 126 112 Q128 156 158 168 Q188 156 190 112 Q190 74 158 72 Z', INK.kelp) + s('M104 160 Q92 196 88 218 M212 160 Q224 196 228 218 M158 186 L158 234', 'none', 3),
  hood,
};

/** paperDoll({ head, body, hands, feet }) -> SVG text */
export function paperDoll(worn) {
  const pick = (set, id) => (set[id] || set.bare)();
  const sleeve = SLEEVE[worn.body] || INK.red;
  return '<svg class="doll" viewBox="20 18 300 546"><ellipse cx="158" cy="552" rx="126" ry="10" fill="#cdb98a"/>' + pick(FEET, worn.feet) + pick(BODY, worn.body) + arm(110, false, sleeve) + arm(206, true, sleeve)
    + pick(HANDS, worn.hands) + FACE + pick(HEAD, worn.head) + '</svg>';
}
