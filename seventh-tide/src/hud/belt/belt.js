// Bottom centre: the held tool and the eight-slot belt on one paper strip.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { beltSlot } from './beltSlot.js';
import { heldTool } from './heldTool.js';

export function createBelt() {
  const { el, body } = slip('belt', { w: 560, h: 66, seed: 21 });
  const held = heldTool();
  const row = make('div', 'belt-row');
  const slots = Array.from({ length: 8 }, (_, i) => beltSlot(i));
  for (const s of slots) row.appendChild(s.el);
  hang(body, held.el, row);
  return {
    el,
    update(run, view, dt) {
      held.update(run);
      slots.forEach((s, i) => s.set(run.belt[i] || null, dt));
    },
  };
}
