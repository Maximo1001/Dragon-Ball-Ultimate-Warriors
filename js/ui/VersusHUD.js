/* HUD del modo 1 VS 1 (y su práctica), inspirado en Sparking Zero / Budokai Tenkaichi 3: formas en ángulo con las esquinas
   suavizadas (ni cuadrado ni todo redondo), retrato en marco inclinado, vida larga con estela de daño y marcas, Ki en BARRAS
   numeradas (cada barra = 25 de Ki, el número grande indica las barras llenas), placa de nombre con la forma en una etiqueta
   del color de su aura, cronómetro hexagonal, rondas en rombos y rótulos de ronda en una banda diagonal.
   Jugador = azul, rival = rojo. La placa (DB.HUD.plate) y la barra de técnicas (DB.HUD.skillBar) también las usan los demás modos. */
(function () {
  const U = DB.UI, old = DB.HUD.drawIn; let W = 960;
  const T = () => U.THEME || { acc: '#3fa9ff', acc2: '#ffd23c', line: 'rgba(255,255,255,0.12)', text: '#f2f4f8', muted: '#9aa3b8' };
  const font = (ctx, size, w, it) => { ctx.font = `${it === false ? '' : 'italic '}${w || 700} ${size}px ${U.FONT}`; };
  const P1 = '#3fa9ff', P2 = '#ff4d5e';
  /** Paralelogramo con las esquinas suavizadas (r). sk > 0: inclinado hacia la derecha. */
  const slant = (ctx, x, y, w, h, sk, r) => { r = r == null ? 3 : r; const p = [[x + sk, y], [x + w, y], [x + w - sk, y + h], [x, y + h]]; ctx.beginPath(); ctx.moveTo((p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2);
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; ctx.arcTo(a[0], a[1], b[0], b[1], r); } ctx.closePath(); };
  U.slant = slant;
  const hexPath = (ctx, x, y, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92); } ctx.closePath(); };
  /** Bola de dragón: n estrellas (0 = apagada, gris). col: color del borde del jugador. */
  const dball = (ctx, x, y, r, n, col) => {
    ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 6.283); ctx.fillStyle = '#05070d'; ctx.fill(); if (n) { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); if (n) { g.addColorStop(0, '#fff3c4'); g.addColorStop(0.35, '#ffb020'); g.addColorStop(1, '#d9640a'); } else { g.addColorStop(0, '#6a6f80'); g.addColorStop(1, '#262a36'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    const star = (sx, sy, sr) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? sr * 0.45 : sr; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = n ? '#e0251b' : '#3a3f4f'; if (n <= 1) star(x, y + 0.5, r * 0.42); else { star(x - r * 0.32, y + 0.5, r * 0.32); star(x + r * 0.32, y + 0.5, r * 0.32); }
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.45, r * 0.28, r * 0.16, -0.5, 0, 6.283); ctx.fill();
  };
  const shadowText = (ctx, t, x, y, col) => { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(t, x + 1.5, y + 2); ctx.fillStyle = col; ctx.fillText(t, x, y); };
  const outlined = (ctx, t, x, y, col, lw) => { ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,6,14,0.95)'; ctx.lineWidth = lw || 4; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); };

  /** Placa de luchador. */
  const side = (ctx, f, dir, key, world) => {
    const mine = f === world.player, acc = mine ? P1 : P2, cx = W / 2, X = v => dir > 0 ? v : W - v, L = dir > 0, al = L ? 'left' : 'right', t = world.time || 0;
    const hpK = Math.max(0, f.hp / f.stats.maxHp), prev = world[key] == null ? f.hp : world[key], trK = Math.max(0, prev / f.stats.maxHp); world[key] = prev + (f.hp - prev) * 0.05; const low = hpK < 0.3;
    const bx = 108, bEnd = Math.max(bx + 220, cx - 62), bw = bEnd - bx, by = 16, bh = 22, spark = f.sparkT > 0, aura = (f.form && f.form.aura && f.form.aura.color) || (f.auraColor) || '120,190,255';
    ctx.save(); if (!L) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    // fondo: placa diagonal que se desvanece hacia el centro + línea de acento
    const bg = ctx.createLinearGradient(0, 0, bEnd + 40, 0); bg.addColorStop(0, 'rgba(4,6,14,0.86)'); bg.addColorStop(0.75, 'rgba(4,6,14,0.5)'); bg.addColorStop(1, 'rgba(4,6,14,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bEnd + 40, 0); ctx.lineTo(bEnd - 10, 108); ctx.lineTo(0, 108); ctx.closePath(); ctx.fill();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(0, 106); ctx.lineTo(bEnd - 90, 106); ctx.lineTo(bEnd - 96, 109); ctx.lineTo(0, 109); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,255,255,${0.18 - i * 0.05})`; slant(ctx, bEnd - 60 + i * 12, 4, 6, 8, 3, 1); ctx.fill(); }   // marcas "///"
    // ---- VIDA
    slant(ctx, bx - 4, by - 4, bw + 8, bh + 8, 13, 4); ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fill(); ctx.strokeStyle = '#05070d'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();   // contorno de tinta + filo blanco (manga)
    ctx.save(); slant(ctx, bx, by, bw, bh, 11, 2); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#ff2e48'; ctx.fillRect(bx, by, bw * trK, bh);
    const g = ctx.createLinearGradient(0, by, 0, by + bh); if (low) { g.addColorStop(0, '#ffc0c0'); g.addColorStop(0.5, '#ff4a5c'); g.addColorStop(1, '#b0102a'); } else { g.addColorStop(0, '#fcffd8'); g.addColorStop(0.42, '#e8f55a'); g.addColorStop(1, '#5fcf3a'); }
    ctx.fillStyle = g; ctx.fillRect(bx, by, bw * hpK, bh); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(bx, by + 3, bw * hpK, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; for (let i = 1; i < 10; i++) { const x = bx + bw * i / 10; ctx.beginPath(); ctx.moveTo(x + 11, by); ctx.lineTo(x + 13, by); ctx.lineTo(x + 2, by + bh); ctx.lineTo(x, by + bh); ctx.fill(); }   // marcas cada 10 %
    if (hpK > 0) { const ex = bx + bw * hpK; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(ex + 9, by); ctx.lineTo(ex + 12, by); ctx.lineTo(ex + 1, by + bh); ctx.lineTo(ex - 2, by + bh); ctx.fill(); }   // filo brillante
    if (low && Math.floor(t * 5) % 2) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(bx, by, bw, bh); }
    ctx.restore();
    // ---- KI en barras numeradas
    const seg = 25, n = Math.max(1, Math.round(f.stats.maxKi / seg)), ky = by + bh + 9, kh = 13, dx = bx - 8, dw = 36, cw = Math.min(54, (bw * 0.66 - dw - 6) / n), cg = 4, full = Math.floor(f.ki / seg + 1e-6);
    slant(ctx, dx, ky - 3, dw, kh + 14, 8, 3); const dg = ctx.createLinearGradient(0, ky - 3, 0, ky + kh + 11); dg.addColorStop(0, spark ? '#fff2a0' : '#8fe0ff'); dg.addColorStop(1, spark ? '#e0a010' : '#1670e0'); ctx.fillStyle = dg; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (let i = 0; i < n; i++) { const x = dx + dw + 6 + i * (cw + cg), k = Math.max(0, Math.min(1, (f.ki - i * seg) / seg));
      slant(ctx, x, ky, cw, kh, 6, 2); ctx.strokeStyle = '#05070d'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fill();
      if (k > 0) { ctx.save(); slant(ctx, x, ky, cw, kh, 6, 2); ctx.clip(); const kg = ctx.createLinearGradient(0, ky, 0, ky + kh);
        if (spark) { kg.addColorStop(0, '#fffbd0'); kg.addColorStop(1, '#ffb31a'); } else if (k >= 1) { kg.addColorStop(0, '#e8fcff'); kg.addColorStop(0.5, '#5fd0ff'); kg.addColorStop(1, '#1a74ff'); } else { kg.addColorStop(0, 'rgba(160,220,255,0.85)'); kg.addColorStop(1, 'rgba(40,110,220,0.85)'); }
        ctx.fillStyle = kg; ctx.fillRect(x, ky, cw * k, kh); if (k >= 1) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(150,220,255,${0.15 + 0.12 * Math.sin(t * 6 + i)})`; ctx.fillRect(x, ky, cw, kh); } ctx.restore(); }
      slant(ctx, x, ky, cw, kh, 6, 2); ctx.strokeStyle = k >= 1 ? 'rgba(220,245,255,0.9)' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke(); }
    // ---- RETRATO en marco inclinado
    const px = 12, py = 8, pw = 88, ph = 82, psk = 14;
    ctx.save(); slant(ctx, px, py, pw, ph, psk, 5); ctx.clip(); const rb = ctx.createLinearGradient(0, py, 0, py + ph); rb.addColorStop(0, `rgba(${aura},0.85)`); rb.addColorStop(1, '#05070d'); ctx.fillStyle = rb; ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = -4; i < 8; i++) { ctx.beginPath(); ctx.moveTo(px + i * 16, py + ph); ctx.lineTo(px + i * 16 + 8, py + ph); ctx.lineTo(px + i * 16 + 38, py); ctx.lineTo(px + i * 16 + 30, py); ctx.fill(); }   // rayas diagonales
    const ia = f.form.anims.idle, st = ia.set || f.form.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { const sc = Math.min(4, 150 / DB.Assets.uh(fr)); DB.drawFrame(ctx, st, ia.frames[0], px + pw / 2 + 4, py + ph + DB.Assets.uh(fr) * sc * 0.42, 1, { scale: sc }); }
    ctx.restore(); slant(ctx, px, py, pw, ph, psk, 5); ctx.strokeStyle = '#05070d'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = spark ? '#ffd23c' : acc; ctx.lineWidth = 3; ctx.stroke(); slant(ctx, px - 4, py - 4, pw + 8, ph + 8, psk + 1, 7); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    slant(ctx, px - 2, py + ph - 14, 34, 18, 7, 3); ctx.fillStyle = acc; ctx.fill();   // etiqueta 1P / CPU
    ctx.restore();
    // ---- textos (sin espejo)
    font(ctx, 9, 800, false); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(mine ? '1P' : 'CPU', X(px + 15), py + ph - 1);
    font(ctx, 19, 900); ctx.textAlign = 'center'; outlined(ctx, String(full), X(dx + dw / 2 + 7), ky + 15, '#ffffff', 4); ctx.font = `900 11px "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif`; outlined(ctx, '気', X(dx + 9), ky + 6, spark ? '#fff2a0' : '#d8f4ff', 3);   // kanji del Ki
    const kxEnd = dx + dw + 6 + n * (cw + cg) + 4; font(ctx, 11, 800); ctx.textAlign = al; shadowText(ctx, spark ? 'SPARKING!' : `KI ${Math.floor(f.ki)}`, X(kxEnd), ky + 11, spark ? (Math.floor(t * 10) % 2 ? '#ffd23c' : '#fff6c0') : '#9fe6ff');
    { const us = f.skillFor && f.skillFor('ultimate'), uc = us ? Math.round(us.cost * ((f.pas && f.pas.costMul) || 1) * (spark ? 0.5 : 1)) : 0;   // ★ DEFINITIVA LISTA: hay Ki para la definitiva
      if (us && f.ki >= uc && (!f.skillAvailable || f.skillAvailable(us))) { const tw = ctx.measureText(spark ? 'SPARKING!' : `KI ${Math.floor(f.ki)}`).width, lbl = '★ DEFINITIVA', cx0 = kxEnd + tw + 10; font(ctx, 10, 900); const cw2 = ctx.measureText(lbl).width + 16, x0 = L ? cx0 : W - cx0 - cw2, pu = 0.6 + 0.4 * Math.sin(t * 7);
        ctx.save(); slant(ctx, x0, ky - 1, cw2, 15, 5, 2); const ug = ctx.createLinearGradient(x0, 0, x0 + cw2, 0); ug.addColorStop(0, '#ffd23c'); ug.addColorStop(1, '#ff9a1a'); ctx.fillStyle = ug; ctx.globalAlpha = 0.75 + 0.25 * pu; ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,240,170,${0.5 * pu})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        ctx.textAlign = 'center'; ctx.fillStyle = '#1a1000'; ctx.fillText(lbl, x0 + cw2 / 2, ky + 10); } }
    const name = (f.character.name || f.name).toUpperCase(), nx = L ? bx + 2 : W - bx - 2, ny = 86;
    font(ctx, 19, 900); ctx.textAlign = al; if ('letterSpacing' in ctx) ctx.letterSpacing = '1px'; outlined(ctx, name, nx, ny, '#ffffff', 4); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const nw = ctx.measureText(name).width + 10, fn = (f.form.name || '').replace((f.character.name || '') + ' ', '');
    if (fn && fn !== f.form.name || f.formId !== f.character.defaultForm) { font(ctx, 10, 800); const label = fn.toUpperCase(), fw = ctx.measureText(label).width + 20, fx = L ? nx + nw : nx - nw - fw;
      slant(ctx, fx, ny - 14, fw, 16, 6, 2); const tg = ctx.createLinearGradient(fx, 0, fx + fw, 0); tg.addColorStop(0, `rgb(${aura})`); tg.addColorStop(1, `rgba(${aura},0.55)`); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'center'; outlined(ctx, label, fx + fw / 2, ny - 2, '#ffffff', 3); }
    const pa = f.pas; if (pa && pa.name) { font(ctx, 10, 700); ctx.textAlign = al; shadowText(ctx, '◆ ' + pa.name, nx, 101, 'rgba(190,255,205,0.95)'); }
    const nf = f.form && f.form.next, NF = nf && f.character.forms[nf]; if (NF && mine) {   // siguiente transformación y lo que cuesta (se ilumina cuando hay Ki)
      const ready = f.ki >= (NF.cost || 0), lbl = `E ▸ ${(NF.name || '').replace((f.character.name || '') + ' ', '').toUpperCase()}${NF.cost ? '  ' + NF.cost + ' KI' : ''}`; font(ctx, 9, 800); const lw2 = ctx.measureText(lbl).width + 16, ex = L ? bx + 4 : W - bx - 4 - lw2;
      slant(ctx, ex, 113, lw2, 14, 5, 2); ctx.fillStyle = ready ? `rgba(${(NF.aura && NF.aura.color) || '200,150,255'},${0.55 + 0.25 * Math.sin(t * 5)})` : 'rgba(255,255,255,0.08)'; ctx.fill(); ctx.strokeStyle = ready ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = ready ? '#ffffff' : 'rgba(220,225,235,0.6)'; ctx.fillText(lbl, ex + lw2 / 2, 123.5); }
  };
  /** Contador de combo de cada lado (golpes seguidos que encaja el rival) con el daño total. */
  const combo = (ctx, world) => {
    const cy = DB.Touch && DB.Touch.visible() ? 262 : 182;
    for (const [tgt, x, al, acc] of [[world.opp, 26, 'left', P1], [world.player, W - 26, 'right', P2]]) {
      const c = tgt.comboTaken || 0, key = tgt === world.opp ? '_cmA' : '_cmB'; if (c >= 2) { const was = world[key]; world[key] = { c, d: tgt.comboDmg || 0, t: 1.3, pop: was && was.c !== c ? 0.15 : was ? was.pop : 0.15 }; }
      const st = world[key]; if (!st || (st.t -= 1 / 60) <= 0) continue; st.pop = Math.max(0, (st.pop || 0) - 1 / 60);
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); const s = 1 + st.pop * 2.2, sgn = al === 'left' ? 1 : -1;
      ctx.translate(x, cy); ctx.scale(s, s); font(ctx, 58, 900); ctx.textAlign = al; outlined(ctx, String(st.c), 0, 0, '#ffffff', 6);
      const nw = ctx.measureText(String(st.c)).width; font(ctx, 13, 900); const hw = 50, hx = sgn > 0 ? nw + 6 : -nw - 6 - hw; slant(ctx, hx, -24, hw, 20, 7, 3); ctx.fillStyle = acc; ctx.fill(); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('HITS', hx + hw / 2, -9); ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); slant(ctx, al === 'left' ? x : x - 140, cy + 8, 140, 22, 8, 3); ctx.fillStyle = 'rgba(4,6,14,0.75)'; ctx.fill(); ctx.fillStyle = acc; ctx.fillRect(al === 'left' ? x + 6 : x - 134, cy + 28, 120, 2);
      font(ctx, 13, 700); ctx.textAlign = al; ctx.fillStyle = '#e8ecf4'; ctx.fillText(`${Math.round(st.d)} DAÑO`, x + sgn * 14, cy + 24); ctx.restore(); }
  };
  /** Cronómetro hexagonal y rondas en rombos. */
  const clock = (ctx, world) => {
    const v = world.v, cx = W / 2, cy = 42, inf = !!world.practice || !isFinite(v.timer), t = world.time || 0, tm0 = world.vTime || 99;
    hexPath(ctx, cx, cy, 44); ctx.fillStyle = 'rgba(4,6,14,0.7)'; ctx.fill();
    hexPath(ctx, cx, cy, 38); const g = ctx.createLinearGradient(0, cy - 38, 0, cy + 38); g.addColorStop(0, '#1d2740'); g.addColorStop(1, '#05070d'); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = P1; ctx.beginPath(); for (let i = 2; i <= 4; i++) { const a = i * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38 * 0.92); } ctx.stroke();
    ctx.strokeStyle = P2; ctx.beginPath(); for (let i = -1; i <= 1; i++) { const a = i * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38 * 0.92); } ctx.stroke();
    hexPath(ctx, cx, cy, 44); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    if (!inf) { const k = Math.max(0, v.timer / tm0); ctx.save(); hexPath(ctx, cx, cy, 33); ctx.clip(); ctx.fillStyle = v.timer < 10 ? 'rgba(255,77,94,0.25)' : 'rgba(63,169,255,0.18)'; ctx.fillRect(cx - 40, cy + 33 - 66 * k, 80, 66 * k); ctx.restore(); }
    const tm = inf ? '∞' : String(Math.max(0, Math.ceil(v.timer))); font(ctx, inf ? 34 : 34, 900); ctx.textAlign = 'center'; outlined(ctx, tm, cx, cy + 12, !inf && v.timer < 10 && Math.floor(t * 4) % 2 ? '#ff4d5e' : '#ffffff', 5);
    if (world.teams) { const T = world.teams;   // POR EQUIPOS: una bola por guerrero; las de los ya derrotados se apagan
      T.p.forEach((id, i) => dball(ctx, cx - 16 - i * 20, 97, 8, i >= T.pi ? i + 1 : 0, P1)); T.o.forEach((id, i) => dball(ctx, cx + 16 + i * 20, 97, 8, i >= T.oi ? i + 1 : 0, P2)); return; }
    if (world.practice) return; for (let i = 0; i < 2; i++) for (const [sg, won, col] of [[-1, i < v.wins[0], P1], [1, i < v.wins[1], P2]]) { const px = cx + sg * (16 + i * 20), py = 97;   // RONDAS = BOLAS DE DRAGÓN (con 1 y 2 estrellas)
      dball(ctx, px, py, 8, won ? i + 1 : 0, col); }
  };
  /** Rótulo central (ROUND / FIGHT / K.O.) en una banda diagonal con rayas que se abre. */
  const banner = (ctx, world) => {
    const v = world.v; if (!v.text) return; const k = Math.min(1, v.t * 5), ko = v.text === 'K.O.', y = 250, h = 92 * k, col = ko ? '#ff3b4f' : '#3fa9ff';
    ctx.save(); ctx.beginPath(); ctx.moveTo(-20, y - h / 2 + 14); ctx.lineTo(W + 20, y - h / 2 - 14); ctx.lineTo(W + 20, y + h / 2 - 14); ctx.lineTo(-20, y + h / 2 + 14); ctx.closePath();
    ctx.fillStyle = 'rgba(4,6,14,0.82)'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let x = -100 + (v.t * 300) % 40; x < W + 100; x += 40) { ctx.beginPath(); ctx.moveTo(x, y + 80); ctx.lineTo(x + 16, y + 80); ctx.lineTo(x + 76, y - 80); ctx.lineTo(x + 60, y - 80); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, y - h / 2 + 14); ctx.lineTo(W + 20, y - h / 2 - 14); ctx.moveTo(-20, y + h / 2 + 14); ctx.lineTo(W + 20, y + h / 2 - 14); ctx.stroke();
    if (ko || v.text === '¡FIGHT!' || v.text === 'FIGHT!' || /PERFECTO/.test(v.text)) { ctx.save(); ctx.translate(W / 2, y); ctx.rotate(-0.04); ctx.scale(k, k); const n = 22;   // estallido de cómic detrás del rótulo
      for (const [sc2, fill] of [[1.08, '#05070d'], [1, ko ? '#ff3b4f' : '#3fa9ff'], [0.82, '#ffffff']]) { ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * 6.283, r = (i % 2 ? 0.62 : 1 + 0.12 * Math.sin(i * 7.7)) * sc2; ctx.lineTo(Math.cos(a) * 250 * r, Math.sin(a) * 78 * r); } ctx.closePath(); ctx.fillStyle = fill; ctx.globalAlpha = fill === '#ffffff' ? 0.9 : 1; ctx.fill(); }
      ctx.restore(); ctx.globalAlpha = 1; }
    const sc = 1 + (1 - k) * 0.5; ctx.translate(W / 2, y + 24); ctx.scale(sc, sc); ctx.globalAlpha = k; font(ctx, v.text.length > 8 ? 56 : 76, 900); ctx.textAlign = 'center'; if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
    ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.strokeText(v.text, 0, 0); outlined(ctx, v.text, 0, 0, '#ffffff', 5); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
  };
  /** Barra de técnicas (solo con teclado): U I O ESPACIO y transformación. Cada pastilla inclinada muestra el Ki que cuesta. */
  const skills = (ctx, p) => {
    if (DB.Touch && DB.Touch.visible()) return; const th = T(), list = [], ck = (p.pas.costMul || 1) * (p.sparkT > 0 ? 0.5 : 1);
    for (const [k, slot] of [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESP', 'ultimate']]) { const s = p.skillFor(slot); if (s) list.push([k, s.name, Math.round(s.cost * ck), p.skillAvailable(s), slot === 'ultimate']); }
    const nf = p.form.next; if (nf || p.canRevert) list.push(['E', nf ? 'TRANSFORMAR' : 'VOLVER A BASE', nf ? p.character.forms[nf].cost || 0 : 0, true, false, true]);
    const w = 158, gap = 4, x0 = (W - list.length * (w + gap) + gap) / 2, y = DB.Config.VIEW_H - 40;
    list.forEach(([k, name, cost, av, ult, tf], i) => { const x = x0 + i * (w + gap), ok = av && p.ki >= cost, kk = cost ? Math.min(1, p.ki / cost) : 1, col = ult ? '#ffd23c' : tf ? '#c08bff' : P1;
      ctx.globalAlpha = ok ? 1 : 0.55; slant(ctx, x, y, w, 30, 10, 4); const bgc = ctx.createLinearGradient(0, y, 0, y + 30); bgc.addColorStop(0, 'rgba(22,28,44,0.92)'); bgc.addColorStop(1, 'rgba(6,8,14,0.92)'); ctx.fillStyle = bgc; ctx.fill(); ctx.strokeStyle = ok ? col : th.line; ctx.lineWidth = ok ? 1.5 : 1; ctx.stroke();
      ctx.save(); slant(ctx, x, y, w, 30, 10, 4); ctx.clip(); ctx.fillStyle = ok ? col : 'rgba(120,140,170,0.5)'; ctx.fillRect(x, y + 27, w * kk, 3); ctx.restore();
      font(ctx, 11, 900); const kw = Math.max(22, ctx.measureText(k).width + 14); slant(ctx, x + 8, y + 5, kw, 20, 6, 3); ctx.fillStyle = ok ? col : '#3a3f4f'; ctx.fill(); ctx.fillStyle = ok && ult ? '#1a1200' : '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(k, x + 8 + kw / 2, y + 19);
      let fs = 12; font(ctx, fs, 700); while (fs > 9 && ctx.measureText(name).width > w - kw - 50) { fs--; font(ctx, fs, 700); } ctx.textAlign = 'left'; ctx.fillStyle = '#eef1f6'; ctx.fillText(name, x + kw + 14, y + 19);
      if (cost) { font(ctx, 10, 800); ctx.textAlign = 'right'; ctx.fillStyle = ult ? '#ffe07a' : '#8fdfff'; ctx.fillText(cost + ' KI', x + w - 12, y + 18); } ctx.globalAlpha = 1; });
  };
  /** Panel del MODO PRÁCTICA: comportamiento del muñeco, Ki infinito, reinicio y combo actual / récord. */
  const practice = (ctx, world) => {
    const th = T(), P = world.practice, pw = 580, x0 = W / 2 - pw / 2, y0 = 116, rects = []; slant(ctx, x0, y0, pw, 58, 14, 5); ctx.fillStyle = 'rgba(6,8,14,0.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(140,190,255,0.3)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = P1; ctx.beginPath(); ctx.moveTo(x0 + 14, y0); ctx.lineTo(x0 + 22, y0); ctx.lineTo(x0 + 8, y0 + 58); ctx.lineTo(x0, y0 + 58); ctx.fill();
    const chip = (r, label, on, col) => { slant(ctx, r.x, r.y, r.w, r.h, 6, 3); ctx.fillStyle = on ? col : 'rgba(255,255,255,0.07)'; ctx.fill(); font(ctx, 11, on ? 800 : 700); ctx.textAlign = 'center'; ctx.fillStyle = on ? '#0a0b10' : '#dfe4ee'; ctx.fillText(label, r.x + r.w / 2, r.y + 14); };
    font(ctx, 10, 800); ctx.textAlign = 'left'; ctx.fillStyle = th.muted; ctx.fillText('MUÑECO', x0 + 26, y0 + 21);
    [['quieto', 'QUIETO'], ['bloquea', 'BLOQUEA'], ['salta', 'SALTA'], ['vuela', 'VUELA'], ['cpu', 'CPU']].forEach(([d, n], i) => { const r = { x: x0 + 78 + i * 70, y: y0 + 8, w: 64, h: 20, d }; rects.push(r); chip(r, `${i + 1} ${n}`, P.dummy === d, th.acc); });
    const rk = { x: x0 + 434, y: y0 + 8, w: 62, h: 20, ki: true }, rres = { x: x0 + 502, y: y0 + 8, w: 62, h: 20, reset: true }; rects.push(rk, rres); chip(rk, '0 KI ∞', P.infKi, th.acc2); chip(rres, 'R RESET', false);
    font(ctx, 12, 700); ctx.textAlign = 'center'; ctx.fillStyle = '#e8ecf4'; ctx.fillText(`COMBO  ${P.curHits || 0} golpes · ${Math.round(P.curDmg || 0)} daño`, W / 2 - 120, y0 + 47); ctx.fillStyle = th.acc; ctx.fillText(`RÉCORD  ${P.maxHits} golpes · ${Math.round(P.maxDmg)} daño`, W / 2 + 130, y0 + 47);
    world.practiceRects = rects.map(r => Object.assign({}, r, { x: r.x - DB.Config.OX }));
    if (!(DB.Touch && DB.Touch.visible())) { font(ctx, 11, 700); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(230,235,245,0.75)'; ctx.fillText('SHIFT justo al golpe: esquiva perfecta  ·  L justo al golpe: guardia perfecta  ·  teletransporte mientras te pegan: escape  ·  K al caer: en pie  ·  H al rival en el aire: meteoro  ·  G agarre  ·  H golpe fuerte', W / 2, DB.Config.VIEW_H - 50); }
  };
  /** Peligro: con menos del 25 % de vida los bordes de la pantalla laten en rojo. */
  const danger = (ctx, f, world) => { const k = f.hp / f.stats.maxHp; if (!f.alive || k >= 0.25) return; const H = DB.Config.VIEW_H, a = (0.25 - k) / 0.25 * 0.35 + 0.15 + 0.12 * Math.sin((world.time || 0) * 6);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.58); g.addColorStop(0, 'rgba(255,20,40,0)'); g.addColorStop(0.6, `rgba(255,20,40,${Math.max(0, a * 0.35)})`); g.addColorStop(1, `rgba(255,20,40,${Math.min(0.75, Math.max(0, a * 1.6))})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  DB.HUD.plate = (ctx, f, dir, key, world) => { W = DB.Config.VIEW_W; if (f === world.player) danger(ctx, f, world); side(ctx, f, dir, key, world); };   // también la usan los modos de campaña
  DB.HUD.skillBar = (ctx, p) => { W = DB.Config.VIEW_W; skills(ctx, p); };
  DB.HUD.drawIn = function (ctx, world) {
    if (world.mode !== 'versus') return old.call(this, ctx, world); W = DB.Config.VIEW_W;
    const v = world.v, p = world.player, o = world.opp;
    danger(ctx, p, world); side(ctx, p, 1, '_hudHp', world); side(ctx, o, -1, '_hudHp2', world); clock(ctx, world); combo(ctx, world);
    if (world.practice) { practice(ctx, world); if (world.arena) world.arena.drawUI(ctx); skills(ctx, p); return; }
    banner(ctx, world);
    if (world.arena) world.arena.drawUI(ctx);
    if (v.phase === 'intro' && v.round === 1) { const touch = DB.Touch && DB.Touch.visible(); slant(ctx, W / 2 - 340, 118, 680, 54, 14, 5); ctx.fillStyle = 'rgba(6,8,14,0.84)'; ctx.fill();
      font(ctx, 13, 700); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(touch ? 'Joystick: moverte (en profundidad y en altura al volar)  ·  SALTO dos veces = ¡VOLAR!' : 'W / S: profundidad (volando: altura)  ·  K dos veces = ¡VOLAR!  ·  K otra vez = bajar', W / 2, 140);
      ctx.fillStyle = '#7fd0ff'; ctx.fillText('G agarre  ·  H golpe fuerte  ·  J J + K lanzador  ·  las técnicas van a donde estaba el rival', W / 2, 161); }
    if (!(world.arena && world.arena.clash)) skills(ctx, p);
  };
})();
