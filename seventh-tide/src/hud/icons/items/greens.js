// Pictures: a curling kelp frond; a frond of dulse; a sprig of samphire; a head of sea kale.
import { block, p, c, INK } from '../ink.js';

export const kelp = block(p('M23 45 Q16 34 24 27 Q32 20 22 12 Q17 8 22 3 Q35 8 31 18 Q27 26 31 32 Q34 38 28 45 Z', INK.kelp)
  + p('M24 27 Q10 26 7 14 Q18 13 24 21 Z', INK.moss) + p('M31 31 Q42 30 43 18 Q33 19 30 26 Z', INK.moss) + c(26, 37, 2.2, INK.paper, 1.5));

export const dulse = block(p('M23 45 Q24 36 20 30 Q6 32 5 20 Q13 18 18 23 Q12 10 19 4 Q25 9 24 18 Q29 7 38 5 Q40 14 30 22 Q42 18 45 26 Q38 34 27 30 Q28 38 28 45 Z', '#9c3b55') + p('M24 34 L22 22 M25 30 L34 12 M23 28 L11 23 M27 28 L40 26', 'none', 1.6));

const stem = (d) => p(d, 'none', 6.4) + p(d, 'none', 2.8).replace('<path', '<path stroke="#7fa35a"');

export const samphire = block(stem('M24 46 L24 8') + stem('M24 34 Q12 30 10 16') + stem('M24 34 Q36 30 38 16') + stem('M24 22 Q18 18 17 8') + stem('M24 22 Q30 18 31 8') + p('M21 28 L27 28 M21 16 L27 16 M12 24 L17 22 M31 22 L36 24', 'none', 1.5));

export const kale = block(p('M24 45 Q22 34 20 28 Q6 34 4 22 Q4 12 14 12 Q15 3 25 4 Q35 3 35 13 Q45 13 44 24 Q42 34 28 28 Q27 36 27 45 Z', INK.kelp) + p('M24 30 L24 10 M22 26 Q14 24 10 19 M26 26 Q34 23 38 19 M24 18 L18 12 M24 18 L30 12', 'none', 1.7) + p('M4 22 Q8 28 14 27', 'none', 1.6).replace('<path', '<path stroke="#cfe0b4"'));
