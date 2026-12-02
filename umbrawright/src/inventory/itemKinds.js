// Everything you can carry, counted from the six small files under items/ (gathered things, food, tools,
// clothing, medicine, parts). Food says how much hunger it answers; tools say what they do in the hand.
import { clothingThings } from './items/clothingWornForWarmth.js';
import { foodThings } from './items/foodRawCookedAndPreserved.js';
import { gatheredThings } from './items/gatheredFromTheLand.js';
import { medicineThings } from './items/medicineForWounds.js';
import { partThings } from './items/partsMadeForBuilding.js';
import { toolThings } from './items/toolsHeldInTheHand.js';

export function itemKind(key) {
  return ITEM_KINDS[key];
}

export const ITEM_GROUPS = { gathered: gatheredThings(), food: foodThings(), tools: toolThings(), clothing: clothingThings(), medicine: medicineThings(), parts: partThings() };

export const ITEM_KINDS = Object.assign({}, ...Object.values(ITEM_GROUPS));

/** Food and medicine are both used with the eat key. */
export function isFood(key) {
  return ITEM_KINDS[key]?.food !== undefined;
}

/** The pouch things, in a steady order for the HUD. */
export const POUCH_ORDER = Object.keys(ITEM_KINDS).filter((key) => ITEM_KINDS[key].pouch);
