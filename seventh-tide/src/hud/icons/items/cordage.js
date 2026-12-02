// Pictures: a hank of rope; a tied bundle of cut reeds; a folded length of netting; a torn square of sailcloth.
import { block, p, c, INK } from '../ink.js';

export const rope = block(c(24, 6, 4.6, INK.paper) + p('M24 12 Q5 16 5 33 Q5 46 15 46 Q24 45 24 32 Q24 45 33 46 Q43 46 43 33 Q43 16 24 12 Z', INK.rope)
  + p('M22 17 Q10 22 10 34 Q10 42 15 42 Q20 41 20.5 30 M26 17 Q38 22 38 34 Q38 42 33 42 Q28 41 27.5 30 M23 19 Q15 24 15 35 M25 19 Q33 24 33 35', 'none', 1.8)
  + p('M15 10 L33 10 L32 19 L16 19 Z', '#a87a40') + p('M19 10 L16.5 18 M24 10 L21.5 19 M29 10 L26.5 19 M33 11 L31 18', 'none', 1.6));

export const reed = block(p('M14 44 L10 8 L16 4 L20 44 Z', INK.reed) + p('M20 44 L21 3 L27 3 L27 44 Z', INK.moss)
  + p('M27 44 L32 5 L38 9 L33 44 Z', INK.reed) + p('M11 27 L36 27 L35 33 L12 33 Z', INK.rope) + p('M23 33 L20 41', 'none', 2));

export const netting = block(p('M5 10 Q24 2 43 10 L40 40 Q24 46 8 40 Z', INK.rope) + p('M12 8 L38 40 M22 5 L41 28 M36 8 L9 38 M26 5 L7 27 M6 20 L26 43 M42 20 L22 43', 'none', 1.7) + c(9, 10, 3.4, INK.red, 1.7) + c(24, 7, 3.4, INK.red, 1.7) + c(39, 10, 3.4, INK.red, 1.7));

export const sailcloth = block(p('M6 8 L40 5 L43 40 L34 37 L29 43 L21 38 L14 42 L5 38 Z', INK.paper) + p('M17 7 L18 40 M29 6 L31 40', 'none', 1.5) + p('M6 8 Q4 14 9 15 M40 5 Q45 10 39 13', 'none', 2)
  + p('M20 18 L28 17 L28 25 L21 26 Z', INK.red, 1.6));
