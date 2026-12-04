(async () => {
  const g = DB.Game, I = DB.Input, oP = I.wasPressed, out = [];
  for (const id of ['goku', 'vegeta', 'gokublack', 'piccolo', 'broly', 'cell', 'a17']) {
    g.mode = 'training'; g.stageId = 'kame'; g.startGame(id, {}); g.go('playing', true); const w = g.world, p = w.player; const seq = [p.formId];
    let press = false; I.wasPressed = a => { if (a === 'transform' && press) { press = false; return true; } return false; };
    for (let n = 0; n < 7; n++) { p.ki = p.stats.maxKi; p.hp = p.stats.maxHp; p.invuln = 99; press = true; for (let f = 0; f < 330; f++) w.update(1 / 60); seq.push(p.formId + (p.state !== 'idle' ? '(' + p.state + ')' : '')); }
    out.push(id + ': ' + seq.join(' > '));
  }
  I.wasPressed = oP; window.__chain = out;
})();
