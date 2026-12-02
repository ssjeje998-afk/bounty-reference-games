// Everything you can eat. Raw food barely feeds; the fire cooks it into a real meal that also warms you, but a
// warm meal SMELLS, and the greasemaw comes for it. Food that `keeps` (dried, smoked, salted, pressed into cake)
// has no smell: it is the greasemaw's counter. Smoked food is the richer of the two a fire-shut house makes.

export function foodThings() {
  return FOOD;
}

const FOOD = {
  berries: { name: 'BERRIES', stack: 10, colour: '#c2385a', food: 9 },
  rawFish: { name: 'FISH', stack: 6, colour: '#8fc4d4', food: 8, raw: true, cooksTo: 'cookedFish' },
  cookedFish: { name: 'COOKED FISH', stack: 6, colour: '#e8a35a', food: 30, warms: 6, smells: true },
  rawMeat: { name: 'RAW MEAT', stack: 6, colour: '#c0564e', food: 6, raw: true, cooksTo: 'roastMeat' },
  roastMeat: { name: 'ROAST', stack: 6, colour: '#a8622f', food: 38, warms: 8, smells: true },
  driedFood: { name: 'DRIED FOOD', stack: 8, colour: '#d2b06a', food: 24, keeps: true },
  smokedFood: { name: 'SMOKED FOOD', stack: 8, colour: '#a8643a', food: 30, heals: 4, keeps: true },
  mushroom: { name: 'MUSHROOM', stack: 8, colour: '#d9b08a', icon: 'cap', food: 5, raw: true, cooksTo: 'roastMushroom' },
  roastMushroom: { name: 'ROAST MUSHROOM', stack: 8, colour: '#a8703a', icon: 'cap', food: 16, warms: 3, smells: true },
  cattail: { name: 'CATTAIL ROOT', stack: 8, colour: '#c9c08a', icon: 'root', food: 4, raw: true, cooksTo: 'bakedCattail' },
  bakedCattail: { name: 'BAKED ROOT', stack: 8, colour: '#b98a4a', icon: 'root', food: 18 },
  hazelnuts: { name: 'HAZELNUTS', stack: 10, colour: '#9a6a3a', icon: 'nuts', food: 8 },
  saltedFish: { name: 'SALT FISH', stack: 8, colour: '#e6e0d0', icon: 'root', food: 22, keeps: true },
  stew: { name: 'STEW', stack: 4, colour: '#c0703a', icon: 'bowl', food: 55, warms: 16, smells: true },
  trailCake: { name: 'TRAIL CAKE', stack: 8, colour: '#b9834a', icon: 'brick', food: 34, keeps: true },
  herbTea: { name: 'HERB TEA', stack: 4, colour: '#8fc27a', icon: 'bowl', food: 4, warms: 34 },
  boneBroth: { name: 'BONE BROTH', stack: 4, colour: '#e9d9a8', icon: 'bowl', food: 18, warms: 20, heals: 8, smells: true },
};
