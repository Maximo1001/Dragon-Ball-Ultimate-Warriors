/* TEMA DE INTERFAZ MANGA (se carga después de Theme.js y redefine sus primitivas: todas las pantallas lo heredan).
   Tinta negra gruesa con filo blanco, papel crema, tramas de puntos (screentone), líneas de concentración y cinéticas,
   viñetas inclinadas y títulos con tipografía de onomatopeya (Bangers). Acento naranja (el gi de Goku) y oro. */
(function () {
  const U = DB.UI, H = DB.Config.VIEW_H, BG = 'assets/backgrounds/', INK = '#0b0b10', PAPER = '#fbf6e8', ORANGE = '#ff8a1e', GOLD = '#ffcf1f', RED = '#e8261c';
  const MF = '"Bangers", Impact, "Arial Black", sans-serif';
  const T = U.THEME = Object.assign(U.THEME || {}, { acc: ORANGE, acc2: GOLD, ink: INK, panel: 'rgba(12,12,16,0.92)', line: 'rgba(255,255,255,0.16)', text: '#f6f3ea', muted: '#b4b0a6' });
  const S = (...a) => U.slant(...a);
  const tone = (ctx, col, step) => U.tone(ctx, col, step);
  const ink = (ctx, lw, rim) => { ctx.lineJoin = 'round'; if (rim !== false) { ctx.strokeStyle = rim || '#ffffff'; ctx.lineWidth = lw + 4; ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(); };
  U.ink = ink;

  /** Títulos: onomatopeya de manga (Bangers, tinta gruesa, filo blanco y sombra dura). Textos pequeños: Saira con contorno. */
  U.text = function (ctx, s, x, y, size, fill, align, stroke) {
    if (size >= 20) { let f = fill; if (Array.isArray(fill)) { const blueish = /3fa9|7cc6|9fd0|bfe0|9fe6/i.test(fill[1]); f = blueish ? ['#ffffff', '#ffe08a'] : fill; } U.sfx(ctx, s, x, y, Math.round(size * 1.08), f || '#ffffff', align, stroke && /^#(ff|e8)/i.test(stroke) ? stroke : undefined); return; }
    ctx.font = `italic 800 ${Math.round(size * 1.04)}px ${U.FONT}`; ctx.textAlign = align || 'left'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, size / 5); ctx.strokeText(s, x, y);
    let f = Array.isArray(fill) ? fill[0] : fill; if (/3fa9|7cc6/i.test(f || '')) f = '#ffd27a'; ctx.fillStyle = f || T.text; ctx.fillText(s, x, y);
  };

  /** Fondo: el escenario apagado y en sepia bajo una trama de puntos, líneas de concentración que giran, franja diagonal naranja,
      salpicaduras de tinta y un marco de viñeta. */
  const cache = {};
  const toned = im => { const k = im.src; if (cache[k]) return cache[k]; const c = document.createElement('canvas'), w = c.width = Math.round(im.width / 3), h = c.height = Math.round(im.height / 3), x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, q = l < 0.28 ? 0.12 : l < 0.5 ? 0.32 : l < 0.72 ? 0.55 : 0.8;   // posterizado a tonos de tinta
      p[i] = 20 + q * 150; p[i + 1] = 18 + q * 128; p[i + 2] = 24 + q * 100; }
    x.putImageData(d, 0, 0); return (cache[k] = c); };
  U.background = function (ctx, t, bg) {
    ctx.save(); ctx.translate(-DB.Config.OX, 0); const W = DB.Config.VIEW_W;
    ctx.fillStyle = '#121016'; ctx.fillRect(0, 0, W, H);
    if (bg) this.bgName = bg; const im = DB.Stage.img(BG + (this.bgName || 'montanas_bg') + '.jpg');
    if (im && im.complete && im.width) { const b = toned(im); ctx.save(); ctx.globalAlpha = 0.55; ctx.imageSmoothingEnabled = true; const sc = Math.max(H / im.height, W / im.width) * 1.1, w = im.width * sc, off = (Math.sin(t * 0.04) * 0.5 + 0.5) * (w - W);
      ctx.drawImage(b, (off / w) * b.width, 0, b.width * W / w, b.height, 0, 0, W, H * 1.04); ctx.restore(); }
    ctx.fillStyle = tone(ctx, 'rgba(0,0,0,0.38)', 4); ctx.fillRect(0, 0, W, H);   // trama
    const lg = ctx.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, 'rgba(10,9,14,0.9)'); lg.addColorStop(0.5, 'rgba(10,9,14,0.45)'); lg.addColorStop(1, 'rgba(10,9,14,0.2)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    // líneas de concentración desde la derecha (giran despacio)
    ctx.save(); ctx.translate(W * 0.78, H * 0.55); ctx.rotate(t * 0.02); ctx.fillStyle = 'rgba(255,240,215,0.06)';
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, w2 = 0.008 + 0.01 * ((i * 5) % 3); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 90, Math.sin(a) * 90); ctx.lineTo(Math.cos(a - w2) * 1400, Math.sin(a - w2) * 1400); ctx.lineTo(Math.cos(a + w2) * 1400, Math.sin(a + w2) * 1400); ctx.fill(); }
    ctx.restore();
    // franja diagonal naranja con trama (como una viñeta de acción)
    ctx.save(); ctx.beginPath(); ctx.moveTo(W * 0.56, 0); ctx.lineTo(W * 0.72, 0); ctx.lineTo(W * 0.5, H); ctx.lineTo(W * 0.34, H); ctx.closePath(); ctx.fillStyle = 'rgba(255,138,30,0.13)'; ctx.fill(); ctx.clip(); ctx.fillStyle = tone(ctx, 'rgba(255,150,40,0.35)', 6); ctx.fillRect(0, 0, W, H); ctx.restore();
    // líneas cinéticas horizontales que pasan
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 14; i++) { const r = Math.sin(i * 51.3) * 43758.5, q = r - Math.floor(r), y = q * H, L = 160 + q * 420, x = ((q * 5000 + t * (260 + q * 400)) % (W + L)) - L; ctx.fillRect(x, y, L, 1 + q * 2.5); }
    // motas de tinta / chispas
    for (let i = 0; i < 22; i++) { const r = n => { const v = Math.sin((i + 1) * n * 12.9898) * 43758.5453; return v - Math.floor(v); }, y = H - ((t * (10 + r(3) * 18) + r(5) * H) % (H + 40)), x = r(7) * W + Math.sin(t * 0.7 + i) * 14;
      ctx.fillStyle = i % 3 ? `rgba(255,${180 + Math.round(r(11) * 60)},90,${0.25 + 0.3 * r(9)})` : 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x, y, 1 + r(13) * 2, 0, 6.283); ctx.fill(); }
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // marco de viñeta: canal de tinta con filo blanco
    ctx.lineJoin = 'miter'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.strokeRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.restore();
  };
  /** Esquinas de visor → esquinas de tinta. */
  U.brackets = function (ctx, x, y, w, h, col, k) { k = k || 10; ctx.strokeStyle = col || ORANGE; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(x, y + k); ctx.lineTo(x, y); ctx.lineTo(x + k, y); ctx.moveTo(x + w - k, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + k);
    ctx.moveTo(x + w, y + h - k); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - k, y + h); ctx.moveTo(x + k, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - k); ctx.stroke(); };
  /** Panel: viñeta de tinta (negro con trama tenue), contorno negro grueso con filo blanco y pestaña naranja. */
  U.panel = function (ctx, x, y, w, h, alpha) {
    const sk = Math.min(12, h * 0.15); ctx.save(); S(ctx, x, y, w, h, sk, 2); ctx.fillStyle = `rgba(14,13,18,${alpha == null ? 0.92 : alpha})`; ctx.fill(); ink(ctx, 3);
    S(ctx, x, y, w, h, sk, 2); ctx.clip(); ctx.fillStyle = tone(ctx, 'rgba(255,255,255,0.05)', 4); ctx.fillRect(x, y, w, h);
    ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + sk + 6, y); ctx.lineTo(x + 6, y + h); ctx.lineTo(x, y + h); ctx.fill(); ctx.restore();
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i === 0 ? RED : i === 1 ? ORANGE : GOLD; S(ctx, x + w - 50 + i * 12, y - 4, 8, 10, 3, 1); ctx.fill(); }   // marcas de color en la esquina
  };
  /** Botón. Elegido: viñeta de papel con tinta gruesa, bloque de sombra naranja desplazado, líneas cinéticas y texto negro.
      Normal: ficha negra con filo blanco. */
  U.button = function (ctx, x, y, w, h, label, selected, value, t) {
    t = t || performance.now() / 1000; ctx.save(); const fs = Math.max(16, Math.min(28, h * 0.5)), sk = Math.min(16, h * 0.3), off = selected ? 10 + Math.sin(t * 6) * 1.5 : 0; x += off;
    if (selected) {
      S(ctx, x + 6, y + 6, w, h, sk, 2); ctx.fillStyle = ORANGE; ctx.fill(); ctx.save(); S(ctx, x + 6, y + 6, w, h, sk, 2); ctx.clip(); ctx.fillStyle = tone(ctx, 'rgba(160,40,0,0.5)', 4); ctx.fillRect(x, y, w + 10, h + 10); ctx.restore(); S(ctx, x + 6, y + 6, w, h, sk, 2); ink(ctx, 3, false);   // sombra con trama
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 4; i++) { const ly = y + 6 + i * (h - 12) / 3, L = 30 + i * 12; ctx.fillRect(x - 12 - L, ly, L, 2); }   // líneas de movimiento
      S(ctx, x, y, w, h, sk, 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.save(); S(ctx, x, y, w, h, sk, 2); ctx.clip();
      ctx.fillStyle = tone(ctx, 'rgba(11,11,16,0.12)', 4); ctx.fillRect(x + w * 0.55, y, w * 0.45, h);
      const sx = x - 80 + ((t * 320) % (w + 160)); ctx.fillStyle = 'rgba(255,207,31,0.35)'; ctx.beginPath(); ctx.moveTo(sx, y + h); ctx.lineTo(sx + 26, y + h); ctx.lineTo(sx + 26 + h * 0.6, y); ctx.lineTo(sx + h * 0.6, y); ctx.fill(); ctx.restore();
      S(ctx, x, y, w, h, sk, 2); ink(ctx, 3.5);
      U.dragonBall(ctx, x + sk + 12, y + h / 2, Math.min(11, h * 0.26) + Math.sin(t * 8) * 1, 4);
    } else { S(ctx, x, y, w, h, sk, 2); ctx.fillStyle = 'rgba(14,13,18,0.86)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); S(ctx, x, y, w, h, sk, 2); ctx.clip(); ctx.fillStyle = 'rgba(255,138,30,0.7)'; ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + sk + 5, y); ctx.lineTo(x + 5, y + h); ctx.lineTo(x, y + h); ctx.fill(); ctx.restore(); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px'; ctx.font = `${fs}px ${MF}`; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
    const lx = x + sk + (selected ? 30 : 22), ly = y + h / 2 + fs * 0.36;
    if (selected) { ctx.fillStyle = INK; ctx.fillText(label, lx, ly); } else { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeText(label, lx, ly); ctx.fillStyle = 'rgba(240,236,226,0.85)'; ctx.fillText(label, lx, ly); }
    if (value != null) { ctx.font = `${fs * 0.9}px ${MF}`; ctx.textAlign = 'right'; ctx.fillStyle = selected ? RED : GOLD; ctx.fillText(value, x + w - sk - 14, y + h / 2 + fs * 0.32); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
  };
  /** Barra (estadísticas, progreso): casquillo de tinta, relleno con brillo y marcas. */
  U.bar = function (ctx, x, y, w, h, k, c1, c2) {
    ctx.fillStyle = INK; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); ctx.fillStyle = '#2a2830'; ctx.fillRect(x, y, w, h); const kw = Math.round(w * Math.max(0, Math.min(1, k)));
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, c1); g.addColorStop(1, c2 || c1); ctx.fillStyle = g; ctx.fillRect(x, y, kw, h);
    ctx.fillStyle = INK; for (let i = 1; i < 10; i++) ctx.fillRect(x + Math.round(w * i / 10), y, 1.5, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(x - 2.5, y - 2.5, w + 5, h + 5);
  };
  /** Tecla: ficha de papel con tinta. */
  U.key = function (ctx, x, y, label, size) {
    size = size || 22; ctx.font = `${Math.max(12, size * 0.66)}px ${MF}`; const w = Math.max(size, ctx.measureText(label).width + 14);
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, size, 4); else ctx.rect(x, y, w, size); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + size * 0.74); return w;
  };
  /** Logotipo: DRAGON BALL en amarillo-naranja con tinta roja y negra (como el del manga) y ULTIMATE WARRIORS en una banda de tinta. */
  U.logo = function (ctx, x, y, s, t) {
    ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; if ('letterSpacing' in ctx) ctx.letterSpacing = `${4 * s}px`;
    ctx.font = `${100 * s}px ${MF}`; ctx.fillStyle = INK; ctx.fillText('DRAGON BALL', x + 6 * s, y + 7 * s);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 22 * s; ctx.strokeText('DRAGON BALL', x, y); ctx.strokeStyle = INK; ctx.lineWidth = 15 * s; ctx.strokeText('DRAGON BALL', x, y); ctx.strokeStyle = '#c0180e'; ctx.lineWidth = 7 * s; ctx.strokeText('DRAGON BALL', x, y);
    const g = ctx.createLinearGradient(0, y - 80 * s, 0, y); g.addColorStop(0, '#fffbd0'); g.addColorStop(0.45, '#ffd21f'); g.addColorStop(1, '#ff7a0a'); ctx.fillStyle = g; ctx.fillText('DRAGON BALL', x, y);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 600 * s, y - 80 * s, 1200 * s, 30 * s); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillText('DRAGON BALL', x, y); ctx.restore();
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${9 * s}px`; ctx.font = `${30 * s}px ${MF}`; S(ctx, x - 230 * s, y + 14 * s, 460 * s, 40 * s, 14 * s, 2); ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * s; ctx.stroke();
    ctx.fillStyle = ORANGE; ctx.fillText('ULTIMATE WARRIORS', x + 4 * s, y + 45 * s); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
    U.dragonBall(ctx, x + 330 * s, y - 40 * s + Math.sin(t * 2) * 3, 24 * s, 4); U.dragonBall(ctx, x - 332 * s, y - 40 * s + Math.sin(t * 2 + 2) * 3, 18 * s, 1);
  };
})();
