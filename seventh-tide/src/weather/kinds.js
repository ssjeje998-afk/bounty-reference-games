// The eight weathers and what each one changes.
export const WEATHERS = {
  clear: { name: 'Clear', wind: 4, rain: 0, fog: 0, surge: 0, lampDrain: 1, fireDrain: 1, sight: 1, chill: 1, effect: 'long sight, easy walking' },
  haze: { name: 'Haze', wind: 2, rain: 0, fog: 0.35, surge: 0, lampDrain: 1, fireDrain: 1, sight: 0.8, chill: 1, effect: 'still air, short shadows' },
  fog: { name: 'Sea fog', wind: 1, rain: 0, fog: 1, surge: 0, lampDrain: 1, fireDrain: 1, sight: 0.5, chill: 1.15, effect: 'longshanks half blind, fogwalkers out' },
  rain: { name: 'Rain', wind: 7, rain: 0.7, fog: 0.25, surge: 0.1, lampDrain: 1, fireDrain: 1.5, sight: 0.85, chill: 1.25, effect: 'you soak, braziers burn faster' },
  squall: { name: 'Squall', wind: 15, rain: 1, fog: 0.2, surge: 0.3, lampDrain: 2, fireDrain: 1.5, sight: 0.75, chill: 1.35, effect: 'lamps burn double, lightning on decks' },
  frost: { name: 'Frost', wind: 3, rain: 0, fog: 0.12, surge: -0.05, lampDrain: 1, fireDrain: 1.2, sight: 1, chill: 1.7, effect: 'warmth falls fast, shore ice slows you' },
  gale: { name: 'Gale', wind: 22, rain: 0.25, fog: 0, surge: 0.2, lampDrain: 1.5, fireDrain: 1.4, sight: 0.9, chill: 1.4, effect: 'slow walking, kites and awnings tear' },
  heat: { name: 'Heat', wind: 1, rain: 0, fog: 0.1, surge: 0, lampDrain: 1, fireDrain: 1, sight: 1, chill: 0.5, effect: 'hunger falls faster, salt dries double' },
};
