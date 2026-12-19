/* Efectos visuales: partículas (pool reutilizable, sin crear objetos por fotograma), anillos de impacto, destello de pantalla, aura. */
DB.Effects = class {
  constructor(max) {
    this.max = max || 320; this.p = Array.from({ length: this.max }, () => ({ on: false })); this.rings = []; this.pops = []; this.streaks = []; this.sprites = []; this.bursts = []; this.booms = []; this.smoke = []; this.sparks = []; this.flashA = 0; this.flashColor = '255,255,255'; this.t = 0;
  }
  _get() { for (const q of this.p) if (!q.on) return q; return null; }   // si el pool está lleno se descartan partículas (límite de coste)
  emit(x, y, o) {
    const q = this._get(); if (!q) return; q.on = true; q.x = x; q.y = y; q.vx = o.vx || 0; q.vy = o.vy || 0; q.g = o.g || 0;
    q.life = q.max = o.life || 0.4; q.size = o.size || 4; q.color = o.color || '#fff';
  }
  /** Chispas de impacto: más y más grandes cuanto más fuerte es el golpe. */
  impact(x, y, power) {
    const n = 6 + power * 2; this.rings.push({ x, y, r: 6, max: 22 + power * 6, life: 0.2, max_life: 0.2 }); this.burst(x, y, 26 + power * 9);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 120 + Math.random() * 120 * (1 + power * 0.3);
      this.emit(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, g: 500, life: 0.25 + Math.random() * 0.2, size: 3 + Math.random() * (2 + power), color: Math.random() < 0.5 ? '#fff6b0' : '#ffd23c' }); }
  }
  popup(x, y, text, color, size) { if (this.pops.length < 30) this.pops.push({ x: x + (Math.random() - 0.5) * 24, y, text, color: color || '#fff', size: size || 22, life: 0.8 }); }
  dust(x, y) { for (let i = 0; i < 4; i++) this.emit(x, y, { vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 30, life: 0.4, size: 5, color: 'rgba(210,190,150,0.7)' }); }
  /** Partículas de energía ascendentes alrededor de un cuerpo (carga y transformación). */
  energy(x, y, w, h, color) {
    this.emit(x + (Math.random() - 0.5) * w, y - Math.random() * h * 0.3, { vx: (Math.random() - 0.5) * 20, vy: -140 - Math.random() * 120, life: 0.5 + Math.random() * 0.3, size: 3 + Math.random() * 3, color });
  }
  shockwave(x, y, maxR, color) { this.rings.push({ x, y, r: 10, max: maxR, life: 0.55, max_life: 0.55, color: color || '255,240,160', thick: 6 }); }
  flash(a, color) { this.flashA = Math.max(this.flashA, a); this.flashColor = color || '255,255,255'; }
  /** Teletransporte: columnas de luz que suben y se desvanecen (color del aura). */
  teleport(x, y, color) { const c = color || '255,255,255'; for (let i = 0; i < 18; i++) this.streaks.push({ x: x + (Math.random() - 0.5) * 70, y: y + 6, h: 60 + Math.random() * 130, w: 2 + Math.random() * 4, life: 0.38 + Math.random() * 0.3, max: 0.6, vy: -120 - Math.random() * 220, c: i % 3 === 0 ? '255,255,255' : c }); this.rings.push({ x, y: y - 30, r: 8, max: 75, life: 0.4, max_life: 0.4, color: c, thick: 3 }); }
  /** Efecto animado con sprites de la hoja: frames en orden, cada uno 'fd' s; se puede mover (vx, vy) y escalar. */
  spriteFx(set, frames, x, y, o) { o = o || {}; this.sprites.push({ set, frames, x, y, t: 0, fd: o.fd || 0.07, vx: o.vx || 0, vy: o.vy || 0, scale: o.scale, face: o.face || 1, add: !!o.add, loop: !!o.loop, life: o.life || frames.length * (o.fd || 0.07) }); }
  /** SOLO 1 VS 1 — explosión de Ki procedural: esfera que se expande con borde difuso, onda, rayos de luz y chispas del color de la técnica. */
  /** Efecto en sprite de Z Legends 3 (DB.ZFX, set 'zfx'): k = clave de la tabla, sc = tamaño (1 = el del original a nuestra escala). */
  zfx(k, x, y, sc, face) { const z = DB.ZFX && DB.ZFX[k]; if (!z || !DB.Assets.frame('zfx', z.a)) return false;
    let live = 0; for (const q of this.sprites) if (q.set === 'zfx' && !q.g) { live++; if (q.t < 0.14 && Math.abs(q.x - x) < 70 && Math.abs(q.y - y) < 70) return true; } if (live >= 6) return true; /* sin amontonar: los rayos piden explosión cada poco */ const fr = []; for (let i = 0; i < z.n; i++) fr.push(z.a + i); this.spriteFx('zfx', fr, x, y, { fd: 1 / z.fps, scale: 3 * sc, face: face || 1 }); return true; }
  /** Polvo / rocas de Z Legends 3 a ras de suelo (saltos, caídas, esquivas, golpes contra el suelo). No cuentan en el tope de zfx. */
  ground(k, x, y, face, sc) { const z = DB.ZFX && DB.ZFX[k]; if (!z || !DB.Assets.frame('zfx', z.a)) return; let n = 0; for (const q of this.sprites) if (q.g) n++; if (n >= 12) return;
    const fr = []; for (let i = 0; i < z.n; i++) fr.push(z.a + i); this.spriteFx('zfx', fr, x, y, { fd: 1 / z.fps, scale: 3 * (sc || 1), face: face || 1 }); this.sprites[this.sprites.length - 1].g = true; }
  /** Efecto de pixelfx (set pfx, DB.PFX): x, y = su origen (suelo o centro, según el efecto); sc = escala (3 = la del pixel art de los luchadores). Tope de 10 a la vez. */
  pfx(k, x, y, face, sc) { const z = DB.PFX && DB.PFX[k]; if (!z || !DB.Assets.frame('pfx', z.a)) return; let n = 0; for (const q of this.sprites) if (q.set === 'pfx') n++; if (n >= 10) return;
    const fr = []; for (let i = 0; i < z.n; i++) fr.push(z.a + i); this.spriteFx('pfx', fr, x, y, { fd: 1 / z.fps, scale: sc || 3, face: face || 1 }); }
  /** Familia de color de un "r,g,b": b azul · v violeta · p rosa · r rojo · o naranja · y amarillo · g verde · w blanco */
  hue(c) { const [r, g, b] = String(c || '255,255,255').split(',').map(Number), mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 40) return 'w';
    let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360;
    return h < 15 || h >= 345 ? 'r' : h < 38 ? 'o' : h < 70 ? 'y' : h < 170 ? 'g' : h < 250 ? 'b' : h < 290 ? 'v' : 'p'; }
  kiBoom(x, y, r, c, big) {
    if (this.booms.length >= 14) return; const P = DB.Beam.palette(c || '120,200,255'), life = big ? 0.75 : 0.45;
    // 1 VS 1: chispas, explosiones y cúpulas dibujadas a mano (Z Legends 3) según el color y el tamaño; la explosión procedural queda solo como luz
    const hu = this.hue(c), small = !big && r < 24, k = small ? { b: 'hitB', y: 'hitY', o: 'hitS', p: 'hitP', v: 'hitP', g: 'hitG', r: 'hitR', w: 'hitW' }[hu] : big ? { b: 'domeB', v: 'domeV', p: 'domeV', r: 'domeD', g: 'exG', y: 'ground', o: 'ground', w: 'blueUlt' }[hu] : { b: 'exB', v: 'exV', p: 'exP', r: 'exO', o: 'exO', y: 'exY', g: 'exG', w: 'exC' }[hu];
    const sc = small ? Math.max(0.45, Math.min(0.8, r / 26)) : big ? Math.max(0.45, Math.min(0.85, r / 120)) : Math.max(0.28, Math.min(0.6, r / 130));
    const lite = this.zfx(k, x, y + (big && /dome|ground|blueUlt/.test(k) ? r * 0.6 : 0), sc); if (lite && !small && Math.random() < 0.6) this.zfx('dust', x, y + r * 0.5, sc);
    this.booms.push({ x, y, r, P, life, max: life, rot: Math.random() * 6.283, big, lite });
    if (!small && this.smoke.length < 40) for (let i = 0; i < (big ? 7 : 3); i++) { const a = Math.random() * 6.283, d = r * (0.2 + Math.random() * 0.6), L = 0.9 + Math.random() * (big ? 1.2 : 0.6);   // HUMO que queda flotando y sube despacio
      this.smoke.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.5, vx: Math.cos(a) * r * 0.5, vy: -20 - Math.random() * 40, r0: r * (0.25 + Math.random() * 0.2), r1: r * (0.7 + Math.random() * 0.5) * (big ? 1.3 : 1), life: L, max: L, c: i % 2 ? '70,64,62' : '110,100,96' }); }
    if (!small) for (let i = 0; i < (big ? 10 : 4); i++) { const a = -Math.PI * (0.1 + Math.random() * 0.8), sp = 180 + Math.random() * (big ? 420 : 260); this.emit(x, y + r * 0.3, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1300, life: 0.6 + Math.random() * 0.5, size: 3 + Math.random() * 4, color: i % 2 ? '#5a4a3e' : '#8a7a6a' }); }   // CASCOTES
    if (big) { this.shockwave(x, y, r * 3.2, P.light); for (let i = 0; i < 10; i++) { const a = -Math.PI * Math.random(), sp = 200 + Math.random() * 300; this.emit(x, y, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 900, life: 0.6 + Math.random() * 0.4, size: 4 + Math.random() * 5, color: Math.random() < 0.5 ? '#8d8272' : '#b7ab95' }); } }   // escombros
    for (let i = 0; i < (big ? 26 : 14); i++) { const a = Math.random() * 6.283, sp = r * (4 + Math.random() * 5); this.emit(x, y, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - 30, g: 260, life: 0.3 + Math.random() * 0.3, size: 2 + Math.random() * 3, color: `rgb(${i % 3 ? P.light : P.sat})` }); }
  }
  /** CÚPULA DE ENERGÍA (estallidos de área: Rugido Gigantesco, autodestrucción...): esfera translúcida que se hincha desde el suelo con el borde brillante y se deshace en luz. */
  dome(x, y, r, c, life) { (this.domes = this.domes || []).push({ x, y, r, c: c || '200,255,160', life: life || 0.9, max: life || 0.9 }); }
  drawDomes(ctx, camX) {
    for (const d of this.domes) { const k = 1 - d.life / d.max, e = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3), R = d.r * (0.15 + 0.85 * e), a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, x = d.x - camX, y = d.y, P = DB.Beam.palette(d.c);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.92, 0, Math.PI, 0); ctx.ellipse(x, y, R, R * 0.22, 0, 0, Math.PI); ctx.closePath();
      const g = ctx.createRadialGradient(x, y - R * 0.3, R * 0.05, x, y - R * 0.2, R); g.addColorStop(0, `rgba(${P.pale},${0.3 * a})`); g.addColorStop(0.45, `rgba(${P.sat},${0.22 * a})`); g.addColorStop(0.85, `rgba(${P.sat},${0.4 * a})`); g.addColorStop(1, `rgba(${P.light},${0.8 * a})`);
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3 + 5 * (1 - k); ctx.strokeStyle = `rgba(${P.light},${0.85 * a})`; ctx.stroke();
      for (let i = 0; i < 9; i++) { const an = Math.PI + (i + 0.5) / 9 * Math.PI + Math.sin(d.max * 13 + i) * 0.1, L = R * (1.05 + 0.35 * ((i * 5) % 3) / 2); ctx.strokeStyle = `rgba(${P.light},${0.5 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * R * 0.85, y + Math.sin(an) * R * 0.8); ctx.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L * 0.95); ctx.stroke(); }   // chispas que salen del borde
      ctx.restore(); }
  }
  /** Chispa de golpe de juego de lucha: estrella afilada blanca con borde de color, líneas de impacto y un aro que se abre. */
  hitSpark(x, y, size, c, dir) { if (this.sparks.length > 16) this.sparks.shift(); this.sparks.push({ x, y, s: size, c: c || '255,220,140', d: dir || 1, life: 0.2, max: 0.2, rot: Math.random() * 0.8 - 0.4 }); }
  drawSparks(ctx, camX) {
    for (const p of this.sparks) { const k = 1 - p.life / p.max, x = p.x - camX, y = p.y, S = p.s * (0.6 + k * 0.7), a = 1 - k; ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.globalAlpha = a;
      ctx.fillStyle = `rgba(${p.c},0.9)`; ctx.beginPath(); for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283, r = i % 2 ? S * 0.22 : S * (i % 4 ? 0.7 : 1.15); ctx.lineTo(Math.cos(an) * r * (Math.abs(Math.cos(an)) * 0.5 + 0.7), Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283, r = i % 2 ? S * 0.13 : S * (i % 4 ? 0.42 : 0.75); ctx.lineTo(Math.cos(an) * r * (Math.abs(Math.cos(an)) * 0.5 + 0.7), Math.sin(an) * r * 0.8); } ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 2.5 * a + 0.5; for (let i = 0; i < 7; i++) { const an = (i / 7 - 0.5) * 2.2 + (p.d > 0 ? 0 : Math.PI), r0 = S * (0.6 + k * 0.6), r1 = r0 + S * (0.5 + (i % 3) * 0.25); ctx.beginPath(); ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.stroke(); }
      ctx.strokeStyle = `rgba(${p.c},${a * 0.8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, S * (0.5 + k * 1.3), S * (0.35 + k * 0.9), 0, 0, 6.283); ctx.stroke(); ctx.restore(); }
  }
  /** Explosión de Ki estilo anime en capas "cel": destello blanco → racimo de burbujas de energía con borde nítido (color → claro → blanco)
      que se consumen de dentro afuera → humo de dos tonos que sube. Más rayos de luz, anillo y onda plana en el suelo. */
  drawBooms(ctx, camX) {
    for (const b of this.booms) { const k = 1 - b.life / b.max, e = 1 - Math.pow(1 - k, 3), a = 1 - k, x = b.x - camX, y = b.y, P = b.P, R = b.r * (0.5 + 1.1 * e), n = b.big ? 7 : 5;
      // humo de dos tonos (detrás)
      if (k > 0.3 && !b.lite) for (let i = 0; i < n + 2; i++) { const an = b.rot + i * 1.7, d = b.r * (0.35 + k * 1.1), px = x + Math.cos(an) * d, py = y + Math.sin(an) * d * 0.55 - (k - 0.3) * b.r * 1.6, pr = b.r * (0.35 + k * 0.55), sa = Math.min(1, (k - 0.3) * 4) * (1 - k) * 0.8;
        ctx.fillStyle = `rgba(62,56,64,${sa})`; ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.283); ctx.fill(); ctx.fillStyle = `rgba(120,112,118,${sa})`; ctx.beginPath(); ctx.arc(px - pr * 0.22, py - pr * 0.25, pr * 0.68, 0, 6.283); ctx.fill(); }
      // resplandor blando
      const g = ctx.createRadialGradient(x, y, 0, x, y, R * 2); g.addColorStop(0, `rgba(${P.pale},${a * 0.6})`); g.addColorStop(0.5, `rgba(${P.sat},${a * 0.3})`); g.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2, 0, 6.283); ctx.fill();
      // rayos de luz
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${P.pale},${a * 0.7})`;
      for (let i = 0; i < 12; i++) { const an = b.rot + i * 0.5236 + (i % 2) * 0.2, L = R * (1.4 + 1.0 * ((i * 7) % 5) / 5) * (0.6 + e * 0.7), w = 0.05;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(an - w) * R * 0.35, y + Math.sin(an - w) * R * 0.35); ctx.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); ctx.lineTo(x + Math.cos(an + w) * R * 0.35, y + Math.sin(an + w) * R * 0.35); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      if (b.lite) continue;   // la explosión es el sprite dibujado a mano: aquí solo su luz y sus rayos
      // racimo de burbujas cel: cada capa interior se consume antes (la explosión "se apaga" de dentro afuera)
      const bub = []; for (let i = 0; i < n; i++) { const an = b.rot * 3 + i * 6.283 / n, d = i ? R * 0.42 : 0; bub.push([x + Math.cos(an) * d, y + Math.sin(an) * d * 0.75 - (i ? R * 0.05 : 0), R * (i ? 0.5 + 0.12 * Math.sin(i * 3.7 + b.rot) : 0.72)]); }
      const layers = [[1, P.deep, 0.9], [0.9, P.sat, 1], [0.72, P.light, 1], [0.5, P.pale, 1], [0.3, '255,255,255', 1]];
      layers.forEach(([s, col, al], li) => { const shrink = Math.max(0, 1 - Math.max(0, k - 0.15 - (4 - li) * 0.1) * 2.2); if (shrink <= 0.02) return; ctx.fillStyle = `rgba(${col},${al * Math.min(1, a * 1.6)})`; ctx.beginPath();
        for (const [bx, by, br] of bub) { const rr = br * s * shrink, ox = li ? -br * 0.08 * li : 0, oy = li ? -br * 0.1 * li : 0; ctx.moveTo(bx + ox + rr, by + oy); ctx.arc(bx + ox, by + oy, rr, 0, 6.283); } ctx.fill(); });
      if (k < 0.14) { ctx.fillStyle = `rgba(255,255,255,${1 - k / 0.14})`; ctx.beginPath(); ctx.arc(x, y, R * (b.big ? 1.1 : 0.8), 0, 6.283); ctx.fill(); }   // destello inicial
    }
  }
  update(dt) {
    for (let i = this.booms.length - 1; i >= 0; i--) if ((this.booms[i].life -= dt) <= 0) this.booms.splice(i, 1);
    if (this.domes) for (let i = this.domes.length - 1; i >= 0; i--) if ((this.domes[i].life -= dt) <= 0) this.domes.splice(i, 1);
    for (let i = this.smoke.length - 1; i >= 0; i--) { const q = this.smoke[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 2; if ((q.life -= dt) <= 0) this.smoke.splice(i, 1); }
    for (let i = this.sparks.length - 1; i >= 0; i--) if ((this.sparks[i].life -= dt) <= 0) this.sparks.splice(i, 1);
    this.t += dt; for (let i = this.sprites.length - 1; i >= 0; i--) { const q = this.sprites[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t >= q.life) this.sprites.splice(i, 1); } for (let i = this.streaks.length - 1; i >= 0; i--) { const q = this.streaks[i]; q.life -= dt; q.y += q.vy * dt; if (q.life <= 0) this.streaks.splice(i, 1); }
    for (const q of this.p) if (q.on) { q.life -= dt; if (q.life <= 0) { q.on = false; continue; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.life -= dt; r.r += (r.max - r.r) * Math.min(1, 10 * dt); if (r.life <= 0) this.rings.splice(i, 1); }
    for (let i = this.pops.length - 1; i >= 0; i--) { const q = this.pops[i]; q.life -= dt; q.y -= 55 * dt; if (q.life <= 0) this.pops.splice(i, 1); }
    for (let i = this.bursts.length - 1; i >= 0; i--) if ((this.bursts[i].life -= dt) <= 0) this.bursts.splice(i, 1);
    this.flashA = Math.max(0, this.flashA - 1.8 * dt);
  }
  draw(ctx, camX) {
    for (const q of this.smoke) { const k = 1 - q.life / q.max, R = q.r0 + (q.r1 - q.r0) * (1 - Math.pow(1 - k, 2)), a = 0.38 * Math.min(1, k * 6) * (1 - k), g = ctx.createRadialGradient(q.x - camX, q.y, 0, q.x - camX, q.y, R);   // humo (debajo del resto)
      g.addColorStop(0, `rgba(${q.c},${a})`); g.addColorStop(0.7, `rgba(${q.c},${a * 0.5})`); g.addColorStop(1, `rgba(${q.c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x - camX, q.y, R, 0, 6.283); ctx.fill(); }
    for (const q of this.sprites) { const fi = Math.floor(q.t / q.fd), n = q.frames[q.loop ? fi % q.frames.length : Math.min(q.frames.length - 1, fi)]; if (q.add) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; } DB.drawFrame(ctx, q.set, n, q.x - camX, q.y, q.face, q.scale ? { scale: q.scale } : undefined); if (q.add) ctx.restore(); }
    if (this.streaks.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const q of this.streaks) { const a = Math.max(0, q.life / q.max), g = ctx.createLinearGradient(0, q.y - q.h, 0, q.y); g.addColorStop(0, `rgba(${q.c},0)`); g.addColorStop(1, `rgba(${q.c},${0.9 * a})`); ctx.fillStyle = g; ctx.fillRect(Math.round(q.x - camX), q.y - q.h, q.w, q.h); } ctx.restore(); }
    for (const q of this.p) if (q.on) { ctx.globalAlpha = Math.min(1, q.life / q.max * 1.5); const s = Math.round(q.size), sp = Math.abs(q.vx) + Math.abs(q.vy);
      if (sp > 160) { ctx.strokeStyle = q.color; ctx.lineWidth = Math.max(1.5, s * 0.6); ctx.beginPath(); ctx.moveTo(q.x - camX, q.y); ctx.lineTo(q.x - camX - q.vx * 0.035, q.y - q.vy * 0.035); ctx.stroke(); }   // chispas rápidas = trazos
      else { ctx.fillStyle = q.color; ctx.fillRect(Math.round(q.x - camX), Math.round(q.y), s, s); } }
    ctx.globalAlpha = 1;
    for (const q of this.pops) { ctx.globalAlpha = Math.min(1, q.life * 2.5); DB.UI.text(ctx, q.text, q.x - camX, q.y, q.size, q.color, 'center'); } ctx.globalAlpha = 1;
    if (this.domes && this.domes.length) this.drawDomes(ctx, camX);
    this.drawBursts(ctx, camX); if (this.booms.length) this.drawBooms(ctx, camX); if (this.sparks.length) this.drawSparks(ctx, camX);
    for (const r of this.rings) { const a = Math.max(0, r.life / r.max_life), c = r.color || '255,255,255', x = r.x - camX;
      if ((r.thick || 3) >= 5) {   // ONDA DE CHOQUE: banda de aire comprimido suave (sin aros duros): se nota como un golpe de luz que se abre y se disipa
        const g = ctx.createRadialGradient(x, r.y, r.r * 0.35, x, r.y, r.r); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.72, `rgba(${c},${0.1 * a})`); g.addColorStop(0.92, `rgba(255,255,255,${0.22 * a})`); g.addColorStop(1, `rgba(255,255,255,0)`);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, r.y); ctx.scale(1, 0.5); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r.r, 0, 6.283); ctx.fill(); ctx.restore();
      } else { ctx.strokeStyle = `rgba(${c},${a})`; ctx.lineWidth = r.thick || 3; ctx.beginPath(); ctx.ellipse(x, r.y, r.r, r.r * 0.55, 0, 0, 6.283); ctx.stroke(); } }
  }
  drawFlash(ctx) { if (this.flashA > 0.01) { ctx.fillStyle = `rgba(${this.flashColor},${Math.min(1, this.flashA)})`; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, DB.Config.VIEW_H); } }
  /** AURA estilo anime. Dos pasadas: back=true detrás del cuerpo (llamas grandes, núcleo, chispas que suben, polvo del suelo)
      y back=false delante (contorno fino translúcido, como en la serie). bolts = relámpagos (SSJ2, Legendario, Ego, Bestia...). */
  drawAura(ctx, x, y, h, color, intensity, back, bolts) {
    if (!(intensity > 0)) return; const t = this.t, I = Math.min(1.25, intensity), light = color.split(',').map(v => Math.round(+v + (255 - v) * 0.6)).join(',');
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const W = h * 0.46, cy = y - h * 0.5;
    // silueta de llama: lágrima que se abre abajo y termina en lenguas hacia arriba
    const flame = (sc, seed, alpha, col) => {
      ctx.fillStyle = `rgba(${col},${alpha * I})`; ctx.beginPath(); const N = 26;
      for (let i = 0; i <= N; i++) { const a = Math.PI * 0.5 + (i / N) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
        const up = Math.max(0, -s), tongue = up > 0.25 ? (0.18 + 0.32 * Math.abs(Math.sin(t * (7 + seed) + i * 2.3 + seed))) * up : 0;
        const rx = W * sc * (1 + 0.06 * Math.sin(t * 11 + i)), ry = h * 0.6 * sc * (1 + tongue * 1.4);
        const px = x + c * rx * (s > 0 ? 0.85 : 1), py = cy + 6 + s * ry * (s > 0 ? 0.55 : 1);
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.closePath(); ctx.fill(); };
    if (back) {
      const g = ctx.createRadialGradient(x, cy, 6, x, cy, h * 0.95); g.addColorStop(0, `rgba(${color},${0.38 * I})`); g.addColorStop(1, `rgba(${color},0)`); ctx.fillStyle = g; ctx.fillRect(x - h, cy - h, h * 2, h * 1.6);
      flame(1.32, 0, 0.22, color); flame(1.12, 1.7, 0.30, color); flame(0.9, 3.1, 0.34, light);
      // chispas/franjas que suben dentro del aura
      ctx.strokeStyle = `rgba(${light},${0.75 * I})`; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 12; i++) { const ph = (t * (1.3 + (i % 4) * 0.25) + i * 0.137) % 1, px = x + Math.sin(i * 12.9) * W * 1.05, py = y - ph * h * 1.25; ctx.moveTo(px, py); ctx.lineTo(px, py - 10 - (i % 3) * 6); }
      ctx.stroke();
      // polvo y piedrecitas que se levantan del suelo
      if (I > 0.5) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(200,185,150,0.55)'; for (let i = 0; i < 8; i++) { const ph = (t * 1.6 + i * 0.29) % 1, px = x + Math.sin(i * 7.7) * (W + 24), py = y - ph * 40; ctx.fillRect(px | 0, py | 0, 3, 3); }
        ctx.strokeStyle = `rgba(230,220,190,${0.35 * I})`; ctx.lineWidth = 2; const rr = W * (1.2 + 0.2 * ((t * 2) % 1)); ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.18, 0, 0, 6.283); ctx.stroke(); }
    } else {
      // pasada frontal: contorno brillante muy suave (el personaje queda "dentro" del aura)
      ctx.globalAlpha = 0.5; flame(1.02, 2.2, 0.10, light); ctx.globalAlpha = 1;
      if (bolts) { ctx.strokeStyle = `rgba(${bolts === true ? '200,240,255' : bolts},${0.9 * I})`; ctx.lineWidth = 2;   // relámpagos que recorren el cuerpo
        for (let k = 0; k < 2; k++) { if (((t * 7 + k * 3.3) % 2) > 0.9) continue; let px = x + (Math.sin(t * 13 + k * 5) * W * 0.9), py = y - h * (0.15 + 0.6 * Math.abs(Math.sin(t * 9 + k))); ctx.beginPath(); ctx.moveTo(px, py);
          for (let j = 0; j < 5; j++) { px += (Math.random() - 0.5) * 18; py -= 6 + Math.random() * 10; ctx.lineTo(px, py); } ctx.stroke(); } }
    }
    ctx.restore();
  }
  /** Tajo de energía (media luna) para las técnicas cuerpo a cuerpo. */
  slash(x, y, dir, r, color) { if (this.bursts.length < 24) this.bursts.push({ slash: true, x, y, dir, s: r, c: color || '200,230,255', life: 0.2, max: 0.2, rot: -0.6 + Math.random() * 0.4 }); }
  /** Destello de impacto estilo anime: estrella blanca de puntas irregulares + líneas de velocidad. */
  burst(x, y, size, color) { if (this.bursts.length < 24) this.bursts.push({ x, y, s: size, c: color || '255,240,170', life: 0.16, max: 0.16, rot: Math.random() * 6.28, n: 7 + (Math.random() * 4 | 0) }); }
  drawBursts(ctx, camX) {
    if (!this.bursts.length) return; ctx.save();
    for (const b of this.bursts) { const k = b.life / b.max, r = b.s * (1.15 - k * 0.4), x = b.x - camX, y = b.y;
      if (b.slash) { ctx.save(); ctx.translate(x, y); ctx.scale(b.dir, 1); ctx.rotate(b.rot); ctx.globalCompositeOperation = 'lighter'; const sw = (1 - k) * 1.2 + 0.4;
        for (const [rr, col, wd] of [[r, `rgba(${b.c},${0.7 * k})`, 10], [r * 0.96, `rgba(255,255,255,${0.95 * k})`, 4]]) { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.arc(-r * 0.3, 0, rr, -1.25, -1.25 + sw * 2.2); ctx.stroke(); }
        ctx.restore(); continue; }
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${b.c},${0.85 * k})`; ctx.beginPath();
      for (let i = 0; i < b.n * 2; i++) { const a = b.rot + i * Math.PI / b.n, rr = i % 2 ? r * 0.32 : r * (0.75 + 0.35 * Math.sin(i * 7.1)); i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
};
