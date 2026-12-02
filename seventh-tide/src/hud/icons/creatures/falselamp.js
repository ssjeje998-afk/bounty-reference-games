// Picture: the false lamp.
import { block, p, c, INK } from '../ink.js';

export const falselamp = block(p('M4 32 Q8 18 24 18 Q40 19 44 33 Q36 44 22 43 Q8 42 4 32 Z', INK.night) + p('M6 33 L12 38 L16 32 L21 39 L26 32 L31 38 L35 32 L40 36', INK.paper, 1.8)
  + p('M26 18 Q27 7 37 8', 'none', 2.4) + c(38, 9, 5, INK.amber) + c(33, 25, 2.2, INK.paper, 1.4));
