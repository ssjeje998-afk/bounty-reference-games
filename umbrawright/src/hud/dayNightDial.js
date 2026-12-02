// The run and the clock on one plank: "NIGHT 2 OF 7", the goal for this half of the day, the count that matters
// right now (seconds to dusk by day, seconds to dawn by night), a small dial with the sun or moon riding the
// day's arc, and seven pips for the seven nights of the run.
import { DAWN_AT, DUSK_AT, NIGHT_AT, clockOf } from '../daynight/duskCountdownAndLongShadows.js';
import { RUN_NIGHTS, goalWords, runTitle } from '../run/sevenNightsToTheLongestNight.js';
import { CHALK, CHARCOAL, FIRELIGHT, chalkWords, plank } from './charcoalAndChalkInk.js';

export function drawDayNightDial(ctx, world, x, y, width, time) {
  const clock = clockOf(world);
  const height = 96;
  plank(ctx, x, y, width, height, { fill: '#3d2a1e', round: 10, alpha: 0.95 });
  const cx = x + 50;
  const cy = y + 62;
  const r = 38;
  // The arc of the whole day: straw for daylight, red for dusk, charred violet for the night.
  const part = (from, to, colour) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, Math.PI + from * Math.PI, Math.PI + to * Math.PI);
    ctx.strokeStyle = colour;
    ctx.lineWidth = 11;
    ctx.stroke();
  };
  part(0, DUSK_AT, '#e8c56a');
  part(DUSK_AT, NIGHT_AT, '#e0623a');
  part(NIGHT_AT, DAWN_AT, '#4a3d98');
  part(DAWN_AT, 1, '#e0623a');
  const angle = Math.PI + clock.t * Math.PI;
  const mx = cx + Math.cos(angle) * (r - 6);
  const my = cy + Math.sin(angle) * (r - 6);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(angle) * (r - 18), cy + Math.sin(angle) * (r - 18));
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = CHALK;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, 10, 0, Math.PI * 2);
  ctx.fillStyle = clock.isNight ? '#f2f0dc' : '#ffd24a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = CHARCOAL;
  ctx.stroke();
  if (clock.isNight) {
    ctx.beginPath();
    ctx.arc(mx + 4, my - 2, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#4a3d98';
    ctx.fill();
  }
  // Seven pips: nights lived through are lit, tonight's is ringed, the last is the biggest.
  const survived = world.stats.nights;
  for (let night = 0; night < RUN_NIGHTS; night += 1) {
    const px = x + 14 + night * 12.5;
    const big = night === RUN_NIGHTS - 1 ? 5 : 3.6;
    ctx.beginPath();
    ctx.arc(px, y + 82, big, 0, Math.PI * 2);
    ctx.fillStyle = night < survived ? FIRELIGHT : '#1d1622';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = night === clock.day ? CHALK : CHARCOAL;
    ctx.stroke();
  }
  const tx = x + 102;
  const dusk = clock.phase === 'dusk';
  chalkWords(ctx, dusk ? `DUSK · DAY ${clock.day + 1} OF ${RUN_NIGHTS}` : runTitle(clock.isNight, clock.day), tx, y + 22, dusk ? 22 : 29, { colour: FIRELIGHT });
  chalkWords(ctx, dusk ? 'NIGHT IS HERE: GET TO THE LIGHT' : goalWords(clock.isNight, clock.day), tx, y + 48, 15.5, { colour: CHALK, outlineWidth: 2.5 });
  const urgent = !clock.isNight && clock.secondsToDusk < 25;
  const count = clock.isNight || dusk ? `DAWN IN ${Math.ceil(clock.secondsToDawn)} s` : `DUSK IN ${Math.ceil(clock.secondsToDusk)} s`;
  chalkWords(ctx, count, tx, y + 74, 24, { colour: urgent ? (Math.sin(time * 8) > 0 ? '#ff6a55' : FIRELIGHT) : clock.isNight ? '#b9c4ff' : '#ffd98a' });
  return height;
}
