import { RECIPES, canCraftRecipe, getRecipeById } from '../config/recipes.js';
import { addInventoryItem, consumeInventoryItem } from '../world/worldState.js';
import { recordDiscovery } from '../save/journalArchive.js';
import { playCraftSuccess } from '../audio/uiChimes.js';
import { spawnDamageNumber } from '../combat/damageNumbers.js';

export function craftRecipe(world, recipeId, audio = null) {
  if (!world?.inventory) return { ok: false, reason: 'invalid' };
  const recipe = getRecipeById(recipeId);
  if (!recipe) return { ok: false, reason: 'missing_recipe' };
  if (!canCraftRecipe(recipe, world.inventory)) {
    return { ok: false, reason: 'missing_materials' };
  }

  for (const [itemId, amt] of Object.entries(recipe.cost)) {
    if (!consumeInventoryItem(world, itemId, amt)) {
      return { ok: false, reason: 'consume_failed' };
    }
  }

  const outputs = Object.entries(recipe.output || {});
  if (outputs.length > 0) {
    for (const [outId, outAmt] of outputs) {
      addInventoryItem(world, outId, outAmt);
    }
  }

  if (world.stats) world.stats.crafted = (world.stats.crafted || 0) + 1;
  recordDiscovery(world.journal, 'recipe', recipe.id);
  if (world.player) {
    spawnDamageNumber(world, world.player.x, world.player.y + 1.5, world.player.z, `CRAFTED ${recipe.name.toUpperCase()}`, 'gather');
  }
  if (audio) playCraftSuccess(audio);
  return { ok: true, recipe };
}

export function listCraftableRecipes(world) {
  const inv = world?.inventory || {};
  return RECIPES.filter((r) => canCraftRecipe(r, inv));
}

export function filterRecipesByCategory(category = 'all') {
  if (!category || category === 'all') return RECIPES;
  return RECIPES.filter((r) => r.category === category);
}

export function getRecipeSummary(recipe, inventory = {}) {
  if (!recipe) return null;
  const parts = Object.entries(recipe.cost).map(([id, amt]) => `${amt} ${id.toUpperCase()}`);
  return {
    id: recipe.id,
    name: recipe.name,
    category: recipe.category,
    costText: parts.join(' · '),
    tag: recipe.tag,
    craftable: canCraftRecipe(recipe, inventory),
  };
}

export function countCraftableRecipes(world) {
  return listCraftableRecipes(world).length;
}
