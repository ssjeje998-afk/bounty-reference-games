// Pictures: a plate of rakecrab shell; a pearl in its oyster; a drop of amber with a fly in it; a long bone; a shed antler.
import { block, p, c, INK } from '../ink.js';

export const shell = block(p('M4 34 Q4 12 24 7 Q44 12 44 34 L37 40 L32 35 L24 41 L16 35 L11 40 Z', INK.red)
  + p('M10 30 Q12 17 24 13 Q36 17 38 30', 'none', 1.7) + c(18, 23, 2, INK.paper, 1.4) + c(30, 23, 2, INK.paper, 1.4) + c(24, 31, 2, INK.paper, 1.4));

export const pearl = block(p('M4 22 Q8 4 25 5 Q42 6 44 22 Q34 28 24 27 Q13 28 4 22 Z', INK.iron) + p('M10 19 Q15 10 24 9 M38 18 Q35 11 29 9', 'none', 1.5) + p('M4 28 Q24 38 44 28 Q42 44 24 44 Q7 44 4 28 Z', '#c9b7a6') + c(24, 30, 8, '#f6eef2') + p('M20 28 Q21 25 24 24', 'none', 1.6));

export const amber = block(p('M24 3 Q39 14 42 28 Q41 44 24 45 Q7 44 6 28 Q9 14 24 3 Z', INK.amber) + p('M13 24 Q16 14 23 10', 'none', 2.2).replace('<path', '<path stroke="#f8e2ac"') + p('M21 28 L29 28 L27 36 L23 36 Z M21 28 L16 25 M29 28 L34 25 M22 34 L17 38 M28 34 L33 38', INK.line, 1.5));

export const bone = block(p('M9 31 Q3 32 4 38 Q5 41 9 40 Q9 45 13 45 Q18 45 17 38 L37 17 Q44 18 45 13 Q45 9 40 9 Q41 4 37 3 Q31 2 31 10 Z', INK.paper) + p('M14 34 L32 15', 'none', 1.5));

export const antler = block(p('M6 45 Q10 34 16 28 Q12 24 4 22 L5 18 Q14 18 19 23 Q22 14 18 5 L23 4 Q29 12 25 22 Q32 18 34 6 L39 6 Q40 18 31 25 Q38 24 43 19 L46 23 Q38 32 24 31 Q16 36 13 45 Z', '#e0c9a0') + p('M11 40 Q16 32 22 28', 'none', 1.5));
