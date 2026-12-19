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
