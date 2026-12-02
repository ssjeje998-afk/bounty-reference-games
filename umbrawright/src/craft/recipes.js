// Everything the craft strip offers, gathered from the files under recipes/ into its six pages. A card is either
// a RECIPE (it makes a thing you carry, or does something at the fire) or a PIECE (it builds one of the pieces in
// build/pieces). The two are counted apart: RECIPE_COUNT never counts a piece, and never counts one output twice.
// Each answers a danger: a torch turns the stilt, a lens post burns the dimwalker, a fur cloak stops the
// hoarbreath, salt fish gives the greasemaw nothing to smell, and every buildable piece answers a creature,
// the weather or hunger. The rule each one relies on lives in creatures/, light/, weather/, cook/ or gather/.
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { campBasicRecipes } from './recipes/campBasics.js';
import { fireAndRackRecipes } from './recipes/cookedAtTheFireAndTheRack.js';
import { foodAndMedicineRecipes } from './recipes/foodAndMedicine.js';
import { lightRecipes } from './recipes/lightAgainstTheDark.js';
import { partAndClothingRecipes } from './recipes/partsAndClothing.js';
import { toolAndTrapRecipes } from './recipes/toolsAndTraps.js';
import { wallAndWatchRecipes } from './recipes/wallsShelterAndWatch.js';

export function recipeList() {
  return RECIPES;
}

/** A card that builds a piece takes its name, cost and words from the piece itself. */
function filledIn(recipe) {
  if (!recipe.builds) return recipe;
  const piece = BUILDABLE_PIECES[recipe.builds];
  return { key: recipe.builds, name: piece.name, cost: piece.cost, answers: piece.does, ...recipe };
}

/** The pages of the craft strip: [C] opens the first and turns to the next. */
export const RECIPE_PAGES = [
  { title: 'CAMP BASICS', recipes: campBasicRecipes().map(filledIn) },
  { title: 'LIGHT', recipes: lightRecipes().map(filledIn) },
  { title: 'WALLS AND WATCH', recipes: wallAndWatchRecipes().map(filledIn) },
  { title: 'TOOLS AND TRAPS', recipes: toolAndTrapRecipes().map(filledIn) },
  { title: 'PARTS AND CLOTHES', recipes: partAndClothingRecipes().map(filledIn) },
  { title: 'FOOD AND MEDICINE', recipes: foodAndMedicineRecipes().map(filledIn) },
];

export const PAGE = 9;

export const RECIPES = RECIPE_PAGES.flatMap((page) => page.recipes);

/** The two short lines on each card of the strip, by recipe key. */
export const ANSWERS = Object.fromEntries(RECIPES.map((recipe) => [recipe.key, { short: recipe.short, answers: recipe.vs, ink: recipe.ink }]));

/** Food made at the fire and on the rack, not from the strip. */
export const FOOD_RECIPES = fireAndRackRecipes();

/** What a recipe gives: the item it makes, or (smoke on the fire, peat on the fire) the thing it does. */
const outputOf = (recipe) => recipe.makes ?? recipe.key;

/** The distinct things made by recipes that are not buildable pieces: strip cards, the fire, the rack, the smokehouse. */
export const RECIPE_OUTPUTS = [...new Set([...RECIPES.filter((recipe) => !recipe.builds), ...FOOD_RECIPES].map(outputOf))];

export const RECIPE_COUNT = RECIPE_OUTPUTS.length;

/** The cards of the strip that build a piece. */
export const PIECE_CARD_COUNT = RECIPES.filter((recipe) => recipe.builds).length;

export function costInWords(cost) {
  return Object.keys(cost).map((item) => `${cost[item]} ${item.toUpperCase()}`).join(' + ');
}
