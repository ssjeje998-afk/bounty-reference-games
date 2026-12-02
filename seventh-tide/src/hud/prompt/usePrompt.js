// The E prompt beside the nearest thing that can be used, on the side away from the keeper, with its hold ring.
import { make, hang } from '../dom/make.js';
import { text, show, style } from '../dom/keep.js';
import { KEYS } from '../keys.js';
import { nearestUse } from '../../run/interact.js';
import { gatherShare } from '../../gather/harvest.js';
import { bodyBox, keeperBox } from '../tags/bodyBox.js';
import { hudZones } from '../tags/zones.js';

const LETTER = 14.2;
const TALL = 40;
const NEAR = 12;

const hits = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** Is a blow on its way to the keeper? Then the tag that says so has the room, not the prompt. */
const underBlow = (run) => run.creatures.some((c) => c.tell && c.mode === 'tell' && Math.hypot(c.x - run.player.x, c.z - run.player.z) < c.tell.r + 0.6);

/** Under the thing, beside it away from the keeper, or a little lower: the first place that covers nobody. */
function besideIt(at, w, run, view, more = []) {
  const me = keeperBox(run, view);
  const away = at.x >= (me.x0 + me.x1) / 2 ? 1 : -1;
  const taken = [me, ...more, ...hudZones(view), ...run.creatures.filter((c) => c.mode !== 'dead' && Math.hypot(c.x - run.player.x, c.z - run.player.z) < NEAR).map((c) => bodyBox(c, view)).filter(Boolean)];
  const side = w / 2 + 30;
  const spots = [[away * side, 0], [away * 20, 46], [away * side, 46], [away * (side - 30), 84], [-away * side, 46], [away * side, -60], [0, 84]];
  const open = spots.find(([dx, dy]) => !taken.some((t) => hits({ x0: at.x + dx - w / 2, x1: at.x + dx + w / 2, y0: at.y + dy - TALL / 2, y1: at.y + dy + TALL / 2 }, t)));
  const [dx, dy] = open || spots[1];
  return [Math.max(w / 2 + 8, Math.min(view.width - w / 2 - 8, at.x + dx)), Math.min(view.height - 110, at.y + dy)];
}

export function createUsePrompt(tagBoxes = () => []) {
  const el = make('div', 'use');
  const key = make('b', 'use-key', KEYS.use);
  const word = make('span', 'use-word');
  hang(el, key, word);
  return {
    el,
    update(run, view) {
      const u = run.over || run.player.swingT > 0 || run.player.dodgeT > 0 || underBlow(run) ? null : nearestUse(run);
      const at = u ? view.project(u.x, (u.y || 0) - (u.kind === 'hand' ? 1.1 : 0.2), u.z) : null;
      show(el, !!u && at.on);
      if (!u || !at.on) return;
      const says = [u.verb, u.label].filter(Boolean).join(' ').toUpperCase();
      text(word, says);
      style(key, '--hold', u.kind === 'node' ? gatherShare(run).toFixed(2) : '0');
      const [x, y] = besideIt(at, says.length * LETTER + 40, run, view, tagBoxes());
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
    },
  };
}
