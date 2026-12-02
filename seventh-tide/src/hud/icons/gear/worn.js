// Pictures of worn and carried gear from the first almanac.
import { block, p, c, INK } from '../ink.js';

export const boards = block(p('M4 24 L40 10 Q45 10 44 15 L8 30 Z', INK.wood) + p('M6 40 L42 26 Q46 27 45 31 L10 45 Z', INK.wood) + p('M20 18 L25 27 M22 34 L27 42', 'none', 3));
export const oilskin = block(p('M18 5 L30 5 L34 12 L44 42 Q24 48 4 42 L14 12 Z', INK.red) + p('M24 12 L24 44 M14 12 L34 12', 'none', 1.9));
export const lens = block(c(21, 20, 15, '#6aa7d6') + c(21, 20, 8, '#a9d3ea', 1.8) + p('M32 31 L44 44', 'none', 5));
export const sled = block(p('M4 30 L44 30 L44 36 L10 38 Q4 37 4 30 Z', INK.wood) + p('M10 30 L12 14 L36 14 L38 30 Z', INK.hide) + p('M44 32 Q46 24 40 20', 'none', 2));
export const staff = block(p('M24 45 L24 5', 'none', 5.5) + p('M24 45 L24 5', 'none', 2.5).replace('<path', '<path stroke="' + INK.paper + '"') + p('M18 12 L30 12 M20 20 L28 20 M18 28 L30 28 M20 36 L28 36', 'none', 2.2));
export const ironspear = block(p('M5 45 L29 20', 'none', 5) + p('M5 45 L29 20', 'none', 2.2).replace('<path', '<path stroke="' + INK.rope + '"') + p('M25 12 L45 3 L36 23 L30 18 Z', '#97a3b5') + p('M30 18 L45 3', 'none', 1.6));
export const plates = block(p('M12 5 L19 5 Q24 11 29 5 L36 5 L43 13 L38 20 L39 43 L9 43 L10 20 L5 13 Z', INK.red) + p('M10 22 Q24 28 38 22 M10 32 Q24 38 38 32 M24 12 L24 43', 'none', 1.9));
export const render = block(p('M5 18 L43 18 L39 40 Q24 46 9 40 Z', INK.iron) + p('M8 18 Q24 25 40 18 Q24 12 8 18 Z', '#f0d9a0', 1.8) + p('M14 46 Q12 42 16 40 M24 47 Q22 43 26 41 M33 46 Q31 42 35 39', 'none', 2.2).replace('<path', '<path stroke="' + INK.red + '"') + p('M24 2 L24 14', 'none', 3));
