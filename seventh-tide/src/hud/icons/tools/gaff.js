// Picture: the gaff.
import { block, p, INK } from '../ink.js';

export const gaff = block(p('M6 44 L30 18', 'none', 5) + p('M6 44 L30 18', 'none', 2.2).replace('<path', '<path stroke="' + INK.rope + '"') + p('M30 19 Q38 12 34 6 Q42 6 43 15 Q44 26 32 28', 'none', 4.6) + p('M30 19 Q38 12 34 6 Q42 6 43 15 Q44 26 32 28', 'none', 1.8).replace('<path', '<path stroke="#b8c2d0"'));
