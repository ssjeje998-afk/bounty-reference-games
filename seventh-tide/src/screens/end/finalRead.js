// The end of a run in plain figures.
import { finalGrade } from '../../score/finalGrade.js';
import { notchesOf } from '../../hud/read/watchRead.js';

/** The tally stick: one notch for every feat, the cut ones in red. */
function stick({ cut, all }) {
  const step = 400 / Math.max(1, all);
  let marks = '';
  for (let i = 0; i < all; i++) marks += '<path d="M' + (6 + step * (i + 0.5) - 6).toFixed(1) + ' 3l6 ' + (i < cut ? 22 : 11) + 'l6 ' + -(i < cut ? 22 : 11) + 'z" fill="' + (i < cut ? '#c8402a' : '#efe3c4') + '" stroke="#18233f" stroke-width="1.6" stroke-linejoin="round"/>';
  return '<svg class="end-stick" viewBox="0 0 412 32"><path d="M3 3L409 2L407 29L5 30Z" fill="#b07a45" stroke="#18233f" stroke-width="2.4"/>' + marks + '</svg>';
}

/** finalRead(run, data) -> { won, grade, rank, cause, hint, figures, notches (HTML) } */
export function finalRead(run, data = {}) {
  const over = (data && data.over) || run.over || { won: false, cause: '', hint: '' };
  const g = finalGrade(run);
  const n = notchesOf(run);
  const home = (run.hands || []).filter((h) => h.state === 'home' || h.state === 'down').length;
  const gifts = run.gifts && run.gifts.taken ? run.gifts.taken.length : 0;
  return {
    won: !!over.won, cause: over.cause || '', hint: over.hint || '', grade: g.grade, rank: g.rank,
    figures: [[g.nightsKept, 'nights held'], [g.beacons + '/3', 'beacons'], [home + '/3', 'hands home'], [gifts, 'gifts'], [g.struck, 'blows']],
    notches: run.notches && n.all ? '<div class="end-notches" title="' + n.names.join(', ') + '"><b>' + n.cut + ' of ' + n.all + ' notches</b>' + stick(n) + '</div>' : '',
  };
}
