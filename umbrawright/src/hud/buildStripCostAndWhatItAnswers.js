// THE BUILD STRIP: every thing you can make, always on screen, each card with its number key, its cost in gathered
// things (red when the belt is short) and the danger it answers: TORCH / STILT, LANTERN / PACK LANES, SPIKES /
// BRUNT, ROOF / RAIN. [C] wakes the strip and the number keys craft from it; it is the crafting list.
import { canCraft } from '../craft/craftFromTheBelt.js';
import { ANSWERS, PAGE, PIECE_CARD_COUNT, RECIPE_COUNT, RECIPE_PAGES } from '../craft/recipes.js';
import { countOf } from '../inventory/beltOfSixSlots.js';
import { CHALK, CHARCOAL, FIRELIGHT, chalkWords, chalkWordsToFit, plank } from './charcoalAndChalkInk.js';
import { drawItemIcon } from './itemIcons.js';

export function drawBuildStrip(ctx, world, x, y, width, time) {
  const open = world.craftOpen;
  const page = world.craftPage ?? 0;
  const pages = RECIPE_PAGES.length;
  const RECIPES = RECIPE_PAGES[page].recipes;
  const gap = 3;
  const card = (width - gap * (PAGE - 1)) / PAGE;
  const title = chalkWords(ctx, open ? `CRAFT ${page + 1}/${pages} · ${RECIPE_PAGES[page].title}: PRESS 1-${RECIPES.length}` : '[C] CRAFT', x + 2, y - 11, 16, { colour: open ? (Math.sin(time * 7) > 0 ? FIRELIGHT : CHALK) : FIRELIGHT, outlineWidth: 3 });
  chalkWordsToFit(ctx, open ? `COST / WHAT IT ANSWERS   [C] ${page + 1 < pages ? `NEXT: ${RECIPE_PAGES[page + 1].title}` : 'CLOSE'}   ${RECIPE_COUNT} RECIPES + ${PIECE_CARD_COUNT} PIECES` : 'COST  /  WHAT IT ANSWERS', x + (open ? title + 18 : 88), y - 11, 15, x + width - (x + (open ? title + 18 : 88)) - 4, { colour: '#e3d3b0', outlineWidth: 3 });
  RECIPES.forEach((recipe, i) => {
    const cx = x + i * (card + gap);
    const can = canCraft(world, recipe);
    const answer = ANSWERS[recipe.key];
    const held = world.placing?.kind === recipe.builds;
    plank(ctx, cx, y, card, 76, { fill: held ? '#7a5630' : can ? '#5a3f26' : '#33261e', rim: held || (open && can) ? 3 : 2, rimColour: held ? FIRELIGHT : open && can ? '#e0a050' : CHARCOAL, round: 7, alpha: 0.96 });
    // The number key, burned into a round brand at the corner.
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + 13, y + 14, 10, 0, Math.PI * 2);
    ctx.fillStyle = can ? FIRELIGHT : '#6d5f4c';
    ctx.fill();
    ctx.restore();
    chalkWords(ctx, String(i + 1), cx + 13, y + 15, 15, { align: 'center', colour: CHARCOAL, outline: 'rgba(0,0,0,0)', outlineWidth: 0.1 });
    chalkWordsToFit(ctx, answer.short, cx + 27, y + 15, 15.5, card - 31, { colour: can ? CHALK : '#c9bba4', outlineWidth: 2.5 });
    // The cost, item by item, in the belt's own icons.
    // Three inputs are drawn a little closer together than two, so every card stays the same width.
    const inputs = Object.keys(recipe.cost);
    const step = inputs.length > 2 ? 27 : 38;
    let ix = cx + (inputs.length > 2 ? 12 : 15);
    for (const item of inputs) {
      const have = countOf(world.belt, item) >= recipe.cost[item];
      drawItemIcon(ctx, item, ix, y + 39, inputs.length > 2 ? 20 : 24);
      chalkWords(ctx, String(recipe.cost[item]), ix + (inputs.length > 2 ? 9 : 12), y + 40, inputs.length > 2 ? 15 : 17, { colour: have ? CHALK : '#ff7a66', outlineWidth: 2.5 });
      ix += step;
    }
    chalkWordsToFit(ctx, answer.answers, cx + card / 2, y + 63, 14, card - 8, { align: 'center', colour: answer.ink, alpha: can ? 1 : 0.8, outlineWidth: 2.5 });
  });
}
