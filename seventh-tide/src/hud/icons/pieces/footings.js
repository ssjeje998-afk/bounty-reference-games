// Pictures: a deck on posts; a ladder; a woven reed wall; a thatched roof; a sailcloth awning.
import { block, p, INK } from '../ink.js';

export const deck = block(p('M9 20 L14 20 L14 44 L9 44 Z M34 20 L39 20 L39 44 L34 44 Z', INK.bark) + p('M3 12 L45 12 L45 21 L3 21 Z', INK.wood)
  + p('M13 12 L13 21 M24 12 L24 21 M35 12 L35 21 M14 34 L34 24', 'none', 1.7));

export const ladder = block(p('M14 4 L19 4 L16 45 L11 45 Z M30 4 L35 4 L38 45 L33 45 Z', INK.wood) + p('M17 12 L32 12 M17 21 L33 21 M16 30 L34 30 M15 39 L35 39', 'none', 4.4)
  + p('M17 12 L32 12 M17 21 L33 21 M16 30 L34 30 M15 39 L35 39', 'none', 1.8).replace('<path', '<path stroke="' + INK.rope + '"'));

export const wall = block(p('M5 8 L43 8 L43 42 L5 42 Z', INK.reed) + p('M5 17 L43 17 M5 33 L43 33', 'none', 3.6)
  + p('M11 8 L11 42 M18 8 L18 42 M25 8 L25 42 M32 8 L32 42 M38 8 L38 42', 'none', 1.5));

export const roof = block(p('M24 6 L46 33 L38 35 L36 32 L31 36 L27 32 L22 36 L17 32 L12 36 L9 32 L2 33 Z', INK.reed)
  + p('M24 8 L15 31 M24 8 L24 32 M24 8 L34 31', 'none', 1.6) + p('M11 36 L11 45 M37 36 L37 45', 'none', 3.2));

export const awning = block(p('M10 20 L10 45 M38 26 L38 45', 'none', 3) + p('M4 12 Q24 22 44 10 L44 24 Q40 30 36 25 Q32 30 28 26 Q24 31 20 26 Q16 30 12 25 Q8 29 4 24 Z', INK.paper) + p('M14 16 L14 26 M24 17 L24 28 M34 15 L34 26', 'none', 1.6).replace('<path', '<path stroke="' + INK.red + '"') + p('M4 12 L2 45', 'none', 1.8));
