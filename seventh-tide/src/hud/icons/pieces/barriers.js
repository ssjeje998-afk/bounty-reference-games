// Pictures: a net stretched between stakes; a row of shell spikes; a net gate standing open; the breakwater; a storm rod taking the lightning.
import { block, p, INK } from '../ink.js';

export const netfence = block(p('M4 5 L9 5 L9 45 L4 45 Z M39 5 L44 5 L44 45 L39 45 Z', INK.bark)
  + p('M9 10 L39 10 M9 38 L39 38 M9 12 L35 38 M18 11 L39 32 M28 11 L39 22 M9 22 L25 38 M9 32 L15 38 M39 12 L13 38 M30 11 L9 32 M20 11 L9 22 M39 22 L23 38 M39 32 L33 38', 'none', 1.8));

export const spikes = block(p('M6 38 L11 10 L18 38 Z', INK.red) + p('M18 38 L26 5 L32 38 Z', INK.rose) + p('M31 38 L39 12 L43 38 Z', INK.red)
  + p('M3 37 L45 37 L45 44 L3 44 Z', INK.wood));

export const gate = block(p('M4 6 L9 6 L9 45 L4 45 Z M39 6 L44 6 L44 45 L39 45 Z', INK.bark) + p('M9 11 L25 17 L25 44 L9 38 Z', INK.reed) + p('M9 20 L25 26 M9 29 L25 35 M15 13 L15 40 M20 15 L20 42', 'none', 1.7) + p('M30 26 L37 26 M34 22 L38 26 L34 30', 'none', 2.2).replace('<path', '<path stroke="' + INK.red + '"'));

export const breakwater = block(p('M2 22 Q8 14 14 20 Q18 6 26 14 Q34 10 33 18', 'none', 2.4) + p('M3 44 L8 30 L18 26 L24 35 L21 44 Z', INK.iron) + p('M20 44 L23 30 L33 22 L41 30 L38 44 Z', '#8e99ab') + p('M36 44 L38 33 L45 34 L46 44 Z', INK.iron) + p('M10 35 L15 33 M28 32 L34 29', 'none', 1.5));

export const stormrod = block(p('M32 2 L22 14 L28 14 L22 24', INK.amber, 2.2) + p('M24 18 L24 44', 'none', 4.6) + p('M24 18 L24 44', 'none', 1.8).replace('<path', '<path stroke="#97a3b5"') + p('M18 26 L30 26', 'none', 2.6) + p('M10 45 L38 45 L34 38 L14 38 Z', INK.bark) + p('M30 26 Q40 30 38 38', 'none', 1.9));
