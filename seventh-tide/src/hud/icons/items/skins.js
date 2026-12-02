// Pictures: a stretched hide; an eelskin pegged out; one skua feather; a puff of down.
import { block, p, c, INK } from '../ink.js';

export const hide = block(p('M10 6 L18 10 L30 10 L38 6 L42 13 L37 20 L39 32 L44 38 L38 44 L29 40 L19 40 L10 44 L4 38 L9 32 L11 20 L6 13 Z', INK.hide)
  + p('M24 14 L24 36 M18 18 L18 31 M30 18 L30 31', 'none', 1.5));

export const eelskin = block(p('M20 4 L28 4 L32 14 L29 34 L24 46 L19 34 L16 14 Z', INK.eel) + p('M24 8 L24 42 M18 18 L30 18 M19 26 L29 26 M21 34 L27 34', 'none', 1.5).replace('<path', '<path stroke="#a8bdd2"') + p('M8 10 L16 14 M40 10 L32 14 M9 36 L19 34 M39 36 L29 34', 'none', 2) + c(8, 10, 2.2, INK.wood, 1.4) + c(40, 10, 2.2, INK.wood, 1.4) + c(9, 36, 2.2, INK.wood, 1.4) + c(39, 36, 2.2, INK.wood, 1.4));

export const feather = block(p('M6 43 Q10 22 22 11 Q32 2 43 4 Q45 17 35 28 Q26 37 14 38 Z', INK.pale)
  + p('M27 8 Q40 2 43 4 Q44 12 40 20 Z', INK.eel, 1.6) + p('M5 44 L36 12 M16 30 L15 21 M22 25 L22 14 M19 32 L28 32 M26 25 L35 25', 'none', 1.6));

export const down = block(p('M8 32 Q2 24 10 19 Q9 9 20 11 Q26 3 34 10 Q44 10 42 21 Q47 30 37 34 Q33 42 24 37 Q13 42 8 32 Z', INK.pale) + p('M16 22 Q22 18 24 24 Q28 16 34 21 M14 30 Q20 27 23 31 Q28 27 34 30', 'none', 1.6));
