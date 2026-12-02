// The margin note for the chosen place: what it gives, what it risks, the walk and the pole against the water.
import { make } from '../../hud/dom/make.js';
import { secondsText, metres } from '../../hud/dom/figures.js';

/** Hours after dawn as a clock time. */
export const clockOf = (h) => {
  const v = (6 + h) % 24;
  return String(Math.floor(v)).padStart(2, '0') + ':' + String(Math.floor((v % 1) * 60)).padStart(2, '0');
};

const fig = (n, w, cls = '') => '<div class="note-fig ' + cls + '"><b>' + n + '</b><span>' + w + '</span></div>';

/** placeNote() -> { el, set(place, sum, level, hour, pole) }; pole = { seconds or null, owned } */
export function placeNote() {
  const el = make('div', 'note');
  return {
    el,
    set(place, sum, level, hour, pole) {
      const depth = level - place.top;
      const home = place.id === 'hollin';
      const late = !home && sum.spare < 0;
      const open = sum.shutsAt >= 24;
      const boat = fig(pole.seconds === null ? 'NO ROAD' : secondsText(pole.seconds), pole.seconds === null ? 'by punt: too shallow' : pole.owned ? 'by punt' : 'by punt, if built', pole.seconds === null ? 'dim' : 'road');
      el.innerHTML = '<h3>' + place.name + '</h3><p><b>GIVES</b> ' + place.gives + '</p><p><b>RISK</b> ' + place.risk + '</p>'
        + (home ? fig(depth > 0.05 ? metres(depth) : 'DRY', depth > 0.05 ? 'of water over it' : 'at this hour')
          : fig(late ? 'SHUT' : secondsText(sum.walk), late ? 'since ' + clockOf(sum.shutsAt) : open ? 'walk, open all night' : 'walk, shuts ' + clockOf(sum.shutsAt), late ? 'bad' : '') + boat
          + '<div class="note-verdict' + (late ? ' bad' : '') + '">' + verdict(late, open, sum, hour, pole) + '</div>');
    },
  };
}

function verdict(late, open, sum, hour, pole) {
  if (late && pole.seconds !== null && pole.owned) return 'GO BY PUNT';
  if (late) return 'CUT OFF AT ' + clockOf(hour);
  return open ? 'SAFE TO GO' : 'LEAVE WITHIN ' + secondsText(sum.spare);
}
