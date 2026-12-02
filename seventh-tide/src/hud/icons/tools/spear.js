// Picture: the spear.
import { block, p, INK } from '../ink.js';

export const spear = block(p('M5 45 L31 18', 'none', 5) + p('M5 45 L31 18', 'none', 2.2).replace('<path', '<path stroke="' + INK.rope + '"')
  + p('M28 14 L44 3 L36 22 L30 21 Z', INK.iron) + p('M22 24 L27 29 M25 21 L30 26', 'none', 2.2));
