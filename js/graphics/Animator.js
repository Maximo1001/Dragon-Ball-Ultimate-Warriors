/* Reproductor de animaciones genérico.
   Definición: {frames:[nº...], fps | dur:[ms...], loop, next, removeOnDone}. El set de sprites lo aporta quien reproduce. */
DB.Animator = class {
  constructor() { this.set = null; this.def = null; this.t = 0; this.frame = 0; this.done = false; this.frameChanged = false; }
  play(set, def, restart) {
    if (!restart && this.def === def && this.set === (def.set || set)) return;
    this.set = def.set || set; this.def = def; this.t = 0; this.frame = 0; this.done = false; this.frameChanged = true; this.speed = 1;
  }
  frameDur(i) { return (this.def.dur ? this.def.dur[Math.min(i, this.def.dur.length - 1)] / 1000 : 1 / this.def.fps) / (this.speed || 1); }
  update(dt) {
    this.frameChanged = false; if (!this.def || this.done) return;
    this.t += dt; const n = this.def.frames.length; let d = this.frameDur(this.frame);
    while (this.t >= d) {
      this.t -= d;
      if (this.frame < n - 1) { this.frame++; this.frameChanged = true; }
      else if (this.def.loop) { this.frame = 0; this.frameChanged = true; }
      else { this.done = true; this.t = 0; break; }
      d = this.frameDur(this.frame);
    }
  }
  get frameNumber() { return this.def.frames[this.frame]; }
  /** Dibuja el fotograma actual anclado en (x,y) con espejo según facing. Escala entera, sin suavizado. */
  draw(ctx, x, y, facing, opts) {
    DB.drawFrame(ctx, this.set, this.frameNumber, x, y, this.def.flip && this.def.flip[this.frame] ? -facing : facing, opts);   // flip: fotograma en espejo
  }
};
/** Altura de un fotograma en unidades estándar (x3). */
DB.Assets.uh = f => f ? f.h * (f.s ? f.s / DB.Config.SCALE : 1) : 50;
DB.drawFrame = function (ctx, set, num, x, y, facing, opts) {
  const f = DB.Assets.frame(set, num); if (!f) return;
  // opts.scale se expresa en 'unidades estándar' (x3); los sprites de alta resolución (f.s) lo convierten a su propia escala
  const S = (opts && opts.scale) ? opts.scale * (f.s ? f.s / DB.Config.SCALE : 1) : (f.s || DB.Config.SCALE); ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  if (opts && opts.alpha != null) ctx.globalAlpha = opts.alpha;
  if (opts && opts.feet) { const s = DB.Assets.ink(set, num); if (s) { const x0 = -Math.round(f.ax * S), y0 = -Math.round(f.ay * S), d = Math.max(1.5, S * 0.75), top = y0 + f.h * S * 0.8;   // CONTORNO DE LOS PIES: la silueta en tinta, un píxel por debajo, solo en la parte baja del sprite
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 4, top, f.w * S + 8, f.h * S * 0.2 + d + 2); ctx.clip(); ctx.drawImage(s, x0, y0 + d, f.w * S, f.h * S); ctx.drawImage(s, x0 - d * 0.6, y0 + d * 0.5, f.w * S, f.h * S); ctx.drawImage(s, x0 + d * 0.6, y0 + d * 0.5, f.w * S, f.h * S); ctx.restore(); } }
  DB.Assets.draw(ctx, f, -Math.round(f.ax * S), -Math.round(f.ay * S), f.w * S, f.h * S);
  if (opts && opts.flash > 0) {
    const s = DB.Assets.silhouette(set, num);
    if (s) { ctx.globalAlpha = Math.min(1, opts.flash) * 0.85; ctx.drawImage(s, -Math.round(f.ax * S), -Math.round(f.ay * S), f.w * S, f.h * S); }
  }
  ctx.restore();
};
