// The night's numbers as plain figures.
/** reportRead(report) -> { grade, figures: [[value, word]], lines: [[head, text]] } */
export function reportRead(r) {
  return {
    grade: r.grade,
    figures: [[r.gathered, 'gathered'], [r.built + r.crafted, 'built, made'], [r.struck, 'blows struck'], [r.eaten, 'meals'], [r.lightHours.toFixed(0) + ' h', 'Light burned'], [r.damageTaken, 'health lost']],
    lines: [['CLOSEST CALL', r.closest >= 95 ? 'nothing laid a tooth on you' : 'down to ' + r.closest + ' health'], ['THE WRACK LINE', r.wrack + ' finds left by the ebb']],
  };
}
