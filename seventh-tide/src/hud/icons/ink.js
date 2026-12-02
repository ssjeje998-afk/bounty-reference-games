// The inks every small picture is printed in, and the block that holds them.
export const INK = {
  line: '#18233f', paper: '#efe3c4', red: '#c8402a', amber: '#e9a93a', wood: '#b07a45', bark: '#7d4f2c',
  reed: '#a3a858', clay: '#b8683f', kelp: '#4f7a52', iron: '#77849a', glass: '#79c0b2', rope: '#cfa76c',
  hide: '#8f5d3b', pale: '#e8eef0', eel: '#4a617f', sea: '#4d7fa0', night: '#223a63', moss: '#6d8a4e', rose: '#d98a72',
};

/** block(body) -> an inline SVG picture, 48 by 48, with the indigo keyline on every shape. */
export function block(body) {
  return '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><g stroke="' + INK.line
    + '" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none">' + body + '</g></svg>';
}

/** p(path, fill) -> one printed shape; w overrides the keyline width (0 for none). */
export function p(d, fill = 'none', w = null) {
  return '<path d="' + d + '" fill="' + fill + '"' + (w === null ? '' : ' stroke-width="' + w + '"') + '/>';
}

/** c(x, y, r, fill) -> a printed disc. */
export function c(x, y, r, fill = 'none', w = null) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (w === null ? '' : ' stroke-width="' + w + '"') + '/>';
}
