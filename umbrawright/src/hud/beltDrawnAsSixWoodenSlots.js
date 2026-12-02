// The belt along the bottom: six wooden slots with what you carry drawn in them, how many, and the number key
// that selects each. The selected slot is rimmed in firelight; a tool there is the tool in your hand. Above it,
// only when there is something in it, the pouch: the small gathered things and the clothes you wear.
import { ITEM_KINDS, POUCH_ORDER } from '../inventory/itemKinds.js';
import { CHALK, FIRELIGHT, chalkWords, plank } from './charcoalAndChalkInk.js';
import { drawItemIcon } from './itemIcons.js';

export const BELT_SLOT = 64;
const GAP = 4;
export const BELT_WIDTH = 6 * BELT_SLOT + 5 * GAP;

export function drawBelt(ctx, world, left, top) {
  const belt = world.belt;
  const held = belt.slots[belt.selected];
  chalkWords(ctx, held ? `BELT · IN HAND: ${ITEM_KINDS[held.item].name}` : 'BELT · SIX SLOTS', left + 2, top - 11, 16, { colour: FIRELIGHT, outlineWidth: 3 });
  belt.slots.forEach((slot, i) => {
    const x = left + i * (BELT_SLOT + GAP);
    const selected = i === belt.selected;
    plank(ctx, x, top, BELT_SLOT, 76, { fill: selected ? '#6a4a2c' : '#3d2a1e', rim: selected ? 4 : 2.5, rimColour: selected ? FIRELIGHT : '#17121f', round: 8, alpha: 0.96 });
    chalkWords(ctx, String(i + 1), x + 7, top + 13, 15, { colour: selected ? FIRELIGHT : '#bfae90', outlineWidth: 2.5 });
    if (!slot) return;
    drawItemIcon(ctx, slot.item, x + BELT_SLOT / 2, top + 36, 54);
    const kind = ITEM_KINDS[slot.item];
    if (kind.tool) {
      if (kind.tool === 'torch') chalkWords(ctx, `${selected && world.light.dark ? Math.ceil(world.player[kind.timer]) : Math.ceil(Math.min(kind.burnsFor, world.player[kind.timer]))} s`, x + BELT_SLOT - 6, top + 64, 17, { align: 'right', colour: selected ? FIRELIGHT : '#d9c9a8' });
    } else {
      chalkWords(ctx, String(slot.count), x + BELT_SLOT - 7, top + 61, 25, { align: 'right', colour: CHALK });
    }
  });
}

/** The pouch as a row of small icons with counts, nine to a row, growing upward from just above the belt. */
export function drawPouch(ctx, world, left, bottom) {
  const held = POUCH_ORDER.filter((item) => world.belt.pouch[item] > 0);
  if (held.length === 0) return;
  const cell = 44;
  const rows = Math.ceil(held.length / 9);
  const top = bottom - rows * 30;
  plank(ctx, left, top - 4, Math.min(held.length, 9) * cell + 62, rows * 30 + 4, { fill: '#2a1c16', round: 7, alpha: 0.9, rim: 1.5, glow: false });
  chalkWords(ctx, 'POUCH', left + 7, top + 12, 13.5, { colour: FIRELIGHT, outlineWidth: 2.5 });
  held.forEach((item, i) => {
    const x = left + 62 + (i % 9) * cell;
    const y = top + 11 + Math.floor(i / 9) * 30;
    drawItemIcon(ctx, item, x + 10, y, 24);
    chalkWords(ctx, ITEM_KINDS[item].worn ? 'ON' : String(world.belt.pouch[item]), x + 24, y + 1, ITEM_KINDS[item].worn ? 11.5 : 16, { colour: ITEM_KINDS[item].worn ? '#bfe08a' : CHALK, outlineWidth: 2.5 });
  });
}
