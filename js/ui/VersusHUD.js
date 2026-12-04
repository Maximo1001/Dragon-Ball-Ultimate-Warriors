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
  /** Placa de un luchador al estilo de los juegos de lucha modernos: retrato hexagonal, barra de vida larga e inclinada que llega al cronómetro,
      Ki en 5 segmentos con su nivel, nombre con la forma y la pasiva. En espejo para el rival. */
  const side = (ctx, f, dir, key, world) => {
    const mine = f === world.player, acc = mine ? P1 : P2, cx = W / 2, x0 = dir > 0 ? 0 : W, X = v => dir > 0 ? v : W - v;
    const hpK = Math.max(0, f.hp / f.stats.maxHp), prev = world[key] == null ? f.hp : world[key], trK = Math.max(0, prev / f.stats.maxHp); world[key] = prev + (f.hp - prev) * 0.05; const low = hpK < 0.3;
    const bx = 96, bEnd = Math.max(bx + 200, cx - 62), bw = bEnd - bx, by = 20, bh = 22, spark = f.sparkT > 0;
    ctx.save(); ctx.translate(x0, 0); if (dir < 0) ctx.scale(-1, 1);
    // fondo de la placa
    const bgG = ctx.createLinearGradient(0, 0, bEnd, 0); bgG.addColorStop(0, 'rgba(6,8,14,0.85)'); bgG.addColorStop(1, 'rgba(6,8,14,0.55)'); ctx.fillStyle = bgG; par(ctx, 0, 8, bEnd + 14, 58, -14); ctx.fill(); const ig = ctx.createLinearGradient(0, 0, bEnd * 0.7, 0); ig.addColorStop(0, 'rgba(6,8,14,0.85)'); ig.addColorStop(1, 'rgba(6,8,14,0)'); ctx.fillStyle = ig; ctx.fillRect(0, 66, bEnd * 0.7, 40); ctx.fillStyle = acc; ctx.fillRect(0, 66, bEnd * 0.5, 2);
    // vida
    par(ctx, bx, by, bw, bh, 12); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill(); ctx.save(); par(ctx, bx, by, bw, bh, 12); ctx.clip();
    ctx.fillStyle = '#ff2a3a'; ctx.fillRect(bx, by, (bw + 12) * trK, bh);
    const g = ctx.createLinearGradient(0, by, 0, by + bh); if (low) { g.addColorStop(0, '#ff9a9a'); g.addColorStop(1, '#e02030'); } else { g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffe14a'); g.addColorStop(1, '#e0a800'); }
    ctx.fillStyle = g; ctx.fillRect(bx, by, (bw + 12) * hpK, bh); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(bx, by + 2, (bw + 12) * hpK, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; for (let i = 1; i < 10; i++) ctx.fillRect(bx + i * bw / 10 + 6, by, 1.5, bh);
    if (low && Math.floor(world.time * 5) % 2) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(bx, by, bw + 12, bh); }
    ctx.restore(); par(ctx, bx, by, bw, bh, 12); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
    // Ki: 5 segmentos + nivel
    const kiK = Math.max(0, f.ki / f.stats.maxKi), ky = by + bh + 6, kw = bw * 0.62, lvl = Math.floor(kiK * 5 + 1e-6);
    for (let i = 0; i < 5; i++) { const sx = bx - 6 + i * kw / 5, sw = kw / 5 - 5, fk = Math.max(0, Math.min(1, kiK * 5 - i)); par(ctx, sx, ky, sw, 9, 5); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill();
      if (fk > 0) { ctx.save(); par(ctx, sx, ky, sw, 9, 5); ctx.clip(); const kg = ctx.createLinearGradient(0, ky, 0, ky + 9); kg.addColorStop(0, spark ? '#fff6c0' : '#c8f6ff'); kg.addColorStop(1, spark ? '#ffc21a' : (fk >= 1 ? '#1fb6ff' : '#1a6aa8')); ctx.fillStyle = kg; ctx.fillRect(sx, ky, (sw + 5) * fk, 9); ctx.restore(); } }
    ctx.restore();
    // retrato hexagonal
    const px = X(50), py = 42; ctx.save(); hexPath(ctx, px, py, 38); ctx.clip(); const rb = ctx.createRadialGradient(px, py - 10, 4, px, py, 44); rb.addColorStop(0, (f.character.color || '#3a4466')); rb.addColorStop(1, '#070910'); ctx.fillStyle = rb; ctx.fillRect(px - 40, py - 40, 80, 80);
    const ia = f.form.anims.idle, st = ia.set || f.form.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { const sc = Math.min(2.4, 70 / DB.Assets.uh(fr)); ctx.save(); ctx.translate(px, 0); ctx.scale(dir, 1); DB.drawFrame(ctx, st, ia.frames[0], 0, py + 8 + DB.Assets.uh(fr) * sc * 0.55, 1, { scale: sc }); ctx.restore(); }
    ctx.restore(); hexPath(ctx, px, py, 38); ctx.strokeStyle = spark ? '#ffd23c' : acc; ctx.lineWidth = 3.5; ctx.stroke(); hexPath(ctx, px, py, 42); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    // textos
    const L = dir > 0, al = L ? 'left' : 'right', name = (f.character.name || f.name).toUpperCase(); font(ctx, 13, 700); ctx.textAlign = al; ctx.fillStyle = '#ffffff';
    const kiText = spark ? 'SPARKING!' : `KI ${lvl}`; const kx = L ? bx - 6 + kw + 8 : W - (bx - 6 + kw + 8); font(ctx, 12, 800); ctx.fillStyle = spark ? '#ffd23c' : '#7fdcff'; ctx.fillText(kiText, kx, ky + 9);
    font(ctx, 15, 800); ctx.fillStyle = '#ffffff'; const nx = L ? bx + 6 : W - bx - 6; if ('letterSpacing' in ctx) ctx.letterSpacing = '1px'; ctx.fillText(name, nx, 60 + 22); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const nw = ctx.measureText(name).width + 4, fn = (f.form.name || '').replace((f.character.name || '') + ' ', '');
    if (fn && fn !== f.form.name || f.formId !== f.character.defaultForm) { font(ctx, 10, 800); const fw = ctx.measureText(fn.toUpperCase()).width + 12, fx = L ? nx + nw + 6 : nx - nw - 6 - fw; ctx.fillStyle = acc; ctx.fillRect(fx, 70, fw, 15); ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(fn.toUpperCase(), fx + fw / 2, 81); }
    const pa = f.pas; if (pa && pa.name) { font(ctx, 10, 700); ctx.textAlign = al; ctx.fillStyle = 'rgba(190,255,205,0.9)'; ctx.fillText('◆ ' + pa.name, nx, 99); }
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
    const v = world.v, cx = W / 2; hexPath(ctx, cx, 40, 36); ctx.fillStyle = 'rgba(6,8,14,0.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke(); hexPath(ctx, cx, 40, 31); ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1; ctx.stroke();
    const inf = !!world.practice, tm = inf ? '∞' : String(Math.max(0, Math.ceil(v.timer))); font(ctx, inf ? 34 : 32, 800); ctx.textAlign = 'center'; ctx.fillStyle = !inf && v.timer < 10 && Math.floor(world.time * 4) % 2 ? '#ff4d5e' : '#ffffff'; ctx.fillText(tm, cx, 52);
    if (inf) return; for (let i = 0; i < 2; i++) for (const [s, won, col] of [[-1, i < v.wins[0], P1], [1, i < v.wins[1], P2]]) { const px = cx + s * (14 + i * 16), py = 88; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4); ctx.fillStyle = won ? col : 'rgba(0,0,0,0.5)'; ctx.fillRect(-5, -5, 10, 10); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(-5, -5, 10, 10); ctx.restore(); }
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
      ctx.globalAlpha = ok ? 1 : 0.55; U.cut(ctx, x, y, w, 30, 8); ctx.fillStyle = 'rgba(8,10,16,0.82)'; ctx.fill(); ctx.strokeStyle = ok ? 'rgba(63,169,255,0.6)' : th.line; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = ok ? th.acc2 : 'rgba(95,225,255,0.45)'; ctx.fillRect(x + 4, y + 26, (w - 8) * kk, 2);
      font(ctx, 11, 700); const kw = Math.max(20, ctx.measureText(k).width + 10); ctx.fillStyle = ok ? th.acc : '#3a3f4f'; ctx.fillRect(x + 5, y + 5, kw, 18); ctx.fillStyle = ok ? '#0a0b10' : '#c8ccd6'; ctx.textAlign = 'center'; ctx.fillText(k, x + 5 + kw / 2, y + 18);
      let fs = 12; font(ctx, fs, 600); while (fs > 9 && ctx.measureText(name).width > w - kw - 46) { fs--; font(ctx, fs, 600); } ctx.textAlign = 'left'; ctx.fillStyle = '#eef1f6'; ctx.fillText(name, x + kw + 11, y + 18);
      if (cost) { font(ctx, 11, 600); ctx.textAlign = 'right'; ctx.fillStyle = '#8fdfff'; ctx.fillText(String(cost), x + w - 8, y + 18); } ctx.globalAlpha = 1; });
  };
  /** Panel del MODO PRÁCTICA: comportamiento del muñeco, Ki infinito, reinicio y combo actual / récord. */
  const practice = (ctx, world) => {
    const th = T(), P = world.practice, pw = 560, x0 = W / 2 - pw / 2, y0 = 112, rects = []; U.cut(ctx, x0, y0, pw, 58, 10); ctx.fillStyle = 'rgba(8,10,16,0.78)'; ctx.fill(); ctx.strokeStyle = th.line; ctx.lineWidth = 1; ctx.stroke();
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
