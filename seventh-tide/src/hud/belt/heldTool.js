// The tool in the hand, larger, at the belt's left.
import { make, hang } from '../dom/make.js';
import { html, text } from '../dom/keep.js';
import { picture } from '../icons/picture.js';
import { TOOL_WORDS } from './toolWords.js';

export function heldTool() {
  const el = make('div', 'held');
  const pic = make('span', 'held-pic');
  const word = make('b', 'held-word');
  hang(el, pic, word);
  return {
    el,
    update(run) {
      const t = run.player.tool;
      html(pic, picture(t === 'spear' && run.gear && run.gear.ironspear ? 'ironspear' : t));
      text(word, (TOOL_WORDS[t] || { name: t }).name);
    },
  };
}
