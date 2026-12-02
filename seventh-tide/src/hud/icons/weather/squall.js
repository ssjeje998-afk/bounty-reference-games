// Picture: a squall with lightning.
import { block, p, INK } from '../ink.js';

export const squall = block(p('M8 24 Q2 17 9 13 Q11 4 21 6 Q32 3 35 11 Q45 12 43 20 Q42 24 37 24 Z', INK.night) + p('M27 19 L18 33 L25 33 L20 46 L35 28 L27 28 L32 19 Z', INK.amber)
  + p('M11 29 L8 38 M42 28 L39 37', 'none', 2.4));
