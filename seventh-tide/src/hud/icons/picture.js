// Find any picture by id: an item, a piece, a tool, a weather, a vital, a creature or a hand.
import { ITEM_ICONS } from './itemIcons.js';
import { GOODS_ICONS } from './goodsIcons.js';
import { THIRD_GOODS } from './thirdGoods.js';
import { THIRD_MADE } from './thirdMade.js';
import { PIECE_ICONS } from './pieceIcons.js';
import { LATER_PIECES } from './laterPieces.js';
import { TOOL_ICONS } from './toolIcons.js';
import { WEATHER_ICONS } from './weatherIcons.js';
import { SKY_ICONS } from './skyIcons.js';
import { VITAL_ICONS } from './vitalIcons.js';
import { CREATURE_ICONS } from './creatureIcons.js';
import { LATER_CREATURES } from './laterCreatures.js';
import { GEAR_ICONS } from './gearIcons.js';
import { HAND_ICONS } from './hands.js';

const ALL = {
  ...CREATURE_ICONS, ...LATER_CREATURES, ...VITAL_ICONS, ...WEATHER_ICONS, ...SKY_ICONS, ...GEAR_ICONS, ...PIECE_ICONS, ...LATER_PIECES, ...TOOL_ICONS, ...ITEM_ICONS, ...GOODS_ICONS,
  ...THIRD_GOODS, ...THIRD_MADE, ...HAND_ICONS,
};

/** picture('driftwood') -> inline SVG text, or an empty string for an id nobody has drawn. */
export const picture = (id) => ALL[id] || '';
