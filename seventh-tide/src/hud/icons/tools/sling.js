// Picture: a sling with a stone in its pouch.
import { block, p, c, INK } from '../ink.js';

export const sling = block(p('M6 5 Q16 22 19 33 M43 7 Q36 24 30 33', 'none', 2.6) + p('M15 33 Q24 28 34 33 Q33 43 24 43 Q16 43 15 33 Z', INK.hide) + c(24, 32, 6, INK.iron) + c(6, 5, 2.4, INK.rope, 1.6));
