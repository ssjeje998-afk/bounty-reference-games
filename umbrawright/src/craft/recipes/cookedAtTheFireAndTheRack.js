// Recipes that are not on the craft strip: hold [E] at the fire, a rack or a smokehouse with the raw food on
// your belt. They are counted with the rest because they are made the same way: gathered inputs, a stated use,
// and each makes a thing of its own (smoked food is not dried food: it feeds more and mends a little).

export function fireAndRackRecipes() {
  return AT_THE_FIRE_AND_THE_RACK;
}

const AT_THE_FIRE_AND_THE_RACK = [
  { name: 'COOKED FISH', from: 'FISH', at: 'the fire', makes: 'cookedFish' },
  { name: 'ROAST', from: 'RAW MEAT', at: 'the fire', makes: 'roastMeat' },
  { name: 'ROAST MUSHROOM', from: 'MUSHROOM', at: 'the fire', makes: 'roastMushroom' },
  { name: 'BAKED ROOT', from: 'CATTAIL ROOT', at: 'the fire', makes: 'bakedCattail' },
  { name: 'DRIED FOOD', from: 'FISH or RAW MEAT', at: 'a drying rack', makes: 'driedFood' },
  { name: 'SMOKED FOOD', from: 'FISH or RAW MEAT', at: 'a smokehouse, in half the time', makes: 'smokedFood' },
];
