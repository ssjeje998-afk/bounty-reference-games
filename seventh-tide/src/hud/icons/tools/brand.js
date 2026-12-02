// Picture: the firebrand.
import { block, p, INK } from '../ink.js';

export const brand = block(p('M7 45 L24 24', 'none', 6) + p('M7 45 L24 24', 'none', 2.8).replace('<path', '<path stroke="' + INK.wood + '"')
  + p('M38 2 Q46 14 42 23 Q38 31 29 30 Q21 28 22 20 Q23 14 29 12 Q30 16 33 16 Q37 10 38 2 Z', INK.amber) + p('M35 15 Q39 20 36 24 Q32 28 28 24 Q28 19 35 15 Z', INK.red, 1.4));
