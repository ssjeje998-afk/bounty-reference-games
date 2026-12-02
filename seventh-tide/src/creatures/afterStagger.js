// Which modes a creature goes back to after a stagger.
const AFTER = { siftworm: 'lurk', falselamp: 'lurk', ropefish: 'lurk', brinehound: 'circle', dartshoal: 'circle', plucker: 'roam', ebbstag: 'flee', mudskip: 'roam', tidebell: 'roam', hermit: 'roam', fogwalker: 'idle', moonmoth: 'roam', keener: 'roam' };
export const modeAfterStagger = (kind) => AFTER[kind] || 'stalk';
