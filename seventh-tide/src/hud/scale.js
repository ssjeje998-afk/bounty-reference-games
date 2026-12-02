// Fit the HUD to the window, and apply the text-size setting.
let textSize = 1;

/** setTextSize(0.85..1.3) */
export function setTextSize(k) {
  textSize = k;
}

/** Write the HUD scale onto the root when the window or the setting changes. */
export function fitHud(root, width, height) {
  const k = Math.max(0.7, Math.min(1.7, Math.min(width / 1280, height / 800))) * textSize;
  const v = k.toFixed(3);
  if (root.dataset.hs !== v) {
    root.dataset.hs = v;
    root.style.setProperty('--hs', v);
  }
}
