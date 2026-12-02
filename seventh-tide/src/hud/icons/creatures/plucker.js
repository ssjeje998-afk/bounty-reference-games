// Picture: the plucker.
import { block, p, c, INK } from '../ink.js';

export const plucker = block(p('M2 14 Q14 10 22 22 Q32 8 46 10 Q40 22 30 29 Q26 38 14 38 L18 30 Q8 24 2 14 Z', '#8c8f98') + p('M30 29 Q36 25 40 28 L45 33 L37 33 Q33 35 30 33', INK.amber, 1.8) + c(35, 29, 1.2, INK.line) + p('M8 16 L16 23 M40 14 L31 22', 'none', 1.5));
