// Pictures: the spyglass; eggs in a pan; a mug of hot toddy.
import { block, p, c, INK } from '../ink.js';

export const spyglass = block(p('M3 36 L12 28 L18 36 L9 43 Z', INK.bark) + p('M12 27 L27 15 L34 25 L19 37 Z', '#d7a24a') + p('M26 13 L39 3 Q46 8 46 16 L35 26 Z', INK.bark) + p('M39 3 Q40 12 46 16', INK.glass, 2));

export const eggpan = block(p('M30 26 L45 18', 'none', 6) + p('M30 26 L45 18', 'none', 2.4).replace('<path', '<path stroke="' + INK.wood + '"') + c(19, 28, 16, INK.iron) + p('M8 28 Q7 18 18 18 Q31 17 31 28 Q30 38 20 37 Q9 38 8 28 Z', INK.pale, 1.8) + c(15, 26, 4, INK.amber, 1.6) + c(24, 31, 4, INK.amber, 1.6));

export const toddy = block(p('M8 18 L33 18 L31 44 L10 44 Z', INK.clay) + p('M33 23 Q44 22 43 31 Q41 38 32 37', 'none', 3.4) + p('M8 18 Q20 24 33 18 Q20 13 8 18 Z', INK.amber, 1.8) + p('M15 3 Q11 7 15 11 M24 2 Q20 7 24 11', 'none', 2.2) + p('M9 28 L32 28', 'none', 1.8));
