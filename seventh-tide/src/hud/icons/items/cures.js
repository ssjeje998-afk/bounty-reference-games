// Pictures: a kelp poultice tied with twine; a strip of bandage with its knot and tails; a tin of salve.
import { block, p, INK } from '../ink.js';

export const poultice = block(p('M6 16 L24 8 L42 16 L42 34 L24 42 L6 34 Z', INK.paper) + p('M16 20 L32 20 L32 31 L16 31 Z', INK.kelp)
  + p('M24 8 L24 42 M6 25 L42 25', 'none', 2) + p('M24 25 Q17 20 18 27 Q20 30 24 25 Q31 20 30 27 Q28 30 24 25', INK.rope, 1.4));

export const bandage = block(p('M30 25 L26 45 L32 42 L36 46 L38 27 Z M37 26 L41 44 L44 40 L48 42 L43 24 Z', INK.paper, 2.1) + p('M2 8 L46 8 L46 28 L2 28 Z', '#f8f1de') + p('M2 12 L46 12 M2 24 L46 24', 'none', 1.4)
  + p('M12 13 L18 13 L18 15 L21 15 L21 21 L18 21 L18 23.5 L12 23.5 L12 21 L9 21 L9 15 L12 15 Z', INK.red, 1.6) + p('M33 12 Q43 14 43 22 Q40 31 33 29 Q28 24 29 17 Q30 13 33 12 Z', INK.paper) + p('M33 17 Q37 19 37 24', 'none', 1.6));

export const salve = block(p('M5 26 Q5 18 24 18 Q43 18 43 26 L43 36 Q43 44 24 44 Q5 44 5 36 Z', INK.glass) + p('M7 26 Q24 34 41 26 Q24 19 7 26 Z', '#eadfae', 1.9) + p('M12 12 Q12 5 27 5 Q42 6 42 12 Q41 18 27 18 Q13 18 12 12 Z', INK.iron) + p('M16 38 L32 38', 'none', 1.8));
