// How much there is in the book, counted from the real catalogs.
import { COUNTS } from '../../world/counts.js';

/** countsRead() -> [[number, word], ...] */
export const countsRead = () => [[COUNTS.recipes, 'recipes'], [COUNTS.builds, 'builds'], [COUNTS.creatures, 'creatures'], [COUNTS.places, 'places']];
