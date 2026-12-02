// What Ansa wears and carries: a paper doll, four slots that each hold one garment, and the tools owned.
import { make, hang } from '../../hud/dom/make.js';
import { html } from '../../hud/dom/keep.js';
import { picture } from '../../hud/icons/picture.js';
import { sheet } from '../frame/sheet.js';
import { wearRead } from './wearRead.js';
import { paperDoll } from './paperDoll.js';
import { slotCard } from './slotCard.js';

export function createWear({ hooks, stack }) {
  const s = sheet('wear', { title: 'WHAT ANSA WEARS', mark: 'V', seed: 151, w: 1200, h: 752, onClose: () => stack.back() });
  const doll = make('div', 'doll-box');
  const slots = make('div', 'slots');
  const tools = make('div', 'owned');
  hang(s.body, doll, hang(make('div', 'wear-col'), slots, tools));
  let shown = '';

  function act(name, ...args) {
    hooks.act(name, ...args);
    draw();
  }

  function draw() {
    const run = hooks.getRun();
    if (!run) return;
    const w = wearRead(run);
    const key = JSON.stringify(w);
    if (key === shown) return;
    shown = key;
    html(doll, paperDoll(run.wear || {}));
    slots.replaceChildren(...w.slots.map((x) => slotCard(x, (id) => act('wear', id), (slot) => act('takeOff', slot))));
    html(tools, w.carried.map((t) => '<span class="tool' + (t.owned ? '' : ' not') + '">' + picture(t.id) + '<b>' + t.name + '</b></span>').join(''));
  }

  return { el: s.el, open() { shown = ''; draw(); }, update: draw };
}
