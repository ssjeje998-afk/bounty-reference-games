// The ropefish: a long wet slither and a suck of mud.
import { burst } from '../burst.js';
import { tone } from '../tone.js';

export const ropefish = {
  far: (b, pan, k) => burst(b, { from: 320, to: 900, q: 4, peak: 0.1 * k, attack: 0.3, release: 0.5, pan, wet: 0.2 }),
  tell: (b, pan, k) => { burst(b, { from: 900, to: 220, q: 5, peak: 0.22 * k, attack: 0.1, release: 0.3, pan }); tone(b, { from: 320, to: 70, peak: 0.16 * k, release: 0.3, pan }); },
};
