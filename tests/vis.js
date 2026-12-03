(async () => {
  const g = DB.Game, out = [];
  for (const id of DB.PLAYABLE) { g.mode = 'training'; g.stageId = 'kame'; g.startGame(id, {}); g.go('playing', true); const w = g.world, p = w.player;
    for (const fid of Object.keys(p.character.forms)) { p.introing = false; p.setForm(fid); p.setState('idle'); p.play('idle', true);
      const c = document.createElement('canvas'); c.width = 960; c.height = 540; const x = c.getContext('2d'); p.draw(x, 0); const d = x.getImageData(0, 0, 960, 540).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
      if (n < 3000) out.push(`POCO VISIBLE ${id}/${fid}: ${n}px`); } }
  window.__vis = out.length ? out : ['OK: todos los personajes y formas se dibujan'];
})();
