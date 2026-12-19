'use strict';
/* PULIDO DE LA INTERFAZ (se carga después de MangaTheme.js; todas las pantallas lo heredan):
   - U.ease: valores que se deslizan suaves (selección de tarjetas, retratos, botones) en vez de saltar.
   - Botones de los menús que se encienden y apagan con un fundido y un desliz (sin parpadeos).
   - TRANSICIÓN entre pantallas: la pantalla anterior se parte en tres viñetas diagonales de manga que salen disparadas,
     con filo de tinta y líneas cinéticas, y deja ver la nueva (sustituye al fundido a negro). */
(function () {
  const U = DB.UI, C = DB.Config, INK = '#0b0b10';
  const EZ = {}; let last = performance.now();
  /** Valor suavizado: se acerca a 'target' a la velocidad k (por segundo). La clave lleva la pantalla actual (no se mezclan entre menús). */
  U.ease = function (key, target, k) { const id = (DB.Game && DB.Game.state) + ':' + key, now = performance.now(), e = EZ[id];
    if (!e) { EZ[id] = { v: target, t: now }; return target; } const dt = Math.min(0.1, (now - e.t) / 1000); e.t = now; e.v += (target - e.v) * Math.min(1, dt * (k || 14)); if (Math.abs(e.v - target) < 0.02) e.v = target; return e.v; };

  // ---------- Botones con fundido ----------
  const button0 = U.button;
  U.button = function (ctx, x, y, w, h, label, selected, value, t) {
    const e = typeof selected === 'number' ? selected : selected ? 1 : 0;
    if (e <= 0.02) return button0(ctx, x, y, w, h, label, false, value, t);
    if (e >= 0.98) return button0(ctx, x, y, w, h, label, true, value, t);
    button0(ctx, x, y, w, h, label, false, value, t); ctx.save(); ctx.globalAlpha *= e; button0(ctx, x - (1 - e) * 14, y, w, h, label, true, value, t); ctx.restore();
  };
  DB.Menu.prototype.draw = function (ctx, x, y, w, h, gap, t) {
    this.rects = []; const now = performance.now(), dt = Math.min(0.1, (now - (this._t || now)) / 1000); this._t = now; this.ev = this.ev || [];
    this.items.forEach((it, i) => { const yy = y + i * (h + gap); this.rects.push({ x, y: yy, w, h }); const tg = i === this.sel ? 1 : 0; let e = this.ev[i] == null ? tg : this.ev[i]; e += (tg - e) * Math.min(1, dt * 16); if (Math.abs(e - tg) < 0.02) e = tg; this.ev[i] = e;
      U.button(ctx, x, yy, w, h, it.label, e, it.value ? it.value() : null, t); });
  };

  // ---------- Paneles más limpios: sombra suave, degradado, filo fino y un acento naranja ----------
  U.panel = function (ctx, x, y, w, h, alpha) {
    const sk = Math.min(12, h * 0.15), a = alpha == null ? 0.92 : alpha; ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; U.slant(ctx, x, y, w, h, sk, 2); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(26,24,32,${a})`); g.addColorStop(1, `rgba(10,9,14,${a})`); ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5; ctx.stroke();
    U.slant(ctx, x, y, w, h, sk, 2); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, Math.min(18, h * 0.3));   // brillo de arriba
    const ag = ctx.createLinearGradient(x, 0, x + w, 0); ag.addColorStop(0, 'rgba(255,138,30,0.95)'); ag.addColorStop(0.6, 'rgba(255,207,31,0.5)'); ag.addColorStop(1, 'rgba(255,207,31,0)'); ctx.fillStyle = ag; ctx.fillRect(x, y, w, 3);   // acento
    ctx.fillStyle = 'rgba(255,138,30,0.9)'; ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + sk + 4, y); ctx.lineTo(x + 4, y + h); ctx.lineTo(x, y + h); ctx.fill(); ctx.restore();
  };

  // ================= REDISEÑO DE LOS MENÚS: manga suave y elegante =================
  const MF = '"Bangers", Impact, "Arial Black", sans-serif', ORANGE = '#ff8a1e', GOLD = '#ffcf3a', H = C.VIEW_H;
  const bgCache = {}, soft = im => { const k = im.src; if (bgCache[k]) return bgCache[k]; const c = document.createElement('canvas'); c.width = Math.round(im.width / 2); c.height = Math.round(im.height / 2); const x = c.getContext('2d');
    x.filter = 'grayscale(0.55) sepia(0.35) brightness(0.55) contrast(1.1) blur(1px)'; x.drawImage(im, 0, 0, c.width, c.height); return (bgCache[k] = c); };
  let tone = null; const toneC = () => { if (tone) return tone; const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.arc(4, 4, 1.3, 0, 6.283); x.fill(); return (tone = c); };
  /** FONDO: escenario apagado y desenfocado, dos resplandores de color, un barrido de luz en diagonal, trama de puntos en las esquinas, líneas cinéticas finas y un filete dorado. */
  U.background = function (ctx, t, bg) {
    ctx.save(); ctx.translate(-C.OX, 0); const W = C.VIEW_W;
    const g0 = ctx.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#0b0d18'); g0.addColorStop(1, '#150f20'); ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
    if (bg) this.bgName = bg; const im = DB.Stage.img('assets/backgrounds/' + (this.bgName || 'montanas_bg') + '.jpg');
    if (im && im.complete && im.width) { const b = soft(im), sc = Math.max(H / b.height, W / b.width) * 1.12, w = b.width * sc, off = (Math.sin(t * 0.035) * 0.5 + 0.5) * (w - W); ctx.globalAlpha = 0.5; ctx.drawImage(b, -off, -H * 0.04, w, b.height * sc); ctx.globalAlpha = 1; }
    for (const [cx, cy, r, c] of [[W * 0.78, H * 0.45, H * 0.9, 'rgba(255,128,30,0.2)'], [W * 0.15, H * 0.75, H * 0.8, 'rgba(60,120,255,0.14)']]) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    { const sx = ((t * 90) % (W + 900)) - 450; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(sx - 220, 0, sx + 220, 0); g.addColorStop(0, 'rgba(255,220,160,0)'); g.addColorStop(0.5, 'rgba(255,220,160,0.06)'); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - 120, 0); ctx.lineTo(sx + 320, 0); ctx.lineTo(sx + 120, H); ctx.lineTo(sx - 320, H); ctx.fill(); ctx.restore(); }
    { const pat = ctx.createPattern(toneC(), 'repeat'); for (const [x0, y0, r] of [[0, H, H * 0.55], [W, 0, H * 0.45]]) { ctx.save(); const g = ctx.createRadialGradient(x0, y0, 0, x0, y0, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.beginPath(); ctx.arc(x0, y0, r, 0, 6.283); ctx.clip(); ctx.globalAlpha = 0.16; ctx.fillStyle = pat; ctx.fillRect(x0 - r, y0 - r, r * 2, r * 2); ctx.restore(); } }
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 10; i++) { const r = Math.sin(i * 51.3) * 43758.5, q = r - Math.floor(r), y = q * H, L = 200 + q * 500, x = ((q * 5000 + t * (140 + q * 260)) % (W + L)) - L; ctx.fillRect(x, y, L, 1 + q * 1.5); }
    for (let i = 0; i < 16; i++) { const r = n => { const v = Math.sin((i + 1) * n * 12.9898) * 43758.5453; return v - Math.floor(v); }, y = H - ((t * (8 + r(3) * 14) + r(5) * H) % (H + 40)), x = r(7) * W + Math.sin(t * 0.6 + i) * 12; ctx.fillStyle = `rgba(255,${190 + Math.round(r(11) * 50)},110,${0.18 + 0.25 * r(9)})`; ctx.beginPath(); ctx.arc(x, y, 1 + r(13) * 1.6, 0, 6.283); ctx.fill(); }
    const hd = ctx.createLinearGradient(0, 0, 0, 120); hd.addColorStop(0, 'rgba(5,5,10,0.55)'); hd.addColorStop(1, 'rgba(5,5,10,0)'); ctx.fillStyle = hd; ctx.fillRect(0, 0, W, 120);   // franja de cabecera: los títulos resaltan
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,207,58,0.28)'; ctx.lineWidth = 1; ctx.strokeRect(10.5, 10.5, W - 21, H - 21);
    ctx.strokeStyle = 'rgba(255,207,58,0.8)'; ctx.lineWidth = 2; for (const [x, y, dx, dy] of [[10, 10, 1, 1], [W - 10, 10, -1, 1], [10, H - 10, 1, -1], [W - 10, H - 10, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + dy * 22); ctx.lineTo(x, y); ctx.lineTo(x + dx * 22, y); ctx.stroke(); }
    ctx.restore();
  };
  /** BOTÓN: ficha inclinada de cristal oscuro; elegido: degradado naranja-oro con brillo, resplandor y flecha. (El fundido entre los dos lo hace el envoltorio de arriba.) */
  const btn = function (ctx, x, y, w, h, label, selected, value, t) {
    t = t || performance.now() / 1000; ctx.save(); const fs = Math.max(16, Math.min(26, h * 0.5)), sk = Math.min(14, h * 0.3), S = U.slant;
    if (selected) { x += 8; ctx.shadowColor = 'rgba(255,150,30,0.7)'; ctx.shadowBlur = 20; S(ctx, x, y, w, h, sk, 3); const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, ORANGE); g.addColorStop(1, GOLD); ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0;
      ctx.save(); S(ctx, x, y, w, h, sk, 3); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x, y, w, h * 0.42); const sx = x - 80 + ((t * 260) % (w + 160)); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(sx, y + h); ctx.lineTo(sx + 18, y + h); ctx.lineTo(sx + 18 + h * 0.6, y); ctx.lineTo(sx + h * 0.6, y); ctx.fill(); ctx.restore();
      S(ctx, x, y, w, h, sk, 3); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(20,12,4,0.85)'; const ax = x + w - sk - 16 + Math.sin(t * 8) * 2, ay = y + h / 2; ctx.beginPath(); ctx.moveTo(ax - 6, ay - 7); ctx.lineTo(ax + 2, ay); ctx.lineTo(ax - 6, ay + 7); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,4,0.85)'; ctx.stroke();
    } else { S(ctx, x, y, w, h, sk, 3); ctx.fillStyle = 'rgba(16,16,26,0.78)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); S(ctx, x, y, w, h, sk, 3); ctx.clip(); ctx.fillStyle = 'rgba(255,138,30,0.85)'; ctx.fillRect(x, y, 3 + sk * 0.3, h); ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x, y, w, h * 0.45); ctx.restore(); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px'; ctx.font = `${fs}px ${MF}`; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
    const lx = x + sk + 20, ly = y + h / 2 + fs * 0.36;
    if (selected) { ctx.fillStyle = '#1a1008'; ctx.fillText(label, lx, ly); } else { ctx.fillStyle = 'rgba(236,232,224,0.9)'; ctx.fillText(label, lx, ly); }
    if (value != null) { ctx.font = `${fs * 0.88}px ${MF}`; ctx.textAlign = 'right'; ctx.fillStyle = selected ? '#7a1a08' : GOLD; ctx.fillText(value, x + w - sk - (selected ? 34 : 16), y + h / 2 + fs * 0.32); }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
  };
  U.button = function (ctx, x, y, w, h, label, selected, value, t) {
    const e = typeof selected === 'number' ? selected : selected ? 1 : 0;
    if (e <= 0.02) return btn(ctx, x, y, w, h, label, false, value, t); if (e >= 0.98) return btn(ctx, x, y, w, h, label, true, value, t);
    btn(ctx, x, y, w, h, label, false, value, t); ctx.save(); ctx.globalAlpha *= e; btn(ctx, x - (1 - e) * 12, y, w, h, label, true, value, t); ctx.restore(); };
  /** TECLAS: chapa oscura con filo claro. */
  U.key = function (ctx, x, y, label, size) { size = size || 22; ctx.save(); ctx.font = `${Math.max(12, size * 0.64)}px ${MF}`; const w = Math.max(size, ctx.measureText(label).width + 14);
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, size, 5); else ctx.rect(x, y, w, size); const g = ctx.createLinearGradient(0, y, 0, y + size); g.addColorStop(0, '#2c2c3c'); g.addColorStop(1, '#16161f'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,207,58,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#fff2d0'; ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + size * 0.72); ctx.restore(); return w; };
  /** BARRA DE AYUDA abajo: franja con degradado y cada indicación separada por un rombo dorado. */
  U.hint = function (ctx, s) { const W = C.VIEW_W, y = H - 26; ctx.save(); ctx.translate(-C.OX, 0); const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(6,6,12,0)'); g.addColorStop(0.4, 'rgba(6,6,12,0.75)'); g.addColorStop(1, 'rgba(6,6,12,0.9)'); ctx.fillStyle = g; ctx.fillRect(0, y - 8, W, H - y + 8);
    const parts = String(s).split('·').map(q => q.trim()).filter(Boolean); ctx.font = `600 12px ${U.BODY || 'sans-serif'}`; const gap = 28, ws = parts.map(q => ctx.measureText(q).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1); let x = W / 2 - tot / 2; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    parts.forEach((q, i) => { ctx.fillStyle = 'rgba(240,236,228,0.88)'; ctx.fillText(q, x, H - 11); x += ws[i]; if (i < parts.length - 1) { ctx.fillStyle = GOLD; ctx.save(); ctx.translate(x + gap / 2, H - 11); ctx.rotate(Math.PI / 4); ctx.fillRect(-2.5, -2.5, 5, 5); ctx.restore(); x += gap; } }); ctx.restore(); };

  /** PESTAÑA: etiqueta inclinada; la activa en degradado con subrayado brillante (e = 0..1 suavizado). */
  U.tab = function (ctx, x, y, w, h, label, on, key) { const e = U.ease('tab:' + (key || label), on ? 1 : 0, 16); ctx.save();
    U.slant(ctx, x, y, w, h, 8, 3); ctx.fillStyle = `rgba(16,16,26,${0.7 + 0.25 * e})`; ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.1 * e})`; ctx.lineWidth = 1; ctx.stroke();
    if (e > 0.01) { ctx.globalAlpha = e; U.slant(ctx, x, y, w, h, 8, 3); const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(255,170,50,0.35)'); g.addColorStop(1, 'rgba(255,120,20,0.05)'); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = GOLD; ctx.fillRect(x + 10, y + h - 3, (w - 20) * e, 3); ctx.globalAlpha = 1; }
    ctx.font = `${Math.round(h * 0.5)}px ${MF}`; if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px'; ctx.textAlign = 'center'; ctx.fillStyle = on ? '#fff6dc' : 'rgba(210,206,198,0.8)'; ctx.fillText(label, x + w / 2, y + h * 0.68); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore(); };
  /** FILA DE LISTA (tienda, capítulos, desafíos...): cristal oscuro; la elegida se ilumina desde la izquierda con un filo dorado. ok = barra verde (tenido / superado). */
  U.row = function (ctx, x, y, w, h, on, ok, key) { const e = U.ease('row:' + key, on ? 1 : 0, 18); ctx.save();
    U.slant(ctx, x, y, w, h, 6, 2); ctx.fillStyle = 'rgba(14,14,22,0.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1; ctx.stroke();
    if (e > 0.01) { ctx.save(); U.slant(ctx, x, y, w, h, 6, 2); ctx.clip(); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, `rgba(255,150,40,${0.42 * e})`); g.addColorStop(0.5, `rgba(255,150,40,${0.12 * e})`); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore();
      U.slant(ctx, x, y, w, h, 6, 2); ctx.strokeStyle = `rgba(255,207,58,${0.85 * e})`; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = GOLD; ctx.fillRect(x + 2, y + 4, 4 * e, h - 8); }
    if (ok) { ctx.fillStyle = '#4fd27a'; ctx.fillRect(x + w - 6, y + 4, 3, h - 8); } ctx.restore(); };
  /** TARJETA DE MODO: imagen a sangre, degradado abajo; la elegida sube, brilla en dorado y la imagen se ve a todo color (las demás, apagadas). */
  U.card = function (ctx, r, up, on, im, rad) { ctx.save(); const y = r.y - up, e = Math.min(1, up / 10);
    ctx.save(); U.rr(ctx, r.x, y, r.w, r.h, rad || 12); ctx.clip(); ctx.fillStyle = '#111018'; ctx.fillRect(r.x, y, r.w, r.h);
    if (im && im.width) { ctx.filter = on ? 'none' : 'grayscale(0.55) brightness(0.6)'; const sc = Math.max(r.w / im.width, r.h / im.height) * (1.04 + 0.04 * e); ctx.drawImage(im, r.x + r.w / 2 - im.width * sc / 2, y + r.h / 2 - im.height * sc / 2, im.width * sc, im.height * sc); ctx.filter = 'none'; }
    const sh = ctx.createLinearGradient(0, y, 0, y + r.h); sh.addColorStop(0, 'rgba(10,8,14,0.15)'); sh.addColorStop(0.5, 'rgba(10,8,14,0.55)'); sh.addColorStop(1, 'rgba(10,8,14,0.95)'); ctx.fillStyle = sh; ctx.fillRect(r.x, y, r.w, r.h);
    if (on) { const g = ctx.createLinearGradient(r.x, y + r.h, r.x, y + r.h * 0.5); g.addColorStop(0, 'rgba(255,140,30,0.35)'); g.addColorStop(1, 'rgba(255,140,30,0)'); ctx.fillStyle = g; ctx.fillRect(r.x, y, r.w, r.h); }
    ctx.restore(); if (on) { ctx.shadowColor = 'rgba(255,170,40,0.8)'; ctx.shadowBlur = 24; } U.rr(ctx, r.x, y, r.w, r.h, rad || 12); ctx.strokeStyle = on ? GOLD : 'rgba(255,255,255,0.16)'; ctx.lineWidth = on ? 2.5 : 1; ctx.stroke(); ctx.restore(); };
  U.rr = U.rr || function (ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };

  // ---------- Transición de viñetas ----------
  const T = U.trans = { c: null, t: 0, dur: 0.5, on: false };
  const SKIP = { paused: 1, dialogue: 1, loading: 1 };
  const go0 = DB.Game.go;
  DB.Game.go = function (name, keep) {
    const prev = this.state, cv = this.canvas;
    if (cv && cv.width && prev !== name && !SKIP[prev] && !SKIP[name] && !(prev === 'playing' && name === 'results') && !(DB.Cinema && DB.Cinema.active)) {
      try { if (!T.c) T.c = document.createElement('canvas'); if (T.c.width !== cv.width || T.c.height !== cv.height) { T.c.width = cv.width; T.c.height = cv.height; }
        const x = T.c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(cv, 0, 0); T.on = true; T.t = 0; T.lt = 0; T.dir = Math.random() < 0.5 ? 1 : -1; } catch (e) { T.on = false; }
    }
    go0.call(this, name, keep); if (T.on) this.fade = 0;
  };
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  /** Dibuja la transición encima de la pantalla nueva. Devuelve true si está en marcha. */
  U.drawTrans = function (ctx, g, dt) {
    if (!T.on || !T.c) return false; const now = performance.now(); T.t += Math.min(0.05, T.lt ? (now - T.lt) / 1000 : 1 / 60); T.lt = now; const k = T.t / T.dur; if (k >= 1) { T.on = false; return false; }
    const W = C.VIEW_W, H = C.VIEW_H, X0 = -C.OX, sl = H * 0.28, cuts = [0.34, 0.67];
    ctx.save(); ctx.imageSmoothingEnabled = true;
    // tres viñetas: cada una sale hacia un lado, la central un poco después
    for (let i = 0; i < 3; i++) { const d0 = i === 1 ? 0.12 : 0, kk = Math.max(0, Math.min(1, (k - d0) / (1 - 0.12))), e = ease(kk), dir = (i % 2 ? -1 : 1) * T.dir, off = e * (W + sl * 2) * dir;
      const ya = i === 0 ? -10 : H * cuts[i - 1], yb = i === 2 ? H + 10 : H * cuts[i];
      const sx = y => sl * (1 - y / H), poly = () => { ctx.beginPath(); ctx.moveTo(X0 - sl + off + sx(ya), ya); ctx.lineTo(X0 + W + off + sx(ya), ya); ctx.lineTo(X0 + W + off + sx(yb), yb); ctx.lineTo(X0 - sl + off + sx(yb), yb); ctx.closePath(); };
      ctx.save(); poly(); ctx.clip(); ctx.globalAlpha = 1 - Math.max(0, kk - 0.75) * 2; ctx.drawImage(T.c, 0, 0, T.c.width, T.c.height, X0 + off, 0, W, H); ctx.restore();
      if (kk > 0 && kk < 1) { ctx.save(); poly(); ctx.lineJoin = 'miter'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
      // líneas cinéticas en el hueco que deja
      if (kk > 0.05 && kk < 0.95) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - kk)})`; for (let q = 0; q < 6; q++) { const yy = ya + (yb - ya) * (q + 0.5) / 6, L = 120 + q * 40, xx = dir > 0 ? X0 + off - L - 20 - q * 30 : X0 + W + off + 20 + q * 30; ctx.fillRect(xx, yy, L, 2 + (q % 2) * 2); } ctx.restore(); } }
    ctx.restore(); return true;
  };
})();
