// Pictures: a woven eel trap; a domed crab pot; a wattle weir with the water broken behind it; the salt garden.
import { block, p, INK } from '../ink.js';

export const eeltrap = block(p('M6 12 Q30 6 43 20 Q46 24 43 28 Q30 42 6 36 Z', INK.reed) + p('M6 12 Q18 24 6 36', INK.night)
  + p('M17 10 Q25 24 17 38 M28 11 Q34 24 28 37 M37 15 Q40 24 37 33 M13 24 L45 24', 'none', 1.6));

export const crabpot = block(p('M5 40 Q5 12 24 10 Q43 12 43 40 Z', INK.rope) + p('M24 10 L24 40 M14 14 L11 40 M34 14 L37 40 M6 30 L42 30 M9 20 L39 20', 'none', 1.8) + p('M18 40 Q18 31 24 31 Q30 31 30 40 Z', INK.night) + p('M24 10 L24 3 L32 5', 'none', 2.2) + p('M3 40 L45 40 L45 45 L3 45 Z', INK.bark));

export const weir = block(p('M3 30 Q12 24 22 30 Q32 36 45 29 L45 45 L3 45 Z', INK.sea) + p('M8 12 L12 12 L12 42 L8 42 Z M22 10 L26 10 L26 42 L22 42 Z M36 12 L40 12 L40 42 L36 42 Z', INK.bark) + p('M3 18 Q10 14 17 19 T31 18 T45 17 M3 25 Q10 29 17 24 T31 25 T45 24', 'none', 2.8) + p('M6 38 L14 38 M29 39 L38 39', 'none', 1.8).replace('<path', '<path stroke="#e8eef0"'));

export const garden = block(p('M3 24 L45 24 L45 44 L3 44 Z', INK.bark) + p('M3 24 L3 44 M14 24 L14 44 M25 24 L25 44 M36 24 L36 44 M45 24 L45 44 M3 34 L45 34', 'none', 1.8) + p('M9 24 Q5 14 9 7 Q13 14 9 24 Z M20 24 Q16 12 20 4 Q24 12 20 24 Z M31 24 Q27 14 31 7 Q35 14 31 24 Z M40 24 Q37 16 40 10 Q43 16 40 24 Z', INK.moss));
