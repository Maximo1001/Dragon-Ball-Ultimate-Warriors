/* TEMA DE INTERFAZ "SCOUTER" (sustituye al estilo dorado anterior en todos los menús).
   Estética limpia y técnica: fondos oscuros con el mapa apagado, rejilla fina, franja diagonal naranja, paneles planos con esquina cortada
   y barra de acento, tipografía Saira Condensed en negrita (muy legible), botones planos naranja/negro y teclas oscuras.
   Se carga DESPUÉS de UI.js / Menus.js / Scenes.js y redefine sus primitivas, así que todas las pantallas heredan el estilo. */
(function () {
  const U = DB.UI, H = DB.Config.VIEW_H, BG = 'assets/backgrounds/';
  const T = U.THEME = { acc: '#3fa9ff', acc2: '#ffd23c', ink: '#07080d', panel: 'rgba(13,15,23,0.92)', line: 'rgba(255,255,255,0.12)', text: '#f2f4f8', muted: '#9aa3b8' };
  U.FONT = '"Saira Condensed", "Arial Narrow", Arial, sans-serif';
  const cut = (ctx, x, y, w, h, c) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h); ctx.lineTo(x + c, y + h); ctx.lineTo(x, y + h - c); ctx.closePath(); };
  U.cut = cut;

  /** Títulos y cifras: Saira Condensed negrita, sombra limpia y contorno fino. fill: color o [arriba, abajo]. */
  U.text = function (ctx, s, x, y, size, fill, align, stroke, lw) {
    ctx.font = `700 ${Math.round(size * 1.02)}px ${U.FONT}`; ctx.textAlign = align || 'left'; ctx.lineJoin = 'round';
    if ('letterSpacing' in ctx) ctx.letterSpacing = size >= 28 ? '1px' : '0px';
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(s, x + 1, y + Math.max(2, size / 14));
    ctx.strokeStyle = stroke && stroke !== '#10246e' && stroke !== '#1a0d00' ? stroke : 'rgba(5,6,12,0.9)'; ctx.lineWidth = lw ? Math.min(lw, 4) : Math.max(2, size / 11); ctx.strokeText(s, x, y);
    let f = fill || T.text; if (Array.isArray(fill) && size >= 28 && !/ff3a|ff5a|ff4a|a81010|ff3b/i.test(fill[1])) fill = ['#ffffff', '#dde3ee']; if (Array.isArray(fill)) { f = ctx.createLinearGradient(0, y - size * 0.8, 0, y); f.addColorStop(0, fill[0]); f.addColorStop(1, fill[1]); }
    ctx.fillStyle = f; ctx.fillText(s, x, y); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  };
  /** Texto corrido: tamaño mínimo legible. */
  U.plain = function (ctx, s, x, y, size, color, align, bold) { ctx.font = `${bold ? '700 ' : ''}${Math.max(13, Math.round(size * 1.12))}px ${U.BODY}`; ctx.textAlign = align || 'left'; ctx.fillStyle = color || T.text; ctx.fillText(s, x, y); };

  /** Fondo cinematográfico: escenario desenfocado y muy oscurecido, degradado lateral, rayos de luz suaves y brasas flotando. */
  const blurCache = {};
  const blurred = im => { const k = im.src; if (blurCache[k]) return blurCache[k]; const c = document.createElement('canvas'), w = c.width = Math.round(im.width / 8), h = c.height = Math.round(im.height / 8), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(im, 0, 0, w, h); return (blurCache[k] = c); };
  U.background = function (ctx, t, bg) {
    ctx.save(); ctx.translate(-DB.Config.OX, 0); const W = DB.Config.VIEW_W;
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
    if (bg) this.bgName = bg; const im = DB.Stage.img(BG + (this.bgName || 'montanas_bg') + '.jpg');
    if (im && im.complete && im.width) { const b = blurred(im); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.5; if ('filter' in ctx) ctx.filter = 'saturate(0.6) brightness(0.55)';
      const sc = Math.max(H / im.height, W / im.width) * 1.12, w = im.width * sc, off = (Math.sin(t * 0.04) * 0.5 + 0.5) * (w - W); ctx.drawImage(b, (off / w) * b.width, 0, b.width * W / w, b.height, 0, 0, W, H * 1.05); ctx.restore(); }
    const lg = ctx.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, 'rgba(5,6,10,0.92)'); lg.addColorStop(0.45, 'rgba(5,6,10,0.55)'); lg.addColorStop(1, 'rgba(5,6,10,0.25)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';   // rayos de luz desde arriba a la derecha
    for (let i = 0; i < 4; i++) { const x0 = W * (0.62 + i * 0.09) + Math.sin(t * 0.3 + i) * 30, g = ctx.createLinearGradient(x0, 0, x0 - 260, H); g.addColorStop(0, `rgba(120,190,255,${0.08 - i * 0.014})`); g.addColorStop(1, 'rgba(120,190,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 40 + i * 10, 0); ctx.lineTo(x0 - 200, H); ctx.lineTo(x0 - 300, H); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 26; i++) { const r = n => { const v = Math.sin((i + 1) * n * 12.9898) * 43758.5453; return v - Math.floor(v); }, y = H - ((t * (12 + r(3) * 22) + r(5) * H) % (H + 40)), x = r(7) * W + Math.sin(t * 0.8 + i) * 18, a = 0.25 + 0.35 * r(9);   // brasas
      ctx.fillStyle = `rgba(${150 + Math.round(r(11) * 80)},210,255,${a})`; ctx.beginPath(); ctx.arc(x, y, 1 + r(13) * 1.8, 0, 6.283); ctx.fill(); }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const bt = ctx.createLinearGradient(0, H - 70, 0, H); bt.addColorStop(0, 'rgba(0,0,0,0)'); bt.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = bt; ctx.fillRect(0, H - 70, W, 70);
    ctx.restore();
  };
  /** Esquinas de visor (HUD): cuatro escuadras finas del color de acento. */
  U.brackets = function (ctx, x, y, w, h, col, k) { k = k || 10; ctx.strokeStyle = col || T.acc; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x, y + k); ctx.lineTo(x, y); ctx.lineTo(x + k, y); ctx.moveTo(x + w - k, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + k);
    ctx.moveTo(x + w, y + h - k); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - k, y + h); ctx.moveTo(x + k, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - k); ctx.stroke(); };
  const rrect = (ctx, x, y, w, h, r) => { r = Math.min(r, h / 2, w / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  U.rrect = rrect;
  /** Panel de cristal: esquinas redondeadas, degradado suave, borde fino y un brillo superior. */
  U.panel = function (ctx, x, y, w, h, alpha) {
    ctx.save(); rrect(ctx, x, y, w, h, 16); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(20,26,40,0.86)'); g.addColorStop(1, 'rgba(8,10,18,0.9)'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(140,190,255,0.22)'; ctx.lineWidth = 1; ctx.stroke(); ctx.clip(); const hl = ctx.createLinearGradient(0, y, 0, y + 30); hl.addColorStop(0, 'rgba(255,255,255,0.07)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.fillRect(x, y, w, 30); ctx.restore();
  };
  /** Botón: pastilla redondeada. Elegido = degradado azul brillante con halo y flecha; normal = cristal oscuro con texto tenue. */
  U.button = function (ctx, x, y, w, h, label, selected, value, t) {
    ctx.save(); const fs = Math.max(15, Math.min(24, h * 0.42)), r = Math.min(14, h / 2);
    if (selected) { ctx.shadowColor = 'rgba(63,169,255,0.6)'; ctx.shadowBlur = 18; rrect(ctx, x, y, w, h, r); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(63,169,255,0.95)'); g.addColorStop(1, 'rgba(40,90,200,0.55)'); ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(200,230,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke(); const pulse = (t || performance.now() / 1000) * 6; ctx.fillStyle = '#ffffff'; ctx.beginPath(); const ax = x + w - 26 + Math.sin(pulse) * 2, ay = y + h / 2; ctx.moveTo(ax, ay - 6); ctx.lineTo(ax + 7, ay); ctx.lineTo(ax, ay + 6); ctx.closePath(); if (value == null) ctx.fill(); }
    else { rrect(ctx, x, y, w, h, r); ctx.fillStyle = 'rgba(14,18,30,0.6)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; ctx.stroke(); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px'; ctx.font = `700 ${fs}px ${U.FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = selected ? '#ffffff' : 'rgba(225,230,240,0.75)';
    ctx.fillText(label, x + 20, y + h / 2 + fs * 0.36);
    if (value != null) { ctx.font = `700 ${fs * 0.85}px ${U.FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = selected ? '#ffffff' : T.acc2; ctx.fillText(value, x + w - 20, y + h / 2 + fs * 0.32); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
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
