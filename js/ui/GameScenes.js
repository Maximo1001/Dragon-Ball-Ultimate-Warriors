/* Escenas de partida: playing, paused, results. */
DB.Scenes = DB.Scenes || {};
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H;
  DB.Scenes.playing = {
    update(g, dt) {
      const w = g.world, p = w.player;
      if (DB.Input.wasPressed('pause')) { g.go('paused'); return; }
      w.update(dt);
      if (w.pendingDialogue) { const l = w.pendingDialogue; w.pendingDialogue = null; DB.Dialogue.play(g, l, { mode: 'overlay', next: () => g.go('playing', true) }); return; }   // diálogo del jefe en pleno combate
      if (w.mode === 'training' && !p.alive) { p.alive = true; p.hp = p.stats.maxHp; p.toIdle(); }          // en entrenamiento no se puede perder
      if (w.mode !== 'versus' && !p.alive && p.stateTime > 1.4) { g.result = { win: false }; g.go('results'); }
      else if (w.finished && !w.closing) { w.closing = true; g.finishChapter(); }
    },
    draw(g, ctx) { g.world.draw(ctx); if (DB.ImpactFrame) DB.ImpactFrame.draw(ctx, g.world); DB.HUD.draw(ctx, g.world); if (DB.CutIn) { DB.CutIn.drawTf(ctx, g.world); DB.CutIn.draw(ctx, g.world); } }
  };
  /** Cartel de inicio de etapa. */
  DB.Scenes.stagecard = {
    enter(g) { this.t0 = g.t; DB.Audio.play('bigBang'); },
    update(g) { if (g.t - this.t0 > 2.4 || (g.t - this.t0 > 0.5 && (DB.Input.wasPressed('confirm') || DB.Input.mouse.clicked))) g.startChapter(); },
    draw(g, ctx) {
      const w = g.world, d = w.stage.data, k = Math.min(1, (g.t - this.t0) / 0.5); U.background(ctx, g.t); ctx.fillStyle = 'rgba(12,10,14,0.5)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      ctx.save(); ctx.translate(W / 2, 250); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); ctx.globalAlpha = k;
      U.text(ctx, `ETAPA ${g.stageIndex + 1}`, 0, -60, 70, ['#fff7b0', '#ffc46a'], 'center'); U.text(ctx, d.name, 0, 0, 40, '#ffffff', 'center'); U.plain(ctx, d.subtitle, 0, 36, 18, '#ffe08a', 'center', true); ctx.restore();
      for (let i = 0; i < g.list.length; i++) U.dragonBall(ctx, W / 2 - (g.list.length - 1) * 30 + i * 60, 360, i <= g.stageIndex ? 18 : 12, i + 1);
    }
  };
  /** Fin de etapa: resumen breve y paso automático a la siguiente. */
  DB.Scenes.stageclear = {
    enter(g) { this.t0 = g.t; DB.Audio.play('levelUp'); },
    update(g) { if (g.t - this.t0 > 3.2 || (g.t - this.t0 > 0.8 && (DB.Input.wasPressed('confirm') || DB.Input.mouse.clicked))) g.nextStage(); },
    draw(g, ctx) {
      const w = g.world; w.draw(ctx); ctx.fillStyle = 'rgba(12,10,14,0.7)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      U.text(ctx, '¡ETAPA COMPLETADA!', W / 2, 130, 56, ['#fff7b0', '#ffc46a'], 'center'); U.panel(ctx, 280, 160, 400, 120, 0.8);
      [['PUNTOS', w.score], ['ENEMIGOS DERROTADOS', w.kills], ['NIVEL', w.player.level]].forEach((r, i) => { U.plain(ctx, r[0], 310, 195 + i * 30, 16, '#ffe08a', 'left', true); U.plain(ctx, String(r[1]), 650, 195 + i * 30, 18, '#fff', 'right', true); });
      U.plain(ctx, `Siguiente: ${g.list[g.stageIndex + 1].title || DB.Stages[g.list[g.stageIndex + 1].stage].name}`, W / 2, 330, 18, '#ffd27a', 'center', true); U.plain(ctx, 'Recuperas algo de vida y Ki', W / 2, 356, 14, '#ffe08a', 'center');
    }
  };
  DB.Scenes.paused = {
    enter(g) {
      this.menu = new DB.Menu([{ label: 'CONTINUAR', action: () => g.go('playing', true) },
        { label: 'CONTROLES', action: () => { g.controlsReturn = 'paused'; g.go('controls', true); } },
        { label: 'CONFIGURACIÓN', action: () => { g.settingsReturn = 'paused'; g.go('settings'); } },
        { label: 'REINICIAR', action: () => g.startGame(g.charId) },
        { label: 'SALIR AL MENÚ', action: () => g.go('menu') }]);
    },
    update(g) { this.menu.update(); if (DB.Input.wasPressed('pause')) g.go('playing', true); },
    draw(g, ctx) {
      g.world.draw(ctx); DB.HUD.draw(ctx, g.world); ctx.fillStyle = 'rgba(12,10,14,0.62)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      U.text(ctx, 'PAUSA', W / 2, 120, 64, ['#fff7b0', '#ffc46a'], 'center'); this.menu.draw(ctx, 280, 160, 400, 48, 10, g.t);
    }
  };
  DB.Scenes.results = {
    enter(g) {
      const again = () => g.startGame(g.charId, g.loadout);   // versus: misma pelea, mismo rival y escenario
      const S = g.series, win = g.result.win, w = g.world; g.lastRank = w && w.mode === 'versus' && w.vsStats ? this.rank(w, win)[1] : null;
      const menu = () => { g.series = null; g.vsRules = null; g.go('menu'); };
      if (S && S.kind === 'story') this.menu = new DB.Menu(win ? [{ label: 'CONTINUAR', action: () => DB.VsModes.after(g, true) }, { label: 'REPETIR CAPÍTULO', action: again }, { label: 'MENÚ PRINCIPAL', action: menu }] : [{ label: 'REINTENTAR', action: again }, { label: 'VOLVER A LA HISTORIA', action: () => DB.VsModes.after(g, false) }, { label: 'MENÚ PRINCIPAL', action: menu }]);
      else if (S && S.kind === 'tour') this.menu = new DB.Menu(win ? [{ label: S.round === 2 ? '¡RECOGER EL TÍTULO!' : 'SIGUIENTE RONDA', action: () => DB.VsModes.after(g, true) }, { label: 'MENÚ PRINCIPAL', action: menu }] : [{ label: 'VER EL CUADRO', action: () => DB.VsModes.after(g, false) }, { label: 'MENÚ PRINCIPAL', action: menu }]);
      else this.menu = new DB.Menu([{ label: 'REINTENTAR', action: again }, { label: 'CAMBIAR PERSONAJE', action: () => g.go('charselect') }, { label: 'MENÚ PRINCIPAL', action: () => g.go('menu') }]);
      this.t0 = g.t; this.stamped = false; DB.Audio.play(g.result.win ? 'levelUp' : 'explosion');
    },
    update(g) { if (g.t - this.t0 > 0.6) this.menu.update(); },
    draw(g, ctx) {
      const w = g.world, win = g.result.win; w.draw(ctx); ctx.fillStyle = 'rgba(12,10,14,0.72)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      U.text(ctx, w.mode === 'versus' ? (win ? '¡HAS GANADO!' : 'HAS PERDIDO') : win ? (w.mode === 'arcade' ? '¡CAMPAÑA COMPLETADA!' : '¡VICTORIA!') : w.mode === 'survival' ? 'FIN DE LA PARTIDA' : 'DERROTA', W / 2, 105, 70, win ? ['#fff7b0', '#ffc46a'] : ['#ffb0a0', '#e02a1a'], 'center');
      if (w.mode === 'versus' && w.vsStats) { this.drawRank(g, ctx, w, win); return; }
      U.panel(ctx, 280, 130, 400, 150, 0.8);
      const rows = w.mode === 'versus' ? [['RONDAS GANADAS', w.v.wins[0]], ['RONDAS DEL RIVAL', w.v.wins[1]], ['RIVAL', w.opp.character.name], ['DIFICULTAD', DB.Settings.difficultyName()], ['TIEMPO', Math.round(w.time) + ' s']] : [['PUNTOS', w.score], ['NIVEL', w.player.level], ['ENEMIGOS DERROTADOS', w.kills], ['COMBO MÁXIMO', w.combat.comboMax], w.mode === 'survival' ? ['OLEADA ALCANZADA', w.wave] : w.mode === 'arcade' ? ['ETAPA', `${w.stageIndex + 1}/${DB.Campaign.length}`] : ['TIEMPO', Math.round(w.time) + ' s']];
      rows.forEach((r, i) => { U.plain(ctx, r[0], 310, 160 + i * 26, 16, '#ffe08a', 'left', true); U.plain(ctx, String(r[1]), 650, 160 + i * 26, 18, '#fff', 'right', true); });
      this.menu.draw(ctx, 280, 300, 400, 52, 12, g.t);
    },
    /** 1 VS 1: RANGO del combate (S, A, B, C o D) según victoria, vida que te queda, mayor combo, daño hecho frente a recibido y rapidez. */
    rank(w, win) { const S = w.vsStats, p = w.player, hpK = p.alive ? p.hp / p.stats.maxHp : 0, ratio = S.dealt / Math.max(1, S.taken);
      const sc = (win ? 40 : 8) + hpK * 22 + Math.min(18, S.maxCombo * 1.3) + Math.min(12, ratio * 4) + (win ? Math.max(0, 8 - S.t / 15) : 0);
      return [sc, sc >= 86 ? 'S' : sc >= 72 ? 'A' : sc >= 56 ? 'B' : sc >= 40 ? 'C' : 'D']; },
    drawRank(g, ctx, w, win) {
      const S = w.vsStats, [sc, R] = this.rank(w, win), t = g.t - this.t0, col = { S: ['#fff6b0', '#ffb400'], A: ['#ffe0c0', '#ff6a2a'], B: ['#d8f0ff', '#3fa0ff'], C: ['#e0ffe0', '#3fbf5a'], D: ['#eeeeee', '#8a8f9a'] }[R];
      U.panel(ctx, 70, 140, 420, 200, 0.85);
      const rows = [['RIVAL', w.opp.character.name], ['RONDAS', `${w.v.wins[0]} - ${w.v.wins[1]}`], ['MAYOR COMBO', `${S.maxCombo} GOLPES · ${Math.round(S.maxDmg)} DAÑO`], ['DAÑO HECHO / RECIBIDO', `${Math.round(S.dealt)} / ${Math.round(S.taken)}`], ['TIEMPO', `${Math.round(S.t)} s`], ['DIFICULTAD', DB.Settings.difficultyName()]];
      rows.forEach((r, i) => { const k = Math.min(1, Math.max(0, (t - 0.15 - i * 0.08) * 5)); ctx.globalAlpha = k; U.plain(ctx, r[0], 100, 172 + i * 27, 15, '#ffd27a', 'left', true); U.plain(ctx, String(r[1]), 470, 172 + i * 27, 17, '#fff', 'right', true); ctx.globalAlpha = 1; });
      const k = Math.min(1, Math.max(0, (t - 0.7) * 4)), s = k < 1 ? 2.6 - 1.6 * k : 1 + 0.03 * Math.sin(t * 4), cx = 700, cy = 225;   // el sello del rango cae de golpe
      if (k > 0) { if (!this.stamped && k >= 1) { this.stamped = true; DB.Audio.play('bigBoom'); g.world.cameraShake && g.world.cameraShake(6); }
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k * 1.4);
        U.burst(ctx, 0, 0, 120, 110, 16, 0.25, 7); ctx.fillStyle = col[1]; ctx.fill(); U.ink(ctx, 5); U.burst(ctx, 0, 0, 92, 84, 16, 0.2, 3); ctx.fillStyle = '#fbf6e8'; ctx.fill();
        U.sfx(ctx, R, 0, 52, 150, col, 'center'); U.sfx(ctx, 'RANGO', 0, -70, 26, '#ffffff', 'center'); ctx.restore(); }
      this.menu.draw(ctx, 280, 360, 400, 46, 10, g.t);
    }
  };
})();
