// The night drawn whole: weather, wave, deck, the Light's bar, and everyone who comes, each near its hour.
import { BED, BAR, FROM, H, SKY_TOP, TO, W, rowScale, xOf } from './nightScale.js';
import { MOON, moonDisc, seaLayer } from './seaLayer.js';
import { deckBoxes, deckLayer, deckWords } from './deckLayer.js';
import { weatherBands } from './weatherBands.js';
import { burnBar, darkness } from './burnBar.js';
import { arrivalSpots } from './arrivalSpots.js';
import { arrivalMarks, arrivalPins } from './arrivalMarks.js';
import { answered, tallyBox } from './answered.js';

function nowMark(now) {
  if (now === null || now <= FROM || now >= TO) return '';
  const x = xOf(now).toFixed(1);
  return '<path d="M' + x + ' ' + SKY_TOP + 'V' + (BAR.y + BAR.h) + '" stroke="#f6ecd2" stroke-width="7"/><path d="M' + x + ' ' + SKY_TOP + 'V' + (BAR.y + BAR.h) + '" stroke="#c8402a" stroke-width="3.5"/>'
    + '<path d="M' + x + ' ' + (SKY_TOP + 20) + 'l-14 -22h28z" fill="#c8402a" stroke="#18233f" stroke-width="2.5"/>';
}

/** nightDrawing(bill) -> SVG text */
export function nightDrawing(bill) {
  const yOf = rowScale(bill);
  const spots = arrivalSpots(bill.arrivals, bill, yOf, [...deckBoxes(bill, yOf), MOON, tallyBox(bill.arrivals)]);
  return '<svg class="wb-draw" viewBox="0 0 ' + W + ' ' + H + '" font-family="var(--face)"><clipPath id="wb-frame"><rect width="' + W + '" height="' + BED + '"/></clipPath>'
    + '<g clip-path="url(#wb-frame)">' + seaLayer(bill, yOf) + darkness(bill) + moonDisc(bill.moon) + deckLayer(bill, yOf) + nowMark(bill.now) + '</g>' + weatherBands(bill) + burnBar(bill)
    + arrivalPins(spots) + deckWords(bill, yOf) + arrivalMarks(spots) + '<rect x="0" y="0" width="' + W + '" height="' + BED + '" fill="none" stroke="#18233f" stroke-width="4"/>' + answered(bill.arrivals) + '</svg>';
}
