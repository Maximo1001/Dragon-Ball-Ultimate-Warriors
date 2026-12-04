/* IMPACT FRAMES (estilo anime) — solo en el 1 VS 1.
   Durante unas centésimas la imagen se congela y se convierte en un fotograma de impacto: blanco y negro de alto contraste,
   negativo, líneas de velocidad que convergen en el punto del golpe y un destello del color del ataque. Se hace sobre el propio
   lienzo ya dibujado (copiándolo con filtros), así que no toca la lógica ni los sprites.
     · 'heavy'   golpe brutal / lanzamiento: mini impact frame (0,1 s)
     · 'clash'   inicio de un choque de rayos (0,24 s)
     · 'ult'     una técnica definitiva o una esfera gigante alcanza al rival (0,28 s)
     · 'ko'      K.O. final (0,32 s) */
DB.ImpactFrame = {
  DUR: { heavy: 0.1, clash: 0.24, ult: 0.28, ko: 0.32 },
  /** target: luchador golpeado (el centro del impacto es su pecho). */
  start(world, kind, target, color) {
    if (!world || !world.arena) return; const cur = world.impact; if (cur && cur.t < cur.dur && this.DUR[cur.kind] >= this.DUR[kind]) return;
    const f = target || world.opp, p = world.arena.proj(f.x, f.y, (f.z || 0) + f.stats.hurtH * 0.5);
    world.impact = { kind, t: 0, dur: this.DUR[kind], sx: p[0], sy: p[1], color: color || '255,255,255', seed: Math.random() * 100 };
    world.hitStop = Math.max(world.hitStop || 0, this.DUR[kind] * 0.9);
  },
  /** Avanza con el tiempo REAL (no con la cámara lenta ni con la congelación). */
  update(world, dtReal) { const I = world.impact; if (I) { I.t += dtReal; if (I.t >= I.dur) world.impact = null; } },
  /** Se llama justo después de dibujar el mundo y antes del HUD. */
  draw(ctx, world) {
    const I = world && world.impact; if (!I) return; const cv = ctx.canvas, W = cv.width, H = cv.height, k = I.t / I.dur, m = ctx.getTransform(), sc = m.a || 1;
    const cx = I.sx * sc, cy = I.sy * sc;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const phase = I.kind === 'heavy' ? (k < 0.5 ? 1 : 2) : k < 0.34 ? 1 : k < 0.68 ? 2 : 3;
    if ('filter' in ctx) {
      if (phase === 1) { ctx.filter = 'grayscale(1) contrast(4.5) brightness(1.25)'; ctx.drawImage(cv, 0, 0); ctx.filter = 'none'; }
      else if (phase === 2) { ctx.filter = 'grayscale(1) contrast(4.5) brightness(1.15) invert(1)'; ctx.drawImage(cv, 0, 0); ctx.filter = 'none'; }
    } else if (phase <= 2) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    if (phase === 3) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${I.color},${0.35 * (1 - k)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    // líneas de velocidad que convergen en el impacto
    const dark = phase === 1, n = I.kind === 'heavy' ? 26 : 44, R = Math.hypot(W, H), r0 = Math.min(W, H) * (I.kind === 'heavy' ? 0.16 : 0.1);
    ctx.fillStyle = dark ? 'rgba(0,0,0,0.85)' : phase === 2 ? 'rgba(255,255,255,0.85)' : `rgba(${I.color},0.5)`;
    for (let i = 0; i < n; i++) { const v = Math.sin((i + 1) * 12.9898 + I.seed) * 43758.5453, rr = v - Math.floor(v), a = i / n * 6.2832 + rr * 0.12, w = 0.006 + rr * 0.02, r1 = r0 * (1 + rr * 1.6);
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); ctx.closePath(); ctx.fill(); }
    if (phase !== 3) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r0 * 1.4); g.addColorStop(0, dark ? 'rgba(255,255,255,1)' : 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r0 * 1.4, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
};
