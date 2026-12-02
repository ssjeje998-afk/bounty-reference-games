// Pictures: a wet lump of clay with thumb marks; sea coal with one lit edge; a heap of grey salt with a wooden scoop; three sea-worn shards of glass; a scoop of ash.
import { block, p, INK } from '../ink.js';

export const clay = block(p('M5 36 Q6 22 16 17 Q24 8 34 16 Q44 22 43 36 Q32 43 22 41 Q10 42 5 36 Z', INK.clay)
  + p('M15 24 Q20 20 24 24 M27 21 Q32 19 35 24 M12 33 Q22 37 37 33', 'none', 1.9));

export const coal = block(p('M5 34 L10 20 L22 16 L28 26 L24 40 L10 42 Z', '#2b2f3b') + p('M24 24 L30 10 L41 13 L45 27 L38 38 L27 38 Z', '#3a4050') + p('M10 20 L16 28 L24 26 M30 10 L34 22 L45 27', 'none', 1.6).replace('<path', '<path stroke="#8d96aa"') + p('M16 33 L20 36 L15 38 Z', INK.red, 1.2));

export const salt = block(p('M4 41 Q12 22 22 18 Q32 22 44 41 Z', INK.pale) + p('M16 30 L17 31 M24 25 L25 26 M29 33 L30 34 M20 37 L21 38 M34 37 L35 38', 'none', 2.6)
  + p('M26 20 L40 5 L45 10 L32 25 Z', INK.wood) + p('M22 17 Q28 14 33 21 Q30 29 23 27 Z', INK.bark));

export const glass = block(p('M8 30 L17 8 L28 13 L22 36 L12 38 Z', INK.glass) + p('M28 20 L40 15 L44 31 L33 38 L26 32 Z', '#a9d9c9')
  + p('M14 40 L30 38 L32 44 L18 45 Z', '#4f9c9a') + p('M16 16 L20 31 M34 22 L36 32', 'none', 1.5));

export const ash = block(p('M4 42 Q9 27 19 25 Q27 19 33 27 Q42 30 45 42 Z', '#a7a39b') + p('M13 36 L14 37 M22 31 L23 32 M30 36 L31 37 M37 38 L38 39 M20 39 L21 40', 'none', 2.4) + p('M18 18 Q13 13 18 8 Q23 4 18 1 M29 18 Q25 13 30 9', 'none', 2.2) + p('M27 33 L32 30 L35 35 Z', INK.red, 1.2));
