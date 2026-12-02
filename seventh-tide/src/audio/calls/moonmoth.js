// The moonmoths: a dry flutter of many wings.
import { burst } from '../burst.js';

export const moonmoth = {
  far: (b, pan, k) => Array.from({ length: 9 }, (_, i) => i * 0.055).forEach((at) => burst(b, { type: 'highpass', from: 4200, peak: 0.035 * k, release: 0.03, at, pan })),
  tell: (b, pan, k) => Array.from({ length: 14 }, (_, i) => i * 0.03).forEach((at) => burst(b, { type: 'highpass', from: 3600, peak: 0.05 * k, release: 0.02, at, pan })),
};
