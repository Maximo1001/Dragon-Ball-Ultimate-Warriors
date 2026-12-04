/* HUD del modo 1 VS 1 (y su práctica) con el tema "scouter": placas oscuras con esquina cortada, barras finas y limpias,
   cronómetro central, rondas como rombos, contador de combo, rótulos de ronda en banda horizontal y barra de técnicas compacta.
   Jugador = azul, rival = rojo. */
(function () {
  const U = DB.UI, old = DB.HUD.drawIn; let W = 960;
  const T = () => U.THEME || { acc: '#3fa9ff', acc2: '#35d6ff', line: 'rgba(255,255,255,0.12)', text: '#f2f4f8', muted: '#9aa3b8' };
  const par = (ctx, x, y, w, h, k) => { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + w + k, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };   // paralelogramo
  const font = (ctx, size, w) => { ctx.font = `${w || 700} ${size}px ${U.FONT}`; };

  const P1 = '#3fa9ff', P2 = '#ff4d5e';
  const hexPath = (ctx, x, y, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); };
  const rr = (ctx, x, y, w, h, r) => { r = Math.min(r, h / 2, w / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const shadowText = (ctx, t, x, y, col) => { ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillText(t, x + 1, y + 2); ctx.fillStyle = col; ctx.fillText(t, x, y); };
  /** Placa de luchador: retrato circular con doble anillo, cápsula de vida con brillo y estela de daño, cápsula de Ki continua con
      marcas cada 25 de Ki (las técnicas cuestan Ki en esas mismas unidades), nombre, forma y pasiva con sombra. Fondo difuminado. */
  const side = (ctx, f, dir, key, world) => {
    const mine = f === world.player, acc = mine ? P1 : P2, cx = W / 2, X = v => dir > 0 ? v : W - v;
    const hpK = Math.max(0, f.hp / f.stats.maxHp), prev = world[key] == null ? f.hp : world[key], trK = Math.max(0, prev / f.stats.maxHp); world[key] = prev + (f.hp - prev) * 0.05; const low = hpK < 0.3;
    const bx = 92, bEnd = Math.max(bx + 200, cx - 70), bw = bEnd - bx, by = 22, bh = 18, spark = f.sparkT > 0;
    ctx.save(); if (dir < 0) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    const bg = ctx.createLinearGradient(0, 0, bEnd + 20, 0); bg.addColorStop(0, 'rgba(4,6,12,0.78)'); bg.addColorStop(0.7, 'rgba(4,6,12,0.45)'); bg.addColorStop(1, 'rgba(4,6,12,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, bEnd + 20, 108);
    // vida
    rr(ctx, bx - 3, by - 3, bw + 6, bh + 6, 12); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,0.22)`; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); rr(ctx, bx, by, bw, bh, 9); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#ff3346'; ctx.fillRect(bx, by, bw * trK, bh);
    const g = ctx.createLinearGradient(0, by, 0, by + bh); if (low) { g.addColorStop(0, '#ffb0b0'); g.addColorStop(1, '#e0203a'); } else { g.addColorStop(0, '#fffbe8'); g.addColorStop(0.45, '#ffe45c'); g.addColorStop(1, '#f0b020'); }
    ctx.fillStyle = g; ctx.fillRect(bx, by, bw * hpK, bh); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx + 4, by + 3, Math.max(0, bw * hpK - 8), 2.5);
    if (low && Math.floor(world.time * 5) % 2) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(bx, by, bw, bh); }
    ctx.restore();
    // Ki: cápsula continua + marcas cada 25
    const kiK = Math.max(0, f.ki / f.stats.maxKi), ky = by + bh + 9, kw = bw * 0.6, kh = 9;
    rr(ctx, bx - 2, ky - 2, kw + 4, kh + 4, 7); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fill();
    ctx.save(); rr(ctx, bx, ky, kw, kh, 5); ctx.clip(); const kg = ctx.createLinearGradient(0, ky, 0, ky + kh); kg.addColorStop(0, spark ? '#fff6c0' : '#d6f8ff'); kg.addColorStop(1, spark ? '#ffbb10' : '#1aa8ff'); ctx.fillStyle = kg; ctx.fillRect(bx, ky, kw * kiK, kh);
    if (spark) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,230,120,${0.3 + 0.2 * Math.sin(world.time * 12)})`; ctx.fillRect(bx, ky, kw, kh); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; for (let v = 25; v < f.stats.maxKi; v += 25) ctx.fillRect(bx + kw * v / f.stats.maxKi, ky, 1.5, kh);
    ctx.restore(); ctx.restore();
    // retrato circular
    const px = X(48), py = 46, R = 36; ctx.save(); ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.clip(); const rb = ctx.createRadialGradient(px, py - 12, 4, px, py, R + 6); rb.addColorStop(0, f.character.color || '#3a4466'); rb.addColorStop(1, '#05070d'); ctx.fillStyle = rb; ctx.fillRect(px - R, py - R, 2 * R, 2 * R);
    const ia = f.form.anims.idle, st = ia.set || f.form.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { const sc = Math.min(2.4, 70 / DB.Assets.uh(fr)); ctx.save(); ctx.translate(px, 0); ctx.scale(dir, 1); DB.drawFrame(ctx, st, ia.frames[0], 0, py + 8 + DB.Assets.uh(fr) * sc * 0.55, 1, { scale: sc }); ctx.restore(); }
    ctx.restore(); ctx.strokeStyle = spark ? '#ffd23c' : acc; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, R + 4, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(px, py, R + 4, dir > 0 ? -0.5 : Math.PI - 0.3, dir > 0 ? 0.3 : Math.PI + 0.5); ctx.stroke(); ctx.lineCap = 'butt';
    // textos
    const L = dir > 0, al = L ? 'left' : 'right', name = (f.character.name || f.name).toUpperCase(), nx = L ? bx + 4 : W - bx - 4;
    font(ctx, 12, 800); ctx.textAlign = al; const kx = L ? bx + kw + 10 : W - (bx + kw + 10); shadowText(ctx, spark ? 'SPARKING!' : `KI ${Math.floor(f.ki)}`, kx, ky + 9, spark ? '#ffd23c' : '#9fe6ff');
    font(ctx, 16, 800); ctx.textAlign = al; if ('letterSpacing' in ctx) ctx.letterSpacing = '1px'; shadowText(ctx, name, nx, 80, '#ffffff'); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const nw = ctx.measureText(name).width + 6, fn = (f.form.name || '').replace((f.character.name || '') + ' ', '');
    if (fn && fn !== f.form.name || f.formId !== f.character.defaultForm) { font(ctx, 10, 800); const fw = ctx.measureText(fn.toUpperCase()).width + 14, fx = L ? nx + nw + 4 : nx - nw - 4 - fw; rr(ctx, fx, 68, fw, 15, 7.5); ctx.fillStyle = acc; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(fn.toUpperCase(), fx + fw / 2, 79.5); }
    const pa = f.pas; if (pa && pa.name) { font(ctx, 10, 700); ctx.textAlign = al; shadowText(ctx, '◆ ' + pa.name, nx, 97, 'rgba(190,255,205,0.95)'); }
  };
  /** Contador de combo de cada lado (golpes seguidos que encaja el rival) con el daño total. */
  const combo = (ctx, world) => {
    const th = T(), cy = DB.Touch && DB.Touch.visible() ? 262 : 178;
    for (const [tgt, x, al, acc] of [[world.opp, 26, 'left', P1], [world.player, W - 26, 'right', P2]]) {
      const c = tgt.comboTaken || 0, key = tgt === world.opp ? '_cmA' : '_cmB'; if (c >= 2) { const was = world[key]; world[key] = { c, d: tgt.comboDmg || 0, t: 1.3, pop: was && was.c !== c ? 0.15 : was ? was.pop : 0.15 }; }
      const st = world[key]; if (!st || (st.t -= 1 / 60) <= 0) continue; st.pop = Math.max(0, (st.pop || 0) - 1 / 60);
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); const s = 1 + st.pop * 2.2, sgn = al === 'left' ? 1 : -1;
      ctx.translate(x, cy); ctx.scale(s, s); font(ctx, 54); ctx.textAlign = al; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(String(st.c), 2, 3); ctx.fillStyle = '#ffffff'; ctx.fillText(String(st.c), 0, 0);
      const nw = ctx.measureText(String(st.c)).width; font(ctx, 20); ctx.fillStyle = acc; ctx.fillText('HITS', sgn * (nw + 8), 0); ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); ctx.fillStyle = acc; ctx.fillRect(al === 'left' ? x : x - 120, cy + 10, 120, 2); font(ctx, 13, 600); ctx.textAlign = al; ctx.fillStyle = '#e8ecf4'; ctx.fillText(`${Math.round(st.d)} DAÑO`, x, cy + 28); ctx.restore(); }
  };
  /** Cronómetro y rondas. */
  const clock = (ctx, world) => {
    const v = world.v, cx = W / 2, cy = 40; const g = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy, 34); g.addColorStop(0, 'rgba(30,36,52,0.95)'); g.addColorStop(1, 'rgba(4,6,12,0.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke(); const inf = !!world.practice;
    if (!inf) { const k = Math.max(0, v.timer / 99); ctx.strokeStyle = v.timer < 10 ? '#ff4d5e' : '#7fd0ff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, 37, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke(); ctx.lineCap = 'butt'; }
    const tm = inf ? '∞' : String(Math.max(0, Math.ceil(v.timer))); font(ctx, inf ? 32 : 30, 800); ctx.textAlign = 'center'; ctx.fillStyle = !inf && v.timer < 10 && Math.floor(world.time * 4) % 2 ? '#ff4d5e' : '#ffffff'; ctx.fillText(tm, cx, cy + 11);
    if (inf) return; for (let i = 0; i < 2; i++) for (const [sg, won, col] of [[-1, i < v.wins[0], P1], [1, i < v.wins[1], P2]]) { const px = cx + sg * (14 + i * 16), py = 90; ctx.fillStyle = won ? col : 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2; ctx.stroke(); }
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
    if (DB.Touch && DB.Touch.visible()) return; const th = T(), list = [], ck = (p.pas.costMul || 1) * (p.sparkT > 0 ? 0.5 : 1);
    for (const [k, slot] of [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESP', 'ultimate']]) { const s = p.skillFor(slot); if (s) list.push([k, s.name, Math.round(s.cost * ck), p.skillAvailable(s)]); }
    const nf = p.form.next; if (nf || p.canRevert) list.push(['E', nf ? 'TRANSFORMAR' : 'VOLVER A BASE', nf ? p.character.forms[nf].cost || 0 : 0, true]);
    const w = 150, gap = 6, x0 = (W - list.length * (w + gap) + gap) / 2, y = DB.Config.VIEW_H - 40;
    list.forEach(([k, name, cost, av], i) => { const x = x0 + i * (w + gap), ok = av && p.ki >= cost, kk = cost ? Math.min(1, p.ki / cost) : 1;
      ctx.globalAlpha = ok ? 1 : 0.55; rr(ctx, x, y, w, 30, 15); ctx.fillStyle = 'rgba(8,10,16,0.82)'; ctx.fill(); ctx.strokeStyle = ok ? 'rgba(63,169,255,0.6)' : th.line; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = ok ? '#5fd6ff' : 'rgba(95,225,255,0.4)'; ctx.fillRect(x + 14, y + 26, (w - 28) * kk, 2);
      font(ctx, 11, 700); const kw = Math.max(20, ctx.measureText(k).width + 10); rr(ctx, x + 6, y + 5, kw, 20, 10); ctx.fillStyle = ok ? P1 : '#3a3f4f'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(k, x + 6 + kw / 2, y + 19);
      let fs = 12; font(ctx, fs, 600); while (fs > 9 && ctx.measureText(name).width > w - kw - 46) { fs--; font(ctx, fs, 600); } ctx.textAlign = 'left'; ctx.fillStyle = '#eef1f6'; ctx.fillText(name, x + kw + 12, y + 19);
      if (cost) { font(ctx, 10, 700); ctx.textAlign = 'right'; ctx.fillStyle = '#8fdfff'; ctx.fillText(cost + ' KI', x + w - 12, y + 18); } ctx.globalAlpha = 1; });
  };
  /** Panel del MODO PRÁCTICA: comportamiento del muñeco, Ki infinito, reinicio y combo actual / récord. */
  const practice = (ctx, world) => {
    const th = T(), P = world.practice, pw = 560, x0 = W / 2 - pw / 2, y0 = 112, rects = []; rr(ctx, x0, y0, pw, 58, 16); ctx.fillStyle = 'rgba(8,10,16,0.78)'; ctx.fill(); ctx.strokeStyle = th.line; ctx.lineWidth = 1; ctx.stroke();
    const chip = (r, label, on, col) => { rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fillStyle = on ? col : 'rgba(255,255,255,0.07)'; ctx.fill(); font(ctx, 11, on ? 700 : 600); ctx.textAlign = 'center'; ctx.fillStyle = on ? '#0a0b10' : '#dfe4ee'; ctx.fillText(label, r.x + r.w / 2, r.y + 14); };
    font(ctx, 10, 700); ctx.textAlign = 'left'; ctx.fillStyle = th.muted; ctx.fillText('MUÑECO', x0 + 12, y0 + 21);
    [['quieto', 'QUIETO'], ['bloquea', 'BLOQUEA'], ['salta', 'SALTA'], ['vuela', 'VUELA'], ['cpu', 'CPU']].forEach(([d, n], i) => { const r = { x: x0 + 62 + i * 70, y: y0 + 8, w: 64, h: 20, d }; rects.push(r); chip(r, `${i + 1} ${n}`, P.dummy === d, th.acc); });
    const rk = { x: x0 + 420, y: y0 + 8, w: 62, h: 20, ki: true }, rres = { x: x0 + 488, y: y0 + 8, w: 62, h: 20, reset: true }; rects.push(rk, rres); chip(rk, '0 KI ∞', P.infKi, th.acc2); chip(rres, 'R RESET', false);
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
    if (v.phase === 'intro' && v.round === 1) { const touch = DB.Touch && DB.Touch.visible(), th = T(); rr(ctx, W / 2 - 330, 112, 660, 54, 18); ctx.fillStyle = 'rgba(8,10,16,0.8)'; ctx.fill();
      font(ctx, 13, 600); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(touch ? 'Joystick: moverte (en profundidad y en altura al volar)  ·  SALTO dos veces = ¡VOLAR!' : 'W / S: profundidad (volando: altura)  ·  K dos veces = ¡VOLAR!  ·  K otra vez = bajar', W / 2, 134);
      ctx.fillStyle = '#7fd0ff'; ctx.fillText('G agarre  ·  H golpe fuerte  ·  J J + K lanzador  ·  las técnicas van a donde estaba el rival', W / 2, 155); }
    if (!(world.arena && world.arena.clash)) skills(ctx, p);
  };
})();
