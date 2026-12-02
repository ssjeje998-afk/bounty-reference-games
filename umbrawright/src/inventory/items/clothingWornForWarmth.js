// Clothing is worn, not carried: once made it sits in the pouch and works all the time.

export function clothingThings() {
  return CLOTHING;
}

const CLOTHING = {
  furCloak: { name: 'FUR CLOAK', stack: 1, pouch: true, worn: true, colour: '#a8744a', icon: 'cloak', keepsWarm: 0.55, stopsFrostBreath: true },
  reedCape: { name: 'REED CAPE', stack: 1, pouch: true, worn: true, colour: '#c9b45a', icon: 'cloak', shedsRain: true },
  hideBoots: { name: 'HIDE BOOTS', stack: 1, pouch: true, worn: true, colour: '#8a5a34', icon: 'boot', walksFaster: 1.14 },
};
