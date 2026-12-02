// Pictures: a workbench with a mallet; a bunk with a blanket; a sea chest; a smoke rack hung with eels; a salt rack with trays in the sun; the punt and its pole.
import { block, p, c, INK } from '../ink.js';

export const bench = block(p('M3 25 L45 25 L45 32 L3 32 Z', INK.wood) + p('M9 32 L9 45 M39 32 L39 45', 'none', 4)
  + p('M13 13 L27 13 L27 21 L13 21 Z', INK.bark) + p('M27 17 L41 17', 'none', 3.6));

export const bunk = block(p('M4 14 L9 14 L9 42 L4 42 Z M39 24 L44 24 L44 42 L39 42 Z', INK.bark) + p('M9 26 L39 26 L39 36 L9 36 Z', INK.red)
  + p('M9 22 Q14 16 20 22 L20 28 L9 28 Z', INK.paper) + p('M25 26 L25 36 M32 26 L32 36', 'none', 1.5));

export const chest = block(p('M4 22 Q5 10 24 10 Q43 10 44 22 Z', INK.wood) + p('M4 22 L44 22 L44 41 L4 41 Z', INK.bark) + p('M12 11 L12 41 M36 11 L36 41', 'none', 3) + p('M20 18 L28 18 L28 29 L20 29 Z', INK.amber));

export const smokerack = block(p('M7 45 L13 8 M41 45 L35 8 M6 11 L42 11', 'none', 3.4)
  + p('M15 12 Q19 20 15 30 Q11 20 15 12 Z M24 12 Q28 20 24 32 Q20 20 24 12 Z M33 12 Q37 20 33 30 Q29 20 33 12 Z', INK.eel)
  + p('M18 45 Q14 41 18 37 M27 45 Q23 40 27 36', 'none', 1.9));

export const saltrack = block(c(38, 9, 6, INK.amber) + p('M8 18 L8 45 M40 18 L40 45', 'none', 3.4) + p('M4 20 L44 20 L41 26 L7 26 Z', INK.pale) + p('M4 33 L44 33 L41 39 L7 39 Z', INK.pale) + p('M12 20 Q18 13 24 20 M26 20 Q30 15 34 20 M14 33 Q20 27 27 33', 'none', 1.9));

export const punt = block(p('M30 3 L22 40', 'none', 3) + p('M3 22 L10 25 L38 25 L45 20 Q44 35 34 36 L14 36 Q5 35 3 22 Z', INK.wood) + p('M4 27 Q24 32 44 26', 'none', 3).replace('<path', '<path stroke="' + INK.red + '"') + p('M2 41 Q9 36 16 41 T30 41 T46 40', 'none', 2.4));
