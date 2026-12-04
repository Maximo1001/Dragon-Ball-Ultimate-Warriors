/* HUD del modo 1 VS 1 (y su práctica) con el tema "scouter": placas oscuras con esquina cortada, barras finas y limpias,
   cronómetro central, rondas como rombos, contador de combo, rótulos de ronda en banda horizontal y barra de técnicas compacta.
   Jugador = acento naranja, rival = acento cian. */
(function () {
  const U = DB.UI, old = DB.HUD.drawIn; let W = 960;
  const T = () => U.THEME || { acc: '#ff6b1a', acc2: '#35d6ff', line: 'rgba(255,255,255,0.12)', text: '#f2f4f8', muted: '#9aa3b8' };
  const par = (ctx, x, y, w, h, k) => { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + w + k, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };   // paralelogramo
  const font = (ctx, size, w) => { ctx.font = `${w || 700} ${size}px ${U.FONT}`; };

  /** Placa de un luchador (en espejo para el rival). */
  const side = (ctx, f, dir, key, world) => {
    const th = T(), mine = f === world.player, acc = mine ? th.acc : th.acc2, PW = Math.min(410, W * 0.4), x = dir > 0 ? 16 : W - 16 - PW, y = 12;
    const hpK = Math.max(0, f.hp / f.stats.maxHp), prev = world[key] == null ? f.hp : world[key], trK = Math.max(0, prev / f.stats.maxHp); world[key] = prev + (f.hp - prev) * 0.05;
    ctx.save(); ctx.translate(dir > 0 ? x : x + PW, 0); if (dir < 0) ctx.scale(-1, 1);
    // placa
    U.cut(ctx, 0, y, PW, 70, 14); ctx.fillStyle = 'rgba(8,10,16,0.78)'; ctx.fill(); ctx.strokeStyle = th.line; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = acc; ctx.fillRect(0, y, PW - 14, 2);
    // retrato cuadrado
    ctx.save(); U.cut(ctx, 8, y + 8, 54, 54, 10); ctx.clip(); const rb = ctx.createLinearGradient(0, y + 8, 0, y + 62); rb.addColorStop(0, (f.character.color || '#3a4466') + 'cc'); rb.addColorStop(1, '#0a0c14'); ctx.fillStyle = rb; ctx.fillRect(8, y + 8, 54, 54);
    const ia = f.form.anims.idle, st = ia.set || f.form.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { ctx.save(); ctx.translate(35, 0); ctx.scale(dir, 1); DB.drawFrame(ctx, st, ia.frames[0], 0, y + 14 + DB.Assets.uh(fr) * 1.45, 1, { scale: 1.5 }); ctx.restore(); }
    ctx.restore(); U.cut(ctx, 8, y + 8, 54, 54, 10); ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.stroke();
    // vida
    const bx = 72, bw = PW - 92, by = y + 30, bh = 15, low = hpK < 0.3;
    par(ctx, bx, by, bw, bh, 8); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill(); ctx.save(); par(ctx, bx, by, bw, bh, 8); ctx.clip();
    ctx.fillStyle = 'rgba(255,70,50,0.85)'; ctx.fillRect(bx, by, (bw + 8) * trK, bh);
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); if (low) { g.addColorStop(0, '#ff3b2f'); g.addColorStop(1, '#ff8a5a'); } else { g.addColorStop(0, mine ? '#ffb347' : '#7fe7ff'); g.addColorStop(1, mine ? '#fff1c9' : '#e6fbff'); }
    ctx.fillStyle = g; ctx.fillRect(bx, by, (bw + 8) * hpK, bh); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, (bw + 8) * hpK, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 1; i < 10; i++) ctx.fillRect(bx + i * bw / 10 + 4, by + 3, 1, bh - 3);
    if (low && Math.floor(world.time * 5) % 2) { ctx.fillStyle = 'rgba(255,40,30,0.22)'; ctx.fillRect(bx, by, bw + 8, bh); }
    ctx.restore();
    // Ki: barra fina segmentada
    const kiK = Math.max(0, f.ki / f.stats.maxKi), ky = by + bh + 7, kw = bw * 0.72;
    for (let i = 0; i < 5; i++) { const sx = bx - 3 + i * kw / 5, sw = kw / 5 - 4, fk = Math.max(0, Math.min(1, kiK * 5 - i)); par(ctx, sx, ky, sw, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
      if (fk > 0) { ctx.save(); par(ctx, sx, ky, sw, 6, 3); ctx.clip(); ctx.fillStyle = fk >= 1 ? '#5fe1ff' : '#2a8cd0'; ctx.fillRect(sx, ky, (sw + 3) * fk, 6); ctx.restore(); } }
    ctx.restore();
    // textos (sin espejo)
    const L = dir > 0, tx = L ? x + 72 : x + PW - 72, al = L ? 'left' : 'right';
    font(ctx, 17); ctx.textAlign = al; ctx.fillStyle = th.text; ctx.fillText((f.character.name || f.name).toUpperCase(), tx, y + 24);
    const nw = ctx.measureText((f.character.name || f.name).toUpperCase()).width, fn = (f.form.name || '').replace((f.character.name || '') + ' ', '');
    if (f.formId !== f.character.defaultForm || fn !== f.form.name) { font(ctx, 11); const fw = ctx.measureText(fn.toUpperCase()).width + 12, fx = L ? tx + nw + 8 : tx - nw - 8 - fw; ctx.fillStyle = acc; ctx.fillRect(fx, y + 12, fw, 15); ctx.fillStyle = '#0a0b10'; ctx.textAlign = 'center'; ctx.fillText(fn.toUpperCase(), fx + fw / 2, y + 24); }
    font(ctx, 11, 600); ctx.textAlign = L ? 'right' : 'left'; ctx.fillStyle = '#8fdfff'; ctx.fillText(`KI ${Math.floor(f.ki)}`, L ? x + PW - 18 : x + 18, y + 61);
    const pa = f.pas; if (pa && pa.name) { font(ctx, 11, 600); ctx.textAlign = al; ctx.fillStyle = 'rgba(8,10,16,0.6)'; const pw = ctx.measureText(pa.name).width + 20; ctx.fillRect(L ? x + 8 : x + PW - 8 - pw, y + 74, pw, 17); ctx.fillStyle = '#a8ffbf'; ctx.fillText('◆ ' + pa.name, L ? x + 14 : x + PW - 14, y + 87); }
  };
  /** Contador de combo de cada lado (golpes seguidos que encaja el rival) con el daño total. */
  const combo = (ctx, world) => {
    const th = T(), cy = DB.Touch && DB.Touch.visible() ? 262 : 168;
    for (const [tgt, x, al, acc] of [[world.opp, 26, 'left', th.acc], [world.player, W - 26, 'right', th.acc2]]) {
      const c = tgt.comboTaken || 0, key = tgt === world.opp ? '_cmA' : '_cmB'; if (c >= 2) { const was = world[key]; world[key] = { c, d: tgt.comboDmg || 0, t: 1.3, pop: was && was.c !== c ? 0.15 : was ? was.pop : 0.15 }; }
      const st = world[key]; if (!st || (st.t -= 1 / 60) <= 0) continue; st.pop = Math.max(0, (st.pop || 0) - 1 / 60);
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); const s = 1 + st.pop * 2.2, sgn = al === 'left' ? 1 : -1;
      ctx.translate(x, cy); ctx.scale(s, s); font(ctx, 54); ctx.textAlign = al; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(String(st.c), 2, 3); ctx.fillStyle = '#ffffff'; ctx.fillText(String(st.c), 0, 0);
      const nw = ctx.measureText(String(st.c)).width; font(ctx, 20); ctx.fillStyle = acc; ctx.fillText('HITS', sgn * (nw + 8), 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); ctx.fillStyle = acc; ctx.fillRect(al === 'left' ? x : x - 120, cy + 10, 120, 2); font(ctx, 13, 600); ctx.textAlign = al; ctx.fillStyle = '#e8ecf4'; ctx.fillText(`${Math.round(st.d)} DAÑO`, x, cy + 28); ctx.restore(); }
  };
  /** Cronómetro y rondas. */
  const clock = (ctx, world) => {
    const th = T(), v = world.v, cx = W / 2; U.cut(ctx, cx - 38, 12, 76, 56, 12); ctx.fillStyle = 'rgba(8,10,16,0.85)'; ctx.fill(); ctx.strokeStyle = th.line; ctx.stroke(); ctx.fillStyle = th.acc; ctx.fillRect(cx - 38, 12, 62, 2);
    const inf = !!world.practice, tm = inf ? '∞' : String(Math.max(0, Math.ceil(v.timer))); font(ctx, inf ? 36 : 34); ctx.textAlign = 'center'; ctx.fillStyle = !inf && v.timer < 10 && Math.floor(world.time * 4) % 2 ? '#ff5a4a' : '#ffffff'; ctx.fillText(tm, cx, 54);
    if (inf) return; for (let i = 0; i < 2; i++) for (const [s, won, col] of [[-1, i < v.wins[0], th.acc], [1, i < v.wins[1], th.acc2]]) { const px = cx + s * (52 + i * 16), py = 30; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4); ctx.fillStyle = won ? col : 'rgba(255,255,255,0.12)'; ctx.fillRect(-5, -5, 10, 10); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1; ctx.strokeRect(-5, -5, 10, 10); ctx.restore(); }
  };
  /** Rótulo central (ROUND / FIGHT / K.O.) en una banda horizontal que se abre. */
  const banner = (ctx, world) => {
    const v = world.v; if (!v.text) return; const th = T(), k = Math.min(1, v.t * 5), ko = v.text === 'K.O.', y = 250, h = 86 * k;
    ctx.save(); ctx.fillStyle = 'rgba(6,7,12,0.72)'; ctx.fillRect(0, y - h / 2, W, h); ctx.fillStyle = ko ? '#ff3b2f' : th.acc; ctx.fillRect(0, y - h / 2, W, 2); ctx.fillRect(0, y + h / 2 - 2, W, 2);
    const sc = 1 + (1 - k) * 0.5; ctx.translate(W / 2, y + 22); ctx.scale(sc, sc); ctx.globalAlpha = k; font(ctx, v.text.length > 8 ? 52 : 70); ctx.textAlign = 'center'; if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(v.text, 3, 4); ctx.fillStyle = ko ? '#ff5a3a' : '#ffffff'; ctx.fillText(v.text, 0, 0); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
  };
  /** Barra de técnicas compacta (solo con teclado): U I O ESPACIO y transformación, con el Ki necesario como barra de carga. */
  const skills = (ctx, p) => {
    if (DB.Touch && DB.Touch.visible()) return; const th = T(), list = [];
    for (const [k, slot] of [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESP', 'ultimate']]) { const s = p.skillFor(slot); if (s) list.push([k, s.name, s.cost, p.skillAvailable(s)]); }
    const nf = p.form.next; if (nf || p.canRevert) list.push(['E', nf ? 'TRANSFORMAR' : 'VOLVER A BASE', nf ? p.character.forms[nf].cost || 0 : 0, true]);
    const w = 150, gap = 6, x0 = (W - list.length * (w + gap) + gap) / 2, y = DB.Config.VIEW_H - 40;
    list.forEach(([k, name, cost, av], i) => { const x = x0 + i * (w + gap), ok = av && p.ki >= cost, kk = cost ? Math.min(1, p.ki / cost) : 1;
      ctx.globalAlpha = ok ? 1 : 0.55; U.cut(ctx, x, y, w, 30, 8); ctx.fillStyle = 'rgba(8,10,16,0.82)'; ctx.fill(); ctx.strokeStyle = ok ? 'rgba(255,107,26,0.6)' : th.line; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = ok ? th.acc2 : 'rgba(95,225,255,0.45)'; ctx.fillRect(x + 4, y + 26, (w - 8) * kk, 2);
      font(ctx, 11, 700); const kw = Math.max(20, ctx.measureText(k).width + 10); ctx.fillStyle = ok ? th.acc : '#3a3f4f'; ctx.fillRect(x + 5, y + 5, kw, 18); ctx.fillStyle = ok ? '#0a0b10' : '#c8ccd6'; ctx.textAlign = 'center'; ctx.fillText(k, x + 5 + kw / 2, y + 18);
      let fs = 12; font(ctx, fs, 600); while (fs > 9 && ctx.measureText(name).width > w - kw - 46) { fs--; font(ctx, fs, 600); } ctx.textAlign = 'left'; ctx.fillStyle = '#eef1f6'; ctx.fillText(name, x + kw + 11, y + 18);
      if (cost) { font(ctx, 11, 600); ctx.textAlign = 'right'; ctx.fillStyle = '#8fdfff'; ctx.fillText(String(cost), x + w - 8, y + 18); } ctx.globalAlpha = 1; });
  };
  /** Panel del MODO PRÁCTICA: comportamiento del muñeco, Ki infinito, reinicio y combo actual / récord. */
  const practice = (ctx, world) => {
    const th = T(), P = world.practice, pw = 560, x0 = W / 2 - pw / 2, y0 = 100, rects = []; U.cut(ctx, x0, y0, pw, 58, 10); ctx.fillStyle = 'rgba(8,10,16,0.78)'; ctx.fill(); ctx.strokeStyle = th.line; ctx.lineWidth = 1; ctx.stroke();
    const chip = (r, label, on, col) => { U.cut(ctx, r.x, r.y, r.w, r.h, 5); ctx.fillStyle = on ? col : 'rgba(255,255,255,0.07)'; ctx.fill(); font(ctx, 11, on ? 700 : 600); ctx.textAlign = 'center'; ctx.fillStyle = on ? '#0a0b10' : '#dfe4ee'; ctx.fillText(label, r.x + r.w / 2, r.y + 14); };
    font(ctx, 10, 700); ctx.textAlign = 'left'; ctx.fillStyle = th.muted; ctx.fillText('MUÑECO', x0 + 12, y0 + 21);
    [['quieto', 'QUIETO'], ['bloquea', 'BLOQUEA'], ['salta', 'SALTA'], ['vuela', 'VUELA'], ['cpu', 'CPU']].forEach(([d, n], i) => { const r = { x: x0 + 62 + i * 70, y: y0 + 8, w: 64, h: 20, d }; rects.push(r); chip(r, `${i + 1} ${n}`, P.dummy === d, th.acc); });
    const rk = { x: x0 + 420, y: y0 + 8, w: 62, h: 20, ki: true }, rr = { x: x0 + 488, y: y0 + 8, w: 62, h: 20, reset: true }; rects.push(rk, rr); chip(rk, '0 KI ∞', P.infKi, th.acc2); chip(rr, 'R RESET', false);
    font(ctx, 12, 600); ctx.textAlign = 'center'; ctx.fillStyle = '#e8ecf4'; ctx.fillText(`COMBO  ${P.curHits || 0} golpes · ${Math.round(P.curDmg || 0)} daño`, W / 2 - 120, y0 + 47); ctx.fillStyle = th.acc; ctx.fillText(`RÉCORD  ${P.maxHits} golpes · ${Math.round(P.maxDmg)} daño`, W / 2 + 130, y0 + 47);
    world.practiceRects = rects.map(r => Object.assign({}, r, { x: r.x - DB.Config.OX }));
    if (!(DB.Touch && DB.Touch.visible())) { font(ctx, 11, 600); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(230,235,245,0.75)'; ctx.fillText('J J + K  lanzador  ·  G  agarre  ·  H  golpe fuerte  ·  J J + H  remate brutal  ·  L + Q  estallido', W / 2, DB.Config.VIEW_H - 50); }
  };
  DB.HUD.plate = (ctx, f, dir, key, world) => { W = DB.Config.VIEW_W; side(ctx, f, dir, key, world); };   // también la usan los modos de campaña
  DB.HUD.skillBar = (ctx, p) => { W = DB.Config.VIEW_W; skills(ctx, p); };
  DB.HUD.drawIn = function (ctx, world) {
    if (world.mode !== 'versus') return old.call(this, ctx, world); W = DB.Config.VIEW_W;
    const v = world.v, p = world.player, o = world.opp;
    side(ctx, p, 1, '_hudHp', world); side(ctx, o, -1, '_hudHp2', world); clock(ctx, world); combo(ctx, world);
    if (world.practice) { practice(ctx, world); if (world.arena) world.arena.drawUI(ctx); skills(ctx, p); return; }
    banner(ctx, world);
    if (world.arena) world.arena.drawUI(ctx);
    if (v.phase === 'intro' && v.round === 1) { const touch = DB.Touch && DB.Touch.visible(), th = T(); U.cut(ctx, W / 2 - 330, 96, 660, 54, 10); ctx.fillStyle = 'rgba(8,10,16,0.8)'; ctx.fill(); ctx.fillStyle = th.acc; ctx.fillRect(W / 2 - 330, 96, 3, 54);
      font(ctx, 13, 600); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(touch ? 'Joystick: moverte (en profundidad y en altura al volar)  ·  SALTO dos veces = ¡VOLAR!' : 'W / S: profundidad (volando: altura)  ·  K dos veces = ¡VOLAR!  ·  K otra vez = bajar', W / 2, 118);
      ctx.fillStyle = th.acc; ctx.fillText('G agarre  ·  H golpe fuerte  ·  J J + K lanzador  ·  las técnicas van a donde estaba el rival', W / 2, 139); }
    if (!(world.arena && world.arena.clash)) skills(ctx, p);
  };
})();
