// What the tool just taken up does, for a few seconds over the belt.
import { make, hang } from '../dom/make.js';
import { text, show } from '../dom/keep.js';
import { TOOL_WORDS } from '../belt/toolWords.js';
import { atHand } from '../../inventory/store.js';

const HOLD = 4.5;

/** Shots left, for the tools that spend something. */
function leftText(run, t) {
  if (t === 'sling') return atHand(run, 'clay') + atHand(run, 'shell') + ' shot';
  const n = run.supplies ? run.supplies[t] : undefined;
  return n === undefined ? '' : n + ' left';
}

export function createToolPrompt() {
  const el = make('div', 'tool-prompt');
  const word = make('b', '');
  const left = make('span', '');
  hang(el, word, left);
  let tool = null;
  let t = 0;
  return {
    el,
    update(run, view, dt) {
      const now = run.player.tool;
      if (tool !== null && now !== tool) t = HOLD;
      tool = now;
      t = Math.max(0, t - dt);
      show(el, t > 0 && !!TOOL_WORDS[now]);
      if (t <= 0 || !TOOL_WORDS[now]) return;
      text(word, TOOL_WORDS[now].use);
      text(left, leftText(run, now));
      el.style.opacity = t > 0.6 ? '1' : String(t / 0.6);
    },
  };
}
