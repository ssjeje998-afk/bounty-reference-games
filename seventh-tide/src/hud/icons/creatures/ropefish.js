// Picture: the ropefish, a tan rope of a fish arched over, with a round lamprey mouth.
import { block, p, c, INK } from '../ink.js';

const ROPE = 'M6 42 Q4 10 17 8 Q28 7 33 30';

export const ropefish = block(p(ROPE, 'none', 12) + p(ROPE, 'none', 7.6).replace('<path', '<path stroke="#d3a65c"') + p('M7 32 L11 31 M8 22 L12 23 M13 12 L16 15 M22 10 L21 14 M28 17 L24 19 M31 25 L27 26', 'none', 1.5)
  + p('M26 28 Q32 25 37 27 Q46 33 44 40 Q40 47 31 45 Q24 41 26 28 Z', '#d3a65c') + p('M28 37 Q30 31 37 32 Q43 35 41 40 Q37 44 32 43 Q27 41 28 37 Z', '#8e2f36', 1.9)
  + p('M30 36 L32 38 L34 34 L36 37 L39 35 L39 39 L41 40 M31 42 L33 39 L36 42 L38 40', 'none', 1.6).replace('<path', '<path stroke="' + INK.paper + '"') + c(29, 30, 1.7, INK.paper, 1.2) + p('M4 43 L9 43', 'none', 4));
