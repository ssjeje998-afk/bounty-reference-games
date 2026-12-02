// The name of the game, cut as two lines of block lettering.
/** titleBlock() -> SVG text */
export function titleBlock() {
  return '<svg class="title-cut" viewBox="0 0 400 190" aria-label="Seventh Tide"><g font-family="var(--face)" font-weight="700" fill="var(--ink)">'
    + '<text x="200" y="78" text-anchor="middle" font-size="90" textLength="392" lengthAdjust="spacingAndGlyphs">SEVENTH</text>'
    + '<text x="200" y="178" text-anchor="middle" font-size="126" textLength="392" lengthAdjust="spacingAndGlyphs">TIDE</text></g></svg>';
}
