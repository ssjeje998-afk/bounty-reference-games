// Picture: the longshank.
import { block, p, c, INK } from '../ink.js';

export const longshank = block(p('M18 24 L15 46 M26 24 L28 46', 'none', 2.6) + p('M4 22 Q14 12 28 16 Q34 20 28 25 Q16 30 4 22 Z', INK.eel) + p('M27 18 Q36 14 31 7 Q30 3 35 3 L46 8 L36 9 Q39 19 29 24', INK.pale) + c(34, 6, 1.1, INK.line));
