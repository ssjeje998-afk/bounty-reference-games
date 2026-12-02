// Picture: the cane lamp.
import { block, p, INK } from '../ink.js';

export const lamp = block(p('M24 3 Q31 3 30 9', 'none', 2.6) + p('M14 14 L34 14 L37 36 L11 36 Z', INK.amber) + p('M12 9 L36 9 L34 14 L14 14 Z', INK.red) + p('M10 36 L38 36 L36 44 L12 44 Z', INK.bark)
  + p('M24 18 Q30 25 24 32 Q18 25 24 18 Z', INK.paper, 1.6));
