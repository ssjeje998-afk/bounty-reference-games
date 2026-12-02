// Pictures: the cork vest; the kelp mantle and hood; the fog hood; the waxed coat.
import { block, p, INK } from '../ink.js';

export const corkvest = block(p('M12 6 L18 6 Q24 14 30 6 L36 6 L42 14 L39 43 L9 43 L6 14 Z', INK.rope) + p('M24 12 L24 43 M8 24 L40 24 M8 34 L40 34 M15 12 L15 43 M33 12 L33 43', 'none', 1.8) + p('M19 29 L29 29', 'none', 2.6).replace('<path', '<path stroke="' + INK.red + '"'));

export const mantle = block(p('M24 3 Q38 4 38 20 L45 38 Q36 36 34 44 Q28 38 24 45 Q20 38 14 44 Q12 36 3 38 L10 20 Q10 4 24 3 Z', INK.kelp) + p('M24 10 Q32 11 31 21 Q24 27 17 21 Q16 11 24 10 Z', INK.night) + p('M14 26 L11 36 M24 28 L24 40 M34 26 L37 36', 'none', 1.6));

export const hood = block(p('M24 3 Q41 6 41 24 Q41 34 46 43 Q24 49 2 43 Q7 34 7 24 Q7 6 24 3 Z', INK.eel) + p('M24 12 Q34 14 33 25 Q30 34 24 35 Q18 34 15 25 Q14 14 24 12 Z', INK.night) + p('M14 22 Q24 28 34 22 L33 28 Q24 33 15 28 Z', INK.paper, 1.7) + p('M8 36 Q24 43 40 36', 'none', 1.7));

export const waxcoat = block(p('M17 4 L31 4 L36 11 L45 43 Q24 49 3 43 L12 11 Z', '#4a4636') + p('M24 12 L24 46 M12 12 Q24 19 36 12 M9 30 Q24 36 39 30', 'none', 1.8).replace('<path', '<path stroke="#d8b25a"') + p('M16 4 L24 12 L32 4', INK.amber, 1.9) + p('M28 20 L30 20 M28 27 L30 27', 'none', 3).replace('<path', '<path stroke="' + INK.amber + '"'));
