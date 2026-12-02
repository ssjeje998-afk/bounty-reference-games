// Medicine goes on the belt like food and is used the same way: select it and press Q.

export function medicineThings() {
  return MEDICINE;
}

const MEDICINE = {
  poultice: { name: 'POULTICE', stack: 4, colour: '#6fc27a', icon: 'wrap', food: 0, heals: 28 },
  salve: { name: 'BIRCH SALVE', stack: 4, colour: '#f0e0b0', icon: 'pot', food: 0, heals: 14, warms: 12 },
  tonic: { name: 'BITTER TONIC', stack: 4, colour: '#9a7ac2', icon: 'bowl', food: 0, heals: 6, steadiesHungerFor: 70 },
};
