// The later garments on the paper doll.
import { INK } from '../../hud/icons/ink.js';

const s = (d, fill, w = 4) => '<path d="' + d + '" fill="' + fill + '" stroke="' + INK.line + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>';

export const waxcoat = () => s('M106 170 L210 170 L258 496 Q158 522 58 496 Z', '#4a4636') + s('M158 180 L158 510 M104 226 Q158 246 212 226 M76 420 Q158 446 240 420', 'none', 3).replace('stroke="' + INK.line + '"', 'stroke="#d8b25a"')
  + s('M120 170 L158 208 L196 170', INK.amber, 3) + s('M170 250 L178 250 M170 300 L178 300 M170 350 L178 350', 'none', 6).replace('stroke="' + INK.line + '"', 'stroke="' + INK.amber + '"');

export const plates = () => s('M112 176 L204 176 L232 430 Q158 452 84 430 Z', '#33415f') + s('M108 176 L208 176 L218 350 Q158 366 98 350 Z', INK.red) + s('M158 178 L158 358 M104 220 Q158 236 212 220 M101 264 Q158 280 215 264 M99 308 Q158 324 217 308', 'none', 3);

export const hood = () => s('M158 30 Q216 40 214 108 Q216 160 226 208 Q158 232 90 208 Q100 160 102 108 Q100 40 158 30 Z M158 74 Q126 76 126 114 Q128 156 158 168 Q188 156 190 114 Q190 76 158 74 Z', INK.eel) + s('M124 136 Q158 152 192 136 L188 160 Q158 172 128 160 Z', INK.paper, 3) + s('M98 190 Q158 212 218 190', 'none', 3);
