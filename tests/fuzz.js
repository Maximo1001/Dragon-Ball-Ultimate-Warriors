// Fuzz: entradas aleatorias en cada personaje/forma; detecta excepciones y estados atascados.
(async () => {
  const g = DB.Game, res = []; const I = DB.Input, oD = I.isDown, oP = I.wasPressed; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const id of DB.PLAYABLE) {
    for (const fid of Object.keys(DB.Characters[id].forms)) {
      g.mode = 'training'; g.startGame(id, {}); const w = g.world, p = w.player; p.introing = false; p.pendingForm = null; p.setForm(fid); p.invuln = 0; p.setState('idle');
      let stuckT = 0, lastState = '', actions = ['attack', 'jump', 'guard', 'dash', 'skill', 'special', 'special2', 'ultimate', 'charge', 'left', 'right', 'up', 'down', 'transform'];
      let heldA = {}, onlyAtk = false;
      I.isDown = a => !!heldA[a]; I.wasPressed = a => { const v = !!heldA['p_' + a]; heldA['p_' + a] = false; return v; };
      for (let f = 0; f < 1500; f++) {
        if (f % 8 === 0) { heldA = {}; const n = 1 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) { const a = actions[Math.floor(rnd() * actions.length)]; heldA[a] = true; heldA['p_' + a] = true; } if (rnd() < 0.5) { heldA['attack'] = true; heldA['p_attack'] = true; } }
        p.hp = p.stats.maxHp; p.ki = Math.min(p.stats.maxKi, p.ki + 0.4);
        try { w.update(1 / 60); } catch (e) { res.push(`EXC ${id}/${fid}: ${e.message} @${(e.stack || '').split('\n')[1]}`); break; }
        if (p.state === lastState && ['attack', 'cast', 'hurt', 'transform'].includes(p.state)) stuckT += 1 / 60; else stuckT = 0; lastState = p.state;
        if (stuckT > 4) { res.push(`ATASCO ${id}/${fid}: estado ${p.state} anim ${p.animName} >4s`); break; }
        if (Number.isNaN(p.x) || Number.isNaN(p.y)) { res.push(`NaN ${id}/${fid}`); break; }
      }
      I.isDown = oD; I.wasPressed = oP;
    }
  }
  window.__fuzz = res.length ? res : ['OK'];
})();
