/* HUD del modo 1 VS 1: barras grandes enfrentadas, cronómetro central, rondas ganadas y rótulos (ROUND / FIGHT / K.O.). */
(function () {
  const U = DB.UI, old = DB.HUD.drawIn; let W = 960;
  const sk = (ctx, x, y, w, h, k) => { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + w + k, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
  /** Placa de cada luchador: retrato circular, nombre y forma, vida sesgada con estela de daño, Ki en celdas y contador de combo. Se dibuja en espejo para el rival. */
  const side = (ctx, f, x, dir, key, world) => {
    const w = 390, y = 14, hpK = Math.max(0, f.hp / f.stats.maxHp), prev = world[key] == null ? f.hp : world[key], trK = Math.max(0, prev / f.stats.maxHp);
    world[key] = prev + (f.hp - prev) * 0.06; const mine = f === world.player, accent = mine ? '#ffb81c' : '#ff5a3a';
    ctx.save(); ctx.translate(dir > 0 ? x : x + w, 0); if (dir < 0) ctx.scale(-1, 1);
    const pg = ctx.createLinearGradient(0, y, 0, y + 78); pg.addColorStop(0, 'rgba(22,28,80,0.9)'); pg.addColorStop(1, 'rgba(6,8,30,0.9)');
    sk(ctx, 30, y, w - 20, 74, 14); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
    // vida
    const bx = 92, bw = w - 84, by = y + 26; sk(ctx, bx, by, bw, 20, 10); ctx.fillStyle = '#2a0a0a'; ctx.fill(); ctx.save(); sk(ctx, bx, by, bw, 20, 10); ctx.clip();
    ctx.fillStyle = '#f6f6f6'; ctx.fillRect(bx, by, (bw + 10) * trK, 20);
    const low = hpK < 0.3, g = ctx.createLinearGradient(0, by, 0, by + 20); g.addColorStop(0, low ? '#ffb0a0' : '#fff06a'); g.addColorStop(0.5, low ? '#ff4a3a' : '#ffb81c'); g.addColorStop(1, low ? '#a81010' : '#e06a10'); ctx.fillStyle = g; ctx.fillRect(bx, by, (bw + 10) * hpK, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, (bw + 10) * hpK, 5); ctx.fillStyle = 'rgba(0,0,0,0.28)'; for (let i = 1; i < 10; i++) ctx.fillRect(bx + i * bw / 10 + 5, by, 1.5, 20);
    if (low && Math.floor(world.time * 6) % 2) { ctx.fillStyle = 'rgba(255,60,40,0.25)'; ctx.fillRect(bx, by, bw + 10, 20); }
    ctx.restore(); sk(ctx, bx, by, bw, 20, 10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    // Ki en celdas
    const kiK = Math.max(0, f.ki / f.stats.maxKi), cells = 10, cw = (bw - 70) / cells;
    for (let i = 0; i < cells; i++) { const fk = Math.max(0, Math.min(1, kiK * cells - i)), cx = bx - 6 + i * cw; sk(ctx, cx, by + 26, cw - 3, 9, 4); ctx.fillStyle = '#0b1a33'; ctx.fill();
      if (fk > 0) { ctx.save(); sk(ctx, cx, by + 26, cw - 3, 9, 4); ctx.clip(); ctx.fillStyle = fk >= 1 ? '#6ad8ff' : '#2a8cf0'; ctx.fillRect(cx, by + 26, (cw + 2) * fk, 9); ctx.restore(); } }
    // retrato
    ctx.save(); ctx.beginPath(); ctx.arc(54, y + 38, 36, 0, 6.283); ctx.clip(); const rb = ctx.createRadialGradient(54, y + 24, 4, 54, y + 38, 40); rb.addColorStop(0, (f.character.color || '#4060c0') + 'ee'); rb.addColorStop(1, '#0c1236'); ctx.fillStyle = rb; ctx.fillRect(14, y, 80, 80);
    const ia = f.form.anims.idle, st = ia.set || f.form.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { ctx.save(); ctx.translate(54, 0); ctx.scale(dir, 1); DB.drawFrame(ctx, st, ia.frames[0], 0, y + 16 + DB.Assets.uh(fr) * 1.7, 1, { scale: 1.8 }); ctx.restore(); }
    ctx.restore(); ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(54, y + 38, 36, 0, 6.283); ctx.stroke();
    ctx.restore();
    const tx = dir > 0 ? x + 100 : x + w - 100, al = dir > 0 ? 'left' : 'right';
    U.text(ctx, f.character.name || f.name, tx, y + 21, 19, mine ? '#ffffff' : '#ffd0c0', al);
    const fn = (f.form.name || '').replace((f.character.name || '') + ' ', ''); if (f.formId !== f.character.defaultForm || fn !== f.form.name) U.plain(ctx, fn, dir > 0 ? x + w - 4 : x + 4, y + 20, 11, '#ffe08a', dir > 0 ? 'right' : 'left', true);
    U.plain(ctx, `KI ${Math.floor(f.ki)}`, dir > 0 ? x + w - 6 : x + 6, y + 70, 11, '#9fe0ff', dir > 0 ? 'right' : 'left', true);
    const pa = f.pas; if (pa && pa.name) U.plain(ctx, '◆ ' + pa.name, dir > 0 ? x + 100 : x + w - 100, y + 92, 11, '#9fffb0', al, true);   // pasiva de la forma actual
  };
  /** Contador de combo grande en el lateral del que golpea. */
  /** Contador de combo de cada lado (golpes seguidos que encaja el rival) con el daño total del combo. */
  const combo = (ctx, world, W) => {
    for (const [tgt, x, al, cols] of [[world.opp, 60, 'left', ['#ffffff', '#ffb81c']], [world.player, W - 60, 'right', ['#ffffff', '#ff6a4a']]]) {
      const c = tgt.comboTaken || 0, key = tgt === world.opp ? '_cmA' : '_cmB'; if (c >= 2) world[key] = { c, d: tgt.comboDmg || 0, t: 1.2 }; const st = world[key]; if (!st || (st.t -= 1 / 60) <= 0) continue;
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2); U.text(ctx, String(st.c), x, 166, 50, cols, al); U.text(ctx, 'HITS', x + (al === 'left' ? 4 : -4), 190, 18, '#ffd23c', al); U.plain(ctx, `${Math.round(st.d)} DAÑO`, x + (al === 'left' ? 4 : -4), 208, 12, '#ffffff', al, true); ctx.restore(); }
  };
  /** Panel del MODO PRÁCTICA: comportamiento del muñeco (clicables), Ki infinito, reinicio, combo actual / récord y lista de combos. */
  const practice = (ctx, world, W) => {
    const P = world.practice, x0 = W / 2 - 300, y0 = 96, rects = []; U.panel(ctx, x0, y0, 600, 66, 0.72);
    const D = [['quieto', 'QUIETO'], ['bloquea', 'BLOQUEA'], ['salta', 'SALTA'], ['vuela', 'VUELA'], ['cpu', 'CPU']];
    U.plain(ctx, 'MUÑECO', x0 + 12, y0 + 22, 11, '#9fd0ff', 'left', true);
    D.forEach(([d, n], i) => { const r = { x: x0 + 66 + i * 78, y: y0 + 8, w: 72, h: 22, d }; rects.push(r); const on = P.dummy === d; ctx.fillStyle = on ? '#ffb81c' : 'rgba(255,255,255,0.12)'; ctx.fillRect(r.x, r.y, r.w, r.h); U.plain(ctx, `${i + 1} ${n}`, r.x + r.w / 2, r.y + 16, 11, on ? '#1a0c00' : '#ffffff', 'center', !on); });
    const rk = { x: x0 + 462, y: y0 + 8, w: 64, h: 22, ki: true }, rr = { x: x0 + 530, y: y0 + 8, w: 60, h: 22, reset: true }; rects.push(rk, rr);
    ctx.fillStyle = P.infKi ? '#4ad0ff' : 'rgba(255,255,255,0.12)'; ctx.fillRect(rk.x, rk.y, rk.w, rk.h); U.plain(ctx, '0 KI ∞', rk.x + rk.w / 2, rk.y + 16, 11, P.infKi ? '#00142a' : '#fff', 'center', !P.infKi);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(rr.x, rr.y, rr.w, rr.h); U.plain(ctx, 'R RESET', rr.x + rr.w / 2, rr.y + 16, 11, '#fff', 'center', true);
    U.plain(ctx, `COMBO ${P.curHits || 0} golpes · ${Math.round(P.curDmg || 0)} daño     RÉCORD ${P.maxHits} golpes · ${Math.round(P.maxDmg)} daño`, W / 2, y0 + 50, 12, '#ffe08a', 'center', true);
    world.practiceRects = rects.map(r => Object.assign({}, r, { x: r.x - DB.Config.OX }));
    if (!(DB.Touch && DB.Touch.visible())) U.plain(ctx, 'J J + K = LANZADOR · G = AGARRE · H = GOLPE FUERTE (contra la barrera duele) · tras derribar ⇧ = PERSECUCIÓN · L+Q = ESTALLIDO', W / 2, DB.Config.VIEW_H - 54, 12, '#ffffff', 'center', true);
  };
  DB.HUD.drawIn = function (ctx, world) {
    if (world.mode !== 'versus') return old.call(this, ctx, world); W = DB.Config.VIEW_W;
    const v = world.v, p = world.player, o = world.opp;
    side(ctx, p, 16, 1, '_hudHp', world); side(ctx, o, W - 16 - 390, -1, '_hudHp2', world); combo(ctx, world, W);
    if (world.practice) { practice(ctx, world, W); U.text(ctx, '∞', W / 2, 64, 40, ['#ffffff', '#ffd23c'], 'center'); if (world.arena) world.arena.drawUI(ctx); DB.HUD.actionBar && DB.HUD.actionBar(ctx, p); return; }
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(W / 2, 46, 36, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#ffb81c'; ctx.lineWidth = 3; ctx.stroke();
    U.text(ctx, String(Math.max(0, Math.ceil(v.timer))), W / 2, 62, 34, v.timer < 10 ? ['#ffb0a0', '#ff3a2a'] : ['#ffffff', '#ffd23c'], 'center');
    for (let i = 0; i < 2; i++) { ctx.fillStyle = i < v.wins[0] ? '#ffd23c' : 'rgba(255,255,255,0.25)'; U.plain(ctx, '★', W / 2 - 22 - i * 18, 102, 16, i < v.wins[0] ? '#ffd23c' : 'rgba(20,24,60,0.55)', 'center', true); ctx.fillStyle = i < v.wins[1] ? '#ff6a5a' : 'rgba(255,255,255,0.25)'; U.plain(ctx, '★', W / 2 + 22 + i * 18, 102, 16, i < v.wins[1] ? '#ff6a5a' : 'rgba(20,24,60,0.55)', 'center', true); }
    if (v.text) { const k = Math.min(1, v.t * 4); ctx.save(); ctx.translate(W / 2, 250); ctx.scale(1 + (1 - k) * 0.6, 1 + (1 - k) * 0.6); ctx.globalAlpha = Math.min(1, k * 1.4); U.text(ctx, v.text, 0, 0, v.text.length > 8 ? 54 : 84, v.text === 'K.O.' ? ['#fff0b0', '#ff3a1a'] : ['#fffbd0', '#ffb81c'], 'center'); ctx.restore(); }
    if (world.arena) world.arena.drawUI(ctx);
    if (v.phase === 'intro' && v.round === 1) { const touch = DB.Touch && DB.Touch.visible(); U.panel(ctx, W / 2 - 330, 104, 660, 58, 0.72);
      U.plain(ctx, touch ? 'Joystick: moverte (en profundidad y en altura al volar)  ·  SALTO dos veces = ¡VOLAR!' : 'W / S: profundidad (volando: altura)  ·  K dos veces = ¡VOLAR!, K otra vez = bajar', W / 2, 128, 14, '#ffffff', 'center', true);
      U.plain(ctx, 'G = AGARRE · H = GOLPE FUERTE · J J + K = LANZADOR · Las técnicas van a donde estaba el rival: ¡muévete para esquivarlas!', W / 2, 150, 14, '#ffd23c', 'center', true); }
    if (!(world.arena && world.arena.clash)) DB.HUD.actionBar && DB.HUD.actionBar(ctx, p);
  };
})();
