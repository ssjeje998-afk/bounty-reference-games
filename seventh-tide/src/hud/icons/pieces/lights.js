// Pictures: a lamp post with its light on; a line of small lamps; a clay brazier alight; the stove.
import { block, p, c, INK } from '../ink.js';

export const lamppost = block(c(28, 16, 13, '#f6dca0', 0) + p('M11 45 L11 5 L28 5 L28 9', 'none', 4.6) + p('M22 10 L34 10 L32 24 L24 24 Z', INK.amber)
  + p('M22 10 L28 6 L34 10 Z', INK.red) + p('M6 45 L17 45', 'none', 4));

const bulb = (x, y) => p('M' + (x - 4.5) + ' ' + y + ' L' + (x + 4.5) + ' ' + y + ' L' + (x + 5.5) + ' ' + (y + 11) + ' L' + (x - 5.5) + ' ' + (y + 11) + ' Z', INK.amber, 1.9);

export const lampline = block(p('M4 46 L4 6 M44 46 L44 6', 'none', 3.8) + p('M4 8 Q24 24 44 8', 'none', 2.2) + bulb(12, 15) + bulb(24, 18) + bulb(36, 15));

export const brazier = block(p('M24 2 Q36 12 33 21 Q30 27 24 27 Q16 27 15 20 Q15 14 20 10 Q21 14 23 14 Q25 9 24 2 Z', INK.amber)
  + p('M24 14 Q30 19 28 23 Q24 27 20 23 Q19 18 24 14 Z', INK.red, 1.5) + p('M6 25 L42 25 L36 38 L12 38 Z', INK.clay) + p('M15 38 L12 45 M33 38 L36 45', 'none', 3));

export const stove = block(p('M28 4 L35 4 L35 16 L28 16 Z', INK.iron) + p('M5 16 L43 16 L43 21 L5 21 Z', '#4d586c') + p('M7 21 L41 21 L41 43 L7 43 Z', INK.iron) + p('M15 27 L33 27 L33 38 L15 38 Z', INK.night) + p('M24 28 Q30 32 28 38 L20 38 Q18 33 24 28 Z', INK.amber, 1.6) + p('M9 16 Q9 9 16 9 Q23 9 23 16 Z', INK.clay) + p('M10 43 L9 46 M38 43 L39 46', 'none', 3));
