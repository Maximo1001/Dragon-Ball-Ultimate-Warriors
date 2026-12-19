/* IMPACT FRAMES (estilo anime) — solo en el 1 VS 1.
   Durante unas centésimas la imagen se congela y se convierte en una serie de fotogramas de impacto, como en el anime:
     1) blanco y negro quemado (alto contraste) con zoom de golpe hacia el punto del impacto
     2) negativo con grietas de luz que salen del golpe
     3) duotono del color del ataque (siluetas negras sobre el color) con aberración cromática
     4) vuelta a la imagen con un destello del color y un anillo de onda expansiva
   Todo ello con líneas de velocidad que convergen en el golpe y la pantalla temblando. Se hace sobre el propio lienzo ya dibujado
   (copiándolo con filtros), así que no toca la lógica ni los sprites.
     · 'tf'      TRANSFORMACIÓN: muy corto (0,26 s) y distinto para cada transformación de cada personaje (ver TF)
     · 'clash'   inicio de un choque de rayos (0,32 s)
     · 'ult'     una técnica definitiva o una esfera gigante alcanza al rival (0,42 s)
     · 'ko'      K.O. final (0,55 s) */
DB.ImpactFrame = {
  DUR: { heavy: 0.16, tf: 0.26, clash: 0.32, ult: 0.42, ko: 0.55 },
  /** Estilo del impact frame de cada transformación: [patrón, color principal, color de acento].
     rays: rayos dorados hacia arriba (Super Saiyan) · bolts: relámpagos por toda la pantalla (SSJ2 / SSJ3) · pulse: latido rojo (Kaio-ken)
     flames: lenguas de fuego que suben (Dios) · shards: cristales de Ki divino (Blue) · stars: calma plateada y destellos (Ultra Instinto)
     spikes: corona de pinchos (Ultra Ego / Bestia) · scythe: arcos de guadaña (Rosé) · cracks: el suelo se resquebraja (Legendario, Cell, Naranja) */
  TF: {
    'goku.kaioken': ['pulse', '255,40,40', '255,200,170'], 'goku.ssj1': ['rays', '255,205,40', '255,250,200'], 'goku.ssj3': ['bolts', '255,200,30', '255,255,230'],
    'goku.god': ['flames', '255,50,80', '255,190,110'], 'goku.blue': ['shards', '30,160,255', '210,250,255'], 'goku.ui': ['stars', '180,200,235', '255,255,255'], 'goku.ue': ['spikes', '160,40,255', '255,150,240'],
    'vegeta.god': ['flames', '255,40,70', '255,210,120'], 'vegeta.blue': ['shards', '40,140,255', '200,240,255'], 'vegeta.ue': ['spikes', '150,40,240', '255,120,220'],
    'gokublack.ssj': ['rays', '255,200,50', '255,240,200'], 'gokublack.rose': ['scythe', '255,60,160', '255,210,240'], 'gokublack.rui': ['stars', '255,110,200', '255,235,250'],
    'broly.lssj': ['cracks', '70,255,90', '230,255,190'], 'broly.god': ['flames', '255,60,120', '255,220,150'], 'bardock.ssj': ['rays', '255,200,40', '255,250,210'],
    'vegito.ssj': ['rays', '255,210,40', '255,250,200'], 'vegito.ssj2': ['bolts', '255,210,40', '210,240,255'], 'vegito.blue': ['shards', '40,170,255', '210,250,255'], 'vegito.ue': ['spikes', '170,60,255', '200,240,255'],
    'gogeta.blue': ['shards', '40,170,255', '230,250,255'], 'kefla.ssj': ['bolts', '120,255,80', '240,255,200'], 'gohan.beast': ['spikes', '210,210,235', '255,50,70'],
    'piccolo.orange': ['cracks', '255,130,30', '255,230,180'], 'cell.semi': ['cracks', '110,220,80', '230,255,200'], 'cell.perfect': ['rays', '120,230,90', '255,240,160']
  },
  /** Impact frame de transformación (se llama en el destello de la secuencia). */
  transform(world, f, formId) {
    if (!world || !world.arena) return; const st = this.TF[f.character.id + '.' + formId] || ['rays', (f.character.forms[formId] && f.character.forms[formId].aura && f.character.forms[formId].aura.color) || '255,220,90', '255,255,255'];
    const p = world.arena.proj(f.x, f.y, (f.z || 0) + f.stats.hurtH * 0.55);
    world.impact = { kind: 'tf', t: 0, dur: this.DUR.tf, sx: p[0], sy: p[1], color: st[1], c2: st[2], pat: st[0], seed: Math.random() * 100 };
    world.hitStop = Math.max(world.hitStop || 0, this.DUR.tf * 0.8);
  },
  /** target: luchador golpeado (el centro del impacto es su pecho). */
  start(world, kind, target, color) {
    if (world.royale) return;   // TORNEO DEL PODER: con ocho luchadores, nada de congelar la imagen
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
  /** Transformación: 2 fotogramas de duotono (silueta negra sobre el color de la forma → silueta clara sobre negro) con el patrón propio y un destello final. */
  drawTf(ctx, I, cv, W, H, k, cx, cy, sc) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const R = Math.hypot(W, H), ph = k < 0.4 ? 1 : k < 0.75 ? 2 : 3, rnd = i => this._rnd(I, i), tt = I.t;
    if ('filter' in ctx && ph < 3) {
      ctx.filter = ph === 1 ? 'grayscale(1) contrast(6) brightness(1.25)' : 'grayscale(1) contrast(6) brightness(1.1) invert(1)'; ctx.drawImage(cv, 0, 0); ctx.filter = 'none';
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${ph === 1 ? I.color : I.c2})`; ctx.fillRect(0, 0, W, H);
      if (ph === 2) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(${I.color},0.25)`; ctx.fillRect(0, 0, W, H); }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (ph === 3) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${I.color},${0.5 * (1 - (k - 0.75) / 0.25)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    const ink = ph === 1 ? 'rgba(0,0,0,0.85)' : `rgba(${I.color},0.9)`, lite = ph === 1 ? `rgba(${I.c2},0.95)` : ph === 2 ? 'rgba(0,0,0,0.9)' : 'rgba(255,255,255,0.95)';
    const u = Math.min(W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bolt = (x, y, a, len, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 8; s++) { a += (rnd(x + s * 3.3 + Math.floor(tt * 30)) - 0.5) * 1.2; x += Math.cos(a) * len / 8; y += Math.sin(a) * len / 8; ctx.lineTo(x, y); ctx.lineWidth *= 0.85; } ctx.stroke(); };
    switch (I.pat) {
      case 'rays': for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + (rnd(i) - 0.5) * 2.6, w = 0.015 + rnd(i + 9) * 0.03, r0 = u * 0.1; ctx.fillStyle = i % 3 ? ink : lite;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); ctx.fill(); } break;
      case 'bolts': for (let i = 0; i < 14; i++) bolt(rnd(i) * W, rnd(i + 30) * H, rnd(i + 60) * 6.28, u * (0.3 + rnd(i + 90) * 0.4), 7 * sc, i % 2 ? ink : lite);
        for (let i = 0; i < 6; i++) bolt(cx, cy, i * 1.047 + rnd(i) * 0.5, u * 0.5, 9 * sc, lite); break;
      case 'pulse': for (let i = 0; i < 4; i++) { const kk = (k * 2 + i * 0.25) % 1; ctx.strokeStyle = i % 2 ? ink : lite; ctx.lineWidth = (18 * (1 - kk) + 3) * sc; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.6 * kk, R * 0.4 * kk, 0, 0, 6.283); ctx.stroke(); }
        { const g = ctx.createRadialGradient(cx, cy, u * 0.3, cx, cy, R * 0.6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, ph === 1 ? 'rgba(0,0,0,0.85)' : `rgba(${I.color},0.8)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } break;
      case 'flames': for (let i = 0; i < 22; i++) { const x = rnd(i) * W, h = H * (0.35 + rnd(i + 5) * 0.6), w = u * (0.04 + rnd(i + 11) * 0.06), sw = Math.sin(tt * 30 + i) * w * 0.6; ctx.fillStyle = i % 3 ? ink : lite;
        ctx.beginPath(); ctx.moveTo(x - w, H); ctx.quadraticCurveTo(x - w * 0.8 + sw, H - h * 0.5, x + sw * 1.5, H - h); ctx.quadraticCurveTo(x + w * 0.6 + sw, H - h * 0.45, x + w, H); ctx.fill(); } break;
      case 'shards': for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.283, d = u * (0.15 + rnd(i + 3) * 0.75), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7, r = u * (0.02 + rnd(i + 7) * 0.05), rot = rnd(i + 9) * 3 + tt * 4;
        ctx.fillStyle = i % 2 ? ink : lite; ctx.beginPath(); for (let v = 0; v < 6; v++) { const aa = rot + v * 1.047, rr = r * (v % 2 ? 0.55 : 1.4); v ? ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : ctx.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } ctx.fill(); } break;
      case 'stars': for (let i = 0; i < 3; i++) { const kk = Math.min(1, k * 1.6 + i * 0.12); ctx.strokeStyle = lite; ctx.lineWidth = 2 * sc; ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.5 * kk, R * 0.18 * kk, 0, 0, 6.283); ctx.stroke(); }
        for (let i = 0; i < 40; i++) { const x = rnd(i) * W, y = rnd(i + 40) * H, r = (3 + rnd(i + 80) * 9) * sc; ctx.fillStyle = i % 4 ? lite : ink; ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.3, y - r * 0.3); ctx.lineTo(x + r * 2, y); ctx.lineTo(x + r * 0.3, y + r * 0.3); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.3, y + r * 0.3); ctx.lineTo(x - r * 2, y); ctx.lineTo(x - r * 0.3, y - r * 0.3); ctx.fill(); } break;
      case 'spikes': { const n = 18; ctx.fillStyle = ink; ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * 6.283 + tt, r = i % 2 ? u * 0.16 : u * (0.4 + rnd(i) * 0.5); i ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = lite; ctx.lineWidth = 4 * sc; ctx.stroke(); for (let i = 0; i < 8; i++) bolt(cx, cy, i * 0.785 + rnd(i), u * 0.7, 6 * sc, lite); } break;
      case 'scythe': for (let i = 0; i < 7; i++) { const a = rnd(i) * 6.283, r = u * (0.25 + rnd(i + 4) * 0.5); ctx.strokeStyle = i % 2 ? ink : lite; ctx.lineWidth = (14 + rnd(i) * 12) * sc; ctx.beginPath(); ctx.arc(cx, cy, r, a, a + 1.4 + rnd(i + 2)); ctx.stroke(); }
        for (let i = 0; i < 20; i++) { const x = rnd(i + 50) * W, y = rnd(i + 70) * H; ctx.fillStyle = lite; ctx.beginPath(); ctx.ellipse(x, y, 7 * sc, 3 * sc, rnd(i) * 3, 0, 6.283); ctx.fill(); } break;
      case 'cracks': for (let i = 0; i < 12; i++) bolt(cx, cy + u * 0.2, -Math.PI + rnd(i) * Math.PI * 2, u * (0.5 + rnd(i + 3) * 0.6), 10 * sc, i % 2 ? ink : lite);
        for (let i = 0; i < 18; i++) { const x = rnd(i) * W, y = H - rnd(i + 20) * H * 0.6 - tt * 300 * sc, r = (6 + rnd(i + 40) * 14) * sc; ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x, y - r * 0.8); ctx.lineTo(x + r, y + r * 0.2); ctx.lineTo(x + r * 0.2, y + r); ctx.fill(); } break;
    }
    // silueta de energía de la forma: columna vertical que atraviesa la pantalla
    if (ph < 3) { const g = ctx.createLinearGradient(cx - u * 0.12, 0, cx + u * 0.12, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, ph === 1 ? `rgba(${I.c2},0.85)` : 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(cx - u * 0.12, 0, u * 0.24, H); }
    const bh = H * 0.07 * Math.min(1, k * 10); if (ph < 3) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
    ctx.restore();
  },
  /** Se llama justo después de dibujar el mundo y antes del HUD. */
  draw(ctx, world) {
    const I = world && world.impact; if (!I) return; const cv = ctx.canvas, W = cv.width, H = cv.height, k = I.t / I.dur, m = ctx.getTransform(), sc = m.a || 1;
    const cx = I.sx * sc, cy = I.sy * sc, heavy = I.kind === 'heavy', big = I.kind === 'ult' || I.kind === 'ko';
    if (I.kind === 'tf') return this.drawTf(ctx, I, cv, W, H, k, cx, cy, sc);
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
