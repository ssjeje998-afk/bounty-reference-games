// THE CHOICE PANEL: when a scarce thing has two uses, both are written out with their exact effects and a key
// each: "LAST 3 LOGS  [Z] FEED THE FIRE: +40 s OF LIGHT  [X] LANTERN POST: LIGHTS THE EAST LANE". What the panel
// offers and what the keys do both come from choice/scarceThingWithTwoUses.js.
import { choiceNow } from '../choice/scarceThingWithTwoUses.js';
import { CHALK, CHARCOAL, EMBER, FIRELIGHT, chalkWords, plank } from './charcoalAndChalkInk.js';

export const CHOICE_PANEL_HEIGHT = 178;

export function drawChoicePanel(ctx, world, x, y, width, time) {
  const choice = choiceNow(world);
  if (!choice) return false;
  const beat = 0.5 + Math.sin(time * 5) * 0.5;
  plank(ctx, x, y, width, CHOICE_PANEL_HEIGHT, { fill: '#3a2416', round: 10, alpha: 0.96, rim: 3.5, rimColour: beat > 0.5 ? EMBER : '#c85a20' });
  chalkWords(ctx, choice.title, x + 12, y + 20, 24, { colour: EMBER });
  chalkWords(ctx, choice.sub, x + width - 12, y + 21, 15, { align: 'right', colour: '#e3d3b0', outlineWidth: 2.5 });
  drawOption(ctx, 'Z', choice.z, x + 8, y + 38, width - 16);
  chalkWords(ctx, 'OR', x + width / 2, y + 106, 14.5, { align: 'center', colour: '#e3d3b0', outlineWidth: 2.5 });
  drawOption(ctx, 'X', choice.x, x + 8, y + 112, width - 16);
  return true;
}

function drawOption(ctx, key, option, x, y, width) {
  const height = 60;
  plank(ctx, x, y, width, height, { fill: option.ok ? '#5a3d24' : '#2b1f1a', rim: 2, round: 7 });
  // The key cap: a chalk-white tile with the letter cut into it.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 12, 36, 36, 6);
  ctx.fillStyle = option.ok ? CHALK : '#8d7f6c';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = CHARCOAL;
  ctx.stroke();
  ctx.restore();
  chalkWords(ctx, key, x + 26, y + 31, 26, { align: 'center', colour: CHARCOAL, outline: 'rgba(0,0,0,0)', outlineWidth: 0.1 });
  const tx = x + 54;
  chalkWords(ctx, option.label, tx, y + 14, 18, { colour: option.ok ? CHALK : '#a99a84' });
  chalkWords(ctx, option.effect, tx, y + 33, 16, { colour: option.ok ? FIRELIGHT : '#a99a84', outlineWidth: 2.5 });
  const third = option.ok ? option.cost : option.why;
  if (third) chalkWords(ctx, third, tx, y + 49, 14, { colour: '#ff9c86', outlineWidth: 2.5 });
}
