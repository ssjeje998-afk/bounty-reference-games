// Picture: the siftworm, a pink ringed worm out of its burrow, its mouth opened like a flower.
import { block, p, c, INK } from '../ink.js';

export const siftworm = block(p('M4 41 Q8 34 24 34 Q40 34 44 41 Q38 47 24 47 Q10 47 4 41 Z', '#8a7355') + p('M17 40 Q15 28 20 19 L32 21 Q28 30 31 40 Q24 44 17 40 Z', '#e59a94')
  + p('M17 35 Q24 38 30.5 35 M17.4 30 Q24 33 29.6 30 M18.6 25 Q24 28 30 26', 'none', 1.7) + p('M24 22 Q14 20 8 11 Q15 10 18 12 Q17 5 24 1 Q30 6 29 12 Q35 9 43 12 Q37 21 28 22 Z', '#c93a3f')
  + p('M15 13 L18 16 L20 12 L24 16 L27 12 L30 16 L34 13', 'none', 2).replace('<path', '<path stroke="' + INK.paper + '"') + c(25, 18.6, 2.6, INK.night, 1.2));
