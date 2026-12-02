import { BALANCE } from '../config/balance.js';

const PHASE_ORDER = ['day', 'dusk', 'night', 'dawn'];

export function createDayNightCycle() {
  return {
    nightNumber: 1,
    phase: 'day',
    phaseElapsed: 0,
    phaseDuration: BALANCE.dayDurationSec,
    hour: 10.5,
    totalElapsed: 0,
    completed: false,
  };
}

export function getPhaseDuration(phase) {
  if (phase === 'dusk') return BALANCE.duskDurationSec;
  if (phase === 'night') return BALANCE.nightDurationSec;
  if (phase === 'dawn') return BALANCE.dawnDurationSec;
  return BALANCE.dayDurationSec;
}

export function stepDayNightCycle(clock, dt, callbacks = {}) {
  if (!clock || clock.completed || dt <= 0) return;
  clock.totalElapsed += dt;
  clock.phaseElapsed += dt;

  while (clock.phaseElapsed >= clock.phaseDuration && !clock.completed) {
    clock.phaseElapsed -= clock.phaseDuration;
    const idx = PHASE_ORDER.indexOf(clock.phase);
    const nextIdx = (idx + 1) % PHASE_ORDER.length;
    const prevPhase = clock.phase;
    clock.phase = PHASE_ORDER[nextIdx];
    clock.phaseDuration = getPhaseDuration(clock.phase);

    if (prevPhase === 'night' && clock.phase === 'dawn') {
      if (callbacks.onNightSurvived) callbacks.onNightSurvived(clock.nightNumber);
      if (clock.nightNumber >= BALANCE.totalNights) {
        clock.completed = true;
        clock.hour = 6.0;
        if (callbacks.onCampaignVictory) callbacks.onCampaignVictory();
        break;
      }
      clock.nightNumber += 1;
    }
    if (callbacks.onPhaseChange) callbacks.onPhaseChange(clock.phase, clock.nightNumber);
  }

  clock.hour = computeHourForPhase(clock.phase, clock.phaseElapsed / Math.max(1, clock.phaseDuration));
}

function computeHourForPhase(phase, t) {
  const clamped = Math.max(0, Math.min(1, t));
  if (phase === 'day') return 6.5 + clamped * 11.0;
  if (phase === 'dusk') return 17.5 + clamped * 2.0;
  if (phase === 'night') return (19.5 + clamped * 9.5) % 24;
  return 5.0 + clamped * 1.5;
}

export function setClockToMoment(clock, nightNumber, phase, hourOverride = null) {
  if (!clock) return;
  clock.nightNumber = Math.max(1, Math.min(BALANCE.totalNights, nightNumber));
  clock.phase = PHASE_ORDER.includes(phase) ? phase : 'day';
  clock.phaseDuration = getPhaseDuration(clock.phase);
  clock.phaseElapsed = clock.phaseDuration * 0.45;
  clock.hour = hourOverride !== null ? hourOverride : computeHourForPhase(clock.phase, 0.45);
}

export function formatClockReadout(clock) {
  const h = Math.floor(clock?.hour ?? 12) % 24;
  const m = Math.floor(((clock?.hour ?? 12) % 1) * 60);
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  const night = clock?.nightNumber ?? 1;
  const label = clock?.phase === 'night'
    ? `NIGHT ${night} OF ${BALANCE.totalNights}`
    : clock?.phase === 'dusk'
      ? `DUSK · NIGHT ${night}`
      : clock?.phase === 'dawn'
        ? `DAWN · DAY ${night}`
        : `DAY ${night} OF ${BALANCE.totalNights}`;
  return {
    timeText: `${hh}:${mm}`,
    phaseLabel: label,
    dawnHint: 'DAWN 05:42',
  };
}

export function getSunMoonAngles(clock) {
  const hour = clock?.hour ?? 12;
  const dayNorm = (hour - 6) / 24;
  const sunAngle = dayNorm * Math.PI * 2;
  const moonAngle = sunAngle + Math.PI;
  return {
    sunElevation: Math.sin(sunAngle),
    moonElevation: Math.sin(moonAngle),
    isNight: clock?.phase === 'night' || hour >= 19.2 || hour < 5.5,
  };
}
