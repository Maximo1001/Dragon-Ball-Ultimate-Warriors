/* Biblioteca de interfaz con estética Dragon Ball: texto con contorno, Bolas de Dragón, fondo de rayos de energía, paneles y botones inclinados. */
DB.UI = {
  FONT: '"Bangers", "Impact", "Arial Black", sans-serif',   // títulos: Bangers (incluida en assets/fonts, funciona sin conexión)
  BODY: '"Saira Condensed", "Arial Narrow", Arial, sans-serif',   // textos: Saira Condensed (deportiva y legible)
  /** Texto con contorno. fill puede ser un color o un array [arriba, abajo] para degradado vertical. */
  text(ctx, s, x, y, size, fill, align, stroke, lw) {
    ctx.font = `italic 900 ${size}px ${this.FONT}`; ctx.textAlign = align || 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = lw || Math.max(3, size / 6);
    ctx.strokeStyle = stroke || '#1a0d00'; ctx.strokeText(s, x, y);
    if (Array.isArray(fill)) { const g = ctx.createLinearGradient(0, y - size * 0.8, 0, y + size * 0.1); g.addColorStop(0, fill[0]); g.addColorStop(1, fill[1]); ctx.fillStyle = g; } else ctx.fillStyle = fill || '#fff';
    ctx.fillText(s, x, y);
  },
  plain(ctx, s, x, y, size, color, align, bold) { ctx.font = `${bold ? "bold " : ""}${Math.round(size * 1.12)}px ${DB.UI.BODY}`; ctx.textAlign = align || 'left'; ctx.fillStyle = color || '#fff'; ctx.fillText(s, x, y); },
  /** Bola de Dragón de n estrellas. */
  dragonBall(ctx, x, y, r, n) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.45, '#ffa51f'); g.addColorStop(1, '#c2540a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#5a2200'; ctx.lineWidth = Math.max(1, r / 8); ctx.stroke();
    ctx.fillStyle = '#d3150f'; const sr = r * 0.2, pos = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, 0.6], [1, 0.6], [0, -0.8]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], 6: [[-1, -1.2], [1, -1.2], [-1, 0], [1, 0], [-1, 1.2], [1, 1.2]], 7: [[-1, -1.2], [1, -1.2], [-1, 0], [1, 0], [-1, 1.2], [1, 1.2], [0, -0.0]] }[n] || [[0, 0]];
    for (const [px, py] of pos) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? sr * 0.45 : sr; ctx.lineTo(x + px * r * 0.42 + Math.cos(a) * rr, y + py * r * 0.36 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  },
  /** Dibuja una imagen cubriendo TODO el ancho visible (incluidos los márgenes de pantallas panorámicas). k = zoom extra, px = desplazamiento. */
  cover(ctx, im, k, px, py) { const C = DB.Config, W = C.VIEW_W, H = C.VIEW_H, sc = Math.max(W / im.width, H / im.height) * (k || 1), w = im.width * sc, h = im.height * sc; ctx.drawImage(im, 0, 0, im.width, im.height, -C.OX + (W - w) / 2 + (px || 0), (H - h) / 2 + (py || 0), w, h); },
  /** Fondo animado: cielo crepuscular, rayos de energía giratorios y suelo. */
  background(ctx, t) {
    const W = DB.Config.VIEW_W, H = DB.Config.VIEW_H, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1b4a'); g.addColorStop(0.55, '#2a4fa8'); g.addColorStop(0.82, '#ff9a3c'); g.addColorStop(1, '#ffd36a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H * 0.78); ctx.rotate(t * 0.05);
    for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI * 2 / 16); ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,220,120,0.07)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -900); ctx.lineTo(60, -900); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#1b2a55'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.86); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, H * 0.86 - 14 - Math.abs(Math.sin(x * 0.013)) * 34); ctx.lineTo(W, H); ctx.fill();
    for (let i = 0; i < 24; i++) { const k = (t * 0.2 + i * 0.37) % 1, x = (i * 97) % W, y = H - k * H; ctx.fillStyle = `rgba(255,230,150,${0.5 * (1 - k)})`; ctx.fillRect(x, y, 3, 3); }   // chispas de Ki ascendentes
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,20,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  },
  logo(ctx, x, y, s, t) {
    this.text(ctx, 'DRAGON BALL', x, y, 78 * s, ['#fff7b0', '#ff9a14'], 'center', '#14308a', 11 * s);
    this.text(ctx, 'ULTIMATE WARRIORS', x, y + 52 * s, 38 * s, ['#ffffff', '#9fd0ff'], 'center', '#14308a', 7 * s);
    this.dragonBall(ctx, x - 330 * s, y - 28 * s + Math.sin(t * 2) * 3, 26 * s, 4); this.dragonBall(ctx, x + 330 * s, y - 28 * s + Math.sin(t * 2 + 2) * 3, 26 * s, 7);
  },
  panel(ctx, x, y, w, h, alpha) {
    ctx.fillStyle = `rgba(8,10,34,${alpha == null ? 0.78 : alpha})`; ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 14, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffb81c'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 6, y + 4, w - 12, 1);
  },
  button(ctx, x, y, w, h, label, selected, value, t) {
    const sk = 16; ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sk, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    if (selected) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#ff9a14'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(15,25,70,0.82)';
    ctx.fill(); ctx.strokeStyle = selected ? '#fff' : '#ffb81c'; ctx.lineWidth = selected ? 4 : 2; ctx.stroke();
    this.text(ctx, label, x + 34, y + h * 0.68, h * 0.5, selected ? '#2a1200' : '#fff', 'left', selected ? '#fff4b0' : '#1a0d00', selected ? 1 : undefined);
    if (value != null) this.text(ctx, value, x + w - 34, y + h * 0.68, h * 0.46, selected ? '#2a1200' : '#ffd23c', 'right', selected ? '#fff4b0' : '#1a0d00', selected ? 1 : undefined);
    if (selected) this.dragonBall(ctx, x + 14, y + h / 2, 11 + Math.sin(t * 8) * 1.5, 4);
  },
  bar(ctx, x, y, w, h, k, c1, c2, back) {
    ctx.fillStyle = '#120a02'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); ctx.fillStyle = back || '#222'; ctx.fillRect(x, y, w, h);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; const kw = Math.round(w * Math.max(0, Math.min(1, k))); ctx.fillRect(x, y, kw, h);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x, y, kw, Math.max(2, h * 0.28)); ctx.strokeStyle = '#f7a81b'; ctx.lineWidth = 2; ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  },
  key(ctx, x, y, label, size) {   // etiqueta de tecla
    size = size || 22; ctx.font = `bold ${size * 0.62}px ${DB.UI.BODY}`; const w = Math.max(size, ctx.measureText(label).width + 14);
    ctx.fillStyle = '#f4f4f4'; ctx.strokeStyle = '#1a1a2a'; ctx.lineWidth = 2; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, size, 5); else ctx.rect(x, y, w, size); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1a1a2a'; ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + size * 0.7); return w;
  }
};
/** Lista de opciones navegable con teclado (arriba/abajo, izquierda/derecha para valores, confirmar) y ratón. */
DB.Menu = class {
  constructor(items) { this.items = items; this.sel = 0; this.rects = []; }
  update() {
    const I = DB.Input, n = this.items.length;
    if (I.wasPressed('up')) { this.sel = (this.sel + n - 1) % n; DB.Audio.play('block'); }
    if (I.wasPressed('down')) { this.sel = (this.sel + 1) % n; DB.Audio.play('block'); }
    const it = this.items[this.sel];
    if (it.change && I.wasPressed('left')) { it.change(-1); DB.Audio.play('block'); } if (it.change && I.wasPressed('right')) { it.change(1); DB.Audio.play('block'); }
    if (I.wasPressed('confirm') && it.action) { DB.Audio.play('hit'); it.action(); return; }
    const m = I.mouse;
    if (m.moved || m.clicked) for (let i = 0; i < this.rects.length; i++) { const r = this.rects[i]; if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) {
      this.sel = i; if (m.clicked) { const itm = this.items[i]; if (itm.change && m.x > r.x + r.w * 0.55) itm.change(1); else if (itm.change && m.x < r.x + r.w * 0.45 && false) itm.change(-1); else if (itm.action) { DB.Audio.play('hit'); itm.action(); return; } else if (itm.change) itm.change(1); } } }
  }
  draw(ctx, x, y, w, h, gap, t) {
    this.rects = [];
    this.items.forEach((it, i) => { const yy = y + i * (h + gap); this.rects.push({ x, y: yy, w, h }); DB.UI.button(ctx, x, yy, w, h, it.label, i === this.sel, it.value ? it.value() : null, t); });
  }
};
