// THE RUN: seven nights, each longer than the one before, and the seventh the longest of all. Live through the
// seventh dawn and the run is won. The clock asks this file how long each night lasts.

export const RUN_NIGHTS = 7;

/** Seconds of full dark in each night of the run: the last is THE LONGEST NIGHT. */
export const NIGHT_SECONDS_BY_NIGHT = [58, 62, 66, 70, 76, 82, 120];

export function nightSecondsOf(dayIndex) {
  return NIGHT_SECONDS_BY_NIGHT[Math.max(0, Math.min(RUN_NIGHTS - 1, dayIndex))];
}

/** "NIGHT 2 OF 7" by night, "DAY 2 OF 7" by day. */
export function runTitle(isNight, dayIndex) {
  const number = Math.min(RUN_NIGHTS, dayIndex + 1);
  return `${isNight ? 'NIGHT' : 'DAY'} ${number} OF ${RUN_NIGHTS}`;
}

export function goalWords(isNight, dayIndex) {
  if (isNight) return dayIndex + 1 >= RUN_NIGHTS ? 'THE LONGEST NIGHT: HOLD THE LIGHT' : 'HOLD THE LIGHT TILL DAWN';
  return dayIndex + 1 >= RUN_NIGHTS ? 'THE LONGEST NIGHT IS NEXT' : 'GATHER AND BUILD BEFORE DUSK';
}

/** Called at each dawn with the nights now survived: true when the run has been won. */
export function runIsWon(nightsSurvived) {
  return nightsSurvived >= RUN_NIGHTS;
}
