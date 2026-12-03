// Partida completa automática (escenas reales: cartela, diálogos, combate, resultados) con entradas aleatorias, buscando excepciones.
(async () => {
  const g = DB.Game, I = DB.Input, oD = I.isDown, oP = I.wasPressed, out = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const acts = ['pause', 'attack', 'jump', 'guard', 'dash', 'skill', 'special', 'special2', 'ultimate', 'charge', 'left', 'right', 'up', 'down', 'transform'];
  const modes = window.__modes || ['campaign'];
  for (const mode of modes) for (const id of DB.PLAYABLE) {
    g.mode = mode; g.oppId = DB.PLAYABLE[(DB.PLAYABLE.indexOf(id) + 3) % DB.PLAYABLE.length]; g.stageId = DB.StageList[(DB.PLAYABLE.indexOf(id) * 2) % DB.StageList.length]; g.fatal = null; g.crashes = 0; g.startGame(id, {}); let held = {}, press = {}, scenes = {};
    I.isDown = a => !!held[a]; I.wasPressed = a => { const v = !!press[a]; press[a] = false; return v; };
    let frames = 0;
    for (let f = 0; f < 6000; f++) {
      if (f % 7 === 0) { held = { right: rnd() < 0.7 }; const a = acts[Math.floor(rnd() * acts.length)]; held[a] = true; press[a] = true; }
      if (f % 25 === 0) press.confirm = true;
      const w = g.world; if (w) { w.fighters.forEach(x => { if (x.team === 'player') { x.hp = x.stats.maxHp; x.ki = x.stats.maxKi; } else x.hp = Math.min(x.hp, 12); }); }
      try { g.update(1 / 60); if (f % 4 === 0) g.render(); } catch (e) { out.push(`EXC ${mode}/${id} en escena ${g.state}: ${e.message} @${((e.stack || '').split('\n')[1] || '').trim()}`); break; }
      scenes[g.state] = 1; frames++;
    }
    out.push(`${mode}/${id}: escenas ${Object.keys(scenes).join(',')}`);
  }
  I.isDown = oD; I.wasPressed = oP; window.__play = out;
})();
