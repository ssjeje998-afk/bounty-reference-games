// Pictures: a long wick; the twin lamp on one cane; the decoy, a lamp on a float; a pitch brush over a seam.
import { block, p, c, INK } from '../ink.js';

export const wick = block(p('M8 44 Q20 42 14 32 Q8 24 20 22 Q32 20 28 14', 'none', 5) + p('M8 44 Q20 42 14 32 Q8 24 20 22 Q32 20 28 14', 'none', 2.2).replace('<path', '<path stroke="' + INK.paper + '"') + p('M30 1 Q40 9 36 16 Q31 20 27 15 Q25 8 30 1 Z', INK.amber) + p('M34 40 L44 40 M36 45 L42 45', 'none', 2));

const lampAt = (x) => p('M' + (x - 8) + ' 22 L' + (x + 8) + ' 22 L' + (x + 10) + ' 38 L' + (x - 10) + ' 38 Z', INK.amber) + p('M' + (x - 10) + ' 22 L' + x + ' 14 L' + (x + 10) + ' 22 Z', INK.red) + p('M' + (x - 10) + ' 38 L' + (x + 10) + ' 38 L' + (x + 8) + ' 44 L' + (x - 8) + ' 44 Z', INK.bark);

export const twinlamp = block(p('M3 9 L45 9 M12 9 L12 14 M36 9 L36 14 M24 9 L24 2', 'none', 3) + lampAt(12) + lampAt(36));

export const decoy = block(c(24, 15, 12, '#f6dca0', 0) + p('M17 8 L31 8 L33 24 L15 24 Z', INK.amber) + p('M15 8 L24 2 L33 8 Z', INK.red) + p('M8 26 L40 26 Q39 36 24 36 Q9 36 8 26 Z', INK.rope) + p('M2 39 Q9 34 16 39 T30 39 T46 38 M6 45 Q13 41 20 45 T40 44', 'none', 2.3));

export const pitch = block(p('M3 26 L45 26 L45 34 L3 34 Z M3 37 L45 37 L45 45 L3 45 Z', INK.wood) + p('M3 33 L24 33 Q27 36 24 39 L3 39 Z', '#22242c') + p('M24 34 L20 24 L30 22 L34 32 Z', INK.rope) + p('M23 24 L34 3 L40 6 L29 24 Z', INK.bark));
