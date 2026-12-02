// Under the tide scroll while the undertow is near: its name and phase, its life with a notch at each third, and how close it is to reeling.
import { make, hang } from '../dom/make.js';
import { slip } from '../dom/slip.js';
import { flag, html, show, style } from '../dom/keep.js';
import { PHASES, phaseOf, poiseShare, reeling } from '../../creatures/undertow/phase.js';
import { textWidth } from '../../screens/watch/nightScale.js';

const NEAR = 45;
const ROOM = 222;
const BIG = 22;
const SMALL = 17;
const EBB = 1.6;
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const NOTCHES = PHASES.filter((p) => p.from < 1).map((p) => '<s style="left:' + (p.from * 100).toFixed(1) + '%"></s>').join('');

const lifeOf = (c) => Math.max(0, Math.min(1, c.hp / c.max));
const far = (run, c) => Math.hypot(c.x - run.player.x, c.z - run.player.z);

/** Is it laid open and helpless? */
export const isReeling = (c) => reeling(c);

/** The undertow near enough to have its slip (the nearest, should there be two), or null. */
export function bossNear(run) {
  let best = null;
  for (const c of run.creatures) if (c.kind === 'undertow' && c.mode !== 'dead' && far(run, c) < NEAR && (!best || far(run, c) < far(run, best))) best = c;
  return best;
}

/** The phase's name and the size it is set in: capitals when they fit, small letters when they would not. */
function lettered(n, name) {
  const fit = (s) => Math.min(BIG, (BIG * ROOM) / textWidth(ROMAN[n] + '  ' + s, BIG));
  const caps = name.toUpperCase();
  return fit(caps) >= SMALL ? [caps, fit(caps)] : [name, Math.max(SMALL, fit(name))];
}

export function createBossSlip() {
  const { el, body } = slip('boss', { w: 540, h: 76, seed: 53 });
  const mark = make('b', 'boss-phase');
  const lost = make('i', 'boss-lost');
  const now = make('i', 'boss-now');
  const life = make('div', 'boss-life', NOTCHES);
  const sway = make('div', 'boss-poise');
  const swayed = make('i', '');
  life.prepend(lost, now);
  hang(body, hang(make('div', 'boss-row'), make('b', 'boss-name', 'THE UNDERTOW'), mark), life, hang(sway, swayed, make('b', '', 'REELING: strike the eyes')));
  let up = false;
  let trail = 1;
  show(el, false);
  return {
    el,
    get shown() { return up; },
    update(run, view, dt) {
      const c = bossNear(run);
      if (c && !up) trail = lifeOf(c);
      up = !!c;
      show(el, up);
      if (!c) return;
      const p = phaseOf(c);
      const [says, size] = lettered(p.n, p.name);
      html(mark, '<i>' + ROMAN[p.n] + '</i> ' + says);
      style(mark, 'font-size', size.toFixed(1) + 'px');
      trail += (lifeOf(c) - trail) * Math.min(1, dt * EBB);
      style(now, '--k', lifeOf(c).toFixed(3));
      style(lost, '--k', Math.max(lifeOf(c), trail).toFixed(3));
      style(swayed, '--k', poiseShare(c).toFixed(2));
      flag(el, 'reeling', reeling(c));
    },
  };
}
