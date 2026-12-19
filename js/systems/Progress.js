/* PROGRESO DEL JUGADOR (se guarda en DB.Settings.prog): ZENI, TIENDA (títulos y cápsulas), LOGROS, ESFERAS DEL DRAGÓN y estadísticas.
   Al acabar cualquier combate o partida, DB.Progress.onFight() reparte las recompensas y la pantalla de resultados las enseña.
   · Zeni: por ganar (más cuanto mejor el rango), por el primer capítulo superado, rondas de torneo, desafíos, supervivencia y beat 'em up.
   · Cápsulas: mejoras pequeñas que se equipan (2 huecos, 3 con el deseo de Shenron). Solo valen contra la CPU (no en 2 JUGADORES).
   · Esferas: se encuentran al superar capítulos por primera vez, ganar torneos y desafíos, cada 5 combates de supervivencia, al acabar
     una campaña y, con suerte, al ganar con buen rango. Con las 7, Shenron concede un deseo (escena 'shenron'). */
(() => {
  DB.TITLES = [
    { id: 'z', name: 'GUERRERO Z', price: 0 },
    { id: 'low', name: 'SAIYAN DE CLASE BAJA', price: 400 },
    { id: 'turtle', name: 'DISCÍPULO DE LA TORTUGA', price: 800 },
    { id: 'elite', name: 'GUERRERO DE ÉLITE', price: 1500 },
    { id: 'prince', name: 'PRÍNCIPE DE LOS SAIYANS', price: 3000 },
    { id: 'kai', name: 'ELEGIDO DE LOS KAIOSHIN', price: 5000 },
    { id: 'god', name: 'DIOS DE LA DESTRUCCIÓN', price: 9000 },
    { id: 'champ', name: 'CAMPEÓN DEL TENKAICHI', ach: 'tour1' },
    { id: 'legend', name: 'SUPER SAIYAN LEGENDARIO', ach: 'rankS10' },
    { id: 'combo', name: 'MAESTRO DEL COMBO', ach: 'combo40' },
    { id: 'story', name: 'LEYENDA DE LA HISTORIA Z', ach: 'storyAll' },
    { id: 'survivor', name: 'EL QUE NUNCA CAE', ach: 'surv10' },
    { id: 'tdp', name: 'ÚLTIMO EN PIE', ach: 'tdp1' },
    { id: 'immortal', name: 'INMORTAL', wish: 'life' },
    { id: 'oolong', name: '¡LAS BRAGAS!', wish: 'joke' }
  ];
  // mod: se aplica al guerrero del jugador al empezar cada combate (DB.Progress.equip)
  DB.CAPSULES = [
    { id: 'hp', name: 'VITALIDAD', desc: '+10 % de vida máxima.', price: 1500, mod: { hp: 0.10 } },
    { id: 'ki', name: 'KI DE SALIDA', desc: 'Empiezas cada combate con +30 de Ki.', price: 1200, mod: { kiStart: 30 } },
    { id: 'regen', name: 'MEDITACIÓN', desc: '+20 % de recuperación de Ki.', price: 1500, mod: { regen: 0.20 } },
    { id: 'atk', name: 'PUÑOS DE ACERO', desc: '+6 % de daño.', price: 2200, mod: { atk: 0.06 } },
    { id: 'def', name: 'ARMADURA SAIYAN', desc: '−6 % de daño recibido.', price: 2200, mod: { def: 0.06 } },
    { id: 'speed', name: 'PESAS DE KAIOSAMA', desc: '+5 % de velocidad.', price: 1500, mod: { speed: 0.05 } },
    { id: 'senzu', name: 'SEMILLA SENZU', desc: 'Una vez por combate, al bajar del 20 % de vida recuperas un 30 %.', price: 3500, mod: { senzu: 0.30 } },
    { id: 'zenkai', name: 'ZENKAI', desc: '+20 % de daño con menos del 30 % de vida.', price: 2600, mod: { low: 0.20 } },
    { id: 'steal', name: 'ABSORCIÓN', desc: 'Recuperas en vida el 5 % del daño que haces.', price: 3000, mod: { steal: 0.05 } },
    { id: 'ult', name: 'TÉCNICA SECRETA', desc: 'Los definitivos cuestan un 20 % menos de Ki.', price: 2800, mod: { ultCost: 0.20 } },
    { id: 'shenron', name: 'BENDICIÓN DE SHENRON', desc: '+8 % de daño y +8 % de vida.', wish: 'power', mod: { atk: 0.08, hp: 0.08 } },
    { id: 'speedw', name: 'VELOCIDAD DIVINA', desc: '+10 % de velocidad y +25 % de recuperación de Ki.', wish: 'speed', mod: { speed: 0.10, regen: 0.25 } },
    { id: 'revive', name: 'SEGUNDA VIDA', desc: 'Una vez por combate, al caer K.O. vuelves con un 35 % de vida.', wish: 'revive', mod: { revive: 0.35 } }
  ];
  const A = (id, name, desc, zeni, ok) => ({ id, name, desc, zeni, ok });
  // ok(c): c = { w, win, mode, kind, S (estadísticas del combate), rank, P (progreso), first (capítulo por primera vez) }
  DB.ACHIEVEMENTS = [
    A('win1', 'PRIMERA VICTORIA', 'Gana un combate 1 VS 1.', 200, c => c.P.st.wins >= 1),
    A('win10', 'GUERRERO CURTIDO', 'Gana 10 combates 1 VS 1.', 500, c => c.P.st.wins >= 10),
    A('win50', 'VETERANO DE MIL BATALLAS', 'Gana 50 combates 1 VS 1.', 1500, c => c.P.st.wins >= 50),
    A('win100', 'LEYENDA VIVA', 'Gana 100 combates 1 VS 1.', 3000, c => c.P.st.wins >= 100),
    A('rankS', 'RANGO S', 'Consigue un rango S.', 500, c => c.rank === 'S'),
    A('rankS10', 'PODER LEGENDARIO', 'Consigue 10 rangos S.', 2000, c => c.P.st.rankS >= 10),
    A('perfect', '¡PERFECTO!', 'Gana una ronda sin recibir daño.', 600, c => c.S && c.S.perfect),
    A('combo20', 'COMBO DE 20', 'Haz un combo de 20 golpes.', 400, c => c.S && c.S.maxCombo >= 20),
    A('combo40', 'COMBO DE 40', 'Haz un combo de 40 golpes.', 1200, c => c.S && c.S.maxCombo >= 40),
    A('legendC', 'COMBO LEGENDARIO', 'Encadena 5 tipos de golpe distintos en un combo.', 800, c => c.S && (c.S.maxVar || 0) >= 5),
    A('ultKO', 'REMATE DEFINITIVO', 'Remata al rival con una técnica.', 400, c => c.win && c.S && c.S.koCast),
    A('clash', 'CHOQUE DE TITANES', 'Gana un choque de rayos.', 500, c => c.S && (c.S.clashWon || 0) >= 1),
    A('ringout', 'FUERA DEL RING', 'Gana echando al rival del ring.', 400, c => c.win && c.S && c.S.roWin),
    A('fast', 'RELÁMPAGO', 'Gana un combate en menos de 30 segundos.', 600, c => c.win && c.S && c.S.t < 30 && c.mode === 'versus'),
    A('tf', 'MÁS ALLÁ DEL LÍMITE', 'Gana después de transformarte durante el combate.', 300, c => c.win && c.S && c.S.tf),
    A('hard', 'SIN PIEDAD', 'Gana un combate en dificultad DIFÍCIL.', 800, c => c.win && c.kind !== 'p2' && DB.Settings.difficulty === 2 && c.mode === 'versus'),
    A('story1', 'EMPIEZA LA LEYENDA', 'Supera un capítulo de la Historia Z.', 300, c => c.P.st.story >= 1),
    A('saga', 'SAGA COMPLETA', 'Supera todos los capítulos de una saga.', 1000, () => DB.VS_STORY.some(s => s.chapters.every(ch => (DB.Settings.story || {})[ch.id]))),
    A('storyAll', 'TODA LA HISTORIA Z', 'Supera todos los capítulos de la Historia Z.', 5000, () => DB.storyChapters().every(ch => (DB.Settings.story || {})[ch.id])),
    A('storyS', 'DE MANUAL', 'Consigue rango S en 10 capítulos.', 2000, () => Object.values(DB.Settings.story || {}).filter(r => r === 'S').length >= 10),
    A('tour1', 'CAMPEÓN DEL TENKAICHI', 'Gana el Torneo de Artes Marciales.', 1500, c => c.P.st.tours >= 1),
    A('tour5', 'INVENCIBLE EN EL TORNEO', 'Gana 5 torneos.', 3000, c => c.P.st.tours >= 5),
    A('surv5', 'SUPERVIVIENTE', 'Gana 5 combates seguidos en Supervivencia Z.', 600, c => (c.kind === 'surv' && c.win && c.sv.n + 1 >= 5) || Object.values(DB.Settings.surv || {}).some(n => n >= 5)),
    A('surv10', 'EL QUE NUNCA CAE', 'Gana 10 combates seguidos en Supervivencia Z.', 2000, c => (c.kind === 'surv' && c.win && c.sv.n + 1 >= 10) || Object.values(DB.Settings.surv || {}).some(n => n >= 10)),
    A('chal3', 'ACEPTO EL RETO', 'Supera 3 desafíos.', 600, () => Object.keys(DB.Settings.chal || {}).length >= 3),
    A('chalAll', 'NINGÚN RETO ES IMPOSIBLE', 'Supera todos los desafíos.', 3000, () => DB.VS_CHALLENGES.every(d => (DB.Settings.chal || {})[d.id])),
    A('tdp1', 'ÚLTIMO EN PIE', 'Gana el Torneo del Poder.', 2500, c => c.P.st.tdp >= 1),
    A('boss1', 'CAZADOR DE GIGANTES', 'Derrota a un jefe en el MODO JEFE.', 800, c => !!(c.w && c.w.bossCfg && c.win)),
    A('bossAll', 'NINGÚN GIGANTE EN PIE', 'Derrota a todos los jefes del MODO JEFE.', 4000, c => DB.BOSSES.every(b => c.P.seen['bo_' + b.id])),
    A('p2', 'RIVALES DE VERDAD', 'Juega un combate a 2 JUGADORES.', 300, c => c.kind === 'p2'),
    A('arcade', 'CAMPAÑA ARCADE', 'Completa la campaña arcade del beat \'em up.', 1500, c => c.mode === 'arcade' && c.win && !c.w.storyMode),
    A('camp', 'HISTORIA DE UN GUERRERO', 'Completa la historia de un personaje en el beat \'em up.', 1500, c => c.mode === 'campaign' && c.win),
    A('kills', 'EJÉRCITO DERROTADO', 'Derrota a 200 enemigos en el beat \'em up.', 1000, c => c.P.st.kills >= 200),
    A('balls', 'LAS 7 ESFERAS', 'Reúne las 7 Bolas de Dragón.', 1000, c => c.P.balls.every(Boolean) || c.P.wishes > 0),
    A('wish', 'DESEO CONCEDIDO', 'Pide un deseo a Shenron.', 500, c => c.P.wishes > 0),
    A('roster', 'EL MULTIVERSO ENTERO', 'Gana con 15 guerreros distintos.', 2500, c => Object.keys(c.P.st.byChar).filter(k => c.P.st.byChar[k] > 0).length >= 15),
    A('rich', 'MILLONARIO DE LA CORPORACIÓN CÁPSULA', 'Acumula 20 000 zeni en total.', 0, c => c.P.st.zeniAll >= 20000),
    A('shop', 'BUEN CLIENTE', 'Compra algo en la tienda.', 200, c => Object.keys(c.P.own).length >= 1)
  ];

  DB.SKINS = [['NORMAL', ''], ['SOMBRA', 'brightness(0.72) saturate(1.25)'], ['DORADO', 'sepia(0.6) saturate(2.2) hue-rotate(-10deg) brightness(1.08)'], ['HIELO', 'hue-rotate(180deg) saturate(1.1)'], ['VENENO', 'hue-rotate(95deg) saturate(1.3)'], ['CARMESÍ', 'hue-rotate(-50deg) saturate(1.5)'], ['ESPECTRAL', 'grayscale(1) brightness(1.15) contrast(1.1)']];   // TRAJES: paletas de color para tus luchadores
  const P0 = () => ({ zeni: 0, st: { fights: 0, wins: 0, rankS: 0, story: 0, tours: 0, tdp: 0, kills: 0, zeniAll: 0, byChar: {} }, ach: {}, own: {}, title: 'z', caps: [], slots: 2, balls: [false, false, false, false, false, false, false], wishes: 0, wished: {}, seen: {} });
  DB.Progress = {
    get P() { const S = DB.Settings; if (!S.prog) S.prog = P0(); const p = S.prog, d = P0(); for (const k in d) if (p[k] == null) p[k] = d[k]; for (const k in d.st) if (p.st[k] == null) p.st[k] = d.st[k]; return p; },
    titleName(id) { const t = DB.TITLES.find(x => x.id === (id || this.P.title)); return t ? t.name : 'GUERRERO Z'; },
    hasTitle(t) { const P = this.P; return t.price === 0 || P.own['t_' + t.id] || (t.ach && P.ach[t.ach]) || (t.wish && P.wished[t.wish]); },
    hasCap(c) { const P = this.P; return P.own['c_' + c.id] || (c.wish && P.wished[c.wish]); },
    buy(kind, it) { const P = this.P; if (P.zeni < it.price) return false; P.zeni -= it.price; P.own[kind + '_' + it.id] = true; this.checkAch({}); DB.Settings.save(); return true; },
    toggleCap(c) { const P = this.P, i = P.caps.indexOf(c.id); if (i >= 0) P.caps.splice(i, 1); else if (P.caps.length < P.slots) P.caps.push(c.id); else return false; DB.Settings.save(); return true; },
    /** Suma de los efectos de las cápsulas equipadas. */
    mods() { const m = {}; for (const id of this.P.caps) { const c = DB.CAPSULES.find(x => x.id === id); if (c && this.hasCap(c)) for (const k in c.mod) m[k] = (m[k] || 0) + c.mod[k]; } return m; },
    /** Aplica las cápsulas al guerrero del jugador (contra la CPU). */
    equip(f, world) { if (!f) return; if (this.P.aura) f.auraSkin = this.P.aura; const sk = this.P.skin && this.P.skin[f.character.id]; if (sk && DB.SKINS[sk]) f.skinFilter = DB.SKINS[sk][1];
      if (world && (world.p2 || world.practice)) return; const G = DB.Game, pve = world && (!world.arena || world.bossCfg || world.royale || (G && G.series && G.series.kind === 'surv')); if (!pve) return;   // las cápsulas solo valen en los retos contra la CPU (beat 'em up, Supervivencia, Jefes, Torneo del Poder): en el 1 VS 1 normal todos luchan igualados
      const m = this.mods(); if (!Object.keys(m).length) return; f.cap = m; f.dmgMul = (f.dmgMul || 1) * (1 + (m.atk || 0)); f.recalc(); f.hp = f.stats.maxHp; },
    /** Una esfera al azar de las que faltan (devuelve su número 1-7 o null). */
    ball() { const P = this.P, miss = P.balls.map((b, i) => b ? -1 : i).filter(i => i >= 0); if (!miss.length) return null; const i = miss[Math.floor(Math.random() * miss.length)]; P.balls[i] = true; return i + 1; },
    checkAch(c) { const P = this.P, out = []; c = Object.assign({ P, S: null }, c); for (const a of DB.ACHIEVEMENTS) { if (P.ach[a.id]) continue; let ok = false; try { ok = a.ok(c); } catch (e) { ok = false; } if (ok) { P.ach[a.id] = true; P.zeni += a.zeni; P.st.zeniAll += a.zeni; out.push(a); } } return out; },
    /** Fin de un combate o partida: reparte zeni, esferas y logros. Devuelve lo ganado para enseñarlo. */
    onFight(g, win) {
      const w = g.world; if (!w || w.practice || g.mode === 'practice' || g.mode === 'training') return null;
      const P = this.P, st = P.st, S = g.series, kind = w.p2 ? 'p2' : S ? S.kind : g.mode, mode = w.mode === 'versus' ? 'versus' : g.mode, R = { zeni: 0, lines: [], ball: null, ach: [] };
      const vs = w.vsStats, rank = g.lastRank, dm = [0.7, 1, 1.4][DB.Settings.difficulty] || 1, add = (z, why) => { z = Math.round(z); if (z <= 0) return; R.zeni += z; R.lines.push([why, z]); };
      let ballChance = 0;
      if (mode === 'versus') {
        if (vs) { vs.perfect = !!(w.v && w.v.perfect); }
        st.fights++;
        if (kind === 'p2') { add(win != null ? 120 : 0, 'COMBATE A 2 JUGADORES'); }
        else {
          if (win) { st.wins++; st.byChar[g.charId] = (st.byChar[g.charId] || 0) + 1; if (rank === 'S') st.rankS++; add((200 + ({ S: 300, A: 200, B: 120, C: 60, D: 20 }[rank] || 0)) * dm, `VICTORIA · RANGO ${rank || '-'}`); ballChance = { S: 0.25, A: 0.12 }[rank] || 0; }
          else add(50 * dm, 'COMBATE');
          if (kind === 'story' && win) { const id = S.ch.id, SS = DB.Settings.story = DB.Settings.story || {}, rk = rank || 'C'; if (!SS[id] || 'SABCD'.indexOf(rk) < 'SABCD'.indexOf(SS[id])) SS[id] = rk; if (!P.seen['st_' + id]) { P.seen['st_' + id] = 1; st.story++; add(400 * dm, 'CAPÍTULO SUPERADO'); ballChance = 1; } }
          if (kind === 'tour' && win) { add(250 * dm, 'RONDA DEL TORNEO'); if (S.round === 2) { st.tours++; add(1500 * dm, '¡CAMPEÓN DEL TORNEO!'); ballChance = 1; } }
          if (kind === 'surv' && win) { add((60 + S.n * 40) * dm, `SUPERVIVENCIA · COMBATE ${S.n + 1}`); if ((S.n + 1) % 5 === 0) ballChance = 1; }
          if (w.bossCfg && win) { const id = w.bossCfg.id; if (!P.seen['bo_' + id]) { P.seen['bo_' + id] = 1; add(1500 * dm, `JEFE DERROTADO: ${w.bossCfg.name}`); ballChance = 1; } else add(400 * dm, 'JEFE DERROTADO'); }
          if (w.royale && win) { st.tdp++; add(1800 * dm, '¡ÚLTIMO EN PIE EN EL TORNEO DEL PODER!'); ballChance = 1; }
          if (kind === 'chal' && win && S.c.ok(w)) { if (!P.seen['ch_' + S.c.id]) { P.seen['ch_' + S.c.id] = 1; add((S.c.daily ? 3000 : 600) * dm, S.c.daily ? 'DESAFÍO DEL DÍA' : 'DESAFÍO SUPERADO'); ballChance = 1; } }
        }
      } else {   // beat 'em up
        st.kills += w.kills || 0; add(Math.min(2500, (w.score || 0) / 40) * dm, 'PUNTOS');
        if (win && (g.mode === 'arcade' || g.mode === 'campaign')) { add(1200 * dm, g.mode === 'arcade' ? 'CAMPAÑA COMPLETADA' : 'HISTORIA COMPLETADA'); ballChance = 1; st.byChar[g.charId] = (st.byChar[g.charId] || 0) + 1; }
      }
      if (P.zx2 > 0 && R.zeni > 0) { R.lines.push([`DESEO: ZENI ×2 (quedan ${P.zx2 - 1})`, R.zeni]); R.zeni *= 2; P.zx2--; }   // deseo de Shenron: el doble de zeni durante 10 combates
      P.zeni += R.zeni; st.zeniAll += R.zeni;
      if (ballChance && P.own.radar) ballChance = Math.min(1, ballChance * 2);   // RADAR DEL DRAGÓN: el doble de probabilidad
      if (ballChance && Math.random() < ballChance) R.ball = this.ball();
      R.ach = this.checkAch({ w, win, mode, kind, S: vs, rank, sv: S });
      for (const a of R.ach) if (a.zeni) { R.lines.push(['LOGRO: ' + a.name, a.zeni]); R.zeni += a.zeni; }   // el total incluye los logros (ya sumados al monedero en checkAch)
      DB.Settings.save(); return R;
    },
    /** Cuadro de recompensas en la pantalla de resultados. */
    draw(ctx, R, x, y, t) {
      if (!R) return; const U = DB.UI, rows = R.lines.slice(0, 6), h = 34 + rows.length * 19 + (R.ball ? 24 : 0) + (R.ach.length ? 20 : 0);
      ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, t * 3)); U.panel(ctx, x, y, 250, h, 0.88);
      U.plain(ctx, 'RECOMPENSAS', x + 12, y + 20, 13, '#ffd27a', 'left', true); U.plain(ctx, `${R.zeni} Z`, x + 238, y + 20, 15, '#ffe66a', 'right', true);
      rows.forEach((r, i) => { U.plain(ctx, r[0].length > 30 ? r[0].slice(0, 29) + '…' : r[0], x + 12, y + 40 + i * 19, 11, '#e8e2d4', 'left', true); U.plain(ctx, '+' + r[1], x + 238, y + 40 + i * 19, 11, '#fff3a0', 'right', true); });
      let yy = y + 40 + rows.length * 19;
      if (R.ach.length) { U.plain(ctx, `★ ${R.ach.length} LOGRO${R.ach.length > 1 ? 'S' : ''} NUEVO${R.ach.length > 1 ? 'S' : ''}`, x + 12, yy + 2, 12, '#7dffb0', 'left', true); yy += 20; }
      if (R.ball) { U.dragonBall(ctx, x + 22, yy + 2, 9 + Math.sin(t * 6), R.ball); U.plain(ctx, `¡ESFERA DE ${R.ball} ESTRELLA${R.ball > 1 ? 'S' : ''}!`, x + 38, yy + 7, 12, '#ffb43c', 'left', true); }
      ctx.restore();
    }
  };
})();
