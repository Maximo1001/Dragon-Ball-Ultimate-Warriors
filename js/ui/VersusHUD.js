/* HUD del modo 1 VS 1 (y su práctica) con ESTÉTICA MANGA: tinta negra gruesa con filo blanco, tramas de puntos (screentone),
   líneas cinéticas, viñetas inclinadas y tipografía de onomatopeya (Bangers).
   - Retrato en una viñeta de cómic con trama del color del aura.
   - VIDA: pincelada larga que se estrecha hacia el centro; estela roja de daño, marcas cada 10 % y destello al bajar del 30 %.
   - KI: barra segmentada (cada tramo = 25 de Ki) del color CANÓNICO del aura del guerrero; el número de tramos llenos va en un estallido con 気.
   - Cronómetro en un estallido de tinta; las rondas son Bolas de Dragón (1 y 2 estrellas).
   - Rótulos ROUND / FIGHT / K.O. en un panel con líneas cinéticas radiales y onomatopeya.
   Jugador = azul, rival = rojo (solo como acento; la base es blanco y negro). La placa (DB.HUD.plate) y la barra de técnicas
   (DB.HUD.skillBar) también las usan los demás modos. */
(function () {
  const U = DB.UI, old = DB.HUD.drawIn; let W = 960;
  const INK = '#0b0b10', PAPER = '#fbf6e8', P1 = '#2f9bff', P2 = '#ff3b4f', GOLD = '#ffcf1f';
  const MF = '"Bangers", Impact, "Arial Black", sans-serif', BF = '"Saira Condensed", "Arial Narrow", Arial, sans-serif';
  const T = () => U.THEME || { acc: P1, acc2: GOLD, line: 'rgba(255,255,255,0.12)', text: '#f2f4f8', muted: '#9aa3b8' };
  const font = (ctx, size, w, it) => { ctx.font = `${it === false ? '' : 'italic '}${w || 700} ${size}px ${BF}`; };
  const manga = (ctx, size) => { ctx.font = `${size}px ${MF}`; };
  /** Paralelogramo con las esquinas suavizadas (r). sk > 0: inclinado hacia la derecha. */
  const slant = (ctx, x, y, w, h, sk, r) => { r = r == null ? 3 : r; const p = [[x + sk, y], [x + w, y], [x + w - sk, y + h], [x, y + h]]; ctx.beginPath(); ctx.moveTo((p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2);
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; ctx.arcTo(a[0], a[1], b[0], b[1], r); } ctx.closePath(); };
  U.slant = slant;
  /** Contorno de tinta: filo blanco por fuera y trazo negro grueso (el camino ya está trazado). */
  const ink = (ctx, lw, rim) => { ctx.lineJoin = 'round'; if (rim !== false) { ctx.strokeStyle = rim || '#ffffff'; ctx.lineWidth = lw + 4; ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); };
  /** Trama de puntos (screentone) en caché por color. */
  const tones = {}; const tone = (ctx, col, step) => { const k = col + step; if (!tones[k]) { const c = document.createElement('canvas'); c.width = c.height = step * 2; const x = c.getContext('2d'); x.fillStyle = col;
      for (const [px, py] of [[step / 2, step / 2], [step * 1.5, step * 1.5]]) { x.beginPath(); x.arc(px, py, step * 0.3, 0, 6.283); x.fill(); } tones[k] = ctx.createPattern(c, 'repeat'); } return tones[k]; };
  U.tone = tone;
  /** Estallido de cómic (estrella irregular) centrado en (x, y). */
  const burst = (ctx, x, y, rx, ry, n, jag, seed) => { ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * 6.283, v = Math.sin((i + 1) * 12.9898 + (seed || 0) * 7.1) * 43758.5, rr = i % 2 ? 1 - jag : 1 + 0.12 * (v - Math.floor(v)); ctx.lineTo(x + Math.cos(a) * rx * rr, y + Math.sin(a) * ry * rr); } ctx.closePath(); };
  U.burst = burst;
  /** Texto de onomatopeya: relleno (color o [arriba, abajo]), trazo negro grueso, filo blanco y sombra dura desplazada. */
  const sfx = (ctx, s, x, y, size, fill, al, rim) => { manga(ctx, size); ctx.textAlign = al || 'left'; ctx.lineJoin = 'round'; if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(size * 0.04)}px`;
    ctx.fillStyle = INK; ctx.fillText(s, x + size * 0.06, y + size * 0.07);
    if (rim !== false) { ctx.strokeStyle = rim || '#ffffff'; ctx.lineWidth = Math.max(4, size * 0.22); ctx.strokeText(s, x, y); }
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, size * 0.13); ctx.strokeText(s, x, y);
    let f = fill || '#ffffff'; if (Array.isArray(fill)) { f = ctx.createLinearGradient(0, y - size * 0.8, 0, y); f.addColorStop(0, fill[0]); f.addColorStop(1, fill[1]); } ctx.fillStyle = f; ctx.fillText(s, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; };
  U.sfx = sfx;
  const outlined = (ctx, t, x, y, col, lw) => { ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = lw || 4; ctx.strokeText(t, x, y); ctx.fillStyle = col; ctx.fillText(t, x, y); };
  /** Bola de dragón: n estrellas (0 = apagada, gris). */
  const dball = (ctx, x, y, r, n, col) => {
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 6.283); ctx.fillStyle = n ? col : '#ffffff'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, 6.283); ctx.fillStyle = INK; ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); if (n) { g.addColorStop(0, '#fff3c4'); g.addColorStop(0.35, '#ffb020'); g.addColorStop(1, '#d9640a'); } else { g.addColorStop(0, '#8a8f9c'); g.addColorStop(1, '#30343e'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    const star = (sx, sy, sr) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? sr * 0.45 : sr; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = n ? '#e0251b' : '#4a4f5c'; if (n <= 1) star(x, y + 0.5, r * 0.42); else { star(x - r * 0.32, y + 0.5, r * 0.32); star(x + r * 0.32, y + 0.5, r * 0.32); }
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.45, r * 0.28, r * 0.16, -0.5, 0, 6.283); ctx.fill();
  };
  /** Pincelada: barra que se estrecha hacia el final (forma de la vida y del Ki). */
  const brush = (ctx, x, y, w, h, taper, sk) => { ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + w, y + taper * 0.35); ctx.lineTo(x + w - sk * 0.6, y + h - taper * 0.65); ctx.lineTo(x, y + h); ctx.closePath(); };

  /** Placa de luchador. */
  const side = (ctx, f, dir, key, world) => {
    const mine = f === world.player, acc = mine ? P1 : P2, cx = W / 2, X = v => dir > 0 ? v : W - v, L = dir > 0, al = L ? 'left' : 'right', t = world.time || 0;
    const hpK = Math.max(0, f.hp / f.stats.maxHp), prev = world[key] == null ? f.hp : world[key], trK = Math.max(0, prev / f.stats.maxHp); world[key] = prev + (f.hp - prev) * 0.05; const low = hpK < 0.3;
    const hit = (world[key + 'h'] || 0) > 0; if (f.hp < (world[key + 'p'] == null ? f.hp : world[key + 'p']) - 0.5) world[key + 'h'] = 0.18; world[key + 'p'] = f.hp; if (hit) world[key + 'h'] -= 1 / 60;
    const bx = 112, bEnd = Math.max(bx + 220, cx - 64), bw = bEnd - bx, by = 14, bh = 24, spark = f.sparkT > 0, aura = (f.form && f.form.aura && f.form.aura.color) || (f.auraColor) || '120,190,255';
    const sh = hit ? (Math.random() - 0.5) * 3 : 0;
    ctx.save(); if (!L) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.translate(sh, sh * 0.5);
    // fondo: franja de trama que se desvanece hacia el centro (como el sombreado de una viñeta)
    ctx.save(); const fg = ctx.createLinearGradient(0, 0, bEnd + 30, 0); fg.addColorStop(0, 'rgba(0,0,0,0.6)'); fg.addColorStop(0.7, 'rgba(0,0,0,0.25)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bEnd + 30, 0); ctx.lineTo(bEnd - 30, 96); ctx.lineTo(0, 96); ctx.closePath(); ctx.fill(); ctx.restore();
    // ---- VIDA: pincelada con contorno de tinta
    brush(ctx, bx - 4, by - 4, bw + 8, bh + 8, 8, 14); ctx.fillStyle = INK; ctx.fill(); ink(ctx, 4);
    ctx.save(); brush(ctx, bx, by, bw, bh, 8, 12); ctx.clip(); { const bg = ctx.createLinearGradient(0, by, 0, by + bh); bg.addColorStop(0, '#15151b'); bg.addColorStop(1, '#2c2c36'); ctx.fillStyle = bg; ctx.fillRect(bx, by, bw, bh); }
    { const tg = ctx.createLinearGradient(0, by, 0, by + bh); tg.addColorStop(0, '#ff7a86'); tg.addColorStop(1, '#c8102e'); ctx.fillStyle = tg; ctx.fillRect(bx, by, bw * trK, bh); }   // estela de daño
    const g = ctx.createLinearGradient(0, by, 0, by + bh); if (low) { g.addColorStop(0, '#ffd0c8'); g.addColorStop(0.45, '#ff5a3c'); g.addColorStop(1, '#a8101e'); } else { g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffe94a'); g.addColorStop(1, '#ff9a10'); }
    ctx.fillStyle = g; ctx.fillRect(bx, by, bw * hpK, bh); if (hit) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(bx, by, bw * hpK, bh); }
    { const gl = ctx.createLinearGradient(0, by, 0, by + bh * 0.5); gl.addColorStop(0, 'rgba(255,255,255,0.7)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(bx, by + 2, bw * hpK, bh * 0.45); }   // brillo limpio
    if (low) { ctx.fillStyle = `rgba(255,60,60,${0.12 + 0.12 * Math.sin(t * 8)})`; ctx.fillRect(bx, by, bw * hpK, bh); }
    ctx.restore();
    // ---- KI: una sola barra fluida, con el mismo trazo que la vida (relleno suavizado, estela al gastar, brillo que recorre la barra,
    //      chispazo al cargar y marca dorada en el coste de la definitiva)
    const ky = by + bh + 10, kh = 15, dx = bx - 6, dw = 40, kc = spark ? '255,214,60' : aura, kx0 = dx + dw + 10, kw = Math.max(160, bw * 0.74 - dw), maxK = f.stats.maxKi || 100;
    const kT = Math.max(0, Math.min(1, f.ki / maxK)); let kD = world[key + 'kd'] == null ? kT : world[key + 'kd']; kD += (kT - kD) * (kT > kD ? 0.25 : 0.35); world[key + 'kd'] = kD;
    let kG = world[key + 'kg'] == null ? kT : world[key + 'kg']; kG = kT > kG ? kT : kG + (kT - kG) * 0.04; world[key + 'kg'] = kG;
    const usK = f.skillFor && f.skillFor('ultimate'), ucK = usK ? Math.round(usK.cost * ((f.pas && f.pas.costMul) || 1) * (spark ? 0.5 : 1)) : 0, ultK = ucK > 0 && f.ki >= ucK, chg = f.state === 'charge', full = kT > 0.02 ? 1 : 0;
    brush(ctx, kx0 - 4, ky - 4, kw + 8, kh + 8, 6, 10); ctx.fillStyle = INK; ctx.fill(); ink(ctx, 3.5, ultK ? GOLD : false);
    ctx.save(); brush(ctx, kx0, ky, kw, kh, 6, 9); ctx.clip(); { const bg = ctx.createLinearGradient(0, ky, 0, ky + kh); bg.addColorStop(0, '#15151b'); bg.addColorStop(1, '#2c2c36'); ctx.fillStyle = bg; ctx.fillRect(kx0, ky, kw, kh); }
    if (kG > kD + 0.002) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(kx0 + kw * kD, ky, kw * (kG - kD), kh); }   // estela del Ki gastado
    { const kg = ctx.createLinearGradient(0, ky, 0, ky + kh); kg.addColorStop(0, '#ffffff'); kg.addColorStop(0.3, `rgb(${kc})`); kg.addColorStop(1, `rgba(${kc},0.75)`); ctx.fillStyle = kg; ctx.fillRect(kx0, ky, kw * kD, kh);
      const sx = kx0 + ((t * 0.6) % 1.6 - 0.3) * kw, sg = ctx.createLinearGradient(sx - 40, 0, sx + 40, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.45)'); sg.addColorStop(1, 'rgba(255,255,255,0)');   // brillo que recorre
      ctx.save(); ctx.beginPath(); ctx.rect(kx0, ky, kw * kD, kh); ctx.clip(); ctx.fillStyle = sg; ctx.fillRect(sx - 40, ky, 80, kh);
      if (chg) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const xx = kx0 + ((t * 3 + i / 6) % 1) * kw * kD; ctx.fillStyle = `rgba(${kc},0.55)`; ctx.fillRect(xx, ky, 6, kh); } }   // cargando: chispazos que corren
      ctx.restore();
      const gl = ctx.createLinearGradient(0, ky, 0, ky + kh * 0.5); gl.addColorStop(0, 'rgba(255,255,255,0.65)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(kx0, ky + 1, kw * kD, kh * 0.45);
      if (kD > 0.01) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(kx0 + kw * kD - 2, ky, 2, kh); } }   // filo del relleno
    ctx.restore();
    if (ucK > 0 && ucK < maxK) { const mx = kx0 + kw * ucK / maxK; ctx.fillStyle = ultK ? GOLD : 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(mx - 5, ky + kh + 8); ctx.lineTo(mx + 5, ky + kh + 8); ctx.lineTo(mx, ky + kh + 2); ctx.closePath(); ctx.fill(); }   // coste de la definitiva
    { const bxx = dx + dw / 2 + 2, byy = ky + kh / 2 + 1, pu = ultK ? 1 + 0.07 * Math.sin(t * 8) : chg ? 1 + 0.05 * Math.sin(t * 20) : 1; ctx.save(); ctx.translate(bxx, byy); ctx.scale(pu, pu);
      burst(ctx, 0, 0, 25, 19, 10, 0.32, 3); ctx.fillStyle = full > 0 ? `rgb(${kc})` : '#5a5d66'; ctx.fill(); ink(ctx, 3); burst(ctx, 0, 0, 16, 12, 10, 0.25, 5); ctx.fillStyle = full > 0 ? '#ffffff' : '#9a9da6'; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1; ctx.restore(); }
    // ---- RETRATO en viñeta de cómic
    const px = 10, py = 6, pw = 92, ph = 86, psk = 16;
    ctx.save(); slant(ctx, px, py, pw, ph, psk, 3); ctx.clip(); ctx.fillStyle = PAPER; ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = tone(ctx, `rgba(${aura},0.95)`, 5); ctx.fillRect(px, py, pw, ph);   // trama del color del aura
    ctx.save(); ctx.translate(px + pw / 2, py + ph * 0.55); ctx.strokeStyle = 'rgba(11,11,16,0.35)'; ctx.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + 0.1, r0 = 30 + (i % 3) * 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * 90, Math.sin(a) * 90); ctx.stroke(); } ctx.restore();   // líneas de concentración
    const ia = f.form.anims.idle, st = ia.set || f.form.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { const sc = Math.min(4, 150 / DB.Assets.uh(fr)); DB.drawFrame(ctx, st, ia.frames[0], px + pw / 2 + 4, py + ph + DB.Assets.uh(fr) * sc * 0.42, 1, { scale: sc, flash: hit ? 0.8 : 0 }); }
    if (!f.alive) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(px, py, pw, ph); }
    ctx.restore(); slant(ctx, px, py, pw, ph, psk, 3); ink(ctx, 5); slant(ctx, px + 4, py + 4, pw - 8, ph - 8, psk - 2, 2); ctx.strokeStyle = spark ? GOLD : acc; ctx.lineWidth = 2; ctx.stroke();
    slant(ctx, px - 4, py + ph - 16, 38, 20, 8, 2); ctx.fillStyle = acc; ctx.fill(); ink(ctx, 2.5, false);   // etiqueta 1P / CPU
    ctx.restore();
    // ---- textos (sin espejo)
    manga(ctx, 11); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(mine ? '1P' : 'CPU', X(px + 15) + (L ? 0 : 0), py + ph - 1);
    ctx.font = `900 19px "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif`; ctx.textAlign = 'center'; outlined(ctx, '気', X(dx + dw / 2 + 2), ky + kh / 2 + 8, '#ffffff', 3);   // kanji del Ki en el estallido
    const kxEnd = kx0 + kw + 8, us = f.skillFor && f.skillFor('ultimate'), uc = us ? Math.round(us.cost * ((f.pas && f.pas.costMul) || 1) * (spark ? 0.5 : 1)) : 0, ultOk = us && f.ki >= uc && (!f.skillAvailable || f.skillAvailable(us));
    if (ultOk && !spark) { const lbl = '★ DEFINITIVA'; manga(ctx, 13); const cw2 = ctx.measureText(lbl).width + 18, x0 = L ? kxEnd - 2 : W - kxEnd + 2 - cw2, pu = 0.6 + 0.4 * Math.sin(t * 6);   // hay Ki para la definitiva: la etiqueta de Ki pasa a ser este aviso dorado
      slant(ctx, x0, ky - 3, cw2, 19, 6, 2); ctx.fillStyle = GOLD; ctx.globalAlpha = 0.8 + 0.2 * pu; ctx.fill(); ctx.globalAlpha = 1; ink(ctx, 2.5, false); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(lbl, x0 + cw2 / 2, ky + 11.5); }
    else { manga(ctx, 13); ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = INK; const kt = spark ? '¡SPARKING!' : `KI ${Math.floor(f.ki)}`; ctx.strokeText(kt, X(kxEnd), ky + 12); ctx.fillStyle = spark ? (Math.floor(t * 10) % 2 ? GOLD : '#fff6c0') : `rgb(${kc})`; ctx.fillText(kt, X(kxEnd), ky + 12); }
    const name = (f.character.name || f.name).toUpperCase(), nx = L ? bx + 4 : W - bx - 4, ny = 84;
    sfx(ctx, name, nx, ny, 23, '#ffffff', al);
    manga(ctx, 23); if ('letterSpacing' in ctx) ctx.letterSpacing = '1px'; const nw = ctx.measureText(name).width + 12; if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    const fn = (f.form.name || '').replace((f.character.name || '') + ' ', '');
    if (fn && fn !== f.form.name || f.formId !== f.character.defaultForm) { manga(ctx, 13); const label = fn.toUpperCase(), fw = ctx.measureText(label).width + 22, fx = L ? nx + nw : nx - nw - fw;
      slant(ctx, fx, ny - 16, fw, 18, 7, 2); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = `rgb(${aura})`; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillStyle = `rgb(${aura})`; ctx.fillText(label, fx + fw / 2, ny - 2); }
    const pa = f.pas; if (pa && pa.name) { font(ctx, 10, 700); ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText('◆ ' + pa.name, nx, 100); ctx.fillStyle = '#c8ffd4'; ctx.fillText('◆ ' + pa.name, nx, 100); }
    { const tt = world.p2 ? (mine ? 'JUGADOR 1' : 'JUGADOR 2') : mine && DB.Progress ? DB.Progress.titleName() : ''; if (tt) { font(ctx, 9, 700); ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText('« ' + tt + ' »', nx, 113); ctx.fillStyle = '#ffd86a'; ctx.fillText('« ' + tt + ' »', nx, 113); } }   // título del jugador (Corporación Cápsula)
    const nf = f.form && f.form.next, NF = nf && f.character.forms[nf]; if (NF && mine) {   // siguiente transformación y lo que cuesta (se ilumina cuando hay Ki)
      const ready = f.ki >= (NF.cost || 0), lbl = `E ▸ ${(NF.name || '').replace((f.character.name || '') + ' ', '').toUpperCase()}${NF.cost ? '  ' + NF.cost + ' KI' : ''}`; manga(ctx, 11); const lw2 = ctx.measureText(lbl).width + 18, ex = L ? bx + 4 : W - bx - 4 - lw2, nc = (NF.aura && NF.aura.color) || '200,150,255';
      slant(ctx, ex, 108, lw2, 16, 6, 2); ctx.fillStyle = ready ? `rgba(${nc},${0.8 + 0.2 * Math.sin(t * 5)})` : 'rgba(11,11,16,0.7)'; ctx.fill(); ink(ctx, 2, ready ? '#ffffff' : false);
      ctx.textAlign = 'center'; ctx.fillStyle = ready ? INK : 'rgba(230,232,240,0.7)'; ctx.fillText(lbl, ex + lw2 / 2, 120.5); }
  };
  /** Contador de combo de cada lado (golpes seguidos que encaja el rival) con el daño total: onomatopeya de manga. */
  const combo = (ctx, world) => {
    const cy = DB.Touch && DB.Touch.visible() ? 262 : 186;
    for (const [tgt, x, al, acc] of [[world.opp, 24, 'left', P1], [world.player, W - 24, 'right', P2]]) {
      const c = tgt.comboTaken || 0, key = tgt === world.opp ? '_cmA' : '_cmB'; if (c >= 2) { const was = world[key]; world[key] = { c, d: tgt.comboDmg || 0, v: tgt.cTags ? tgt.cTags.size : 0, t: 1.3, pop: was && was.c !== c ? 0.15 : was ? was.pop : 0.15 }; }
      const st = world[key]; if (!st || (st.t -= 1 / 60) <= 0) continue; st.pop = Math.max(0, (st.pop || 0) - 1 / 60);
      const sgn = al === 'left' ? 1 : -1, big = st.c >= 10, col = st.c >= 20 ? ['#fff3a0', '#ff3b2f'] : big ? ['#ffffff', GOLD] : ['#ffffff', '#cfe8ff'];
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); const s = 1 + st.pop * 2.4; ctx.translate(x, cy); ctx.rotate(-0.08 * sgn); ctx.scale(s, s);
      manga(ctx, 64); const nw = ctx.measureText(String(st.c)).width;
      ctx.save(); burst(ctx, sgn * nw / 2, -22, nw * 0.75 + 22, 40, 12, 0.28, st.c); ctx.fillStyle = acc; ctx.globalAlpha *= 0.9; ctx.fill(); ink(ctx, 3); ctx.restore();
      sfx(ctx, String(st.c), 0, 0, 64, col, al);
      const hw = 58, hx = sgn > 0 ? nw + 8 : -nw - 8 - hw; slant(ctx, hx, -30, hw, 24, 8, 2); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); manga(ctx, 19); ctx.textAlign = 'center'; ctx.fillStyle = GOLD; ctx.fillText('HITS!', hx + hw / 2, -11);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.min(1, st.t * 2.5); slant(ctx, al === 'left' ? x : x - 140, cy + 12, 140, 22, 8, 2); ctx.fillStyle = PAPER; ctx.fill(); ink(ctx, 2.5, false);
      manga(ctx, 15); ctx.textAlign = al; ctx.fillStyle = INK; ctx.fillText(`${Math.round(st.d)} DAÑO`, x + sgn * 16, cy + 28);
      if (st.v >= 2) { const rk = st.v >= 7 ? ['COMBO DEFINITIVO', '#ff4a6a'] : st.v >= 5 ? ['COMBO LEGENDARIO', '#ff9a3c'] : st.v >= 3 ? ['COMBO Z', GOLD] : [`RUTA x${st.v}`, '#8fd0ff'];   // variedad de golpes del combo
        slant(ctx, al === 'left' ? x : x - 160, cy + 38, 160, 22, 8, 2); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = rk[1]; ctx.lineWidth = 2; ctx.stroke(); manga(ctx, 15); ctx.fillStyle = rk[1]; ctx.fillText(rk[0], x + sgn * 16, cy + 54); }
      ctx.restore(); }
  };
  /** Cronómetro en un estallido de tinta y rondas en Bolas de Dragón. */
  const clock = (ctx, world) => {
    const v = world.v, cx = W / 2, cy = 44, inf = !!world.practice || !isFinite(v.timer), t = world.time || 0, tm0 = world.vTime || 99, hurry = !inf && v.timer < 10;
    ctx.save(); if (hurry) { ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 20) * 0.03); ctx.translate(-cx, -cy); }
    burst(ctx, cx, cy, 52, 44, 14, 0.2, 9); ctx.fillStyle = INK; ctx.fill(); ink(ctx, 3);
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 6.283); ctx.fillStyle = PAPER; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = tone(ctx, 'rgba(11,11,16,0.22)', 4); ctx.fillRect(cx - 40, cy - 40, 80, 80);
    if (!inf) { const k = Math.max(0, v.timer / tm0); ctx.fillStyle = hurry ? 'rgba(255,59,79,0.55)' : 'rgba(47,155,255,0.3)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 36, -Math.PI / 2, -Math.PI / 2 + 6.283 * k); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 6.283); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = P1; ctx.beginPath(); ctx.arc(cx, cy, 38, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); ctx.strokeStyle = P2; ctx.beginPath(); ctx.arc(cx, cy, 38, -Math.PI * 0.4, Math.PI * 0.4); ctx.stroke();
    const tm = inf ? '∞' : String(Math.max(0, Math.ceil(v.timer))); ctx.font = `italic 900 ${inf ? 40 : 38}px ${BF}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.strokeText(tm, cx, cy + 13); ctx.fillStyle = hurry && Math.floor(t * 4) % 2 ? '#ff3b4f' : INK; ctx.fillText(tm, cx, cy + 13);
    ctx.restore();
    if (world.teams) { const T = world.teams;   // POR EQUIPOS: una bola por guerrero; las de los ya derrotados se apagan
      T.p.forEach((id, i) => dball(ctx, cx - 16 - i * 20, 100, 8, i >= T.pi ? i + 1 : 0, P1)); T.o.forEach((id, i) => dball(ctx, cx + 16 + i * 20, 100, 8, i >= T.oi ? i + 1 : 0, P2));
      { const Z = T.fz0 || T.fz1; if (Z) { const sd = T.fz0 ? 0 : 1, f = sd ? world.opp : world.player, k = Math.max(0, Z.t / 25), lbl = `FUSIÓN  ${Math.ceil(Z.t)} s`; manga(ctx, 13); const tw = 150, tx = cx - tw / 2, ty = 134;   // tiempo que le queda a la fusión
          slant(ctx, tx, ty, tw, 17, 6, 2); ctx.fillStyle = 'rgba(11,11,16,0.85)'; ctx.fill(); ctx.save(); slant(ctx, tx, ty, tw * k, 17, 6, 2); ctx.fillStyle = sd ? P2 : P1; ctx.fill(); ctx.restore(); ink(ctx, 2, GOLD); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(lbl, cx, ty + 13); } }
      if (world.fusionOf && world.fusionOf(0) && !(DB.Touch && DB.Touch.visible())) { const lbl = world.player.character.id === 'goku' ? 'F  FUSIÓN → GOGETA' : 'F  POTARA → VEGITO'; manga(ctx, 13); const tw = ctx.measureText(lbl).width + 18, tx = cx - tw / 2, ty = 134;
        slant(ctx, tx, ty, tw, 17, 6, 2); ctx.fillStyle = 'rgba(255,214,60,' + (0.75 + 0.25 * Math.sin(performance.now() / 150)) + ')'; ctx.fill(); ink(ctx, 2, '#ffffff'); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(lbl, cx, ty + 13); }
      if (T.pi + 1 < T.p.length && !T.fz0 && !(DB.Touch && DB.Touch.visible())) { const rd = !(T.tagCd0 > 0), lbl = rd ? 'T  ⇄ CAMBIO' : `⇄ ${Math.ceil(T.tagCd0)} s`; manga(ctx, 13); const tw = ctx.measureText(lbl).width + 18, tx = cx - tw / 2, ty = 114;
        slant(ctx, tx, ty, tw, 17, 6, 2); ctx.fillStyle = rd ? GOLD : 'rgba(11,11,16,0.8)'; ctx.fill(); ink(ctx, 2, rd ? '#ffffff' : false); ctx.textAlign = 'center'; ctx.fillStyle = rd ? INK : '#bbb'; ctx.fillText(lbl, cx, ty + 13); }
      return; }
    if (world.rules && world.rules.goal) { const lbl = world.rules.goal; manga(ctx, 13); const tw = ctx.measureText(lbl).width + 22; slant(ctx, cx - tw / 2, 114, tw, 18, 6, 2); ctx.fillStyle = GOLD; ctx.fill(); ink(ctx, 2, '#ffffff'); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(lbl, cx, 128); }   // OBJETIVO del combate (Historia)
    if (world.practice) return; for (let i = 0; i < (world.need || 2); i++) for (const [sg, won, col] of [[-1, i < v.wins[0], P1], [1, i < v.wins[1], P2]]) dball(ctx, cx + sg * (16 + i * 20), 100, 8, won ? i + 1 : 0, col);   // RONDAS = BOLAS DE DRAGÓN
  };
  /** Rótulo central (ROUND / FIGHT / K.O.): viñeta inclinada con líneas cinéticas radiales y onomatopeya. */
  const banner = (ctx, world) => {
    const v = world.v; if (!v.text) return; const H = DB.Config.VIEW_H, ko0 = v.text === 'K.O.' && v.phase === 'ko';
    if (ko0 && v.t < 0.18) return;   // K.O.: primero la viñeta de impacto (ImpactFrame 'ko'), luego cae el rótulo
    const tt = ko0 ? v.t - 0.18 : v.t, k = Math.min(1, tt * 5), ko = v.text === 'K.O.', fight = /FIGHT|PERFECTO|TIEMPO/.test(v.text), y = 250, h = 110 * k, col = ko ? P2 : fight ? GOLD : P1;
    ctx.save();
    if (ko || fight) { ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.translate(W / 2, y); ctx.fillStyle = INK; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283 + v.t * 0.4, w2 = 0.012 + 0.012 * ((i * 7) % 3); ctx.beginPath(); ctx.moveTo(Math.cos(a - w2) * 900, Math.sin(a - w2) * 900); ctx.lineTo(Math.cos(a) * 200, Math.sin(a) * 120); ctx.lineTo(Math.cos(a + w2) * 900, Math.sin(a + w2) * 900); ctx.fill(); } ctx.restore(); }   // líneas de concentración
    const band = () => { ctx.beginPath(); ctx.moveTo(-20, y - h / 2 + 16); ctx.lineTo(W + 20, y - h / 2 - 16); ctx.lineTo(W + 20, y + h / 2 - 16); ctx.lineTo(-20, y + h / 2 + 16); ctx.closePath(); };
    band(); ctx.fillStyle = PAPER; ctx.fill(); ctx.save(); band(); ctx.clip(); ctx.fillStyle = tone(ctx, 'rgba(11,11,16,0.2)', 5); ctx.fillRect(0, y - h, W, h * 2);
    ctx.fillStyle = 'rgba(11,11,16,0.85)'; for (let i = 0; i < 18; i++) { const r = Math.sin(i * 91.7) * 43758.5, q = r - Math.floor(r), ly = y - h / 2 + q * h, L2 = 120 + q * 300, lx = ((q * 4000 + v.t * 1800) % (W + L2)) - L2; ctx.fillRect(lx, ly, L2, 1.5 + q * 2); }   // líneas cinéticas horizontales
    ctx.restore(); band(); ink(ctx, 5);
    if (ko || fight) { ctx.save(); ctx.translate(W / 2, y); ctx.rotate(-0.05); ctx.scale(k, k); burst(ctx, 0, 0, 260, 86, 22, 0.32, 2); ctx.fillStyle = col; ctx.fill(); ink(ctx, 5); burst(ctx, 0, 0, 200, 64, 22, 0.25, 4); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); }
    if (ko && tt < 0.6) { ctx.save(); ctx.translate(W / 2, y); ctx.strokeStyle = `rgba(255,255,255,${1 - tt / 0.6})`; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { let a = i / 12 * 6.283 + 0.2, r = 120, x = Math.cos(a) * r, yy = Math.sin(a) * r * 0.5; ctx.beginPath(); ctx.moveTo(x, yy);   // GRIETAS: el rótulo cae como un mazazo y raja la pantalla
        for (let s = 0; s < 5; s++) { a += Math.sin(i * 7.1 + s * 3.3) * 0.25; r += 60 + 40 * Math.abs(Math.sin(i + s)); x = Math.cos(a) * r; yy = Math.sin(a) * r * 0.55; ctx.lineTo(x, yy); } ctx.stroke(); } ctx.restore(); }
    const sc = ko ? (tt < 0.12 ? 2.6 - tt / 0.12 * 1.75 : 0.85 + 0.15 * Math.min(1, (tt - 0.12) / 0.15) + Math.sin(Math.min(1, (tt - 0.12) / 0.3) * Math.PI) * 0.08) : 1 + (1 - k) * 0.6; ctx.translate(W / 2, y + 26); ctx.rotate(-0.05); ctx.scale(sc, sc); ctx.globalAlpha = k;
    sfx(ctx, v.text, 0, 0, v.text.length > 8 ? 64 : 86, ko ? ['#ffffff', '#ff8a8a'] : fight ? ['#fffbd8', '#ffb21a'] : ['#ffffff', '#bfe0ff'], 'center', col);
    ctx.restore();
  };
  /** HISTORIA — SUCESO en mitad del combate: franjas de cine, viñeta de quien habla y bocadillo (o cartela del narrador). */
  const storyEv = (ctx, world) => {
    const v = world.v, E = v.ev; if (v.phase !== 'event' || !E) return; const L = E.e.lines || [], line = L[E.i]; const H = DB.Config.VIEW_H, k = Math.min(1, (E.i === 0 ? E.t : 1) * 4);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); ctx.fillStyle = INK; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, 56 * k); ctx.fillRect(-DB.Config.OX, H - 56 * k, DB.Config.VIEW_W, 56 * k); ctx.restore();   // franjas de cine
    if (line) { const sp = world.fighters.find(f => f.alive && f.character.id === line[0]), act = sp && sp.storyAct;   // líneas de velocidad de manga cuando alguien grita o eleva su poder
      if (act === 'shout' || act === 'charge') { const a = Math.max(0, 1 - E.t * (act === 'shout' ? 0.9 : 0.4)) * 0.55, cx = W / 2, cy = H / 2, R = 900, t0 = Math.floor(performance.now() / 70);
        if (a > 0.02) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = act === 'charge' ? `rgba(${sp.auraColor || '255,230,140'},0.9)` : '#ffffff'; for (let i = 0; i < 64; i++) { const r = ((i * 7919 + t0 * 13) % 97) / 97, ang = i / 64 * 6.283 + r * 0.05, r0 = 230 + r * 120, wd = 0.006 + r * 0.01;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang - wd) * R, cy + Math.sin(ang - wd) * R); ctx.lineTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * 0.6); ctx.lineTo(cx + Math.cos(ang + wd) * R, cy + Math.sin(ang + wd) * R); ctx.fill(); } ctx.restore(); } } }
    if (!line) return; const who = line[0], txt = line[1], n = Math.min(txt.length, Math.floor(E.t * 34)), isP = who === world.player.character.id, isO = !isP && who === world.opp.character.id;
    font(ctx, 18, 800, false); const words = txt.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > 520 && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(260, Math.max(...lines.map(l => ctx.measureText(l).width)) + 48), bh = lines.length * 24 + 30, x0 = who === 'n' ? (W - bw) / 2 : isO ? W - 150 - bw : 150, y0 = 106;
    if (who === 'n') { slant(ctx, x0, y0, bw, bh, 12, 3); ctx.fillStyle = 'rgba(11,11,16,0.92)'; ctx.fill(); ink(ctx, 3, GOLD); ctx.fillStyle = '#f2eee4'; }   // narrador: cartela
    else { const ch = DB.Characters[who], fid = isP ? world.player.formId : isO ? world.opp.formId : null;
      ctx.save(); const px = isO ? W - 140 : 10, py = y0 - 10; slant(ctx, px, py, 130, bh + 20, 12, 3); ctx.fillStyle = PAPER; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = tone(ctx, isP ? 'rgba(47,155,255,0.55)' : isO ? 'rgba(255,59,79,0.55)' : 'rgba(120,120,130,0.5)', 5); ctx.fillRect(px, py, 130, bh + 20);
      if (ch) { const F = (fid && ch.forms[fid]) || ch.forms[ch.defaultForm], ia = F.anims.idle, st = ia.set || F.spriteSet, fr = DB.Assets.frame(st, ia.frames[0]); if (fr) { const sc = Math.min(4, 170 / DB.Assets.uh(fr)); DB.drawFrame(ctx, st, ia.frames[0], px + 65, py + bh + 20 + DB.Assets.uh(fr) * sc * 0.35, isO ? -1 : 1, { scale: sc }); } }
      ctx.restore(); slant(ctx, px, py, 130, bh + 20, 12, 3); ink(ctx, 3.5); ctx.restore();
      ctx.beginPath(); ctx.ellipse(x0 + bw / 2, y0 + bh / 2, bw / 2 + 10, bh / 2 + 8, 0, 0, 6.283); const tx = isO ? x0 + bw : x0; ctx.moveTo(tx, y0 + bh / 2 - 10); ctx.lineTo(isO ? tx + 30 : tx - 30, y0 + bh / 2 + 6); ctx.lineTo(tx, y0 + bh / 2 + 12);
      ctx.fillStyle = PAPER; ctx.fill(); ink(ctx, 3.5); ctx.beginPath(); ctx.ellipse(x0 + bw / 2, y0 + bh / 2, bw / 2 + 6, bh / 2 + 4, 0, 0, 6.283); ctx.fillStyle = PAPER; ctx.fill(); ctx.fillStyle = INK;
      { const px = isO ? W - 140 : 10, py = y0 - 10, nm = ch ? ch.name : who; manga(ctx, 20); const tw = ctx.measureText(nm).width + 26; slant(ctx, isO ? px + 130 - tw : px, py - 30, tw, 28, 8, 2); ctx.fillStyle = isP ? P1 : isO ? P2 : '#555'; ctx.fill(); ink(ctx, 3); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(nm, (isO ? px + 130 - tw : px) + tw / 2, py - 9); ctx.fillStyle = INK; } }
    font(ctx, 18, 800, false); ctx.textAlign = 'center'; let left = n; lines.forEach((l, i) => { ctx.fillText(l.slice(0, Math.max(0, left)), x0 + bw / 2, y0 + 30 + i * 24); left -= l.length + 1; });
    if (n >= txt.length && Math.floor(performance.now() / 300) % 2) { manga(ctx, 16); ctx.fillStyle = GOLD; ctx.textAlign = 'right'; ctx.fillText('▶', x0 + bw - 8, y0 + bh - 4); }
  };
  /** Bocadillos de manga de la presentación: globo blanco con tinta, cola hacia el personaje y texto que se escribe solo. */
  const quotes = (ctx, world) => {
    const v = world.v, q = v._q; if (!q || v.phase !== 'intro' || v.round !== 1) return; const t = v.t;
    for (const [txt, t0, t1, L] of [[q.p, 0.1, 2.5, true], [q.o, 1.15, 2.6, false]]) { if (t < t0 || t > t1) continue; const k = Math.min(1, (t - t0) * 6), out = Math.max(0, 1 - (t1 - t) * 6), n = Math.min(txt.length, Math.floor((t - t0) * 45));
      font(ctx, 17, 800, false); const words = txt.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > 250 && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
      const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 44, bh = lines.length * 22 + 26, x0 = L ? 70 : W - 70 - bw, y0 = 150, sc = (0.6 + 0.4 * k) * (1 - out * 0.3);
      ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5) * (1 - out); ctx.translate(x0 + bw / 2, y0 + bh / 2); ctx.scale(sc, sc); ctx.rotate(L ? -0.03 : 0.03); ctx.translate(-(x0 + bw / 2), -(y0 + bh / 2));
      const tx = L ? x0 + 60 : x0 + bw - 60; ctx.beginPath(); ctx.ellipse(x0 + bw / 2, y0 + bh / 2, bw / 2 + 8, bh / 2 + 6, 0, 0, 6.283); ctx.moveTo(tx - 14, y0 + bh - 2); ctx.lineTo(tx + (L ? 20 : -20), y0 + bh + 34); ctx.lineTo(tx + 14, y0 + bh - 2);
      ctx.fillStyle = PAPER; ctx.fill(); ink(ctx, 3.5); ctx.beginPath(); ctx.ellipse(x0 + bw / 2, y0 + bh / 2, bw / 2 + 4, bh / 2 + 2, 0, 0, 6.283); ctx.fillStyle = PAPER; ctx.fill();
      ctx.fillStyle = INK; ctx.textAlign = 'center'; let left = n; lines.forEach((l, i) => { const s2 = l.slice(0, Math.max(0, left)); left -= l.length + 1; ctx.fillText(s2, x0 + bw / 2, y0 + 30 + i * 22); });
      manga(ctx, 14); ctx.fillStyle = L ? P1 : P2; ctx.textAlign = L ? 'left' : 'right'; ctx.fillText((L ? world.player : world.opp).character.name, L ? x0 + 6 : x0 + bw - 6, y0 - 4); ctx.restore(); }
  };
  /** Barra de técnicas (solo con teclado): U I O ESPACIO y transformación, en fichas de tinta. */
  const skills = (ctx, p) => {
    if (DB.Touch && DB.Touch.visible()) return; const list = [], ck = (p.pas.costMul || 1) * (p.sparkT > 0 ? 0.5 : 1), aura = (p.form.aura && p.form.aura.color) || '120,190,255';
    for (const [k, slot] of [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESP', 'ultimate']]) { const s = p.skillFor(slot); if (s) list.push([k, s.name, Math.round(s.cost * ck), p.skillAvailable(s), slot === 'ultimate']); }
    const nf = p.form.next; if (nf || p.canRevert) list.push(['E', nf ? 'TRANSFORMAR' : 'VOLVER A BASE', nf ? p.character.forms[nf].cost || 0 : 0, true, false, true]);
    const w = 160, gap = 6, x0 = (W - list.length * (w + gap) + gap) / 2, y = DB.Config.VIEW_H - 40, t = performance.now() / 1000;
    list.forEach(([k, name, cost, av, ult, tf], i) => { const x = x0 + i * (w + gap), ok = av && p.ki >= cost, kk = cost ? Math.min(1, p.ki / cost) : 1, col = ult ? GOLD : tf ? `rgb(${(p.character.forms[nf || p.character.defaultForm].aura || {}).color || '200,150,255'})` : `rgb(${aura})`;
      ctx.globalAlpha = ok ? 1 : 0.6; slant(ctx, x, y, w, 30, 10, 2); ctx.fillStyle = INK; ctx.fill(); ink(ctx, 2.5, ok ? (ult && Math.floor(t * 4) % 2 ? GOLD : '#ffffff') : 'rgba(255,255,255,0.35)');
      ctx.save(); slant(ctx, x, y, w, 30, 10, 2); ctx.clip(); ctx.fillStyle = ok ? col : 'rgba(140,145,160,0.6)'; ctx.fillRect(x, y + 26, w * kk, 4); ctx.restore();
      ctx.beginPath(); ctx.arc(x + 22, y + 15, 11, 0, 6.283); ctx.fillStyle = ok ? PAPER : '#55585f'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ok ? col : '#777'; ctx.stroke();
      manga(ctx, k.length > 1 ? 10 : 15); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(k, x + 22, y + (k.length > 1 ? 19 : 21));
      let fs = 15; manga(ctx, fs); while (fs > 10 && ctx.measureText(name).width > w - 80) { fs--; manga(ctx, fs); } ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.fillText(name, x + 40, y + 20);
      if (cost) { manga(ctx, 12); ctx.textAlign = 'right'; ctx.fillStyle = ok ? col : '#9aa'; ctx.fillText(cost + ' KI', x + w - 14, y + 19); } ctx.globalAlpha = 1; });
  };
  /** Panel del MODO PRÁCTICA: comportamiento del muñeco, Ki infinito, reinicio y combo actual / récord. */
  /** LISTA DE COMBOS (práctica, tecla C): las rutas del sistema de combos del 1 VS 1 y una ruta de ejemplo. */
  const COMBOS = [
    ['CADENA', 'J J J', 'cada golpe enlaza con el siguiente si pulsas a tiempo (se puede pulsar durante el impacto)'],
    ['RÁFAGA', 'J tras el último golpe', 'si el último golpe de la cadena conecta: lluvia de golpes pegado a él y remate que lo lanza'],
    ['LANZADOR', 'J J + K', 'lo manda arriba y despegas detrás: sigue con J J J en el aire'],
    ['IMPULSO / REBOTE', 'W + H · S + H', 'golpe fuerte hacia arriba (le sigues solo) o contra el suelo (rebota)'],
    ['METEORO', 'H al rival en el aire', 'REMATE: lo estrella contra el suelo (+25 % de daño)'],
    ['PERSECUCIÓN', 'SHIFT con él volando', 'cuando sale despedido, SHIFT te planta a su lado (5 Ki) y queda colgado un instante para seguir'],
    ['REMATES', 'técnicas · meteoro · agarre', 'acaban el combo: el rival queda un instante invulnerable (los golpes normales no)'],
    ['ESCAPE', 'SHIFT mientras te combean', 'te teletransportas fuera del combo (30 Ki) · tras 6 golpes en el aire o al levantarte, intocable un instante'],
    ['CANCELACIÓN Z', 'SHIFT tras una bola de Ki', 'corta la técnica (15 Ki) y sigues atacando'],
    ['CONTRAATAQUE', 'SHIFT / L justo al golpe → J', 'esquiva o guardia perfecta: apareces a su espalda y pegas un 50 % más'],
    ['COMBO Z', 'mezcla golpes distintos', '3 tipos = COMBO Z · 5 = LEGENDARIO · 7 = DEFINITIVO: más Ki y menos reducción de daño'] ];
  const comboList = (ctx, y) => {
    const w = 760, x = (W - w) / 2, h = 38 + COMBOS.length * 20 + 30; slant(ctx, x, y, w, h, 14, 4); ctx.fillStyle = 'rgba(11,11,16,0.92)'; ctx.fill(); ink(ctx, 3, GOLD);
    manga(ctx, 22); ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.fillText('SISTEMA DE COMBOS Z', x + 26, y + 28);
    COMBOS.forEach(([n, k, d], i) => { const yy = y + 52 + i * 20; manga(ctx, 14); ctx.fillStyle = '#ffffff'; ctx.fillText(n, x + 26, yy); ctx.fillStyle = '#8fd0ff'; ctx.fillText(k, x + 170, yy); font(ctx, 12, 600, false); ctx.fillStyle = '#c9cbd4'; ctx.fillText(d, x + 350, yy, w - 370); });
    manga(ctx, 15); ctx.fillStyle = '#ffcf1f'; ctx.fillText('EJEMPLO:  J J J · J (ráfaga) · SHIFT · J J (en el aire) · H (meteoro)  →  ¡COMBO LEGENDARIO!', x + 26, y + h - 12);
  };
  const practice = (ctx, world) => {
    const P = world.practice, pw = 580, x0 = W / 2 - pw / 2, y0 = 118, rects = []; slant(ctx, x0, y0, pw, 58, 14, 3); ctx.fillStyle = 'rgba(11,11,16,0.88)'; ctx.fill(); ink(ctx, 3);
    const chip = (r, label, on, col) => { slant(ctx, r.x, r.y, r.w, r.h, 6, 2); ctx.fillStyle = on ? col : 'rgba(255,255,255,0.08)'; ctx.fill(); if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); } manga(ctx, 13); ctx.textAlign = 'center'; ctx.fillStyle = on ? INK : '#e6e8ee'; ctx.fillText(label, r.x + r.w / 2, r.y + 15); };
    manga(ctx, 13); ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.fillText('MUÑECO', x0 + 22, y0 + 22);
    [['quieto', 'QUIETO'], ['bloquea', 'BLOQUEA'], ['salta', 'SALTA'], ['vuela', 'VUELA'], ['cpu', 'CPU']].forEach(([d, n], i) => { const r = { x: x0 + 78 + i * 70, y: y0 + 8, w: 64, h: 20, d }; rects.push(r); chip(r, `${i + 1} ${n}`, P.dummy === d, P1); });
    const rk = { x: x0 + 434, y: y0 + 8, w: 62, h: 20, ki: true }, rres = { x: x0 + 502, y: y0 + 8, w: 62, h: 20, reset: true }; rects.push(rk, rres); chip(rk, '0 KI ∞', P.infKi, GOLD); chip(rres, 'R RESET', false);
    manga(ctx, 15); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(`COMBO  ${P.curHits || 0} GOLPES · ${Math.round(P.curDmg || 0)} DAÑO`, W / 2 - 120, y0 + 48); ctx.fillStyle = GOLD; ctx.fillText(`RÉCORD  ${P.maxHits} GOLPES · ${Math.round(P.maxDmg)} DAÑO`, W / 2 + 130, y0 + 48);
    { const rc = { x: x0 + pw - 132, y: y0 + 62, w: 118, h: 22, combos: true }; rects.push(rc); slant(ctx, rc.x, rc.y, rc.w, rc.h, 6, 2); ctx.fillStyle = P.combos ? GOLD : 'rgba(11,11,16,0.88)'; ctx.fill(); ink(ctx, 2); manga(ctx, 14); ctx.textAlign = 'center'; ctx.fillStyle = P.combos ? INK : '#fff'; ctx.fillText('C  LISTA DE COMBOS', rc.x + rc.w / 2, rc.y + 16); }
    if (P.combos) comboList(ctx, y0 + 92);
    world.practiceRects = rects.map(r => Object.assign({}, r, { x: r.x - DB.Config.OX }));
    if (!(DB.Touch && DB.Touch.visible()) && !P.combos) { font(ctx, 11, 700); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; const s = 'SHIFT justo al golpe: esquiva perfecta  ·  L justo al golpe: guardia perfecta  ·  teletransporte mientras te pegan: escape  ·  K al caer: en pie  ·  H al rival en el aire: meteoro (rebota)  ·  W/S + H: impulso / rebote  ·  esquiva tras mandarlo lejos: persecución';
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText(s, W / 2, DB.Config.VIEW_H - 52); ctx.fillStyle = 'rgba(240,242,248,0.9)'; ctx.fillText(s, W / 2, DB.Config.VIEW_H - 52); }
  };
  /** Peligro: con menos del 25 % de vida los bordes de la pantalla laten en rojo. */
  const danger = (ctx, f, world) => { const k = f.hp / f.stats.maxHp; if (!f.alive || k >= 0.25) return; const H = DB.Config.VIEW_H, a = (0.25 - k) / 0.25 * 0.35 + 0.15 + 0.12 * Math.sin((world.time || 0) * 6);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.58); g.addColorStop(0, 'rgba(255,20,40,0)'); g.addColorStop(0.6, `rgba(255,20,40,${Math.max(0, a * 0.35)})`); g.addColorStop(1, `rgba(255,20,40,${Math.min(0.75, Math.max(0, a * 1.6))})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  DB.HUD.plate = (ctx, f, dir, key, world) => { W = DB.Config.VIEW_W; if (f === world.player) danger(ctx, f, world); side(ctx, f, dir, key, world); };   // también la usan los modos de campaña
  DB.HUD.skillBar = (ctx, p) => { W = DB.Config.VIEW_W; skills(ctx, p); };
  /** FRASE DE VICTORIA: bocadillo del ganador tras el K.O. (el último asalto). */
  const winQuote = (ctx, world) => { const v = world.v; if (v.phase !== 'ko' || v.winner == null || v.winner < 0 || v.t < 1.5 || world.practice) return;
    const wf = v.winner === 0 ? world.player : world.opp, lf = v.winner === 0 ? world.opp : world.player; if (!wf) return; if (!v._wq || v._wqW !== wf) { v._wq = DB.winQuoteFor(wf.character.id, lf.character.id); v._wqW = wf; }
    const txt = v._wq, L = v.winner === 0, t = v.t - 1.5, k = Math.min(1, t * 6), n = Math.min(txt.length, Math.floor(t * 40));
    font(ctx, 17, 800, false); const words = txt.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > 260 && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 44, bh = lines.length * 22 + 26, x0 = L ? 80 : W - 80 - bw, y0 = 336, sc = 0.6 + 0.4 * k;
    ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.translate(x0 + bw / 2, y0 + bh / 2); ctx.scale(sc, sc); ctx.rotate(L ? -0.03 : 0.03); ctx.translate(-(x0 + bw / 2), -(y0 + bh / 2));
    const tx = L ? x0 + 60 : x0 + bw - 60; ctx.beginPath(); ctx.ellipse(x0 + bw / 2, y0 + bh / 2, bw / 2 + 8, bh / 2 + 6, 0, 0, 6.283); ctx.moveTo(tx - 14, y0 + bh - 2); ctx.lineTo(tx + (L ? 20 : -20), y0 + bh + 34); ctx.lineTo(tx + 14, y0 + bh - 2);
    ctx.fillStyle = PAPER; ctx.fill(); ink(ctx, 3.5); ctx.beginPath(); ctx.ellipse(x0 + bw / 2, y0 + bh / 2, bw / 2 + 4, bh / 2 + 2, 0, 0, 6.283); ctx.fillStyle = PAPER; ctx.fill();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; let left = n; lines.forEach((l, i) => { const s2 = l.slice(0, Math.max(0, left)); left -= l.length + 1; ctx.fillText(s2, x0 + bw / 2, y0 + 30 + i * 22); }); ctx.restore(); };
  /** MODO JEFE: resistencia y fase bajo el marcador del jefe, y su grito al cambiar de fase. */
  const bossHud = (ctx, world) => { const o = world.opp, B = world.bossCfg, v = world.v; if (!o || !o.poiseMax) return; const st = world.bossStunT > 0, H = DB.Config.VIEW_H;
    // PRESENTACIÓN DEL JEFE (durante la cuenta atrás): franja roja con su nombre, su título y una línea de historia
    if (v.phase === 'intro') { const t = v.t, k = Math.min(1, t * 3), out = Math.max(0, Math.min(1, (t - 2.3) * 4)), y = 150, x = W * (1 - k) * 0.6 - out * W;
      ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(x, 0); ctx.beginPath(); ctx.moveTo(-40, y - 46); ctx.lineTo(W + 40, y - 62); ctx.lineTo(W + 40, y + 44); ctx.lineTo(-40, y + 60); ctx.closePath(); ctx.fillStyle = 'rgba(70,6,6,0.88)'; ctx.fill(); ink(ctx, 4);
      ctx.fillStyle = '#ff5a3c'; ctx.fillRect(-40, y + 30, W + 80, 3); sfx(ctx, B.name, W / 2, y + 6, 54, ['#ffffff', '#ff7a5a'], 'center', '#ff3a2a');
      font(ctx, 13, 800); ctx.textAlign = 'center'; ctx.fillStyle = '#ffd27a'; ctx.fillText(B.title, W / 2, y + 26); font(ctx, 12, 700, false); ctx.fillStyle = '#ffffff'; ctx.fillText(B.intro, W / 2, y + 50); ctx.restore(); return; }
    // BARRA DEL JEFE: grande, en el centro, con las marcas de las fases (66 % y 33 %) y la resistencia debajo
    const bw = 440, x0 = W / 2 - bw / 2, y0 = 100, k = Math.max(0, o.hp / o.stats.maxHp), dk = world._bossDk = Math.max(k, (world._bossDk ?? k) - 0.0025);
    slant(ctx, x0 - 10, y0 - 4, bw + 20, 36, 8, 2); ctx.fillStyle = 'rgba(11,11,16,0.86)'; ctx.fill(); ink(ctx, 2, false);
    ctx.fillStyle = '#3a0c0c'; ctx.fillRect(x0, y0 + 10, bw, 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y0 + 10, bw * dk, 12);
    const gr = ctx.createLinearGradient(0, y0 + 10, 0, y0 + 22); gr.addColorStop(0, world.bossPhase === 3 ? '#ff6a3a' : '#ff9a3c'); gr.addColorStop(1, world.bossPhase === 3 ? '#b01a10' : '#d0401a'); ctx.fillStyle = gr; ctx.fillRect(x0, y0 + 10, bw * k, 12);
    ctx.fillStyle = INK; for (const m of [0.66, 0.33]) ctx.fillRect(x0 + bw * m - 1.5, y0 + 7, 3, 18);
    font(ctx, 10, 800); ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(B.name, x0 + 2, y0 + 6); ctx.textAlign = 'right'; ctx.fillStyle = '#ff8a6a'; ctx.fillText(`FASE ${world.bossPhase} / 3`, x0 + bw - 2, y0 + 6);
    const pk = st ? world.bossStunT / 3.5 : o.poise / o.poiseMax; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, y0 + 25, bw, 4); ctx.fillStyle = st ? (Math.floor(world.time * 8) % 2 ? '#ffe27a' : '#ff9a3c') : world.bossTired > 0 ? '#9fe0ff' : '#cfd8ff'; ctx.fillRect(x0, y0 + 25, bw * pk, 4);
    font(ctx, 9, 800); ctx.textAlign = 'center'; ctx.fillStyle = st ? '#ffe27a' : '#cfd8ff'; ctx.fillText(st ? '¡ATURDIDO! ¡AHORA!' : world.bossTired > 0 ? '¡AGOTADO!' : 'RESISTENCIA', W / 2, y0 + 41);
    const M = world.msgBoss; if (M) { const a = Math.min(1, M.t * 3); ctx.save(); ctx.globalAlpha = a; (DB.UI.sfx || DB.UI.text)(ctx, M.text, W / 2, 205, 34, ['#ffffff', '#ff5a3c'], 'center'); ctx.restore(); } };
  /** TORNEO DEL PODER: quién sigue en pie (lista a la derecha) y la vida de cada rival sobre su cabeza. */
  const royaleHud = (ctx, world) => { const A = world.arena, p = world.player, C = DB.Config, L = world.fighters.filter(f => f !== p);
    for (const f of L) { if (!f.alive || f.ringOut || f === world.opp) continue; const [x, y] = A.proj(f.x, f.y, f.z + f.stats.hurtH + 34), sx = x - C.OX, sy = y + (A.lift || 0) * A.zoom * 0.9, k = f.hp / f.stats.maxHp;
      ctx.fillStyle = 'rgba(11,11,16,0.8)'; ctx.fillRect(sx - 30, sy - 4, 60, 8); ctx.fillStyle = k > 0.5 ? '#7dff6a' : k > 0.25 ? '#ffd23c' : '#ff4d4d'; ctx.fillRect(sx - 29, sy - 3, 58 * k, 6);
      font(ctx, 9, 700); ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeText(f.character.name, sx, sy - 7); ctx.fillStyle = '#fff'; ctx.fillText(f.character.name, sx, sy - 7); }
    const n = L.filter(f => f.alive && !f.ringOut).length, x0 = 12, y0 = DB.Config.VIEW_H - 62 - (24 + L.length * 17); slant(ctx, x0, y0, 156, 24 + L.length * 17, 8, 2); ctx.fillStyle = 'rgba(11,11,16,0.78)'; ctx.fill(); ink(ctx, 2);
    font(ctx, 11, 800); ctx.textAlign = 'left'; ctx.fillStyle = GOLD; ctx.fillText(`EN PIE: ${n + (p.alive && !p.ringOut ? 1 : 0)} / ${L.length + 1}`, x0 + 12, y0 + 16);
    L.forEach((f, i) => { const out = !f.alive || f.ringOut, y = y0 + 32 + i * 17; font(ctx, 10, 700); ctx.fillStyle = out ? '#6d6a66' : f === world.opp ? '#ff8a8a' : '#f2eee4'; ctx.fillText(f.character.name, x0 + 12, y);
      if (out) { ctx.strokeStyle = '#e8261c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 10, y - 4); ctx.lineTo(x0 + 110, y - 4); ctx.stroke(); } else { ctx.fillStyle = '#333'; ctx.fillRect(x0 + 112, y - 7, 34, 5); ctx.fillStyle = '#7dff6a'; ctx.fillRect(x0 + 112, y - 7, 34 * f.hp / f.stats.maxHp, 5); } }); };
  DB.HUD.drawIn = function (ctx, world) {
    if (world.mode !== 'versus') return old.call(this, ctx, world); W = DB.Config.VIEW_W;
    const v = world.v, p = world.player, o = world.opp;
    if (v.phase === 'event' && !world.practice) { storyEv(ctx, world); return; }   // SUCESO: pantalla de cine, sin marcadores
    danger(ctx, p, world); side(ctx, p, 1, '_hudHp', world); side(ctx, o, -1, '_hudHp2', world); clock(ctx, world); combo(ctx, world);
    if (world.practice) { practice(ctx, world); if (world.arena) world.arena.drawUI(ctx); skills(ctx, p); return; }
    banner(ctx, world); quotes(ctx, world); storyEv(ctx, world); winQuote(ctx, world);
    if (world.fuseFx) { const F = world.fuseFx, k = Math.min(1, F.t * 4), out = Math.min(1, (2.2 - F.t) * 3); ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2, 210); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);   // ¡FUSIÓN!
      (DB.UI.sfx || DB.UI.text)(ctx, F.how, 0, -30, 34, ['#ffffff', '#ffd23c'], 'center'); (DB.UI.sfx || DB.UI.text)(ctx, F.name, 0, 30, 64, ['#ffffff', F.col], 'center'); ctx.restore(); }
    { const q = world.player; if (q && q.alive && !world.practice && (q.comboTaken || 0) >= 3 && (q.state === 'hurt' || (q.state === 'knockdown' && !q.hardKD && q.z > 4)) && q.ki >= 30) {   // aviso: te están combeando → puedes escapar
        const k = 1 + Math.sin(performance.now() / 90) * 0.06, tch = DB.Touch && DB.Touch.visible(); ctx.save(); ctx.translate(W / 2, DB.Config.VIEW_H - 92); ctx.scale(k, k);
        (DB.UI.sfx || DB.UI.text)(ctx, tch ? '¡ESQUIVA = ESCAPE!  30 KI' : '¡SHIFT = ESCAPE!  30 KI', 0, 0, 24, ['#e8fbff', '#5fc8ff'], 'center'); ctx.restore(); } }
    if (world.arena) world.arena.drawUI(ctx); if (world.royale) royaleHud(ctx, world); if (world.bossCfg) bossHud(ctx, world);
    if (v.phase === 'intro' && v.round === 1 && v.t > 2.6 && !world.royale) { const touch = DB.Touch && DB.Touch.visible(); slant(ctx, W / 2 - 340, 122, 680, 54, 14, 3); ctx.fillStyle = 'rgba(11,11,16,0.88)'; ctx.fill(); ink(ctx, 3);
      font(ctx, 13, 700); ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(touch ? 'Joystick: moverte (en profundidad y en altura al volar)  ·  SALTO dos veces = ¡VOLAR!' : 'W / S: profundidad (volando: altura)  ·  K dos veces = ¡VOLAR!  ·  K otra vez = bajar', W / 2, 144);
      ctx.fillStyle = GOLD; ctx.fillText('H golpe fuerte  ·  W + H impulso  ·  S + H rebote  ·  J J + K lanzador  ·  G agarre', W / 2, 165); }
    if (!(world.arena && world.arena.clash) && world.v.phase !== 'event') skills(ctx, p);
  };
})();
