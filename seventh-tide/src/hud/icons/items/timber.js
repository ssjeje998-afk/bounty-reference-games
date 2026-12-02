// Pictures: two crossed driftwood billets; sawn planks; three net floats of cork.
import { block, p, c, INK } from '../ink.js';

export const driftwood = block(p('M5 33 L34 14 Q40 12 42 17 Q43 21 39 23 L10 42 Q4 43 3 38 Q3 35 5 33 Z', INK.wood)
  + p('M12 35 L34 20', 'none', 1.6) + c(39, 18, 3.4, INK.paper, 1.8)
  + p('M8 12 L22 18 M31 30 L43 35', 'none', 5.5) + p('M8 12 L21 17.6 M32 30.5 L43 35', INK.bark, 2.6));

export const plank = block(p('M4 33 L38 22 L45 26 L11 38 Z', INK.wood) + p('M4 33 L11 38 L11 43 L4 38 Z M11 38 L45 26 L45 31 L11 43 Z', INK.bark) + p('M3 20 L36 8 L43 12 L10 25 Z', '#c48d55') + p('M3 20 L10 25 L10 30 L3 25 Z M10 25 L43 12 L43 17 L10 30 Z', INK.bark) + p('M12 20 L24 16 M20 30 L34 26', 'none', 1.5));

export const cork = block(p('M4 36 Q18 20 44 12', 'none', 2.4) + c(13, 31, 9, INK.rope) + c(27, 21, 9, '#bd8d55') + c(40, 14, 6, INK.rope) + p('M10 28 L11 29 M15 34 L16 35 M25 18 L26 19 M30 24 L31 25', 'none', 2.2));
