/* REPETICIÓN DEL K.O. (1 VS 1): mientras se pelea se guardan los últimos ~3 s de imagen (20 fotos por segundo, a baja resolución, en lienzos
   reutilizados). La grabación se para poco después del K.O. y, en la pantalla de resultados, se repite a cámara lenta con bandas de cine. */
DB.Replay = {
  N: 60, buf: [], i: 0, n: 0, acc: 0, live: false,
  reset() { this.i = 0; this.n = 0; this.acc = 0; this.live = true; },
  /** Una foto del lienzo del juego (llamado tras dibujar cada fotograma). */
  capture(g, dt) {
    const w = g.world; if (!this.live || g.state !== 'playing' || !w || w.mode !== 'versus' || w.practice || (DB.Cinema && DB.Cinema.active)) return;
    if (w.v && w.v.phase === 'ko' && w.v.t > 1.3) { this.live = false; return; }   // ya tenemos el golpe final y la caída
    if (w.v && w.v.phase !== 'fight' && w.v.phase !== 'ko') return;
    this.acc += dt; if (this.acc < 0.05) return; this.acc = 0;
    let c = this.buf[this.i]; if (!c) { c = this.buf[this.i] = document.createElement('canvas'); c.width = 480; c.height = 270; }
    const src = g.canvas; try { c.getContext('2d').drawImage(src, 0, 0, src.width, src.height, 0, 0, 480, 270); } catch (e) { return; }
    this.i = (this.i + 1) % this.N; this.n = Math.min(this.N, this.n + 1);
  },
  has() { return this.n >= 20; },
  /** Foto k (0 = la más antigua). */
  frame(k) { return this.buf[(this.i - this.n + k + this.N * 2) % this.N]; },
  /** Dibuja la repetición; t = segundos desde que empezó. Devuelve false al terminar. */
  draw(ctx, t) {
    const C = DB.Config, W = C.VIEW_W, H = C.VIEW_H, k = Math.floor(t * 20 * 0.6); if (k >= this.n) return false;
    const f = this.frame(k); ctx.save(); ctx.setTransform(ctx.getTransform()); ctx.fillStyle = '#000'; ctx.fillRect(-C.OX, 0, W, H);
    const hh = H * 0.84, ww = hh * 16 / 9, x = -C.OX + (W - ww) / 2, y = (H - hh) / 2; ctx.imageSmoothingEnabled = true; ctx.drawImage(f, x, y, ww, hh); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let yy = y; yy < y + hh; yy += 4) ctx.fillRect(x, yy, ww, 1);   // líneas de vídeo
    DB.UI.text(ctx, 'REPETICIÓN', -C.OX + 30, 52, 30, ['#ffffff', '#ff4d4d'], 'left'); if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(-C.OX + 18, 42, 7, 0, 6.283); ctx.fill(); }
    DB.UI.plain(ctx, 'ENTER saltar', -C.OX + W - 20, H - 14, 12, 'rgba(255,255,255,0.75)', 'right', true); ctx.restore(); return true;
  }
};
