// Picture: a wader striding out, the strength to run, dodge and swim.
import { block, p, c, INK } from '../ink.js';

export const stamina = block(c(29, 7, 5, '#e3b48c') + p('M25 13 L33 14 L31 27 L23 27 Z', INK.red)
  + p('M26 15 L17 21 L11 18 M31 15 L38 21 L44 19', 'none', 3.4) + p('M24 26 L17 35 L9 37 M30 26 L33 36 L41 44', 'none', 4.2)
  + p('M3 42 Q9 38 15 42 T27 42', 'none', 2.2).replace('<path', '<path stroke="' + INK.sea + '"'));
