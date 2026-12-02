// Picture: the harpoon and its line.
import { block, p, INK } from '../ink.js';

export const harpoon = block(p('M8 42 L33 17', 'none', 4.6) + p('M8 42 L33 17', 'none', 2).replace('<path', '<path stroke="' + INK.wood + '"')
  + p('M45 4 L39 21 L34 18 L28 19 L30 14 L27 9 Z', INK.iron) + p('M8 42 Q4 30 14 28 Q24 28 18 36 Q13 42 24 45', 'none', 2).replace('<path', '<path stroke="' + INK.red + '"'));
