// Picture: the rakecrab, one claw drawn out into a tall rake.
import { block, p, c, INK } from '../ink.js';

export const rakecrab = block(p('M8 31 L2 36 L3 45 M12 35 L8 45 M34 35 L36 45 M37 31 L43 37 L42 45', 'none', 2.6) + p('M4 30 Q6 17 21 16 Q35 17 38 29 Q32 38 21 37 Q9 38 4 30 Z', INK.red)
  + p('M10 33 Q21 37 32 32', 'none', 3).replace('<path', '<path stroke="' + INK.paper + '"') + p('M34 27 Q42 24 40 15 L39 3 L46 1 L45 16 Q46 28 37 32 Z', INK.red)
  + p('M39 6 L33 5 M39.5 11 L33 10 M39.5 16 L34 16', 'none', 2.4) + p('M4 22 Q1 12 9 9 Q18 8 17 16 Q16 23 9 24 Z', '#b5351f') + p('M11 10 Q16 12 15 17', 'none', 1.6)
  + c(20, 23, 2.4, INK.paper, 1.4) + c(28, 23, 2.4, INK.paper, 1.4) + c(20.4, 23, 0.9, INK.line, 0.4) + c(28.4, 23, 0.9, INK.line, 0.4));
