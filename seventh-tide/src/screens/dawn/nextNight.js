// Tonight in the morning's report: the water against the deck, and who comes with it.
import { picture } from '../../hud/icons/picture.js';
import { metres } from '../../hud/dom/figures.js';

const MANY = 6;

function deckWord(deck, high) {
  if (deck === null) return 'no deck standing';
  const dry = deck - high;
  if (Math.abs(dry) < 0.05) return 'deck: level with the sea';
  return dry < 0 ? 'deck: floods by ' + metres(-dry) : 'deck: dry by ' + metres(dry);
}

const figure = (n, w, bad) => '<div class="figure' + (bad ? ' bad' : '') + '"><b class="figure-n">' + n + '</b><span class="figure-w">' + w + '</span></div>';
const who = (t) => '<span class="who"><span class="who-pic">' + picture(t.kind) + '<i>×' + t.n + '</i></span><b>' + t.name.replace(/^The /, '') + '</b></span>';

/** nextNight(next, deck) -> HTML */
export function nextNight(next, deck) {
  return '<h3>TONIGHT <span>' + next.weather + '</span></h3><div class="next-row">' + figure(metres(next.high), 'high water', false)
    + figure(deck === null ? 'NONE' : metres(deck), deckWord(deck, next.high), deck === null || deck - next.high < 0.05) + '</div>'
    + '<div class="next-who' + (next.threats.length >= MANY ? ' many' : '') + '">' + next.threats.map(who).join('') + '</div>';
}
