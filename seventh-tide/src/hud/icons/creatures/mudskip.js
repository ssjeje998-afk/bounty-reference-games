// Picture: the mudskip.
import { block, p, c, INK } from '../ink.js';

export const mudskip = block(p('M3 34 Q10 28 12 32 Q20 22 32 24 Q45 26 44 34 Q40 42 26 41 Q14 41 10 36 Q8 40 3 40 Z', '#8d9a62') + p('M17 26 Q22 10 32 14 Q30 20 33 24', INK.rose) + c(36, 22, 4, INK.paper) + c(37, 22, 1.5, INK.line) + p('M24 40 L20 45 L28 45 M34 34 Q38 36 42 33', 'none', 2));
