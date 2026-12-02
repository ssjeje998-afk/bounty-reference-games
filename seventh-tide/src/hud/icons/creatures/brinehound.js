// Picture: the brinehound, a long toothed jaw, a spined blue back fin, a seal's tail.
import { block, p, c, INK } from '../ink.js';

export const brinehound = block(p('M7 27 L9 18 L13 22 L14 11 L18 18 L21 6 L24 16 L28 8 L30 21 Z', '#5fa9c9', 2) + p('M1 31 L8 29 Q16 23 27 22 L34 17 L38 22 L35 31 Q30 39 19 38 L10 35 L2 41 L5 34 Z', '#34496f')
  + p('M33 23 L47 17 L47 22 L36 27 Z', INK.paper, 1.8) + p('M33 28 L45 38 L41 42 L30 33 Z', INK.red, 1.8) + p('M38 25 L39 28 L41 24 L42.5 27 L44 22.5 M37 33 L39 31 L41 35.5 L43 33.5', 'none', 1.6)
  + c(33, 21.5, 1.9, '#ffd54a', 1.3) + p('M19 37 L16 44 M28 36 L29 43', 'none', 3));
