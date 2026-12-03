// The page the day closes on: what grew overnight, how much water the soil carried into tomorrow,
// what the gutters gave the rain butts, the coins over the season so far.
import { cropThumb } from '../plants/thumbs.js';
import { STAGES, SEASONS, SEASON_DAYS, cropById } from '../sim/cropBook.js';
import { BEDS } from '../sim/layout.js';
import { stage } from '../sim/garden.js';

/** Every bed's cells as the night left them: soil water, sun hours, and what grows there. */
export function soilMap(g) {
  return BEDS.filter((b) => b.kind === 'bed').map((b) => ({
    bed: b.id,
    cells: Object.values(g.cells).filter((c) => c.bed === b.id).sort((x, y) => x.i - y.i)
      .map((c) => ({ water: Math.round(c.water * 100) / 100, sun: c.sun, crop: c.crop, stage: c.crop ? stage(c) : -1, thumb: c.crop ? cropThumb(c.crop, stage(c), 48) : null })),
  }));
}

export function ledgerView(g, night, extra = {}) {
  const season = Math.floor(night.doy / SEASON_DAYS);
  const day = (night.doy % SEASON_DAYS) + 1;
  const grew = night.grew.slice(0, 8).map((x) => {
    const names = cropById[x.id]?.stageNames ?? STAGES;
    return { ...x, from: names[x.from], to: names[x.to], fromName: names[x.from], toName: names[x.to], thumb: cropThumb(x.id, x.to, 72) };
  });
  return {
    title: extra.title ?? `${SEASONS[season]} ${day} closes`,
    day,
    rows: [
      { label: 'Crops that moved up a stage', value: night.grew.length },
      { label: 'Soil water kept overnight', value: `${Math.round(night.waterAfter * 100)}%`, delta: `${Math.round((night.waterAfter - night.waterBefore) * 100)}%` },
      { label: 'Rain into the butts', value: `${Math.round(night.rainLitres)} L` },
      { label: 'Ripe and waiting', value: night.ripe },
      { label: 'Went thirsty', value: night.thirsty },
      { label: 'Lost to frost', value: night.died.length },
    ],
    grew,
    soilMap: soilMap(g),
    sales: extra.sales ?? g.lastSales ?? [],
    chart: g.history.slice(-14).map((h) => ({ day: (h.doy % SEASON_DAYS) + 1, coins: h.coins })),
    ribbon: extra.ribbon ?? null,
    totals: { coins: g.coins, picked: g.picked, litres: Math.round(g.tank) },
  };
}
