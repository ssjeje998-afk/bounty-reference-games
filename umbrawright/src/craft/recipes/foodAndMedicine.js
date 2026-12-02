// Page six: medicine, and meals that are made rather than just cooked. Hot meals warm you but smell;
// salt fish and trail cake keep and do not.

export function foodAndMedicineRecipes() {
  return FOOD_AND_MEDICINE;
}

const FOOD_AND_MEDICINE = [
  { key: 'salve', name: 'BIRCH SALVE', short: 'SALVE', vs: 'HEAL + WARM', ink: '#bfe08a', makes: 'salve', cost: { bark: 1, tallow: 1 }, answers: 'Medicine: +14 health and +12 warmth.' },
  { key: 'tonic', name: 'BITTER TONIC', short: 'TONIC', vs: 'SLOW HUNGER', ink: '#c8b8ff', makes: 'tonic', cost: { herbs: 1, mushroom: 1 }, answers: 'Medicine: hunger falls half as fast for 70 s.' },
  { key: 'stew', name: 'STEW', short: 'STEW', vs: '+55 HUNGER', ink: '#ffb347', makes: 'stew', atFire: true, cost: { rawMeat: 1, mushroom: 1, herbs: 1 }, answers: 'The biggest meal there is. It smells.' },
  { key: 'saltedFish', name: 'SALT FISH', short: 'SALT FISH', vs: 'vs GREASEMAW', ink: '#f0b8a0', makes: 'saltedFish', cost: { rawFish: 1, salt: 1 }, answers: 'Keeps with no rack and no fire, and has no smell.' },
  { key: 'trailCake', name: 'TRAIL CAKE', short: 'TRAIL CAKE', vs: '+34 NO SMELL', ink: '#ffb347', makes: 'trailCake', count: 2, cost: { driedFood: 1, hazelnuts: 2, berries: 2 }, answers: 'Dried food, nuts and berries pressed: two cakes.' },
  { key: 'herbTea', name: 'HERB TEA', short: 'HERB TEA', vs: '+34 WARMTH', ink: '#bfe6ff', makes: 'herbTea', atFire: true, cost: { herbs: 2 }, answers: 'A hot cup: warmth for the walk out into the dark.' },
  { key: 'boneBroth', name: 'BONE BROTH', short: 'BROTH', vs: 'HEALS, WARMS', ink: '#bfe08a', makes: 'boneBroth', atFire: true, cost: { bone: 1, herbs: 1 }, answers: 'Food, warmth and a little health in one bowl.' },
];
