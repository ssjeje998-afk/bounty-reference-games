// Wind over open flats, gusting with the weather.
import { createBed } from '../bed.js';

export function createWind(bus) {
  const low = createBed(bus, { type: 'bandpass', freq: 260, q: 0.8 });
  const high = createBed(bus, { type: 'bandpass', freq: 900, q: 3 });
  return (run, time) => {
    const w = Math.min(1, run.weather.wind / 16);
    const gust = 0.75 + Math.sin(time * 0.43) * 0.18 + Math.sin(time * 1.13) * 0.1;
    low.set(0.04 + w * 0.22 * gust, 200 + w * 260 * gust);
    high.set(w * w * 0.09 * gust, 620 + gust * 520);
  };
}
