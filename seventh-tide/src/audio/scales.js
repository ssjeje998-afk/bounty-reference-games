// The melody's scales, one for each part of the day.
const A = 220;
const note = (n) => A * 2 ** (n / 12);

export const SCALES = {
  dawn: [0, 2, 5, 7, 9, 12, 14].map(note),
  day: [0, 2, 4, 7, 9, 12].map(note),
  dusk: [-5, -2, 0, 3, 5, 7, 10].map(note),
  night: [-12, -9, -7, -4, 0, 3].map(note),
};

export const PACE = { dawn: 1.1, day: 1.7, dusk: 1.35, night: 2.6 };
