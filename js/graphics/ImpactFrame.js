/* IMPACT FRAMES (estilo anime) — solo en el 1 VS 1.
   Durante unas centésimas la imagen se congela y se convierte en una serie de fotogramas de impacto, como en el anime:
     1) blanco y negro quemado (alto contraste) con zoom de golpe hacia el punto del impacto
     2) negativo con grietas de luz que salen del golpe
     3) duotono del color del ataque (siluetas negras sobre el color) con aberración cromática
     4) vuelta a la imagen con un destello del color y un anillo de onda expansiva
   Todo ello con líneas de velocidad que convergen en el golpe y la pantalla temblando. Se hace sobre el propio lienzo ya dibujado
   (copiándolo con filtros), así que no toca la lógica ni los sprites.
     · 'heavy'   golpe brutal / lanzamiento (0,16 s)
     · 'clash'   inicio de un choque de rayos (0,32 s)
     · 'ult'     una técnica definitiva o una esfera gigante alcanza al rival (0,42 s)
     · 'ko'      K.O. final (0,55 s) */
DB.ImpactFrame = {
  DUR: { heavy: 0.16, clash: 0.32, ult: 0.42, ko: 0.55 },
  /** target: luchador golpeado (el centro del impacto es su pecho). */
  start(world, kind, target, color) {
    if (!world || !world.arena) return; const cur = world.impact; if (cur && cur.t < cur.dur && this.DUR[cur.kind] >= this.DUR[kind]) return;
    const f = target || world.opp, p = world.arena.proj(f.x, f.y, (f.z || 0) + f.stats.hurtH * 0.5);
    world.impact = { kind, t: 0, dur: this.DUR[kind], sx: p[0], sy: p[1], color: color || '255,255,255', seed: Math.random() * 100 };
    world.hitStop = Math.max(world.hitStop || 0, this.DUR[kind] * 0.85);
    if (world.cameraShake) world.cameraShake(kind === 'heavy' ? 10 : kind === 'clash' ? 14 : 20);
    if (DB.Audio && DB.Audio.play && kind !== 'heavy') DB.Audio.play('blast');
  },
  /** Avanza con el tiempo REAL (no con la cámara lenta ni con la congelación). */
  update(world, dtReal) {
    const I = world.impact; if (!I) return; I.t += dtReal;
    if (I.t >= I.dur) { world.impact = null; if (world.arena && I.kind !== 'heavy') { world.arena.punch = Math.max(world.arena.punch || 0, 0.18); if (world.cameraShake) world.cameraShake(I.kind === 'ko' ? 22 : 14); } }
  },
  _rnd(I, i) { const v = Math.sin((i + 1) * 12.9898 + I.seed * 7.13) * 43758.5453; return v - Math.floor(v); },
  /** Se llama justo después de dibujar el mundo y antes del HUD. */
  draw(ctx, world) {
    const I = world && world.impact; if (!I) return; const cv = ctx.canvas, W = cv.width, H = cv.height, k = I.t / I.dur, m = ctx.getTransform(), sc = m.a || 1;
    const cx = I.sx * sc, cy = I.sy * sc, heavy = I.kind === 'heavy', big = I.kind === 'ult' || I.kind === 'ko';
    const phase = heavy ? (k < 0.45 ? 1 : k < 0.8 ? 2 : 4) : k < 0.22 ? 1 : k < 0.45 ? 2 : k < 0.7 ? 3 : 4;
    const jit = phase < 4 ? (heavy ? 5 : big ? 12 : 8) * sc : 0, jx = (this._rnd(I, Math.floor(I.t * 60)) - 0.5) * jit, jy = (this._rnd(I, Math.floor(I.t * 60) + 50) - 0.5) * jit;
    const zoom = phase === 1 ? 1 + 0.06 * (big ? 1.4 : 1) * (1 - k / 0.3) : phase === 2 ? 1.03 : 1;
    const blit = (f, a) => { ctx.globalAlpha = a == null ? 1 : a; ctx.filter = f; ctx.setTransform(zoom, 0, 0, zoom, cx * (1 - zoom) + jx, cy * (1 - zoom) + jy); ctx.drawImage(cv, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const hasFilter = 'filter' in ctx;
    if (hasFilter) {
      if (phase === 1) { blit('grayscale(1) contrast(6) brightness(1.3)'); blit('grayscale(1) contrast(6) brightness(1.4) blur(6px)', 0.35); }   // B/N quemado + resplandor
      else if (phase === 2) blit('grayscale(1) contrast(6) brightness(1.2) invert(1)');
      else if (phase === 3) {   // duotono del color del ataque + aberración cromática
        blit('grayscale(1) contrast(7) brightness(1.15)');
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${I.color})`; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35; ctx.filter = 'grayscale(1) contrast(5)'; ctx.drawImage(cv, -6 * sc, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    } else if (phase <= 3) { ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    if (phase === 4) { const a = (1 - (k - 0.7) / 0.3); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${I.color},${0.4 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    // líneas de velocidad que convergen en el impacto
    const dark = phase === 1 || phase === 3, n = heavy ? 34 : 60, R = Math.hypot(W, H), r0 = Math.min(W, H) * (heavy ? 0.13 : 0.08);
    ctx.fillStyle = phase === 1 ? 'rgba(0,0,0,0.9)' : phase === 2 ? 'rgba(255,255,255,0.9)' : phase === 3 ? 'rgba(0,0,0,0.8)' : `rgba(${I.color},0.45)`;
    const spin = Math.floor(I.t * 40) * 0.07;
    for (let i = 0; i < n; i++) { const rr = this._rnd(I, i), a = i / n * 6.2832 + rr * 0.12 + spin, w = 0.005 + rr * 0.022, r1 = r0 * (1 + rr * (phase === 4 ? 3 : 1.8));
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); ctx.closePath(); ctx.fill(); }
    // grietas de luz (rayos quebrados) desde el golpe
    if (phase === 2 || (phase === 3 && big)) {
      ctx.strokeStyle = phase === 2 ? '#000' : `rgb(${I.color})`; ctx.lineCap = 'round';
      for (let b = 0; b < (big ? 7 : 5); b++) {
        let a = this._rnd(I, b + 200) * 6.283, x = cx, y = cy, len = Math.min(W, H) * (0.25 + this._rnd(I, b + 300) * 0.35); ctx.lineWidth = (big ? 6 : 4) * sc; ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 7; s++) { a += (this._rnd(I, b * 13 + s) - 0.5) * 1.1; x += Math.cos(a) * len / 7; y += Math.sin(a) * len / 7; ctx.lineTo(x, y); ctx.lineWidth *= 0.8; }
        ctx.stroke();
      }
    }
    // núcleo del impacto
    if (phase !== 4) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r0 * 1.6); g.addColorStop(0, phase === 2 ? 'rgba(0,0,0,0.95)' : 'rgba(255,255,255,1)'); g.addColorStop(0.5, phase === 2 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r0 * 1.6, 0, 6.283); ctx.fill(); }
    // anillos de onda expansiva
    const ring = (kk, col, wd) => { if (kk <= 0 || kk >= 1) return; ctx.strokeStyle = col; ctx.globalAlpha = 1 - kk; ctx.lineWidth = wd * (1 - kk) * sc + 1; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.55 * kk, R * 0.55 * kk * 0.62, 0, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; };
    ring(k * 1.25, phase === 2 ? '#000' : '#fff', heavy ? 10 : 18); if (!heavy) ring(k * 1.25 - 0.25, `rgb(${I.color})`, 14);
    // franjas de cine en los golpes gordos
    if (big && phase !== 4) { const bh = H * 0.075 * Math.min(1, k * 8); ctx.fillStyle = phase === 2 ? '#fff' : '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
    ctx.restore();
  }
};
