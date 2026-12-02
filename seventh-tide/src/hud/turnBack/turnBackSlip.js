// Away from home with the flood due: the moment you must turn back, and the two times it is made of, all in seconds.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { text, show, flag } from '../dom/keep.js';
import { turnBack } from '../../tide/turnBack.js';

const HOME_R = 26;
const WARN_SECONDS = 260;
const secs = (s) => Math.max(0, Math.round(s)) + ' s';

export function createTurnBackSlip() {
  const { el, body } = slip('turnback', { w: 340, h: 54, seed: 37 });
  const head = make('b', 'turn-head');
  const why = make('span', 'turn-why');
  hang(body, head, why);
  let up = false;
  return {
    el,
    get shown() { return up; },
    update(run) {
      const p = run.player;
      const away = Math.hypot(p.x, p.z) > HOME_R && !p.onDeck;
      const t = away ? turnBack(run) : null;
      up = !!t && (t.cut || t.floodSeconds < WARN_SECONDS);
      show(el, up);
      if (!up) return;
      const late = t.cut || t.margin <= 0;
      text(head, late ? 'CUT OFF: FIND HIGH GROUND' : 'TURN BACK IN ' + secs(t.margin));
      text(why, 'walk home ' + secs(t.walkSeconds) + ', water ' + (t.floodSeconds <= 0 ? 'is here' : 'here in ' + secs(t.floodSeconds)));
      flag(el, 'late', late || t.margin < 20);
    },
  };
}
