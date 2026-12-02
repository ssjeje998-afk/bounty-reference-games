// Seven kinds of weather move through in fronts: clear, wind, rain, fog, frost, overcast and storm. Each front
// lasts part of a day and eases in, so the wind's direction (which decides where a windbreak belongs) can be
// read before it bites. `wind`, `rain` and `fog` are read by the fire and the light; `cold` by your warmth
// (frostBitesThroughTheFirelight.js); `gloom` by how far you can see eyes (overcastHidesTheMoon.js).
import { lerp } from '../world/compassWords.js';

export function stepWeather(world, dt) {
  const weather = world.weather;
  weather.untilNext -= dt;
  if (weather.untilNext <= 0) startFront(world, weather.next?.kind ?? pickNextFront(world), false, weather.next?.windAngle ?? null);
  const target = WEATHER_KINDS[weather.kind];
  const ease = Math.min(1, dt * 0.25);
  weather.rain = lerp(weather.rain, target.rain, ease);
  weather.fog = lerp(weather.fog, target.fog, ease);
  weather.wind.strength = lerp(weather.wind.strength, target.wind, ease);
  weather.cold = lerp(weather.cold ?? 0, target.cold ?? 0, ease);
  weather.gloom = lerp(weather.gloom ?? 0, target.gloom ?? 0, ease);
  if (weather.rain > 0.5 || weather.fog > 0.5 || weather.cold > 0.5 || weather.gloom > 0.5 || weather.wind.strength > 0.6 || weather.kind === 'clear') world.stats.weathers[weather.kind] = 1;
  // The wind backs and veers a little all the time.
  const turn = weather.windAngle + Math.sin(world.time * 0.05) * 0.2;
  weather.wind.dx = Math.cos(turn);
  weather.wind.dz = Math.sin(turn);
}

export const WEATHER_KINDS = {
  clear: { name: 'CLEAR', wind: 0.12, rain: 0, fog: 0 },
  wind: { name: 'WIND', wind: 0.85, rain: 0, fog: 0 },
  rain: { name: 'RAIN', wind: 0.45, rain: 1, fog: 0.15 },
  fog: { name: 'FOG', wind: 0.05, rain: 0, fog: 1 },
  frost: { name: 'FROST', wind: 0.08, rain: 0, fog: 0, cold: 1 },
  overcast: { name: 'OVERCAST', wind: 0.3, rain: 0, fog: 0, gloom: 1 },
  storm: { name: 'STORM', wind: 0.95, rain: 1, fog: 0.2, gloom: 0.6 },
};

export function newWeather(rng) {
  const windAngle = Math.PI / 2 + (rng() - 0.5) * 0.8; // from the north to begin with: it blows toward +z
  // The first front is always wind, already forecast on day one: it teaches that the light leans.
  return { kind: 'clear', windAngle, wind: { dx: Math.cos(windAngle), dz: Math.sin(windAngle), strength: 0.12 }, rain: 0, fog: 0, cold: 0, gloom: 0, untilNext: 95, next: { kind: 'wind', windAngle: windAngle + 0.6 } };
}

export function startFront(world, kind, settle = false, windAngle = null) {
  const weather = world.weather;
  weather.kind = kind;
  weather.untilNext = 55 + world.rng() * 50;
  if (windAngle !== null) weather.windAngle = windAngle;
  else if (kind === 'wind' || kind === 'rain' || kind === 'storm') weather.windAngle += (world.rng() - 0.5) * 1.6;
  // The front after this one is chosen now, so the forecast can name it and count it down.
  const nextKind = pickNextFront(world);
  weather.next = { kind: nextKind, windAngle: nextKind === 'wind' || nextKind === 'rain' || nextKind === 'storm' ? weather.windAngle + (world.rng() - 0.5) * 1.6 : weather.windAngle };
  if (settle) {
    const target = WEATHER_KINDS[kind];
    weather.rain = target.rain;
    weather.fog = target.fog;
    weather.wind.strength = target.wind;
    weather.cold = target.cold ?? 0;
    weather.gloom = target.gloom ?? 0;
    weather.wind.dx = Math.cos(weather.windAngle);
    weather.wind.dz = Math.sin(weather.windAngle);
  }
}

function pickNextFront(world) {
  const roll = world.rng();
  const calm = world.weather.kind === 'clear';
  // The three harder skies wait for the third day; until then their share of the roll is a clear sky.
  const late = (world.night?.index ?? -1) >= 1;
  const harder = (kind) => (late ? kind : 'clear');
  if (!calm) return roll < 0.5 ? 'clear' : roll < 0.66 ? 'wind' : roll < 0.78 ? 'rain' : roll < 0.86 ? 'fog' : roll < 0.92 ? harder('frost') : roll < 0.97 ? harder('overcast') : harder('storm');
  return roll < 0.3 ? 'wind' : roll < 0.56 ? 'rain' : roll < 0.7 ? 'fog' : roll < 0.8 ? harder('frost') : roll < 0.88 ? harder('overcast') : roll < 0.94 ? harder('storm') : 'clear';
}
