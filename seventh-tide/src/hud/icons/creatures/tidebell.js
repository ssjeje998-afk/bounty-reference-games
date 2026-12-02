// Picture: the tidebell.
import { block, p, c } from '../ink.js';

export const tidebell = block(p('M11 25 Q9 34 13 38 Q10 42 13 46 M19 27 Q22 34 18 39 Q21 43 19 46 M29 27 Q26 34 30 39 Q27 43 30 46 M37 25 Q40 33 35 38 Q39 42 36 46', 'none', 2) + p('M5 25 Q5 5 24 4 Q43 5 43 25 Q39 29 35 25 Q31 30 27 26 Q24 30 20 26 Q16 30 12 25 Q8 29 5 25 Z', '#c98bc0') + c(24, 16, 6, '#f6dff0') + p('M11 18 Q13 10 19 8', 'none', 1.8));
