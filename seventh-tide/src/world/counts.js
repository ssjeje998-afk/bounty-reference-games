// How much there is in the game, counted from the catalogs themselves.
import { RECIPES } from '../craft/book.js';
import { PIECES } from '../build/catalog.js';
import { ITEMS } from '../inventory/items.js';
import { STATS } from '../creatures/stats.js';
import { WEATHERS } from '../weather/kinds.js';
import { HANDS, POSTS } from '../hands/roster.js';
import { ORDERS } from '../orders/pool.js';
import { GIFTS } from '../gifts/table.js';
import { FEATS } from '../feats/table.js';
import { PLACES } from './places.js';

export const COUNTS = {
  recipes: RECIPES.length,
  builds: PIECES.length,
  goods: Object.keys(ITEMS).length,
  creatures: Object.keys(STATS).length,
  weathers: Object.keys(WEATHERS).length,
  places: PLACES.length,
  hands: HANDS.length,
  posts: POSTS.length,
  orders: ORDERS.length,
  gifts: GIFTS.length,
  feats: FEATS.length,
};
