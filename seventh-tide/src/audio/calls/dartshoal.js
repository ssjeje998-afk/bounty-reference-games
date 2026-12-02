// The dartshoal: a rush of small fins, then the hiss of them in the air.
import { burst } from '../burst.js';

export const dartshoal = {
  far: (b, pan, k) => burst(b, { type: 'highpass', from: 3200, peak: 0.07 * k, attack: 0.2, release: 0.4, pan }),
  tell: (b, pan, k) => [0, 0.07, 0.14, 0.21].forEach((at) => burst(b, { type: 'highpass', from: 2400, to: 5200, peak: 0.12 * k, release: 0.08, at, pan })),
};
