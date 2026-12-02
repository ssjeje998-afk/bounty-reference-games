// Rain on water, boards and hat.
import { createBed } from '../bed.js';

export function createRain(bus) {
  const bed = createBed(bus, { type: 'highpass', freq: 1800, q: 0.2 });
  return (run) => bed.set((run.weather.rain || 0) * 0.07, 1500 + (run.weather.rain || 0) * 900);
}
