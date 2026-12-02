import { projectWorldToScreen } from '../render/cameraRig.js';

export function createCalloutsLayer() {
  const root = document.createElement('div');
  root.className = 'callouts-layer';
  return { root, pool: [] };
}

function getBlockedHudZones(world, cameraRig, width, height, includeActors = true) {
  const hasForecast = Boolean(world?.buildForecast || world?.player?.buildPreviewId === 'dew_catcher');
  const zones = [
    { x: 0, y: 0, w: 244, h: 128 },
    { x: Math.max(0, width * 0.5 - 246), y: 0, w: 492, h: 148 },
    { x: Math.max(0, width - 276), y: 0, w: 276, h: hasForecast ? 256 : 122 },
    { x: 0, y: Math.max(0, height - 68), w: 520, h: 68 },
    { x: Math.max(0, width - 276), y: Math.max(0, height - 150), w: 276, h: 150 },
  ];
  if (!includeActors) return zones;
  if (world?.player && cameraRig) {
    const pt = projectWorldToScreen(cameraRig, world.player.x, (world.player.y || 0) + 1.4, world.player.z, width, height);
    if (pt.visible) zones.push({ x: pt.x - 42, y: pt.y - 50, w: 84, h: 100 });
  }
  for (const c of world?.creatures || []) {
    if (!c || c.hp <= 0) continue;
    const pt = projectWorldToScreen(cameraRig, c.x, (c.y || 0) + 1.2, c.z, width, height);
    if (pt.visible) zones.push({ x: pt.x - 52, y: pt.y - 44, w: 104, h: 88 });
  }
  return zones;
}

function rectsOverlap(a, b, pad = 6) {
  return (
    a.x < b.x + b.w + pad &&
    a.x + a.w + pad > b.x &&
    a.y < b.y + b.h + pad &&
    a.y + a.h + pad > b.y
  );
}

function getMinY(box, width) {
  return (box.x + box.w > width * 0.5 - 252 && box.x < width * 0.5 + 252) ? 152 : 120;
}

function getMaxY(box, width, height) {
  return (box.x + box.w > width - 282) ? (height - box.h - 156) : (height - box.h - 74);
}

export function resolveCalloutCollisions(boxes, hudRects, actorRects = [], width = 1024, height = 640) {
  const placed = [];
  for (const box of boxes) {
    const isCrit = (box.priority || 0) >= 3;
    box.x = Math.max(14, Math.min(width - box.w - 14, box.x));
    box.y = Math.max(getMinY(box, width), Math.min(getMaxY(box, width, height), box.y));

    const blocked = isCrit ? hudRects : [...hudRects, ...actorRects];
    for (let step = 0; step < 16; step++) {
      const hitBlocked = blocked.find((r) => rectsOverlap(box, r, 4));
      const hitPlaced = placed.find((r) => rectsOverlap(box, r, 6));
      const blocker = hitBlocked || hitPlaced;
      if (!blocker) break;
      const curMinY = getMinY(box, width);
      const curMaxY = getMaxY(box, width, height);
      const tryUp = blocker.y - box.h - 8;
      if (tryUp >= curMinY) {
        box.y = tryUp;
      } else {
        box.y = blocker.y + blocker.h + 8;
      }
      if (box.y > curMaxY) {
        box.x = blocker.x >= width * 0.45
          ? Math.max(14, blocker.x - box.w - 8)
          : Math.min(width - box.w - 14, blocker.x + blocker.w + 8);
        const adjMinY = getMinY(box, width);
        const adjMaxY = getMaxY(box, width, height);
        box.y = Math.max(adjMinY, Math.min(adjMaxY, tryUp >= adjMinY ? tryUp : adjMaxY * 0.65));
      }
    }
    placed.push(box);
  }
  return placed;
}

export function updateDiegeticCallouts(layer, world, cameraRig, width = 1024, height = 640) {
  if (!layer || !world || !cameraRig) return;
  const items = [];
  for (const d of world.damageNumbers || []) {
    if (d.life > 0) items.push({ x: d.x, y: d.y, z: d.z, text: d.text, cls: d.tone || 'normal', priority: d.tone === 'crit' ? 3 : 2 });
  }
  for (const c of world.callouts || []) {
    if (c.life > 0) items.push({ x: c.x, y: c.y, z: c.z, text: c.text, cls: c.kind || 'info', priority: 1 });
  }

  const boxes = [];
  for (const item of items.slice(0, 5)) {
    const pt = projectWorldToScreen(cameraRig, item.x, item.y, item.z, width, height);
    if (!pt.visible) continue;
    const text = String(item.text || '').replace(/\s*\n\s*/g, ' · ');
    const estWidth = Math.min(310, Math.max(92, text.length * 7.8 + 20));
    boxes.push({
      x: pt.x - estWidth * 0.5,
      y: pt.y - 22,
      w: estWidth,
      h: 27,
      text,
      cls: item.cls,
      priority: item.priority,
    });
  }

  boxes.sort((a, b) => b.priority - a.priority);
  const hudRects = getBlockedHudZones(world, cameraRig, width, height, false);
  const allRects = getBlockedHudZones(world, cameraRig, width, height, true);
  const actorRects = allRects.slice(hudRects.length);
  const settled = resolveCalloutCollisions(boxes, hudRects, actorRects, width, height);

  while (layer.pool.length < settled.length) {
    const el = document.createElement('div');
    el.className = 'callout-pill';
    layer.root.appendChild(el);
    layer.pool.push(el);
  }
  layer.pool.forEach((el, idx) => {
    const b = settled[idx];
    if (!b) {
      el.classList.add('hidden');
      return;
    }
    el.className = `callout-pill ${b.cls}`;
    el.textContent = b.text;
    el.style.left = `${Math.round(b.x)}px`;
    el.style.top = `${Math.round(b.y)}px`;
  });
}
