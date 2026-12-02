// Picture: the hermit, purple in a striped shell, with two long feelers and one heavy claw.
import { block, p, c, INK } from '../ink.js';

const PURPLE = '#a8437f';

export const hermit = block(p('M24 26 Q22 4 8 5 Q3 7 3 18 M29 26 Q33 7 46 13', 'none', 2.2).replace('<path', '<path stroke="' + PURPLE + '"') + c(25, 24, 14, '#e8e2cf')
  + p('M16 14 Q24 20 23 37 M24 10.5 Q33 18 32 36 M13 20 Q16 28 16 34', 'none', 3.4).replace('<path', '<path stroke="#6fb0a8"') + c(25, 24, 14, 'none')
  + p('M15 33 Q18 26 27 27 Q35 28 35 35 Q30 41 22 40 Q15 39 15 33 Z', PURPLE) + p('M15 35 L6 34 L3 43 M18 39 L12 46 M28 40 L30 46', 'none', 3.4).replace('<path', '<path stroke="' + PURPLE + '"')
  + p('M33 32 Q37 24 43 27 Q47 32 43 36 Q46 41 41 43 Q34 43 33 37 Z', PURPLE) + p('M43 36 L38 35', 'none', 1.8) + c(21.5, 25, 2.6, '#fff6dc', 1.4) + c(29, 25, 2.6, '#fff6dc', 1.4) + c(21.8, 25, 1, INK.line, 0.4) + c(29.2, 25, 1, INK.line, 0.4));
