// Picture: the bolas.
import { block, p, c, INK } from '../ink.js';

export const bolas = block(p('M24 22 Q14 18 9 12 M24 22 Q34 18 39 12 M24 22 Q22 32 24 38', 'none', 3) + c(8, 10, 6.4, INK.iron) + c(40, 10, 6.4, INK.iron) + c(24, 40, 6.4, INK.iron) + c(24, 22, 3.4, INK.rope, 1.8) + p('M3 24 Q6 32 13 36 M45 24 Q42 32 35 36', 'none', 2));
