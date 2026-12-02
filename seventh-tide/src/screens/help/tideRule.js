// The one rule, as a picture: where the water stands at noon, dusk and midnight.
const WIDE = 188;

function panel(i, sky, water, when, what) {
  const x = i * (WIDE + 10);
  return '<g transform="translate(' + x + ' 0)"><clipPath id="tr' + i + '"><rect width="' + WIDE + '" height="120"/></clipPath><g clip-path="url(#tr' + i + ')"><rect width="' + WIDE + '" height="120" fill="' + sky + '"/>'
    + '<path d="M0 ' + water + ' Q30 ' + (water - 6) + ' 64 ' + water + ' T128 ' + water + ' T190 ' + water + ' L190 130 L0 130 Z" fill="#3f6f96"/>'
    + '<path d="M0 108 Q50 92 100 96 T190 108 L190 130 L0 130 Z" fill="#b59a6a"/>'
    + '<path d="M70 60 L120 60 L120 67 L70 67 Z M77 67 L77 100 M113 67 L113 100" fill="#8a5a32" stroke="var(--ink)" stroke-width="3.4"/><path d="M86 60 L86 42 L104 42 L104 60 Z" fill="#e9a93a" stroke="var(--ink)" stroke-width="3"/></g>'
    + '<rect width="' + WIDE + '" height="120" fill="none" stroke="var(--ink)" stroke-width="3"/>'
    + '<text x="' + WIDE / 2 + '" y="147" text-anchor="middle" font-size="28" font-weight="700" fill="var(--red)">' + when + '</text>'
    + '<text x="' + WIDE / 2 + '" y="171" text-anchor="middle" font-size="21" font-weight="700" fill="var(--ink)">' + what + '</text></g>';
}

/** tideRule() -> SVG text */
export function tideRule() {
  return '<svg class="tide-rule" viewBox="-2 -2 590 180" font-family="var(--face)">' + panel(0, '#cfe0d2', 122, 'DAY', 'sea out: gather')
    + panel(1, '#e0a27c', 88, 'DUSK', 'sea turns: go home') + panel(2, '#2b4470', 72, 'NIGHT', 'hold the Light') + '</svg>';
}
