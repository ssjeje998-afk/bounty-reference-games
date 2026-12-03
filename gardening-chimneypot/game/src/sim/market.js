// What a crop fetches today: its book price, moved by the season and the week, half again on market
// Saturdays and double at the season's Lantern Fair.
import { cropById, SEASON_DAYS } from './cropBook.js';
import { hashKey } from './rng.js';

export function priceToday(g, cropId, day = g.year[g.doy]) {
  const crop = cropById[cropId];
  const wobble = ((hashKey(`${cropId}:${Math.floor(day.doy / 7)}`) % 21) - 10) / 100; // ±10% by the week
  const inSeason = crop.seasons.includes(Math.floor(day.doy / SEASON_DAYS)) ? 1 : 1.3;
  const marketDay = day.marks.includes('fair') ? 2 : day.marks.includes('market') ? 1.5 : 1;
  return Math.round(crop.price * (1 + wobble) * inSeason * marketDay);
}

export function nextMarket(g) {
  for (let d = g.doy; d < g.year.length; d++) if (g.year[d].marks.includes('market')) return g.year[d];
  return null;
}
