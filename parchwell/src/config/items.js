export const ITEMS = {
  reeds: { id: 'reeds', name: 'Canyon Reeds', category: 'resource', stack: 50, color: '#6b9e58', desc: 'Supple oasis fibers for lashings, catchers, and palisades.' },
  flint: { id: 'flint', name: 'Flint', category: 'resource', stack: 50, color: '#8a8278', desc: 'Sharp fractured desert chert for blades and igniters.' },
  copper: { id: 'copper', name: 'Copper Ore', category: 'resource', stack: 40, color: '#c9853b', desc: 'Conductive canyon vein ore used in steam boilers and mirrors.' },
  sunglass: { id: 'sunglass', name: 'Sun-Glass', category: 'resource', stack: 35, color: '#f3b654', desc: 'Fulgurite crystal forged in lightning-struck dunes.' },
  salt: { id: 'salt', name: 'Brine Salt', category: 'resource', stack: 40, color: '#efe5d2', desc: 'Crystalline salt for curing rations and brine traps.' },
  obsidian: { id: 'obsidian', name: 'Obsidian Shard', category: 'resource', stack: 30, color: '#2b2c3d', desc: 'Volcanic ridge glass with a razor edge.' },
  chitin: { id: 'chitin', name: 'Jackal Shell', category: 'resource', stack: 30, color: '#58c9b9', desc: 'Shattered crystalline carapace from Glassjackals.' },
  amber_resin: { id: 'amber_resin', name: 'Amber Resin', category: 'resource', stack: 30, color: '#d47f27', desc: 'Slow-burning desert pitch for lanterns and braziers.' },
  silk_wire: { id: 'silk_wire', name: 'Copper Filament', category: 'resource', stack: 30, color: '#db9a58', desc: 'Spun copper coil for steam conduits and thumpers.' },
  cinder_ash: { id: 'cinder_ash', name: 'Cinder Ash', category: 'resource', stack: 40, color: '#705147', desc: 'Scorched locust dust used in thermal filters and charges.' },
  flask: { id: 'flask', name: 'Water Flask', category: 'consumable', stack: 6, color: '#2ec4b6', hydrate: 35, wellDraw: 7, desc: 'Refill at the oasis spring; restores +35 Water.' },
  dates: { id: 'dates', name: 'Sun Dates', category: 'consumable', stack: 15, color: '#9c4c2a', feed: 24, hydrate: 8, desc: 'Sweet oasis palm fruit restoring Hunger and moisture.' },
  salted_jerky: { id: 'salted_jerky', name: 'Salted Jerky', category: 'consumable', stack: 12, color: '#8f3a2c', feed: 38, hydrate: -4, desc: 'Cured desert meat with long shelf life.' },
  cactus_nectar: { id: 'cactus_nectar', name: 'Cactus Nectar', category: 'consumable', stack: 8, color: '#59b578', feed: 12, hydrate: 26, heal: 14, desc: 'Cooling succulent draught that mends sunburn.' },
  spiced_broth: { id: 'spiced_broth', name: 'Oasis Broth', category: 'consumable', stack: 6, color: '#e69b45', feed: 32, hydrate: 22, heal: 22, desc: 'Warm hearth stew guarding against nocturnal frost.' },
  cooling_salve: { id: 'cooling_salve', name: 'Cooling Salve', category: 'consumable', stack: 8, color: '#6df2e3', heal: 34, desc: 'Herbal mineral balm restoring +34 Health.' },
  steam_lance: { id: 'steam_lance', name: 'Steam Lance', category: 'tool', stack: 1, color: '#c9853b', damage: 19, range: 3.1, desc: 'Copper-valved spear dealing 2x Scald Crits on steamed foes.' },
  copper_pick: { id: 'copper_pick', name: 'Copper Pick', category: 'tool', stack: 1, color: '#d48e48', gatherBonus: 1, desc: 'Boosts Sun-Glass and Copper Ore yield from outcrops.' },
  mirror_shield: { id: 'mirror_shield', name: 'Mirror Buckler', category: 'tool', stack: 1, color: '#f5ebd6', armor: 0.22, desc: 'Polished Sun-Glass buckler deflecting sand and strikes.' },
  prism_spear: { id: 'prism_spear', name: 'Prism Pike', category: 'tool', stack: 1, color: '#6df2e3', damage: 27, range: 3.5, desc: 'Refracted obsidian-glass pike piercing thick carapaces.' },
  pylon_kit: { id: 'pylon_kit', name: 'Pylon Kit', category: 'kit', stack: 5, color: '#c9853b', buildId: 'steam_pylon', desc: 'Deploys a pressurized Steam Pylon (-18% Well on vent).' },
  dew_kit: { id: 'dew_kit', name: 'Dew Catcher Kit', category: 'kit', stack: 5, color: '#2ec4b6', buildId: 'dew_catcher', desc: 'Deploys a mist sail harvesting +12% Well each dawn.' },
  lantern_kit: { id: 'lantern_kit', name: 'Lantern Kit', category: 'kit', stack: 5, color: '#ffba49', buildId: 'mirror_lantern', desc: 'Deploys a Mirror Lantern that repels Dunewraiths.' },
  palisade_kit: { id: 'palisade_kit', name: 'Palisade Kit', category: 'kit', stack: 8, color: '#7c4128', buildId: 'reed_palisade', desc: 'Deploys a lashed reed barricade blocking dune rushes.' },
};

export const DEFAULT_BELT_ORDER = [
  'reeds',
  'flint',
  'copper',
  'sunglass',
  'flask',
  'dates',
  'pylon_kit',
  'steam_lance',
];

export function getItemDef(id) {
  return ITEMS[id] || null;
}

export function listItemsByCategory(category) {
  const all = Object.values(ITEMS);
  if (!category) return all;
  return all.filter((item) => item.category === category);
}

export function isConsumableItem(id) {
  const def = getItemDef(id);
  return Boolean(def && def.category === 'consumable');
}

export function isKitItem(id) {
  const def = getItemDef(id);
  return Boolean(def && def.category === 'kit' && def.buildId);
}

export function formatItemShortTag(id) {
  const def = getItemDef(id);
  if (!def) return '';
  if (def.hydrate) return `+${def.hydrate} H2O`;
  if (def.feed) return `+${def.feed} FOOD`;
  if (def.heal) return `+${def.heal} HP`;
  if (def.damage) return `${def.damage} DMG`;
  return def.category.toUpperCase();
}
