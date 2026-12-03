/* TEMA DE INTERFAZ "SCOUTER" (sustituye al estilo dorado anterior en todos los menús).
   Estética limpia y técnica: fondos oscuros con el mapa apagado, rejilla fina, franja diagonal naranja, paneles planos con esquina cortada
   y barra de acento, tipografía Saira Condensed en negrita (muy legible), botones planos naranja/negro y teclas oscuras.
   Se carga DESPUÉS de UI.js / Menus.js / Scenes.js y redefine sus primitivas, así que todas las pantallas heredan el estilo. */
(function () {
  const U = DB.UI, H = DB.Config.VIEW_H, BG = 'assets/backgrounds/';
  const T = U.THEME = { acc: '#ff6b1a', acc2: '#35d6ff', ink: '#07080d', panel: 'rgba(13,15,23,0.92)', line: 'rgba(255,255,255,0.12)', text: '#f2f4f8', muted: '#9aa3b8' };
  U.FONT = '"Saira Condensed", "Arial Narrow", Arial, sans-serif';
  const cut = (ctx, x, y, w, h, c) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.closePath(); };
  U.cut = cut;

  /** Títulos y cifras: Saira Condensed negrita, sombra limpia y contorno fino. fill: color o [arriba, abajo]. */
  U.text = function (ctx, s, x, y, size, fill, align, stroke, lw) {
    ctx.font = `700 ${Math.round(size * 1.02)}px ${U.FONT}`; ctx.textAlign = align || 'left'; ctx.lineJoin = 'round';
    if ('letterSpacing' in ctx) ctx.letterSpacing = size >= 28 ? '1px' : '0px';
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(s, x + 1, y + Math.max(2, size / 14));
    ctx.strokeStyle = stroke && stroke !== '#10246e' && stroke !== '#1a0d00' ? stroke : 'rgba(5,6,12,0.9)'; ctx.lineWidth = lw ? Math.min(lw, 4) : Math.max(2, size / 11); ctx.strokeText(s, x, y);
    let f = fill || T.text; if (Array.isArray(fill)) { f = ctx.createLinearGradient(0, y - size * 0.8, 0, y); f.addColorStop(0, fill[0]); f.addColorStop(1, fill[1]); }
    ctx.fillStyle = f; ctx.fillText(s, x, y); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  };
  /** Texto corrido: tamaño mínimo legible. */
  U.plain = function (ctx, s, x, y, size, color, align, bold) { ctx.font = `${bold ? '700 ' : ''}${Math.max(13, Math.round(size * 1.12))}px ${U.BODY}`; ctx.textAlign = align || 'left'; ctx.fillStyle = color || T.text; ctx.fillText(s, x, y); };

  /** Fondo: mapa apagado y desaturado + rejilla + franja diagonal de acento + línea de escaneo + viñeta. */
  U.background = function (ctx, t, bg) {
    ctx.save(); ctx.translate(-DB.Config.OX, 0); const W = DB.Config.VIEW_W;
    ctx.fillStyle = T.ink; ctx.fillRect(0, 0, W, H);
    if (bg) this.bgName = bg; const im = DB.Stage.img(BG + (this.bgName || 'montanas_bg') + '.jpg');
    if (im) { ctx.save(); if ('filter' in ctx) ctx.filter = 'grayscale(0.55) brightness(0.42) contrast(1.1)'; else ctx.globalAlpha = 0.35;
      const sc = Math.max(H / im.height, W / im.width) * 1.08, w = im.width * sc, off = (Math.sin(t * 0.05) * 0.5 + 0.5) * (w - W); ctx.drawImage(im, off / sc, 0, W / sc, im.height, 0, 0, W, H * 1.08); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.035)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = 0; x < W; x += 40) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); } for (let y = 0; y < H; y += 40) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); } ctx.stroke();
    ctx.fillStyle = 'rgba(255,107,26,0.10)'; ctx.beginPath(); ctx.moveTo(W * 0.62, 0); ctx.lineTo(W * 0.8, 0); ctx.lineTo(W * 0.58, H); ctx.lineTo(W * 0.4, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,107,26,0.18)'; ctx.beginPath(); ctx.moveTo(W * 0.81, 0); ctx.lineTo(W * 0.83, 0); ctx.lineTo(W * 0.61, H); ctx.lineTo(W * 0.59, H); ctx.closePath(); ctx.fill();
    const sy = (t * 60) % (H + 80) - 40; const sg = ctx.createLinearGradient(0, sy - 40, 0, sy + 40); sg.addColorStop(0, 'rgba(53,214,255,0)'); sg.addColorStop(0.5, 'rgba(53,214,255,0.05)'); sg.addColorStop(1, 'rgba(53,214,255,0)'); ctx.fillStyle = sg; ctx.fillRect(0, sy - 40, W, 80);
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = T.acc; ctx.fillRect(0, 0, W, 3); ctx.restore();
  };
  /** Panel plano con esquina cortada, borde fino y barra de acento a la izquierda. */
  U.panel = function (ctx, x, y, w, h, alpha) {
    ctx.save(); cut(ctx, x, y, w, h, 12); ctx.fillStyle = alpha != null && alpha < 0.75 ? `rgba(13,15,23,${Math.max(0.7, alpha)})` : T.panel; ctx.fill();
    ctx.strokeStyle = T.line; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = T.acc; ctx.fillRect(x, y + 10, 3, Math.max(8, h - 20)); ctx.restore();
  };
  /** Botón plano: seleccionado = relleno naranja con texto oscuro; normal = oscuro con texto claro. */
  U.button = function (ctx, x, y, w, h, label, selected, value, t) {
    ctx.save(); cut(ctx, x, y, w, h, Math.min(14, h / 3));
    ctx.fillStyle = selected ? T.acc : 'rgba(16,18,28,0.92)'; ctx.fill(); ctx.strokeStyle = selected ? '#ffd2b8' : T.line; ctx.lineWidth = selected ? 2 : 1; ctx.stroke();
    if (!selected) { ctx.fillStyle = 'rgba(255,107,26,0.8)'; ctx.fillRect(x, y + 6, 3, h - 12); }
    const fs = Math.max(15, Math.min(26, h * 0.44)); ctx.font = `700 ${fs}px ${U.FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = selected ? '#0b0b10' : T.text;
    ctx.fillText((selected ? '› ' : '') + label, x + 22, y + h / 2 + fs * 0.36);
    if (value != null) { ctx.font = `700 ${fs * 0.9}px ${U.FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = selected ? '#1a0a00' : T.acc2; ctx.fillText(value, x + w - 22, y + h / 2 + fs * 0.33); }
    ctx.restore();
  };
  U.bar = function (ctx, x, y, w, h, k, c1, c2, back) {
    ctx.fillStyle = back || '#1a1d28'; ctx.fillRect(x, y, w, h); const kw = Math.round(w * Math.max(0, Math.min(1, k)));
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, c2 || c1); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(x, y, kw, h);
    ctx.strokeStyle = T.line; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  };
  U.key = function (ctx, x, y, label, size) {
    size = size || 22; ctx.font = `700 ${Math.max(12, size * 0.6)}px ${U.BODY}`; const w = Math.max(size, ctx.measureText(label).width + 14);
    ctx.fillStyle = '#1c2030'; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, size, 4); else ctx.rect(x, y, w, size); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + size * 0.7); return w;
  };
  /** Logotipo: DRAGON BALL en blanco con subrayado naranja, ULTIMATE WARRIORS en el color de acento y una Bola de Dragón. */
  U.logo = function (ctx, x, y, s, t) {
    ctx.save(); ctx.textAlign = 'center'; if ('letterSpacing' in ctx) ctx.letterSpacing = `${6 * s}px`;
    ctx.font = `700 ${86 * s}px ${U.FONT}`; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText('DRAGON BALL', x + 3, y + 4); ctx.fillStyle = '#ffffff'; ctx.fillText('DRAGON BALL', x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${10 * s}px`; ctx.font = `700 ${26 * s}px ${U.FONT}`; ctx.fillStyle = T.acc; ctx.fillText('ULTIMATE WARRIORS', x, y + 44 * s);
    ctx.fillRect(x - 230 * s, y + 14 * s, 460 * s, 3 * s); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
    U.dragonBall(ctx, x + 300 * s, y - 34 * s + Math.sin(t * 2) * 3, 20 * s, 4);
  };
})();
