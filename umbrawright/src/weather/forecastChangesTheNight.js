// THE FORECAST: the next front is decided before it arrives, and the HUD says what it is, how many seconds away,
// and exactly what it will do to your light: "RAIN IN 40 s: FIRE BURNS 50% FASTER". Every number here is read
// from the rule that applies it, so the forecast cannot promise something the weather does not do.
import { RAIN_SHRINKS_BY, fireIsRoofed } from './rainShrinksTheFire.js';
import { WEATHER_KINDS } from './weatherFrontsByDay.js';
import { FROST_CHILL_PER_SECOND } from './frostBitesThroughTheFirelight.js';
import { OVERCAST_TAKES } from './overcastHidesTheMoon.js';
import { compassWord } from '../world/compassWords.js';

export function forecastOf(world) {
  const weather = world.weather;
  const next = weather.next ?? { kind: 'clear', windAngle: weather.windAngle };
  const seconds = Math.max(1, Math.ceil(weather.untilNext));
  const from = compassWord(-Math.cos(next.windAngle), -Math.sin(next.windAngle));
  const toward = compassWord(Math.cos(next.windAngle), Math.sin(next.windAngle));
  const target = WEATHER_KINDS[next.kind];
  let headline = `CLEAR SKY IN ${seconds} s`;
  let effect = 'THE FIRE BURNS AT ITS EASIEST';
  if (next.kind === 'rain') {
    headline = `RAIN IN ${seconds} s`;
    effect = fireIsRoofed(world) ? 'YOUR ROOF KEEPS THE FIRE DRY' : `FIRE BURNS ${Math.round(target.rain * 50)}% FASTER, LIGHT ${Math.round(RAIN_SHRINKS_BY * 100)}% SMALLER`;
  } else if (next.kind === 'wind') {
    headline = `WIND TURNS ${from} IN ${seconds} s`;
    effect = `LIGHT LEANS ${toward}, FIRE BURNS ${Math.round(target.wind * 70)}% FASTER`;
  } else if (next.kind === 'fog') {
    headline = `FOG IN ${seconds} s`;
    effect = 'EYES SHOW AT HALF THE DISTANCE';
  } else if (next.kind === 'frost') {
    headline = `FROST IN ${seconds} s`;
    effect = `WARMTH FALLS ${FROST_CHILL_PER_SECOND} A SECOND FASTER: STAY CLOSE IN`;
  } else if (next.kind === 'overcast') {
    headline = `OVERCAST IN ${seconds} s`;
    effect = `NO MOON: EYES SHOW ${Math.round(OVERCAST_TAKES * 100)}% NEARER`;
  } else if (next.kind === 'storm') {
    headline = `STORM IN ${seconds} s`;
    effect = fireIsRoofed(world) ? 'ROOFED FIRE STAYS DRY; LIGHTNING SHOWS THEM' : `RAIN AND WIND AT ONCE: LIGHT ${Math.round(RAIN_SHRINKS_BY * 100)}% SMALLER`;
  }
  return { kind: next.kind, seconds, headline, effect, now: nowWords(world) };
}

/** What the sky is doing this second. */
export function nowWords(world) {
  const weather = world.weather;
  const from = compassWord(-weather.wind.dx, -weather.wind.dz);
  if (weather.kind === 'wind') return `NOW: HARD WIND FROM THE ${from}`;
  if (weather.kind === 'rain') return `NOW: RAIN · WIND FROM THE ${from}`;
  if (weather.kind === 'fog') return 'NOW: FOG ON THE EDGE OF THE LIGHT';
  if (weather.kind === 'frost') return 'NOW: HARD FROST · STILL AIR';
  if (weather.kind === 'overcast') return 'NOW: OVERCAST · NO MOON';
  if (weather.kind === 'storm') return `NOW: STORM FROM THE ${from}`;
  return `NOW: CLEAR · LIGHT WIND FROM THE ${from}`;
}
