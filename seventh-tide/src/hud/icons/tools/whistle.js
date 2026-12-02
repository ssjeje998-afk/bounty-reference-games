// Picture: the bone whistle.
import { block, p, c, INK } from '../ink.js';

export const whistle = block(p('M4 18 L30 18 Q42 18 42 29 Q42 40 31 40 Q21 40 20 30 L4 27 Z', INK.paper) + c(31, 29, 5, INK.night, 1.8) + p('M13 18 L13 22 L18 22', 'none', 2) + p('M36 11 Q40 7 45 7 M33 7 Q36 2 41 1', 'none', 2.2) + p('M38 38 Q44 44 36 46', 'none', 2).replace('<path', '<path stroke="' + INK.red + '"'));
