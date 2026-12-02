import { getWeatherDef, pickWeatherForPhase } from '../config/weathers.js';
import { getNightPlan } from '../config/nights.js';

export function createWeatherDirector(initialId = 'clear_sun') {
  const def = getWeatherDef(initialId);
  return {
    currentId: def.id,
    previousId: def.id,
    blend: 1.0,
    gustPhase: 0,
    current: { ...def },
  };
}

export function setWeatherImmediate(director, weatherId) {
  if (!director) return;
  const def = getWeatherDef(weatherId);
  director.currentId = def.id;
  director.previousId = def.id;
  director.blend = 1.0;
  director.current = { ...def };
}

export function transitionWeatherForPhase(director, phase, nightNumber, rng) {
  if (!director) return;
  let nextId = pickWeatherForPhase(phase, nightNumber, rng);
  if (phase === 'night') {
    const plan = getNightPlan(nightNumber);
    if (plan?.weatherId) nextId = plan.weatherId;
  }
  if (nextId !== director.currentId) {
    director.previousId = director.currentId;
    director.currentId = nextId;
    director.blend = 0;
  }
}

export function stepWeatherDirector(director, dt) {
  if (!director || dt <= 0) return;
  director.gustPhase += dt * (0.8 + (director.current?.windStrength ?? 0.2) * 2.0);
  if (director.blend < 1.0) {
    director.blend = Math.min(1.0, director.blend + dt * 0.25);
    const prev = getWeatherDef(director.previousId);
    const next = getWeatherDef(director.currentId);
    const t = director.blend;
    director.current = {
      ...next,
      tempOffsetC: prev.tempOffsetC + (next.tempOffsetC - prev.tempOffsetC) * t,
      evaporationMult: prev.evaporationMult + (next.evaporationMult - prev.evaporationMult) * t,
      dewYieldMult: prev.dewYieldMult + (next.dewYieldMult - prev.dewYieldMult) * t,
      windStrength: prev.windStrength + (next.windStrength - prev.windStrength) * t,
      visibility: prev.visibility + (next.visibility - prev.visibility) * t,
      fogDensity: prev.fogDensity + (next.fogDensity - prev.fogDensity) * t,
    };
  }
}

export function getCurrentWeather(director) {
  return director?.current || getWeatherDef('clear_sun');
}
