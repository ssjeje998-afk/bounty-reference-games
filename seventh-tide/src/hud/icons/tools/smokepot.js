// Picture: a smoke pot trailing smoke.
import { block, p, INK } from '../ink.js';

export const smokepot = block(p('M26 16 Q16 14 18 8 Q22 2 30 6 Q36 1 42 7 Q46 14 38 17 Q34 20 28 17', INK.pale) + p('M8 24 Q8 18 20 18 Q32 18 32 24 L34 34 Q34 44 20 44 Q6 44 6 34 Z', INK.clay) + p('M14 18 L14 13 L26 13 L26 18', INK.bark) + p('M8 29 L32 29 M8 35 L32 35', 'none', 1.8));
