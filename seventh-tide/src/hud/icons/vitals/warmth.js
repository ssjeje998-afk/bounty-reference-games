// Picture: a small fire.
import { block, p, INK } from '../ink.js';

export const warmth = block(p('M25 2 Q40 15 37 28 Q34 38 24 38 Q12 38 11 27 Q11 19 18 14 Q19 20 22 20 Q26 12 25 2 Z', INK.red) + p('M24 20 Q32 26 29 32 Q24 37 19 32 Q18 26 24 20 Z', INK.amber, 1.6)
  + p('M8 44 L40 40 M8 40 L40 44', 'none', 3.2));
