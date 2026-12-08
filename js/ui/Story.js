/* ESCENAS DE HISTORIA: diálogos con retratos, texto que se escribe solo y dos modos:
   'scene'   -> pantalla completa con el fondo del escenario y los dos luchadores (intro, antes y después de cada capítulo, final)
   'overlay' -> el combate queda congelado detrás y sale una caja de texto (diálogo del jefe al aparecer, en pleno combate)
   Las líneas son [quién, texto] ('n' = narrador). Controles: ENTER / clic / toque = avanzar · ESC = saltar todo. */
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H;
  const EXTRA = { freezer: { name: 'FREEZER', color: '#d36bff', set: 'bfreezer', n: 79 }, caulifla: { name: 'CAULIFLA', color: '#ff8a5a', set: 'kefla', n: 1 }, kale: { name: 'KALE', color: '#6aff9a', set: 'kefla', n: 2 } };
  const PORTRAIT_FORM = { gohan: 'beast', kefla: 'ssj' };
  /** Datos visuales de quien habla: nombre, color y fotograma (idle de su forma "de retrato"). */
  const who = id => {
    if (EXTRA[id]) return EXTRA[id];
    const c = DB.Characters[id]; if (!c) return null; const f = c.forms[PORTRAIT_FORM[id] || c.defaultForm];
    return { name: c.name.replace('GOKU BLACK', 'GOKU BLACK'), color: c.color, set: f.spriteSet, n: f.anims.idle.frames[0] };
  };
  const draw = (ctx, id, x, y, face, dim, h, t) => {
    const d = who(id); if (!d) return; const fr = DB.Assets.frame(d.set, d.n), sc = Math.min(9, h / DB.Assets.uh(fr));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - h * 0.5, 10, x, y - h * 0.5, h * 0.8); g.addColorStop(0, d.color + (dim ? '33' : '88')); g.addColorStop(1, d.color + '00'); ctx.fillStyle = g; ctx.fillRect(x - h, y - h * 1.4, h * 2, h * 1.6); ctx.restore();
    DB.drawFrame(ctx, d.set, d.n, x, y + (dim ? 8 : Math.sin(t * 3) * 2), face, { scale: sc, alpha: dim ? 0.5 : 1 });
  };
  DB.Dialogue = {
    /** Lanza una secuencia de diálogos. opts: {mode, stage, next}. seq = lista de grupos de líneas (se reproducen uno tras otro). */
    play(g, lines, opts) {
      const flat = (Array.isArray(lines[0]) && typeof lines[0][0] === 'string') ? lines : [].concat(...lines);
      if (!flat.length) { opts.next && opts.next(); return; }
      const other = (flat.find(l => l[0] !== 'n' && l[0] !== g.charId) || [])[0];
      g.dlg = { lines: flat, i: 0, typed: 0, mode: opts.mode || 'scene', stage: opts.stage, next: opts.next, hero: g.charId, other }; g.go('dialogue');
    }
  };
  DB.Scenes.dialogue = {
    enter(g) { this.t0 = g.t; },
    finish(g) { const d = g.dlg; g.dlg = null; if (d.next) d.next(); },
    update(g, dt) {
      const d = g.dlg, I = DB.Input, line = d.lines[d.i]; d.typed += dt * 48;
      if (I.wasPressed('pause')) { this.finish(g); return; }                                  // ESC: saltar todo
      if (I.wasPressed('confirm') || I.mouse.clicked || I.wasPressed('attack')) {
        if (d.typed < line[1].length) d.typed = line[1].length; else { DB.Audio.play('block'); d.i++; d.typed = 0; if (d.i >= d.lines.length) this.finish(g); }
      }
    },
    draw(g, ctx) {
      const d = g.dlg; if (!d) return; const t = g.t, line = d.lines[d.i], sp = line[0] === 'n' ? null : who(line[0]);
      if (d.mode === 'overlay') { g.world.draw(ctx); ctx.fillStyle = 'rgba(12,10,14,0.35)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); }
      else {
        const st = DB.Stages[d.stage] || {}, AR = DB.ARENAS && DB.ARENAS[d.stage]; const im = (st.bg && DB.Stage.img(st.bg.img)) || (AR && AR.img && DB.Stage.img('assets/backgrounds/' + AR.img + '.png')) || (AR && d.stage === 'budokai' && DB.Stage.img('assets/backgrounds/torneo_bg.jpg')) || (AR && d.stage === 'tp' && DB.Stage.img('assets/backgrounds/poder_bg.jpg'));
        if (im) U.cover(ctx, im, 1.08, Math.sin(t * 0.2) * 10, 0); else U.background(ctx, t);
        ctx.fillStyle = 'rgba(14,10,12,0.45)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
        const hero = line[0] === d.hero, oth = line[0] === d.other;
        draw(ctx, d.hero, 240, 366, 1, sp && !hero, 270, t); if (d.other) draw(ctx, d.other, 720, 366, -1, sp && !oth, 270, t);
        ctx.fillStyle = '#000'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, 44); ctx.fillRect(-DB.Config.OX, H - 6, DB.Config.VIEW_W, 6);   // barras de cine
      }
      // ---- caja de diálogo
      const bx = 40, by = 366, bw = W - 80, bh = 142; U.panel(ctx, bx, by, bw, bh, 0.9);
      if (sp) {
        const nw = 210; ctx.save(); ctx.fillStyle = sp.color; ctx.beginPath(); ctx.moveTo(bx + 20, by - 18); ctx.lineTo(bx + nw, by - 18); ctx.lineTo(bx + nw - 14, by + 8); ctx.lineTo(bx + 6, by + 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        U.text(ctx, sp.name, bx + 22, by + 2, 22, '#fff', 'left', '#000', 5);
        if (d.mode === 'overlay') { ctx.save(); ctx.beginPath(); ctx.rect(bx + bw - 130, by - 90, 120, 96); ctx.clip(); const fr = DB.Assets.frame(sp.set, sp.n); DB.drawFrame(ctx, sp.set, sp.n, bx + bw - 70, by + 6, -1, { scale: Math.min(4, 90 / DB.Assets.uh(fr)) }); ctx.restore(); }
      }
      const txt = line[1].slice(0, Math.floor(d.typed)); ctx.font = (sp ? '' : 'italic ') + `20px ${DB.UI.BODY}`; ctx.fillStyle = sp ? '#ffffff' : '#ffe6c0'; ctx.textAlign = 'left';
      let y = by + 46, ln = ''; for (const w of txt.split(' ')) { const test = ln + w + ' '; if (ctx.measureText(test).width > bw - 60 && ln) { ctx.fillText(ln, bx + 30, y); ln = w + ' '; y += 28; } else ln = test; } ctx.fillText(ln, bx + 30, y);
      if (d.typed >= line[1].length) U.text(ctx, '▶', bx + bw - 30, by + bh - 16, 20, '#ffd27a', 'right');
      U.plain(ctx, `${d.i + 1}/${d.lines.length} · ENTER avanzar · ESC saltar`, W - 50, by + bh + 16, 11, 'rgba(255,255,255,0.7)', 'right');
    }
  };
})();
