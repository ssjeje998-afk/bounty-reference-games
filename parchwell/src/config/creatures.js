export const CREATURES = {
  glassjackal: { id: 'glassjackal', name: 'Glassjackal', phase: 'night', role: 'skirmisher', hp: 68, speed: 5.4, damage: 14, armor: 0.55, scale: 1.0, color: '#5ad2c6', accent: '#d9483b', calloutTag: 'SHELL CRACKED', drops: { chitin: 1, sunglass: 1 } },
  dunewraith: { id: 'dunewraith', name: 'Dunewraith', phase: 'night', role: 'stalker', hp: 54, speed: 6.1, damage: 12, armor: 0.15, scale: 1.08, color: '#2d3763', accent: '#90b4ff', calloutTag: 'FLEEING LANTERN', drops: { cinder_ash: 1, amber_resin: 1 } },
  sandmaw: { id: 'sandmaw', name: 'Sandmaw', phase: 'night', role: 'boss', lordOrder: 2, hp: 240, speed: 4.1, damage: 24, armor: 0.4, scale: 2.05, color: '#8f3a2c', accent: '#ffba49', calloutTag: 'DUNE LORD 2 OF 4', drops: { obsidian: 3, chitin: 2, sunglass: 2 } },
  dune_stalker: { id: 'dune_stalker', name: 'Dune-Stalker', phase: 'night', role: 'boss', lordOrder: 1, hp: 185, speed: 5.0, damage: 19, armor: 0.35, scale: 1.75, color: '#5c2d38', accent: '#ff8a49', calloutTag: 'DUNE LORD 1 OF 4', drops: { obsidian: 2, copper: 3 } },
  silt_seraph: { id: 'silt_seraph', name: 'Silt-Seraph', phase: 'night', role: 'boss', lordOrder: 3, hp: 280, speed: 4.8, damage: 26, armor: 0.3, scale: 2.15, color: '#465878', accent: '#6df2e3', calloutTag: 'DUNE LORD 3 OF 4', drops: { sunglass: 4, amber_resin: 3 } },
  salt_colossus: { id: 'salt_colossus', name: 'Salt-Colossus', phase: 'night', role: 'boss', lordOrder: 4, hp: 360, speed: 3.5, damage: 30, armor: 0.5, scale: 2.35, color: '#d8ceb8', accent: '#d9483b', calloutTag: 'DUNE LORD 4 OF 4', drops: { salt: 6, obsidian: 4 } },
  sundrake: { id: 'sundrake', name: 'Sun-Drake', phase: 'day', role: 'hunter', hp: 76, speed: 5.0, damage: 15, armor: 0.2, scale: 1.2, color: '#d9483b', accent: '#f5b851', calloutTag: 'TERRITORIAL', drops: { dates: 1, flint: 2 } },
  salt_viper: { id: 'salt_viper', name: 'Salt Viper', phase: 'day', role: 'ambusher', hp: 42, speed: 6.3, damage: 11, armor: 0.05, scale: 0.85, color: '#e5dac3', accent: '#b85432', calloutTag: 'VENOM LUNGE', drops: { salt: 2 } },
  mirage_beetle: { id: 'mirage_beetle', name: 'Mirage Beetle', phase: 'day', role: 'forager', hp: 52, speed: 3.9, damage: 9, armor: 0.35, scale: 0.95, color: '#349e8d', accent: '#f3b654', calloutTag: 'CARRIES SUN-GLASS', drops: { sunglass: 1, copper: 1 } },
  cinder_locust: { id: 'cinder_locust', name: 'Cinder Locust', phase: 'night', role: 'swarm', hp: 36, speed: 6.8, damage: 9, armor: 0.0, scale: 0.78, color: '#c96d44', accent: '#ff7b3b', calloutTag: 'SWARMS PYLONS', drops: { cinder_ash: 1 } },
  obsidian_stalker: { id: 'obsidian_stalker', name: 'Obsidian Stalker', phase: 'night', role: 'elite', hp: 118, speed: 5.6, damage: 18, armor: 0.45, scale: 1.32, color: '#222436', accent: '#6df2e3', calloutTag: 'FLANKING ALPHA', drops: { obsidian: 2, copper: 2 } },
  mirage_hyena: { id: 'mirage_hyena', name: 'Mirage Hyena', phase: 'night', role: 'skirmisher', hp: 58, speed: 6.2, damage: 13, armor: 0.15, scale: 0.95, color: '#b56e43', accent: '#ffba49', calloutTag: 'PACK FLANKER', drops: { flint: 2, chitin: 1 } },
  brine_hound: { id: 'brine_hound', name: 'Brine Hound', phase: 'night', role: 'skirmisher', hp: 78, speed: 5.1, damage: 16, armor: 0.4, scale: 1.05, color: '#c9c0ad', accent: '#2ec4b6', calloutTag: 'SALT ARMOR', drops: { salt: 2, chitin: 1 } },
  sirocco_moth: { id: 'sirocco_moth', name: 'Sirocco Moth', phase: 'night', role: 'stalker', hp: 48, speed: 6.5, damage: 11, armor: 0.1, scale: 1.0, color: '#8f4739', accent: '#ffba49', calloutTag: 'DIMS LANTERNS', drops: { amber_resin: 2 } },
  glass_scorpion: { id: 'glass_scorpion', name: 'Sun-Glass Scorpion', phase: 'day', role: 'ambusher', hp: 64, speed: 5.2, damage: 14, armor: 0.45, scale: 0.92, color: '#d48d3b', accent: '#6df2e3', calloutTag: 'CRYSTAL STING', drops: { sunglass: 1, chitin: 1 } },
  ash_crawler: { id: 'ash_crawler', name: 'Ash Crawler', phase: 'night', role: 'swarm', hp: 50, speed: 5.8, damage: 12, armor: 0.2, scale: 0.9, color: '#59423a', accent: '#ff6b3d', calloutTag: 'ASH BURROWER', drops: { cinder_ash: 2 } },
};

export function getCreatureDef(id) {
  return CREATURES[id] || null;
}

export function listCreaturesByPhase(phase) {
  const all = Object.values(CREATURES);
  if (!phase) return all;
  return all.filter((c) => c.phase === phase);
}
