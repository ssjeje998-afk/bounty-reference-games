// Pictures: two forged iron bars; two forged fish hooks.
import { block, p, INK } from '../ink.js';

export const iron = block(p('M4 34 L30 25 L44 31 L18 42 Z', INK.iron) + p('M4 34 L18 42 L18 46 L4 39 Z', '#4d586c')
  + p('M8 20 L34 8 L43 13 L18 26 Z', '#97a3b5') + p('M8 20 L18 26 L18 31 L8 25 Z', '#5d6980') + p('M18 26 L43 13 L43 18 L18 31 Z', INK.iron));

const bend = (d) => p(d, 'none', 5.4) + p(d, 'none', 2).replace('<path', '<path stroke="#a9b4c4"');

export const hook = block(bend('M14 4 L14 30 Q14 42 23 42 Q32 42 32 33') + p('M32 33 L27 37 M32 33 L34 38', 'none', 2.6) + bend('M33 5 L33 17 Q33 25 39 25 Q45 25 45 19') + p('M10 4 L18 4 M30 5 L36 5', 'none', 2.6));
