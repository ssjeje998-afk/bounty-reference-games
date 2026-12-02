// Picture: Old Undertow.
import { block, p, c, INK } from '../ink.js';

export const undertow = block(p('M2 42 Q4 12 24 8 Q44 12 46 42 Z', INK.night) + c(16, 27, 5, INK.amber) + c(32, 27, 5, INK.amber) + c(16, 27, 1.8, INK.line) + c(32, 27, 1.8, INK.line)
  + p('M10 17 L6 8 M18 11 L16 3 M30 11 L32 3 M38 17 L42 8', 'none', 2.6) + p('M12 38 L16 34 L20 39 L24 34 L28 39 L32 34 L36 38', 'none', 2).replace('<path', '<path stroke="' + INK.paper + '"'));
