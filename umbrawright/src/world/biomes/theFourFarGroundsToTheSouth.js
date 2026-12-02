// Four more grounds lie south of the camp, a walk out of the firelight and back: a birch grove, a peat bog,
// a herb meadow and an ash flat where an old burn left charcoal, salt and quartz. What grows in each is listed
// in gather/resources; going for it by day is safe, and going for it at dusk is the game.

export function farBiomes() {
  return FAR;
}

const within = (cx, cz, radius) => (x, z) => Math.hypot(x - cx, z - cz) < radius;

const FAR = {
  birchGrove: { key: 'birchGrove', name: 'BIRCH GROVE', ground: [0.44, 0.47, 0.26], gives: 'birch bark, hazelnuts', centre: [15, 27], radius: 9, covers: within(15, 27, 9) },
  peatBog: { key: 'peatBog', name: 'PEAT BOG', ground: [0.24, 0.22, 0.18], gives: 'clay, peat, cattail root', centre: [-9, 28], radius: 8.5, covers: within(-9, 28, 8.5) },
  herbMeadow: { key: 'herbMeadow', name: 'HERB MEADOW', ground: [0.36, 0.52, 0.3], gives: 'herbs, mushrooms', centre: [3, 38], radius: 7.5, covers: within(3, 38, 7.5) },
  ashFlat: { key: 'ashFlat', name: 'ASH FLAT', ground: [0.36, 0.34, 0.36], gives: 'charcoal, salt, quartz', centre: [29, 31], radius: 8, covers: within(29, 31, 8) },
};
