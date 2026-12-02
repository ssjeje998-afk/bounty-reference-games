// The palette of the hour: warm straw daylight, a red-gold dusk, and a moonlit blue-violet night you can read
// every shape in, with the firelight warm against it.
import { lerp } from '../world/compassWords.js';

export function skyColoursByHour(clock, weather) {
  const keys = [
    { at: 0.0, sky: [0.93, 0.66, 0.5], sun: [1.0, 0.72, 0.5], sunPower: 1.5, ambient: [0.5, 0.45, 0.5], ambientPower: 0.55 },
    { at: 0.12, sky: [0.6, 0.78, 0.9], sun: [1.0, 0.95, 0.84], sunPower: 2.6, ambient: [0.62, 0.7, 0.8], ambientPower: 0.8 },
    { at: 0.4, sky: [0.58, 0.76, 0.9], sun: [1.0, 0.93, 0.8], sunPower: 2.7, ambient: [0.62, 0.7, 0.8], ambientPower: 0.8 },
    { at: 0.47, sky: [0.98, 0.83, 0.56], sun: [1.0, 0.8, 0.5], sunPower: 2.7, ambient: [0.66, 0.6, 0.6], ambientPower: 0.7 },
    { at: 0.56, sky: [0.96, 0.5, 0.3], sun: [1.0, 0.55, 0.28], sunPower: 2.2, ambient: [0.6, 0.48, 0.5], ambientPower: 0.62 },
    { at: 0.62, sky: [0.36, 0.22, 0.4], sun: [0.9, 0.4, 0.3], sunPower: 0.7, ambient: [0.36, 0.32, 0.56], ambientPower: 0.5 },
    { at: 0.66, sky: [0.13, 0.17, 0.44], sun: [0.4, 0.46, 0.8], sunPower: 0.0, ambient: [0.36, 0.42, 0.88], ambientPower: 0.62 },
    { at: 0.94, sky: [0.13, 0.17, 0.44], sun: [0.4, 0.46, 0.8], sunPower: 0.0, ambient: [0.36, 0.42, 0.88], ambientPower: 0.62 },
    { at: 1.0, sky: [0.93, 0.66, 0.5], sun: [1.0, 0.72, 0.5], sunPower: 1.5, ambient: [0.5, 0.45, 0.5], ambientPower: 0.55 },
  ];
  let a = keys[0];
  let b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i += 1) {
    if (clock.t >= keys[i].at && clock.t <= keys[i + 1].at) {
      a = keys[i];
      b = keys[i + 1];
      break;
    }
  }
  const k = (clock.t - a.at) / Math.max(0.0001, b.at - a.at);
  const mix = (name) => [0, 1, 2].map((i) => lerp(a[name][i], b[name][i], k));
  const grey = weather ? Math.max(weather.rain * 0.55, weather.fog * 0.7, (weather.gloom ?? 0) * 0.6) : 0;
  const sky = mix('sky').map((c, i) => lerp(c, [0.5, 0.52, 0.58][i] * (1 - clock.darkness * 0.86), grey));
  // The horizon: paler and a little warmer than the sky overhead by day, a misty blue-violet band at night.
  const d = clock.darkness;
  const horizon = [lerp(Math.min(1, sky[0] * 1.08 + 0.1), sky[0] * 1.9 + 0.1, d), lerp(Math.min(1, sky[1] * 1.04 + 0.08), sky[1] * 1.75 + 0.1, d), lerp(Math.min(1, sky[2] * 1.0 + 0.04), sky[2] * 1.45 + 0.1, d)];
  return {
    sky,
    horizon,
    sun: mix('sun'),
    sunPower: lerp(a.sunPower, b.sunPower, k) * (1 - grey * 0.6),
    ambient: mix('ambient'),
    ambientPower: lerp(a.ambientPower, b.ambientPower, k),
    moonPower: clock.darkness * 1.5 * (1 - grey * 0.5),
  };
}
