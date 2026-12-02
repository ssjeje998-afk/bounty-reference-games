import { DEFAULT_BELT_ORDER } from '../config/items.js';
import { getBeltShortLabel, getItemIconSvg } from './svgIcons.js';

export function createInventoryBelt(callbacks = {}) {
  const root = document.createElement('nav');
  root.className = 'hud-belt parchment-card';
  root.setAttribute('aria-label', 'Survival Belt');

  const slots = [];
  for (let i = 0; i < 8; i++) {
    const itemId = DEFAULT_BELT_ORDER[i] || 'reeds';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'belt-slot';
    btn.dataset.slotIndex = String(i);

    const key = document.createElement('span');
    key.className = 'belt-key tabular';
    key.textContent = `${i + 1}`;

    const count = document.createElement('span');
    count.className = 'belt-count tabular';
    count.textContent = '0';

    const icon = document.createElement('span');
    icon.className = 'belt-icon';
    icon.innerHTML = getItemIconSvg(itemId, 24);

    const label = document.createElement('span');
    label.className = 'belt-name';
    label.textContent = getBeltShortLabel(itemId);

    btn.append(key, count, icon, label);
    btn.addEventListener('click', () => {
      if (callbacks.onSelectSlot) callbacks.onSelectSlot(i);
    });
    root.appendChild(btn);
    slots.push({ btn, count, icon, label, lastItemId: itemId });
  }

  return { root, slots };
}

export function updateInventoryBelt(panel, world) {
  if (!panel || !world) return;
  const belt = world.belt || DEFAULT_BELT_ORDER;
  const selected = world.player?.selectedSlot ?? 7;

  for (let i = 0; i < panel.slots.length; i++) {
    const slot = panel.slots[i];
    const itemId = belt[i] || DEFAULT_BELT_ORDER[i];
    const countVal = Math.max(0, Math.round(world.inventory?.[itemId] ?? 0));

    if (slot.lastItemId !== itemId) {
      slot.lastItemId = itemId;
      slot.icon.innerHTML = getItemIconSvg(itemId, 24);
      slot.label.textContent = getBeltShortLabel(itemId);
    }

    slot.count.textContent = `${countVal}`;
    slot.btn.classList.toggle('active', i === selected);
    slot.btn.style.opacity = countVal > 0 ? '1' : '0.62';
  }
}

export function getBeltCountsSnapshot(world) {
  const belt = world?.belt || DEFAULT_BELT_ORDER;
  return belt.map((id) => ({ id, count: Math.round(world?.inventory?.[id] ?? 0) }));
}
