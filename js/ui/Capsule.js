/* CORPORACIÓN CÁPSULA: tienda (títulos y cápsulas), cápsulas equipadas, títulos y perfil, logros, Bolas de Dragón y galería
   (escenas del anime y viñetas del manga ya vistas). Y la escena de SHENRON: invocación con las 7 esferas y un deseo a elegir. */
(() => {
  const U = DB.UI, W = 960, H = 540, GOLD = ['#fff6b0', '#ffb400'], inRect = (m, r) => m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;
  const TABS = ['TIENDA', 'TRAJES', 'CÁPSULAS', 'TÍTULOS', 'LOGROS', 'ESFERAS', 'GALERÍA'];
  const VIDS = [['f4_ssj', 'GOKU SE CONVIERTE EN SUPER SAIYAN'], ['f4_fin', 'EL FINAL DE FREEZER'], ['c4_ssj2', 'GOHAN, SUPER SAIYAN 2'], ['b1_majin', 'GOKU CONTRA MAJIN VEGETA'], ['m3_broly', 'EL FINAL DE BROLY'], ['m4_fusion', 'NACE GOGETA'], ['m4_fin', 'GOGETA CONTRA JANEMBA'], ['u5_fin', 'EL KAMEHAMEHA CONTRA KEFLA'], ['u6_ui', 'EL ULTRA INSTINTO']];
  const PANELS = [['goku_vegeta', 'GOKU CONTRA VEGETA (MANGA)'], ['gohan_ssj2', 'LA IRA DE GOHAN (MANGA)'], ['genkidama', 'LA GENKIDAMA FINAL (MANGA)']];
  const P = () => DB.Progress.P;

  DB.Scenes.capsule = {
    enter(g) { this.tab = this.tab || 0; this.sel = 0; this.cs = 0; this.msg = null; this.t0 = g.t; },
    rows() {   // filas de la pestaña actual: { name, sub, right, ok (destacada), act() }
      const Pr = DB.Progress, p = P();
      const owned = p.balls.filter(Boolean).length, ballPrice = 1500 + owned * 750;
      const AUR = [['AURA ROJA (KAIO-KEN)', '255,60,50'], ['AURA DORADA (SUPER SAIYAN)', '255,215,80'], ['AURA DIVINA (BLUE)', '80,200,255'], ['AURA VERDE (LEGENDARIO)', '120,255,90'], ['AURA DESTRUCTORA (EGO)', '190,80,255'], ['AURA PLATEADA (ULTRA INSTINTO)', '225,235,255'], ['AURA ROSA (ROSÉ)', '255,110,200']];
      const auras = AUR.map(([n, c]) => { const id = 'aura_' + c, own = p.own[id], on = p.aura === c; return { name: n, sub: own ? (on ? 'Puesta: tu aura en todos los combates (menos los deseos y los buffs, que tienen la suya).' : 'Comprada. Elígela para llevarla.') : 'Cambia el color de tu aura en todas las formas.', right: on ? 'PUESTA' : own ? 'PONER' : '1500 Z', ok: on, aura: c,
        act: () => { if (!own) { if (p.zeni < 1500) return this.say('No tienes zeni suficiente.'); p.zeni -= 1500; p.own[id] = true; } p.aura = on ? null : c; DB.Settings.save(); DB.Audio.play('levelUp'); this.say(on ? 'Vuelves al aura de cada forma.' : `¡${n}!`, true); } }; });
      if (this.tab === 0) return [].concat(
        [{ name: 'RADAR DEL DRAGÓN', sub: 'El doble de probabilidad de encontrar Bolas de Dragón al ganar.', right: p.own.radar ? 'COMPRADO' : '3000 Z', ok: !!p.own.radar, act: () => p.own.radar ? this.say('Ya tienes el radar.') : (p.zeni >= 3000 && ((p.zeni -= 3000), (p.own.radar = true), DB.Settings.save(), true)) ? this.say('¡Radar del Dragón! Ahora encontrarás el doble de esferas.', true) : this.say('No tienes zeni suficiente.') },
         { name: 'BOLA DE DRAGÓN (BULMA TE LA BUSCA)', sub: owned >= 7 ? 'Ya tienes las 7: ¡invoca a Shenron!' : 'Te consigue una esfera que te falte. Cuantas más tengas, más cara.', right: owned >= 7 ? '7/7' : ballPrice + ' Z', ok: owned >= 7, act: () => { if (owned >= 7) return this.say('Ya tienes las 7. ¡Ve a ESFERAS e invoca a Shenron!', true); if (p.zeni < ballPrice) return this.say('No tienes zeni suficiente.'); p.zeni -= ballPrice; const b = Pr.ball(); DB.Settings.save(); DB.Audio.play('levelUp'); this.say(`¡La esfera de ${b + 1} estrella${b ? 's' : ''}!`, true); } },
         { name: 'HUECO DE CÁPSULA EXTRA', sub: 'Llevas una cápsula más a la vez (máximo 4).', right: p.slots >= 4 ? 'MÁXIMO' : '6000 Z', ok: p.slots >= 4, act: () => { if (p.slots >= 4) return this.say('Ya llevas el máximo de cápsulas.'); if (p.zeni < 6000) return this.say('No tienes zeni suficiente.'); p.zeni -= 6000; p.slots++; DB.Settings.save(); DB.Audio.play('levelUp'); this.say('¡Un hueco más para cápsulas!', true); } }],
        DB.CAPSULES.filter(c => c.price).map(c => { const own = Pr.hasCap(c); return { name: 'CÁPSULA · ' + c.name, sub: c.desc, right: own ? 'COMPRADA' : c.price + ' Z', ok: own, act: () => own ? this.say('Ya la tienes: equípala en CÁPSULAS.') : Pr.buy('c', c) ? this.say('¡Comprada! Equípala en la pestaña CÁPSULAS.', 1) : this.say('No tienes zeni suficiente.') }; }),
        DB.TITLES.filter(t => t.price).map(t => { const own = Pr.hasTitle(t); return { name: 'TÍTULO · ' + t.name, sub: 'Se ve bajo tu nombre en los combates.', right: own ? 'COMPRADO' : t.price + ' Z', ok: own, act: () => own ? this.say('Ya lo tienes: póntelo en TÍTULOS.') : Pr.buy('t', t) ? this.say('¡Comprado! Póntelo en la pestaña TÍTULOS.', 1) : this.say('No tienes zeni suficiente.') }; }), auras);
      if (this.tab === 1) { const S = DB.SKINS, sk = p.skin = p.skin || {};   // TRAJES: compra paletas y elige una para cada luchador (ENTER cambia)
        return [].concat(S.slice(1).map(([n], j) => { const i = j + 1, own = p.own['skin_' + i]; return { name: 'TRAJE · ' + n, sub: own ? 'Comprado: elígelo para cualquier luchador más abajo.' : 'Una paleta de color para el luchador que quieras.', right: own ? 'COMPRADO' : '2000 Z', ok: own, act: () => { if (own) return this.say('Ya lo tienes: elígelo abajo para un luchador.'); if (p.zeni < 2000) return this.say('No tienes zeni suficiente.'); p.zeni -= 2000; p.own['skin_' + i] = true; DB.Settings.save(); this.say(`¡Traje ${n}!`, true); } }; }),
          DB.PLAYABLE.filter(id => DB.Characters[id]).map(id => { const cur = sk[id] || 0, owned = S.map((s, i) => i).filter(i => !i || p.own['skin_' + i]); return { name: DB.Characters[id].name, sub: owned.length > 1 ? 'ENTER: cambiar de traje' : 'Compra trajes arriba para poder cambiarlo', right: S[cur][0], ok: cur > 0, skinOf: id, act: () => { if (owned.length < 2) return this.say('Primero compra algún traje.'); const k = owned[(owned.indexOf(cur) + 1) % owned.length]; sk[id] = k; DB.Settings.save(); this.say(`${DB.Characters[id].name}: traje ${S[k][0]}`, true); } }; })); }
      if (this.tab === 2) return DB.CAPSULES.map(c => { const own = Pr.hasCap(c), on = p.caps.includes(c.id); return { name: c.name, sub: c.desc + (own ? '' : c.wish ? '  (deseo de Shenron)' : `  (tienda: ${c.price} Z)`), right: !own ? '🔒' : on ? 'EQUIPADA' : '—', ok: on, dim: !own, act: () => { if (!own) return this.say('Todavía no la tienes.'); if (!Pr.toggleCap(c)) this.say(`Solo puedes llevar ${p.slots} cápsulas a la vez.`); } }; });
      if (this.tab === 3) return DB.TITLES.map(t => { const own = Pr.hasTitle(t), on = p.title === t.id, how = t.price ? `Tienda: ${t.price} Z` : t.ach ? 'Logro: ' + (DB.ACHIEVEMENTS.find(a => a.id === t.ach) || {}).name : t.wish ? 'Deseo de Shenron' : '';
        return { name: t.name, sub: own ? 'Disponible' : how, right: on ? 'PUESTO' : own ? '—' : '🔒', ok: on, dim: !own, act: () => { if (!own) return this.say('Todavía no tienes este título.'); p.title = t.id; DB.Settings.save(); } }; });
      if (this.tab === 4) return DB.ACHIEVEMENTS.map(a => ({ name: a.name, sub: a.desc, right: p.ach[a.id] ? '★' : a.zeni ? a.zeni + ' Z' : '', ok: !!p.ach[a.id], dim: !p.ach[a.id], act: () => {} }));
      if (this.tab === 6) return VIDS.map(([k, n]) => { const seen = p.seen['v_' + k]; return { name: seen ? n : '???', sub: seen ? 'Escena del anime' : 'Se desbloquea al verla en la Historia Z', right: seen ? '▶' : '🔒', dim: !seen, act: () => seen ? DB.Cinema.play(k) : this.say('Todavía no la has visto en la Historia Z.') }; })
        .concat(PANELS.map(([k, n]) => { const seen = p.seen['p_' + k]; return { name: seen ? n : '???', sub: seen ? 'Viñeta del manga (Akira Toriyama)' : 'Se desbloquea en la Historia Z', right: seen ? '▶' : '🔒', dim: !seen, act: () => seen ? DB.Cinema.panel(k) : this.say('Todavía no la has visto en la Historia Z.') }; }));
      return [];
    },
    say(s, good) { this.msg = { s, t: 2.4, good }; DB.Audio.play(good ? 'levelUp' : 'block'); },
    VIS: 7,
    rowRect(k) { return { x: 40, y: 146 + k * 48, w: 880, h: 42 }; },
    tabRect(i) { return { x: 30 + i * 129, y: 92, w: 124, h: 38 }; },
    update(g, dt) {
      const I = DB.Input, m = I.mouse; if (this.msg && (this.msg.t -= 1 / 60) <= 0) this.msg = null;
      const ch = d => { this.tab = (this.tab + d + TABS.length) % TABS.length; this.sel = 0; this.cs = 0; DB.Audio.play('block'); };
      if (I.wasPressed('left')) ch(-1); if (I.wasPressed('right')) ch(1);
      if (m.clicked) for (let i = 0; i < TABS.length; i++) if (inRect(m, this.tabRect(i))) { this.tab = i; this.sel = 0; this.cs = 0; DB.Audio.play('block'); m.clicked = false; }
      if (I.wasPressed('back')) { g.go('menu'); return; }
      if (this.tab === 5) { const all = P().balls.every(Boolean); if (all && (I.wasPressed('confirm') || (m.clicked && inRect(m, { x: W / 2 - 170, y: 432, w: 340, h: 52 })))) { DB.Audio.play('transformBoom'); g.go('shenron'); } return; }
      const R = this.rows(), n = R.length; if (!n) return;
      if (I.wasPressed('up')) { this.sel = (this.sel + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('down')) { this.sel = (this.sel + 1) % n; DB.Audio.play('block'); }
      if (m.wheel) this.cs = Math.max(0, Math.min(n - this.VIS, this.cs + Math.sign(m.wheel)));
      if (this.sel < this.cs) this.cs = this.sel; if (this.sel >= this.cs + this.VIS) this.cs = this.sel - this.VIS + 1; this.cs = Math.max(0, Math.min(Math.max(0, n - this.VIS), this.cs));
      if (m.clicked) for (let k = 0; k < this.VIS; k++) { const i = this.cs + k; if (i < n && inRect(m, this.rowRect(k))) { if (this.sel === i) { R[i].act(); return; } this.sel = i; DB.Audio.play('block'); } }
      if (I.wasPressed('confirm')) R[this.sel].act();
    },
    draw(g, ctx) {
      const t = g.t, p = P(); U.background(ctx, t, 'kame_bg'); ctx.fillStyle = 'rgba(8,10,20,0.55)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      U.text(ctx, 'CORPORACIÓN CÁPSULA', W / 2, 62, 42, GOLD, 'center');
      U.panel(ctx, 760, 20, 180, 44, 0.9); U.plain(ctx, `${p.zeni} Z`, 928, 50, 20, '#ffe66a', 'right', true); U.plain(ctx, 'ZENI', 776, 49, 12, '#ffd27a', 'left', true);
      TABS.forEach((s, i) => { const r = this.tabRect(i), on = i === this.tab; U.panel(ctx, r.x, r.y, r.w, r.h, on ? 0.98 : 0.6); if (on) { ctx.strokeStyle = '#ffc46a'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h); } U.plain(ctx, s, r.x + r.w / 2, r.y + 25, 14, on ? '#fff' : '#bfc3cf', 'center', true); });
      if (this.tab === 5) this.drawBalls(g, ctx);
      else { const R = this.rows();
        if (this.tab === 2) U.plain(ctx, `HUECOS: ${p.caps.length} / ${p.slots}  ·  solo valen en beat 'em up, Supervivencia, Jefes y Torneo del Poder`, W / 2, 142, 12, '#ffd27a', 'center', true);
        if (this.tab === 3) { const st = p.st; U.plain(ctx, `TU TÍTULO: ${DB.Progress.titleName()}  ·  ${st.wins} victorias de ${st.fights} combates  ·  ${st.rankS} rangos S  ·  ${Object.keys(p.ach).length}/${DB.ACHIEVEMENTS.length} logros`, W / 2, 142, 12, '#ffd27a', 'center', true); }
        if (this.tab === 4) U.plain(ctx, `${Object.keys(p.ach).length} / ${DB.ACHIEVEMENTS.length} LOGROS`, W / 2, 142, 12, '#ffd27a', 'center', true);
        for (let k = 0; k < this.VIS; k++) { const i = this.cs + k; if (i >= R.length) break; const r = this.rowRect(k), row = R[i], on = i === this.sel;
          U.panel(ctx, r.x, r.y + 6, r.w, r.h, on ? 0.95 : 0.72); if (on) { ctx.strokeStyle = '#ffc46a'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y + 6, r.w, r.h); }
          if (row.ok) { ctx.fillStyle = '#3fbf5a'; ctx.fillRect(r.x, r.y + 6, 6, r.h); }
          U.plain(ctx, row.name, r.x + 18, r.y + 26, 15, row.dim ? '#8d8a84' : '#fff', 'left', true); U.plain(ctx, row.sub, r.x + 18, r.y + 43, 11, row.dim ? '#77746e' : '#d0cbbf', 'left', false);
          U.plain(ctx, row.right, r.x + r.w - 16, r.y + 33, 15, row.ok ? '#7dffb0' : '#ffe66a', 'right', true); }
        if (R.length > this.VIS) { const th = 336 * this.VIS / R.length, ty = 152 + (336 - th) * this.cs / (R.length - this.VIS); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(926, 152, 5, 336); ctx.fillStyle = '#ffc46a'; ctx.fillRect(926, ty, 5, th); } }
      if (this.msg) { ctx.save(); ctx.globalAlpha = Math.min(1, this.msg.t * 3); U.panel(ctx, W / 2 - 260, 470, 520, 34, 0.95); U.plain(ctx, this.msg.s, W / 2, 492, 14, this.msg.good ? '#9fffb0' : '#ffd0c0', 'center', true); ctx.restore(); }
      else U.plain(ctx, '← → pestaña  ·  ↑ ↓ elegir  ·  ENTER comprar / equipar / ver  ·  ESC volver', W / 2, H - 12, 12, 'rgba(255,255,255,0.75)', 'center', true);
    },
    drawBalls(g, ctx) {
      const p = P(), t = g.t, n = p.balls.filter(Boolean).length, all = n === 7;
      U.plain(ctx, all ? '¡Tienes las 7 Bolas de Dragón! Invoca al dios dragón y pide un deseo.' : `Tienes ${n} de 7 Bolas de Dragón. Se encuentran superando capítulos, torneos, desafíos, campañas y con rangos altos.`, W / 2, 160, 14, '#ffe08a', 'center', true);
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7, x = W / 2 + Math.cos(a) * 150, y = 300 + Math.sin(a) * 110, have = p.balls[i];
        if (have) { const gl = ctx.createRadialGradient(x, y, 6, x, y, 52); gl.addColorStop(0, `rgba(255,190,60,${0.35 + 0.15 * Math.sin(t * 4 + i)})`); gl.addColorStop(1, 'rgba(255,150,30,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.fill(); U.dragonBall(ctx, x, y + Math.sin(t * 2 + i) * 3, 26, i + 1); }
        else { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); U.plain(ctx, String(i + 1), x, y + 6, 16, 'rgba(255,255,255,0.35)', 'center', true); } }
      U.plain(ctx, `Deseos pedidos: ${p.wishes}`, W / 2, 304, 13, '#ffffff', 'center', true);
      if (all) U.button(ctx, W / 2 - 170, 432, 340, 52, '¡SAL, SHENRON!', true, null, t);
    }
  };

  // ======================================================================== SHENRON
  const WISHES = [
    { id: 'rich', name: 'QUIERO SER RICO', desc: '10 000 zeni.', give: p => { p.zeni += 10000; p.st.zeniAll += 10000; return 'Tu deseo ha sido concedido: 10 000 zeni.'; } },
    { id: 'power', name: 'QUIERO SER MÁS FUERTE', desc: 'La cápsula BENDICIÓN DE SHENRON (+8 % de daño y vida).', once: true, give: () => 'Tu deseo ha sido concedido. Busca la BENDICIÓN DE SHENRON entre tus cápsulas.' },
    { id: 'life', name: 'QUIERO LA VIDA ETERNA', desc: 'Un hueco más para cápsulas y el título INMORTAL.', once: true, give: p => { p.slots = Math.min(4, p.slots + 1); return 'Tu deseo ha sido concedido. Ya puedes llevar una cápsula más.'; } },
    { id: 'speed', name: 'QUIERO SER EL MÁS RÁPIDO', desc: 'La cápsula VELOCIDAD DIVINA (+10 % de velocidad y +25 % de Ki).', once: true, give: () => 'Tu deseo ha sido concedido. Busca la VELOCIDAD DIVINA entre tus cápsulas.' },
    { id: 'revive', name: 'QUE NADIE PUEDA DERROTARME', desc: 'La cápsula SEGUNDA VIDA: una vez por combate vuelves con un 35 % de vida.', once: true, give: () => 'Tu deseo ha sido concedido. Busca la SEGUNDA VIDA entre tus cápsulas.' },
    { id: 'double', name: 'QUIERO QUE LA FORTUNA ME SONRÍA', desc: 'El doble de zeni en tus próximos 10 combates.', give: p => { p.zx2 = (p.zx2 || 0) + 10; return 'Tu deseo ha sido concedido: el doble de zeni en tus próximos 10 combates.'; } },
    { id: 'joke', name: '¡QUIERO UNAS BRAGAS!', desc: 'Lo que pidió Oolong. Título: ¡LAS BRAGAS!', once: true, give: () => '...Hmm. Tu deseo ha sido concedido. Qué cosas pedís los humanos.' }
  ];
  DB.Scenes.shenron = {
    enter(g) { this.t0 = g.t; this.phase = 'rise'; this.choice = null; this.out = 0; const p = P();
      this.menu = new DB.Menu(WISHES.map(w => ({ label: w.name, value: () => w.once && p.wished[w.id] ? 'YA CONCEDIDO' : '', action: () => this.wish(g, w) })));
      DB.Audio.play('transformStart');
      const ctrl = []; for (let i = 0; i <= 36; i++) { const u = i / 36; ctrl.push({ x: 300 + 120 * Math.sin(u * Math.PI * 2.4) * (0.5 + 0.5 * Math.min(1, u * 3)) * (1 - u * 0.2), y: 570 - 420 * u }); }
      const L = ctrl[ctrl.length - 1]; ctrl.push({ x: L.x + 40, y: L.y - 6 }, { x: L.x + 90, y: L.y + 6 }); this.path = DB.ShenronDraw.spline(ctrl, 6); },
    wish(g, w) { const p = P(); if (w.once && p.wished[w.id]) { DB.Audio.play('block'); return; }
      this.choice = w; this.reply = w.give(p); p.wished[w.id] = true; p.wishes++; p.balls = p.balls.map(() => false); DB.Progress.checkAch({}); DB.Settings.save();
      this.phase = 'grant'; this.tg = g.t; DB.Audio.play('transformBoom'); },
    update(g) { const t = g.t - this.t0, I = DB.Input;
      if (this.phase === 'rise' && (t > 5.2 || (t > 0.6 && (I.wasPressed('confirm') || I.mouse.clicked)))) { this.phase = 'ask'; this.t0 = g.t - 5.2; I.mouse.clicked = false; return; }
      if (this.phase === 'ask') this.menu.update();
      if (this.phase === 'grant' && g.t - this.tg > 1 && (I.wasPressed('confirm') || I.mouse.clicked || g.t - this.tg > 6)) { this.phase = 'leave'; this.tl = g.t; }
      if (this.phase === 'leave' && g.t - this.tl > 1.6) { DB.Scenes.capsule.tab = 5; g.go('capsule'); } },
    draw(g, ctx) {
      const t = g.t - this.t0, C = DB.Config, SD = DB.ShenronDraw, leave = this.phase === 'leave' ? Math.min(1, (g.t - this.tl) / 1.4) : 0;
      U.background(ctx, g.t, 'montanas_bg'); const dk = Math.min(0.88, t * 0.35) * (1 - leave * 0.8); ctx.fillStyle = `rgba(4,8,18,${dk})`; ctx.fillRect(-C.OX, 0, C.VIEW_W, H);
      // relámpagos
      if (t > 0.8 && t < 5 && Math.floor(g.t * 7) % 9 === 0) { ctx.strokeStyle = 'rgba(220,255,200,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); let x = 120 + DB.Stage.n(Math.floor(g.t * 7), 3) * 700, y = 0; ctx.moveTo(x, y); while (y < 300) { x += (DB.Stage.n(y, 9) - 0.5) * 60; y += 30; ctx.lineTo(x, y); } ctx.stroke(); }
      // las 7 esferas en el suelo y la columna de luz
      const by = 470, gl = 0.6 + Math.sin(g.t * 6) * 0.4;
      if (t > 0.5 && t < 3.2) { const a = Math.min(1, (t - 0.5) * 2) * Math.max(0, Math.min(1, (3.2 - t) * 2)), gg = ctx.createLinearGradient(240, 0, 360, 0); gg.addColorStop(0, 'rgba(255,230,120,0)'); gg.addColorStop(0.5, `rgba(255,240,170,${0.75 * a})`); gg.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = gg; ctx.fillRect(240, 0, 120, by); }
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 - Math.PI / 2, sc = leave, x = 300 + Math.cos(a) * (70 + sc * 700), y = by + Math.sin(a) * 18 - Math.sin(sc * Math.PI) * 200 - sc * 200;
        if (this.phase === 'grant' || this.phase === 'leave') { ctx.fillStyle = '#5b5550'; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); }   // ya usadas: piedras
        else SD.ball(ctx, x, y, 14, i + 1, gl); }
      // el dragón
      const p = Math.min(1, Math.max(0, (t - 1.2) / 3.4));
      if (p > 0 && leave < 1) { const L = this.path[this.path.length - 1].d, e = 1 - Math.pow(1 - p, 3), head = L * e, len = L * 0.96, n = 70, w = 44;
        const pts = SD.spine(this.path, head, len, n, g.t, w, p < 1 ? 0.12 : 0.22), vis = pts.filter((q, i) => head - (i / (n - 1)) * len > -8);
        ctx.save(); ctx.globalAlpha = 1 - leave; if (vis.length > 4) SD.draw(ctx, vis, w, g.t, { roar: p > 0.85 && t < 6, headAng: p >= 1 ? Math.PI - 0.12 + Math.sin(g.t * 1.2) * 0.05 : null }); ctx.restore(); }
      // textos
      if (this.phase === 'rise' && t > 1) U.sfx(ctx, '¡SAL, SHENRON!', 690, 120, 46, ['#eaffd0', '#5bd24c'], 'center');
      if (this.phase === 'ask') { U.panel(ctx, 520, 70, 420, 70, 0.9); DB.Scenes.menu.wrap(ctx, 'Yo soy el dios dragón. Te concederé el deseo que quieras. ¡Dime cuál es tu deseo!', 536, 96, 390, 15);
        this.menu.draw(ctx, 540, 140, 390, 38, 5, g.t); const w = WISHES[this.menu.sel]; U.panel(ctx, 540, 452, 390, 50, 0.85); DB.Scenes.menu.wrap(ctx, w.desc, 556, 474, 360, 13); }
      if (this.phase === 'grant') { const tg = g.t - this.tg, a = Math.max(0, 1 - tg / 2.2);   // DESEO CONCEDIDO: los ojos del dragón brillan, rayos dorados y lluvia de chispas
        if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(560, 110); for (let i = 0; i < 18; i++) { const an = i / 18 * 6.283 + tg * 0.4, w = 0.05; ctx.fillStyle = `rgba(255,${200 + (i % 3) * 20},110,${0.22 * a})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an - w) * 900, Math.sin(an - w) * 900); ctx.lineTo(Math.cos(an + w) * 900, Math.sin(an + w) * 900); ctx.fill(); }
          const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, 160); gg.addColorStop(0, `rgba(255,80,60,${0.9 * a})`); gg.addColorStop(0.3, `rgba(255,220,120,${0.5 * a})`); gg.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 160, 0, 6.283); ctx.fill(); ctx.restore(); }
        for (let i = 0; i < 40; i++) { const x = 520 + ((i * 97) % 420), y = ((tg * (60 + (i % 7) * 25) + i * 53) % 420) + 60, s = 1.5 + (i % 3); ctx.fillStyle = `rgba(255,${210 + (i % 4) * 10},120,${0.7 * Math.max(0.2, 1 - leave)})`; ctx.fillRect(x, y, s, s); }
        if (tg < 2.4) U.sfx(ctx, '¡DESEO CONCEDIDO!', 730, 118, 40 + Math.max(0, 0.3 - tg) * 60, ['#fff6b0', '#ffb400'], 'center'); }
      if (this.phase === 'grant' || this.phase === 'leave') { ctx.save(); ctx.globalAlpha = 1 - leave; U.panel(ctx, 520, 150, 420, 110, 0.92); U.plain(ctx, this.choice.name, 730, 180, 18, '#ffe66a', 'center', true); DB.Scenes.menu.wrap(ctx, this.reply, 540, 210, 380, 14); ctx.restore();
        if (this.phase === 'grant' && g.t - this.tg > 1.5) U.plain(ctx, 'Las esferas se dispersan por el mundo... (ENTER)', 730, 290, 13, '#ffffff', 'center', true); }
    }
  };
})();
