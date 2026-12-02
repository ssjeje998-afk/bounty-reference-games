// The compass on the chart's corner.
/** compass() -> SVG text */
export function compass() {
  return '<svg class="compass" viewBox="-50 -50 100 100"><circle r="42" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'
    + '<path d="M0 -38 L8 0 L0 38 L-8 0 Z" fill="var(--ink)"/><path d="M0 -38 L8 0 L-8 0 Z" fill="var(--red)"/><path d="M-38 0 L0 -5 L38 0 L0 5 Z" fill="var(--ink)" opacity="0.55"/>'
    + '<circle r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/></svg>';
}
