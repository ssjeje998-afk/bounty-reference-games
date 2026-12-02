// Pictures: the bell line; the fog horn on its post; the scare-kite; the watchtower.
import { block, p, c, INK } from '../ink.js';

export const bell = block(p('M24 3 L24 9', 'none', 3) + p('M13 34 Q14 12 24 9 Q34 12 35 34 L40 39 L8 39 Z', '#c9a24a') + c(24, 42, 3.4, INK.bark)
  + p('M16 30 L32 30', 'none', 1.7) + p('M5 14 Q2 21 6 27 M43 14 Q46 21 42 27', 'none', 2));

export const horn = block(p('M22 26 L26 26 L27 45 L21 45 Z', INK.bark) + p('M6 20 Q18 22 26 17 Q35 11 43 4 L44 30 Q34 26 26 26 Q16 28 6 25 Z', '#d7a24a') + p('M43 4 Q36 17 44 30', INK.night, 2) + p('M15 45 L33 45', 'none', 3.6));

export const kite = block(p('M24 3 L40 18 L24 36 L8 18 Z', INK.red) + c(18, 17, 3.2, INK.paper, 1.7) + c(30, 17, 3.2, INK.paper, 1.7)
  + p('M18 25 L24 29 L30 25', 'none', 2) + p('M24 36 Q18 40 24 42 Q30 44 24 47', 'none', 2));

export const watchtower = block(p('M16 46 L20 22 M32 46 L28 22 M17 38 L31 38 M18 30 L30 30 M17 38 L29 30 M31 38 L19 30', 'none', 2.8) + p('M11 13 L37 13 L34 23 L14 23 Z', INK.wood) + p('M8 13 L24 2 L40 13 Z', INK.red) + p('M36 17 L45 13', 'none', 3.4) + p('M18 13 L18 23 M24 13 L24 23 M30 13 L30 23', 'none', 1.5));
