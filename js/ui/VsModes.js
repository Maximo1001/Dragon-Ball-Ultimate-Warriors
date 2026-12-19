/* MODOS DEL 1 VS 1 además del combate normal y la práctica:
   · HISTORIA Z (escena 'vstory'): sagas y capítulos de DB.VS_STORY con escenas antes y después, formas del momento y objetivos.
   · TORNEO DE ARTES MARCIALES (escena 'tour'): cuadro eliminatorio de 8 guerreros (cuartos, semifinal y gran final) en el ring
     del Tenkaichi Budokai; los demás combates se resuelven solos y el rival es más duro en cada ronda.
   El combate en sí es el 1 VS 1 de siempre: Game.startGame con g.vsRules (escenario, formas, vida extra del rival, asaltos y objetivo).
   DB.VsModes.after(g, win) decide qué pasa al terminar cada combate (lo llama la pantalla de resultados). */
DB.Scenes = DB.Scenes || {};
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H, GOLD = ['#fffbd0', '#ff8a1e'], INK = '#0b0b10', PAPER = '#fbf6e8';
  const portrait = (ctx, id, form, x, y, h, face, dim) => { const ch = DB.Characters[id]; if (!ch) return; const F = ch.forms[form] || ch.forms[ch.defaultForm], ia = F.anims.idle, set = ia.set || F.spriteSet, fr = DB.Assets.frame(set, ia.frames[0]); if (!fr) return;
    DB.drawFrame(ctx, set, ia.frames[0], x, y, face, { scale: Math.min(5, h / DB.Assets.uh(fr)), alpha: dim ? 0.45 : 1 }); };
  const inRect = (m, r) => m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;

  DB.VsModes = {
    /** Lanza un combate de la serie con sus reglas. */
    fight(g, c, extra) {
      g.mode = g.series.kind === 'tour' ? 'tour' : 'vstory'; g.oppId = c.o; g.teams = null;   // (supervivencia y desafíos usan el mismo carril que la historia)
      g.vsRules = Object.assign({ stage: c.stage, pForm: c.pForm, oForm: c.oForm, oHp: c.oHp, oDmg: c.oDmg, rounds: g.series && g.series.kind !== 'tour' ? 1 : c.rounds, pHp: c.pHp, survive: c.survive, goal: c.goal, qP: c.qP, qO: c.qO, noQuotes: c.noQuotes, pForms: c.pForms, oForms: c.oForms, story: g.series.kind === 'story', events: c.events && c.events.map(e => Object.assign({}, e)) }, extra || {});
      g.startGame(c.p, g.series.loadout || {});
    },
    // ---------------- HISTORIA
    storyPlay(g, ch) {
      g.series = { kind: 'story', ch }; g.charId = ch.p;
      const go = () => this.fight(g, ch, { noQuotes: !!(ch.pre && ch.pre.length) });
      const forms = { [ch.p]: ch.pForm || (ch.pForms && ch.pForms[0]), [ch.o]: ch.oForm || (ch.oForms && ch.oForms[0]) }, sg = ch.saga || DB.VS_STORY.find(s => s.chapters.some(c => c.id === ch.id));
      const card = { saga: sg ? sg.name : '', color: sg ? sg.color : '#ffd23c', title: ch.title, n: sg ? sg.chapters.findIndex(c => c.id === ch.id) + 1 : 0 };
      const talk = () => { if (ch.pre && ch.pre.length) DB.Dialogue.play(g, ch.pre, { mode: 'scene', stage: ch.stage, next: go, hero: ch.p, other: ch.o, forms, card }); else go(); };
      DB.Cinema.preload([ch.vidPre, ch.vidPost, ...(ch.events || []).map(e => e.vid)]);   // se descargan ya: saldrán al instante
      DB.Cinema.seq([['vid', ch.vidPre], ['panel', ch.panel]], talk);   // escena del anime y viñeta del manga antes del capítulo
    },
    // ---------------- TORNEO
    tourStart(g, id, loadout) {
      const pool = DB.PLAYABLE.filter(k => k !== id && !/saibaman/.test(k)); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const ent = [id].concat(pool.slice(0, 7));
      g.series = { kind: 'tour', loadout, ent, round: 0, alive: ent.slice(), res: [[], [], []], champ: null, out: false }; g.charId = id; g.go('tour');
    },
    /** Partidos de la ronda r: parejas de los que siguen vivos, en orden del cuadro. */
    pairs(S, r) { const L = r === 0 ? S.ent : S.res[r - 1]; const out = []; for (let i = 0; i < L.length; i += 2) out.push([L[i], L[i + 1]]); return out; },
    /** Fuerza aproximada de un guerrero (para resolver los combates de la CPU). */
    power(id) { const c = DB.Characters[id], st = c.forms[c.defaultForm].stats || c.stats || {}; const forms = Object.keys(c.forms).length; return (st.maxHp || 200) * (st.strength || 1) * (1 + forms * 0.06); },
    tourFight(g) { const S = g.series, r = S.round, m = this.pairs(S, r).find(p => p.includes(S.ent[0])), o = m[0] === S.ent[0] ? m[1] : m[0];
      this.fight(g, { p: S.ent[0], o, stage: 'budokai', rounds: r === 2 ? 2 : 1, oHp: [1.0, 1.18, 1.4][r], oDmg: [1, 1.05, 1.12][r], goal: ['CUARTOS DE FINAL', 'SEMIFINAL', 'GRAN FINAL'][r] }); },
    // ---------------- SUPERVIVENCIA Z: combates seguidos contra rivales al azar, cada vez más duros; la vida se arrastra (con un poco de cura)
    survStart(g, id, loadout) { g.series = { kind: 'surv', loadout, n: 0, hp: 1, p: id, next: null }; g.charId = id; this.survNext(g.series); g.go('surv'); },
    survNext(S) { const pool = DB.PLAYABLE.filter(k => k !== S.p && !/saibaman/.test(k)), st = ['tp', 'cell', 'namek', 'kame', 'time', 'space', 'hell', 'desert'];
      S.next = { o: pool[Math.floor(Math.random() * pool.length)], stage: st[Math.floor(Math.random() * st.length)] }; },
    survFight(g) { const S = g.series, n = S.n; this.fight(g, { p: S.p, o: S.next.o, stage: S.next.stage, oHp: 0.85 + n * 0.09, oDmg: 0.85 + n * 0.05, pHp: S.hp, goal: `SUPERVIVENCIA · COMBATE ${n + 1}` }); },
    // ---------------- DESAFÍOS
    chalPlay(g, c) { g.series = { kind: 'chal', c }; g.charId = c.p; this.fight(g, Object.assign({ goal: c.title }, c)); },
    /** Al acabar un combate de la serie. */
    after(g, win) {
      const S = g.series; if (!S) { g.go('menu'); return; }
      if (S.kind === 'surv') { const w = g.world; if (win) { S.n++; S.hp = Math.min(1, (w && w.player ? w.player.hp / w.player.stats.maxHp : 0.5) + 0.3); this.survNext(S); }
        else { S.over = true; DB.Settings.surv = DB.Settings.surv || {}; if (S.n > (DB.Settings.surv[S.p] || 0)) { DB.Settings.surv[S.p] = S.n; S.record = true; } DB.Settings.save(); }
        g.go('surv'); return; }
      if (S.kind === 'chal') { const back = () => { g.series = null; g.vsRules = null; g.go('chal'); }; back(); return; }
      if (S.kind === 'story') {
        const ch = S.ch; if (win) { DB.Settings.story = DB.Settings.story || {}; const rk = g.lastRank || 'C', prev = DB.Settings.story[ch.id]; if (!prev || 'SABCD'.indexOf(rk) < 'SABCD'.indexOf(prev)) DB.Settings.story[ch.id] = rk; DB.Settings.save(); }
        const back = () => { g.series = null; g.vsRules = null; g.go('vstory'); };
        const W0 = g.world, forms = W0 && W0.player ? { [ch.p]: W0.player.formId, [ch.o]: W0.opp.formId } : {};
        const talk = () => { if (win && ch.post && ch.post.length) DB.Dialogue.play(g, ch.post, { mode: 'scene', stage: ch.stage, next: back, hero: ch.p, other: ch.o, forms, beaten: ch.o }); else back(); };
        if (win) DB.Cinema.seq([['vid', ch.vidPost], ['panel', ch.panelPost]], talk); else talk(); return;   // escena del anime / viñeta al ganar
      }
      // TORNEO
      if (!win) { S.out = true; g.go('tour'); return; }
      const r = S.round, prs = this.pairs(S, r);
      S.res[r] = prs.map(([a, b]) => { if (a === S.ent[0] || b === S.ent[0]) return S.ent[0]; const pa = this.power(a), pb = this.power(b); return Math.random() < pa / (pa + pb) ? a : b; });
      if (r === 2) { S.champ = S.ent[0]; DB.Settings.tour = DB.Settings.tour || { wins: 0, best: {} }; DB.Settings.tour.wins = (DB.Settings.tour.wins || 0) + 1; DB.Settings.tour.best = DB.Settings.tour.best || {}; DB.Settings.tour.best[S.ent[0]] = true; DB.Settings.save(); }
      else S.round++;
      g.go('tour');
    },
  };

  // ======================================================================== HISTORIA Z: sagas y capítulos
  DB.Scenes.vstory = {
    enter(g) { this.t0 = g.t; this.drag = null; if (this.saga == null) { this.saga = 0; this.ch = 0; this.cs = 0; }
      const done = DB.Settings.story || {}, sg = DB.VS_STORY[this.saga]; if (sg) { const k = sg.chapters.findIndex(c => !done[c.id]); this.ch = k < 0 ? Math.min(this.ch, sg.chapters.length - 1) : k; } },
    sagaRect(i) { const st = Math.min(58, 404 / DB.VS_STORY.length); return { x: 24, y: 104 + i * st, w: 250, h: st - 8 }; },
    chRect(i) { return { x: 300, y: 104 + (i - (this.cs || 0)) * 96, w: 636, h: 88 }; },
    vis(i) { const k = i - (this.cs || 0); return k >= 0 && k < 4; },
    fit() { const n = DB.VS_STORY[this.saga].chapters.length; this.cs = Math.max(0, Math.min(Math.max(0, n - 4), this.cs || 0)); if (this.ch < this.cs) this.cs = this.ch; if (this.ch >= this.cs + 4) this.cs = this.ch - 3; },
    pick(g) { const sg = DB.VS_STORY[this.saga], c = sg.chapters[this.ch]; if (!DB.storyUnlocked(sg, this.ch)) { DB.Audio.play('block'); return; } DB.Audio.play('transformBoom'); DB.VsModes.storyPlay(g, Object.assign({ saga: sg }, c)); },
    update(g) {
      const I = DB.Input, sg = DB.VS_STORY[this.saga], n = sg.chapters.length;
      if (I.wasPressed('up')) { this.ch = (this.ch + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('down')) { this.ch = (this.ch + 1) % n; DB.Audio.play('block'); }
      if (I.wasPressed('left') || I.wasPressed('right')) { this.saga = (this.saga + (I.wasPressed('left') ? DB.VS_STORY.length - 1 : 1)) % DB.VS_STORY.length; this.ch = 0; this.cs = 0; DB.Audio.play('block'); }
      const m = I.mouse; this.fit();
      if (m.wheel) { this.cs = Math.max(0, Math.min(Math.max(0, n - 4), this.cs + m.wheel)); this.ch = Math.max(this.cs, Math.min(this.cs + 3, this.ch)); }
      if (m.down && m.clicked && m.x > 290) this.drag = { s0: this.cs, ch0: this.ch };   // arrastrar la lista (móvil)
      if (this.drag && m.down && m.dragged) { this.cs = Math.max(0, Math.min(Math.max(0, n - 4), Math.round(this.drag.s0 - m.dragDY / 96))); this.ch = Math.max(this.cs, Math.min(this.cs + 3, this.drag.ch0)); }
      if (m.released) { const d = this.drag; this.drag = null; if (d && m.dragged) return; }
      if (m.moved || m.clicked) { for (let i = 0; i < DB.VS_STORY.length; i++) if (inRect(m, this.sagaRect(i)) && m.clicked) { this.saga = i; this.ch = 0; this.cs = 0; DB.Audio.play('block'); m.clicked = false; return; }
        if (!m.touch) for (let i = 0; i < n; i++) if (this.vis(i) && inRect(m, this.chRect(i))) { if (this.ch !== i) this.ch = i; if (m.clicked) { this.pick(g); return; } } }
      if (m.released && m.touch) for (let i = 0; i < n; i++) if (this.vis(i) && inRect(m, this.chRect(i))) { if (this.ch === i) { this.pick(g); return; } this.ch = i; DB.Audio.play('block'); }   // móvil: un toque elige, otro juega
      if (I.wasPressed('confirm')) this.pick(g); if (I.wasPressed('back')) g.go('vsmode');
    },
    draw(g, ctx) {
      const t = g.t, done = DB.Settings.story || {}; U.background(ctx, t, 'namek_bg'); U.text(ctx, 'HISTORIA Z', W / 2, 70, 46, GOLD, 'center');
      const all = DB.storyChapters(), nd = all.filter(c => done[c.id]).length; U.plain(ctx, `${nd} / ${all.length} COMBATES SUPERADOS`, W / 2, 92, 13, '#ffd27a', 'center', true);
      DB.VS_STORY.forEach((sg, i) => { const r = this.sagaRect(i), on = i === this.saga, k = sg.chapters.filter(c => done[c.id]).length;
        const ox = DB.UI.ease('vst' + i, on ? 10 : 0); U.slant(ctx, r.x + ox, r.y, r.w, r.h, 12, 3); ctx.fillStyle = on ? PAPER : 'rgba(14,13,18,0.88)'; ctx.fill(); U.ink(ctx, on ? 3 : 1.5, on ? '#ffffff' : false);
        ctx.fillStyle = sg.color; ctx.fillRect(r.x + ox + 6, r.y + 8, 6, r.h - 16);
        ctx.font = `22px "Bangers", Impact, sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = on ? INK : '#f2eee4'; ctx.fillText(sg.name, r.x + ox + 24, r.y + 31);
        ctx.font = `bold 12px ${U.BODY}`; ctx.textAlign = 'right'; ctx.fillStyle = k === sg.chapters.length ? '#3fbf5a' : on ? '#7a5a2a' : '#ffd27a'; ctx.fillText(`${k}/${sg.chapters.length}${k === sg.chapters.length ? ' ✔' : ''}`, r.x + ox + r.w - 16, r.y + 30); });
      const sg = DB.VS_STORY[this.saga];
      ctx.save(); ctx.beginPath(); ctx.rect(290, 98, 680, 392); ctx.clip();
      sg.chapters.forEach((c, i) => { if (!this.vis(i)) return; const r = this.chRect(i), on = i === this.ch, lock = !DB.storyUnlocked(sg, i), rk = done[c.id];
        U.slant(ctx, r.x, r.y, r.w, r.h, 14, 3); ctx.fillStyle = on ? 'rgba(30,24,20,0.95)' : 'rgba(14,13,18,0.82)'; ctx.fill(); U.ink(ctx, on ? 3.5 : 1.5, on ? sg.color : false);
        ctx.save(); U.slant(ctx, r.x, r.y, r.w, r.h, 14, 3); ctx.clip();
        const G = DB.ARENAS[c.stage], im = G && G.img && DB.Stage.img('assets/backgrounds/' + G.img + '.png'); if (im && im.width) { ctx.globalAlpha = on ? 0.45 : 0.22; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 0, im.height * 0.2, im.width, im.height * 0.6, r.x + r.w - 330, r.y, 330, r.h); ctx.globalAlpha = 1;
          const fg = ctx.createLinearGradient(r.x + r.w - 330, 0, r.x + r.w - 200, 0); fg.addColorStop(0, on ? 'rgba(30,24,20,0.95)' : 'rgba(14,13,18,0.82)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = fg; ctx.fillRect(r.x + r.w - 330, r.y, 140, r.h); }
        portrait(ctx, c.p, c.pForm, r.x + 70, r.y + r.h + 10, 92, 1, lock); portrait(ctx, c.o, c.oForm, r.x + r.w - 70, r.y + r.h + 10, 92, -1, lock); ctx.restore();
        U.sfx(ctx, 'VS', r.x + r.w - 140, r.y + 54, 26, ['#ffffff', '#ff8a1e'], 'center');
        ctx.font = `bold 12px ${U.BODY}`; ctx.textAlign = 'left'; ctx.fillStyle = sg.color; ctx.fillText(`CAPÍTULO ${i + 1}`, r.x + 130, r.y + 24);
        ctx.font = `24px "Bangers", Impact, sans-serif`; ctx.fillStyle = lock ? '#7d7a74' : '#ffffff'; ctx.fillText(lock ? '???' : c.title, r.x + 130, r.y + 52);
        ctx.font = `bold 12px ${U.BODY}`; ctx.fillStyle = '#d8d2c4'; const pn = DB.Characters[c.p].name, on2 = DB.Characters[c.o].name; ctx.fillText(lock ? 'Supera el capítulo anterior' : `${pn} contra ${on2}  ·  ${(G || DB.ARENAS.tp).name}${c.goal ? '  ·  ' + c.goal : ''}`, r.x + 130, r.y + 74);
        if (rk) { ctx.save(); ctx.translate(r.x + r.w - 210, r.y + 44); ctx.rotate(-0.15); U.burst(ctx, 0, 0, 30, 28, 12, 0.25, i); ctx.fillStyle = { S: '#ffb400', A: '#ff6a2a', B: '#3fa0ff', C: '#3fbf5a', D: '#8a8f9a' }[rk]; ctx.fill(); U.ink(ctx, 2.5); U.sfx(ctx, rk, 0, 12, 32, '#ffffff', 'center', false); ctx.restore(); }
        if (lock) U.text(ctx, '🔒', r.x + 100, r.y + 58, 22, '#fff', 'center'); }); ctx.restore();
      if (sg.chapters.length > 4) { const tot = sg.chapters.length, th = 380 * 4 / tot, ty = 104 + (380 - th) * (this.cs || 0) / (tot - 4); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(944, 104, 5, 380); ctx.fillStyle = sg.color; ctx.fillRect(944, ty, 5, th); }   // barra de desplazamiento
      U.plain(ctx, '← → saga  ·  ↑ ↓ capítulo  ·  ENTER jugar  ·  ESC volver', W / 2, H - 12, 12, 'rgba(255,255,255,0.75)', 'center', true);
    }
  };

  // ======================================================================== TORNEO DE ARTES MARCIALES: cuadro
  DB.Scenes.tour = {
    enter(g) { this.t0 = g.t; if (g.series && g.series.champ) DB.Audio.play('levelUp'); },
    update(g) {
      const I = DB.Input, S = g.series; if (!S) { g.go('vsmode'); return; } const m = I.mouse;
      if (S.champ || S.out) { if (g.t - this.t0 > 0.8 && (I.wasPressed('confirm') || m.clicked || I.wasPressed('back'))) { g.series = null; g.vsRules = null; g.mode = 'versus'; g.go('vsmode'); } return; }
      if (I.wasPressed('confirm') || (m.clicked && inRect(m, { x: W / 2 - 150, y: 470, w: 300, h: 50 }))) { DB.Audio.play('transformBoom'); DB.VsModes.tourFight(g); }
      if (I.wasPressed('back')) { g.series = null; g.vsRules = null; g.mode = 'versus'; g.go('vsmode'); }
    },
    draw(g, ctx) {
      const S = g.series; if (!S) return; const t = g.t; U.background(ctx, t, 'torneo_bg'); U.text(ctx, 'TORNEO DE ARTES MARCIALES', W / 2, 62, 40, GOLD, 'center');
      ctx.font = `900 14px "Noto Sans JP","Yu Gothic",sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd27a'; ctx.fillText('天下一武道会', W / 2, 84);
      // cuadro: 8 → 4 → 2 → 1
      const slotY = i => 122 + i * 42, X = [70, 290, 510, 730], me = S.ent[0];
      const node = (id, x, y, lvl, win, lost) => { const on = id === me; U.slant(ctx, x, y - 17, 170, 34, 8, 2); ctx.fillStyle = on ? PAPER : lost ? 'rgba(20,18,22,0.7)' : 'rgba(14,13,18,0.92)'; ctx.fill(); U.ink(ctx, on ? 3 : 1.5, win ? '#ffcf1f' : on ? '#ffffff' : false);
        if (!id) return; ctx.save(); U.slant(ctx, x, y - 17, 170, 34, 8, 2); ctx.clip(); portrait(ctx, id, null, x + 22, y + 24, 52, 1, lost); ctx.restore();
        ctx.font = `17px "Bangers", Impact, sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = on ? INK : lost ? '#6d6a66' : '#f2eee4'; ctx.fillText(DB.Characters[id].name, x + 46, y + 6); if (lost) { ctx.strokeStyle = '#e8261c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 40, y + 1); ctx.lineTo(x + 160, y + 1); ctx.stroke(); } };
      const lines = (x0, ys, x1, y1) => { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; for (const y of ys) { ctx.beginPath(); ctx.moveTo(x0 + 170, y); ctx.lineTo(x0 + 190, y); ctx.lineTo(x0 + 190, y1); ctx.lineTo(x1, y1); ctx.stroke(); } };
      const L = [S.ent, S.res[0], S.res[1], S.res[2]], Y = [[0, 1, 2, 3, 4, 5, 6, 7].map(slotY)];
      for (let r = 1; r <= 3; r++) Y.push(Array.from({ length: 8 >> r }, (_, i) => (Y[r - 1][i * 2] + Y[r - 1][i * 2 + 1]) / 2));
      for (let r = 0; r < 3; r++) for (let i = 0; i < Y[r + 1].length; i++) lines(X[r], [Y[r][i * 2], Y[r][i * 2 + 1]], X[r + 1], Y[r + 1][i]);
      for (let r = 0; r <= 3; r++) for (let i = 0; i < Y[r].length; i++) { const id = (L[r] || [])[i], nxt = L[r + 1], won = nxt && nxt.length && nxt.includes(id), lost = nxt && nxt.length && id && !nxt.includes(id); node(id || null, X[r], Y[r][i], r, won, lost); }
      U.plain(ctx, 'CUARTOS', X[0] + 85, 102, 12, '#ffd27a', 'center', true); U.plain(ctx, 'SEMIFINAL', X[1] + 85, 102, 12, '#ffd27a', 'center', true); U.plain(ctx, 'FINAL', X[2] + 85, 102, 12, '#ffd27a', 'center', true); U.plain(ctx, 'CAMPEÓN', X[3] + 85, 102, 12, '#ffd27a', 'center', true);
      if (S.champ) { const k = Math.min(1, (g.t - this.t0) * 2); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(10,8,10,0.6)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
        for (let i = 0; i < 70; i++) { const r = DB.Stage.n(i, 81), q = DB.Stage.n(i, 83), y = ((q * H + (g.t - this.t0) * (60 + r * 90)) % (H + 20)) - 10, x = r * W + Math.sin(g.t * 2 + i) * 12; ctx.fillStyle = ['#ffcf1f', '#e8261c', '#2f9bff', '#3fbf5a', '#ffffff'][i % 5]; ctx.fillRect(x, y, 6, 3 + (i % 3) * 2); }   // confeti
        U.burst(ctx, W / 2, 290, 220, 150, 20, 0.22, 5); ctx.fillStyle = '#ffcf1f'; ctx.fill(); U.ink(ctx, 5); U.burst(ctx, W / 2, 290, 170, 116, 20, 0.18, 2); ctx.fillStyle = PAPER; ctx.fill();
        portrait(ctx, me, null, W / 2, 380, 170, 1); U.sfx(ctx, '¡CAMPEÓN!', W / 2, 200, 64, ['#fff6b0', '#ffb400'], 'center'); U.plain(ctx, `Torneos ganados: ${(DB.Settings.tour || {}).wins || 1}`, W / 2, 455, 15, '#ffffff', 'center', true); ctx.restore();
        U.plain(ctx, 'ENTER continuar', W / 2, H - 14, 12, 'rgba(255,255,255,0.75)', 'center', true); return; }
      if (S.out) { ctx.fillStyle = 'rgba(10,8,10,0.55)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); U.sfx(ctx, 'ELIMINADO', W / 2, 280, 70, ['#ffd0c8', '#e8261c'], 'center'); U.plain(ctx, `Has caído en ${['cuartos de final', 'la semifinal', 'la gran final'][S.round]}. ¡Entrena y vuelve!`, W / 2, 320, 16, '#ffffff', 'center', true); U.plain(ctx, 'ENTER volver', W / 2, H - 14, 12, 'rgba(255,255,255,0.75)', 'center', true); return; }
      U.button(ctx, W / 2 - 150, 470, 300, 50, `¡COMBATIR! · ${['CUARTOS', 'SEMIFINAL', 'GRAN FINAL'][S.round]}`, true, null, t);
      U.plain(ctx, 'ENTER combatir  ·  ESC abandonar el torneo', W / 2, H - 8, 12, 'rgba(255,255,255,0.75)', 'center', true);
    }
  };
  // ======================================================================== SUPERVIVENCIA Z: pantalla entre combates
  DB.Scenes.surv = {
    enter(g) { this.t0 = g.t; },
    update(g) { const S = g.series, I = DB.Input, m = I.mouse; if (!S) { g.go('vsmode'); return; } if (g.t - this.t0 < 0.4) return;
      if (S.over) { if (I.wasPressed('confirm') || I.wasPressed('back') || m.clicked) { g.series = null; g.vsRules = null; g.go('vsmode'); } return; }
      if (I.wasPressed('confirm') || (m.clicked && m.x > W / 2)) { DB.Audio.play('transformBoom'); DB.VsModes.survFight(g); return; }
      if (I.wasPressed('back') || (m.clicked && m.x <= W / 2)) { S.over = true; DB.Settings.surv = DB.Settings.surv || {}; if (S.n > (DB.Settings.surv[S.p] || 0)) { DB.Settings.surv[S.p] = S.n; S.record = true; } DB.Settings.save(); } },
    draw(g, ctx) {
      const S = g.series; if (!S) return; const t = g.t; U.background(ctx, t, 'poder_bg'); U.text(ctx, 'SUPERVIVENCIA Z', W / 2, 70, 44, GOLD, 'center');
      const best = (DB.Settings.surv && DB.Settings.surv[S.p]) || 0, me = DB.Characters[S.p];
      portrait(ctx, S.p, null, 250, 430, 260, 1); U.text(ctx, me.name, 250, 470, 26, '#fff', 'center');
      U.panel(ctx, 380, 110, 200, 150); U.text(ctx, String(S.n), W / 2, 200, 72, GOLD, 'center'); U.plain(ctx, 'COMBATES GANADOS', W / 2, 232, 13, '#ffe08a', 'center', true); U.plain(ctx, `RÉCORD: ${best}`, W / 2, 252, 12, '#fff', 'center', true);
      if (S.over) { U.text(ctx, S.record ? '¡NUEVO RÉCORD!' : 'FIN DE LA SUPERVIVENCIA', W / 2, 330, 36, S.record ? GOLD : ['#ffd0c0', '#ff6a4a'], 'center'); U.plain(ctx, 'ENTER / toque: volver', W / 2, 370, 14, '#fff', 'center', true); return; }
      const nx = DB.Characters[S.next.o]; portrait(ctx, S.next.o, null, 710, 430, 260, -1); U.text(ctx, nx.name, 710, 470, 26, '#ff8a8a', 'center');
      U.plain(ctx, `SIGUIENTE RIVAL · ${(DB.ARENAS[S.next.stage] || {}).name || ''}`, 710, 495, 12, '#ffc46a', 'center', true);
      U.plain(ctx, `VIDA: ${Math.round(S.hp * 100)} %`, 250, 495, 13, S.hp > 0.5 ? '#9fffa0' : '#ffb0a0', 'center', true);
      U.text(ctx, 'VS', W / 2, 360, 60, ['#ffffff', '#ff8a1e'], 'center');
      U.plain(ctx, 'ENTER: luchar · ESC: retirarse (guarda el récord)', W / 2, H - 14, 13, '#fff', 'center', true);
    }
  };
  // ======================================================================== MODO JEFE: elegir jefe
  DB.Scenes.bosssel = { sel: 0,
    enter(g) { this.sel = this.sel || 0; },
    rect(i) { return { x: 26, y: 98 + i * 46, w: 330, h: 40 }; },
    pick(g) { DB.Audio.play('transformBoom'); const L = DB.BOSSES, rush = this.sel === L.length; g.rush = rush ? { i: 0, t: 0, hp: 1 } : null; g.bossId = L[rush ? 0 : this.sel].id; g.mode = 'boss'; g.go('charselect'); },
    update(g) { const L = DB.BOSSES, I = DB.Input, n = L.length + 1, m = I.mouse;   // +1: JEFES SEGUIDOS
      if (I.wasPressed('up')) { this.sel = (this.sel + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('down')) { this.sel = (this.sel + 1) % n; DB.Audio.play('block'); }
      if (m.clicked) for (let i = 0; i < n; i++) if (inRect(m, this.rect(i))) { if (this.sel === i) { this.pick(g); return; } this.sel = i; DB.Audio.play('block'); }
      if (m.clicked && inRect(m, { x: 560, y: 450, w: 300, h: 50 })) { this.pick(g); return; }
      if (I.wasPressed('confirm')) { this.pick(g); return; } if (I.wasPressed('back')) g.go('vsmode'); },
    draw(g, ctx) {
      const t = g.t, L = DB.BOSSES, P = DB.Progress.P, rush = this.sel === L.length, B = L[rush ? 0 : this.sel]; U.background(ctx, t, 'namek_bg'); ctx.fillStyle = 'rgba(30,6,4,0.2)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      U.text(ctx, 'MODO JEFE', W / 2, 62, 44, ['#ffe0c0', '#ff5a3c'], 'center'); U.plain(ctx, `${L.filter(b => P.seen['bo_' + b.id]).length} / ${L.length} JEFES DERROTADOS`, W / 2, 86, 13, '#ffd27a', 'center', true);
      L.forEach((b, i) => { const r = this.rect(i), on = i === this.sel, done = P.seen['bo_' + b.id]; U.panel(ctx, r.x, r.y, r.w, r.h, on ? 0.95 : 0.7); if (on) { ctx.strokeStyle = '#ff7a4a'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h); }
        U.plain(ctx, b.name, r.x + 14, r.y + 20, 15, on ? '#fff' : '#d8dbe4', 'left', true); U.plain(ctx, b.title, r.x + 14, r.y + 36, 10, '#ffb08a', 'left', false); U.plain(ctx, done ? '★' : '·', r.x + r.w - 16, r.y + 28, 20, done ? '#ffd23c' : '#777', 'center', true); });
      { const r = this.rect(L.length), on = rush; U.panel(ctx, r.x, r.y, r.w, r.h, on ? 0.95 : 0.7); ctx.strokeStyle = on ? '#ffd23c' : 'rgba(255,210,60,0.5)'; ctx.lineWidth = on ? 3 : 1.5; ctx.strokeRect(r.x, r.y, r.w, r.h);   // JEFES SEGUIDOS
        U.plain(ctx, '★ JEFES SEGUIDOS', r.x + 14, r.y + 20, 15, '#ffd23c', 'left', true); U.plain(ctx, DB.Settings.rushBest ? `RÉCORD: ${Math.floor(DB.Settings.rushBest / 60)}:${String(DB.Settings.rushBest % 60).padStart(2, '0')}` : 'Los 8 jefes, uno tras otro', r.x + 14, r.y + 36, 10, '#ffe9a0', 'left', false); }
      if (rush) { U.text(ctx, 'JEFES SEGUIDOS', 690, 112, 36, ['#fff6b0', '#ffb400'], 'center'); U.plain(ctx, 'LOS 8 JEFES SIN DESCANSO', 690, 134, 12, '#ffd27a', 'center', true);
        L.forEach((b, i) => portrait(ctx, b.id, b.form, 500 + i * 54, 330 + (i % 2) * 18, 92, -1));
        U.panel(ctx, 470, 376, 440, 66); DB.Scenes.menu.wrap(ctx, 'Lucha contra los ocho jefes seguidos. La vida que te quede pasa al siguiente combate (recuperas un 30 %). Si caes, vuelves a empezar. La primera vez que los superes todos: 10 000 Z.', 488, 402, 410, 14);
        U.button(ctx, 560, 450, 300, 50, '¡EMPEZAR!', true, null, t); U.plain(ctx, '↑↓ elegir · ENTER elegir tu guerrero · ESC volver', W / 2, H - 10, 12, 'rgba(255,255,255,0.75)', 'center', true); return; }
      const sc = 1 + 0.03 * Math.sin(t * 2); ctx.save(); ctx.translate(690, 360); ctx.scale(sc, sc); ctx.translate(-690, -360); portrait(ctx, B.id, B.form, 690, 366, 205 * Math.min(1.2, B.giant / 1.5), -1); ctx.restore();
      U.text(ctx, B.name, 690, 112, 36, ['#ffffff', '#ff6a3c'], 'center'); U.plain(ctx, B.title + '  ·  ' + ((DB.ARENAS[B.stage] || {}).name || ''), 690, 134, 12, '#ffd27a', 'center', true);
      U.panel(ctx, 470, 376, 440, 66); DB.Scenes.menu.wrap(ctx, B.intro, 488, 402, 410, 14);
      U.button(ctx, 560, 450, 300, 50, '¡A POR ÉL!', true, null, t);
      U.plain(ctx, '↑↓ elegir jefe · ENTER elegir tu guerrero · ESC volver', W / 2, H - 10, 12, 'rgba(255,255,255,0.75)', 'center', true);
    }
  };
  // ======================================================================== DESAFÍOS: lista
  DB.Scenes.chal = { sel: 0, cs: 0,
    enter(g) { this.sel = this.sel || 0; this.cs = this.cs || 0; },
    rows: 8,
    rect(i) { return { x: 26, y: 104 + i * 46, w: 430, h: 40 }; },
    list() { return [DB.dailyChallenge(), ...DB.VS_CHALLENGES]; },   // el primero, el desafío del día
    update(g) { const L = this.list(), I = DB.Input, n = L.length, m = I.mouse, mv = d => { this.sel = (this.sel + d + n) % n; DB.Audio.play('block'); };
      if (I.wasPressed('up')) mv(-1); if (I.wasPressed('down')) mv(1); if (this.sel < this.cs) this.cs = this.sel; if (this.sel >= this.cs + this.rows) this.cs = this.sel - this.rows + 1;
      if (m.clicked) for (let k = 0; k < this.rows; k++) { const i = this.cs + k; if (i < n && inRect(m, this.rect(k))) { if (this.sel === i) { DB.VsModes.chalPlay(g, L[i]); return; } this.sel = i; DB.Audio.play('block'); } }
      if (m.clicked && m.y > 470 && m.x > 480) { DB.VsModes.chalPlay(g, L[this.sel]); return; }
      if (m.wheel) { this.cs = Math.max(0, Math.min(n - this.rows, this.cs + Math.sign(m.wheel))); }
      if (I.wasPressed('confirm')) { DB.Audio.play('transformBoom'); DB.VsModes.chalPlay(g, L[this.sel]); return; } if (I.wasPressed('back')) g.go('vsmode'); },
    draw(g, ctx) {
      const t = g.t, L = this.list(), done = Object.assign({}, DB.Settings.chal || {}, DB.Settings.daily || {}), nd = DB.VS_CHALLENGES.filter(c => done[c.id]).length; U.background(ctx, t, 'torneo_bg'); U.text(ctx, 'DESAFÍOS', W / 2, 66, 44, GOLD, 'center'); U.plain(ctx, `${nd} / ${L.length} SUPERADOS`, W / 2, 88, 13, '#ffe08a', 'center', true);
      for (let k = 0; k < this.rows; k++) { const i = this.cs + k; if (i >= L.length) break; const c = L[i], r = this.rect(k), on = i === this.sel;
        U.panel(ctx, r.x, r.y, r.w, r.h, on ? 0.95 : 0.7); if (on) { ctx.strokeStyle = '#ffc46a'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h); }
        U.plain(ctx, c.daily ? c.title : `${i}. ${c.title}`, r.x + 14, r.y + 26, c.daily ? 13 : 15, c.daily ? '#ffd23c' : on ? '#fff' : '#d8dbe4', 'left', true); U.plain(ctx, done[c.id] ? '★' : '·', r.x + r.w - 18, r.y + 27, 20, done[c.id] ? '#ffd23c' : '#777', 'center', true); }
      const c = L[this.sel]; portrait(ctx, c.p, c.pForms && c.pForms[0], 590, 360, 200, 1); portrait(ctx, c.o, null, 830, 360, 200, -1); U.text(ctx, 'VS', 710, 300, 40, ['#ffffff', '#ff8a1e'], 'center');
      U.plain(ctx, `${DB.Characters[c.p].name}  contra  ${DB.Characters[c.o].name}`, 710, 392, 14, '#ffc46a', 'center', true);
      U.panel(ctx, 480, 404, 454, 92); DB.Scenes.menu.wrap(ctx, c.desc, 498, 430, 420, 15);
      U.plain(ctx, '↑↓ elegir · ENTER luchar · ESC volver', W / 2, H - 12, 13, '#fff', 'center', true);
    }
  };
})();
