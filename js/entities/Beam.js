/* Haz de Ki modular (Kamehameha). Se compone encadenando piezas: inicio + cuerpo repetido + cabeza (+ impacto).
   Crece desde la mano, atraviesa enemigos y los golpea por "ticks"; el último tick derriba. Las piezas son sprites reales (nunca se estiran). */
DB.Beam = class {
  constructor() { this.on = false; }
  init(owner, sk) {
    this.on = true; this.arena = !!(owner.world0 && owner.world0.arena); this.boomT = 0; this.owner = owner; this.team = owner.team; this.sk = sk; this.dir = owner.facing; this.len = 0; this.t = 0; this.tickT = 0; this.ticks = 0;
    if (sk.proc) { this.pieces = { proc: sk.proc }; this.set = null; }   // haz dibujado por código (estilo anime) cuando la hoja no trae un rayo limpio
    else { const k0 = sk.sprite[owner.form.spriteSet] ? owner.form.spriteSet : Object.keys(sk.sprite)[0]; this.pieces = Object.assign({ set: k0 }, sk.sprite[k0]); this.set = this.pieces.set; }
    if (owner.world0 && owner.world0.arena && !sk.proc) {   // 1 VS 1: rayo dibujado por código (grosor = su zona de impacto, color de la técnica): nunca se corta y los choques se ven exactos
      const f = this.pieces && DB.Assets.frame(this.set, this.pieces.tile); this.pieces = { proc: { c: f ? DB.Beam.tint(f) : (owner.auraColor || '120,200,255'), w: Math.max(20, Math.min(58, 26 * (sk.scale || 3) / 3)) } }; this.set = null; }
    const h = owner.handPos(); this.ox = h.ox + ((sk.spawn && sk.spawn.inset) || 0); this.oy = h.oy + ((sk.spawn && sk.spawn.lift) || 0);   // el haz nace en la punta real de la mano
    this.damage = sk.damage * owner.stats.strength; this.tickT = 0; this.ky = 0; this.kz = 0; this.sync();
    const A = owner.aim; if (A && owner.world0 && owner.world0.arena) { const dx = Math.max(80, Math.abs(A.x - this.x0)); this.ky = Math.max(-1, Math.min(1, (A.y - this.y) / dx)); this.kz = Math.max(-1, Math.min(1, (A.z - this.z) / dx)); }   // 1 VS 1: el rayo sale inclinado hacia donde estaba el rival
  }
  /** 1 VS 1: explosiones donde el haz alcanza al rival, y onda de salida en la mano al empezar. */
  arenaHitFx(world) {
    const P = this.pieces && this.pieces.proc; if (!P) return; if (this.ticks === 1) { const pl = DB.Beam.palette(P.c); world.effects.shockwave(this.x0, this.y - this.z, P.w * 3.2, pl.light); world.effects.shockwave(this.x0, this.y - this.z, P.w * 2, pl.pale); }
    for (const f of world.fighters) { if (f.team === this.team || !f.alive) continue; const dd = Math.abs(f.x - this.x0); if (dd > this.len + 20 || Math.sign(f.x - this.x0) !== this.dir) continue;
      const by = this.y + this.ky * dd, bz = this.z + this.kz * dd; if (Math.abs(f.y - by) > 46 || Math.abs(f.z + f.stats.hurtH * 0.5 - bz) > f.stats.hurtH * 0.75) continue;
      world.effects.kiBoom(f.x - this.dir * 10, by - bz, P.w * 1.5, P.c); }
  }
  sync() { this.x0 = this.owner.x + this.dir * this.ox; this.y = this.owner.y; this.z = this.oy + this.owner.z; }
  update(dt, world) {
    const o = this.owner, sk = this.sk;
    if (!this.pieces || !o.alive || o.state !== 'cast') { this.on = false; return; }   // si interrumpen al lanzador, el haz se corta
    this.t += dt; this.sync(); this.len = Math.min(sk.maxLen, this.len + sk.growSpeed * dt);
    this.tickT -= dt;
    if (this.tickT <= 0) { this.tickT = sk.tick; this.ticks++; world.combat.beamHit(this, this.t + sk.tick >= sk.life); if (this.arena) this.arenaHitFx(world); }
    if (this.t >= sk.life) { this.on = false; if (this.arena && this.pieces.proc) { const L = this.len; world.effects.kiBoom(this.x0 + this.dir * L, this.y + this.ky * L - (this.z + this.kz * L), this.pieces.proc.w * 2.2, this.pieces.proc.c); } }
  }
  draw(ctx, camX) {
    if (this.pieces && this.pieces.proc) { if (this.arena) this.drawArena(ctx, camX); else this.drawProc(ctx, camX); return; }
    const A = DB.Assets, P = this.pieces, fs = A.frame(this.set, P.start), ft = A.frame(this.set, P.tile), fh = A.frame(this.set, P.head), S = ((fs && fs.s) || DB.Config.SCALE) * (this.sk.scale ? this.sk.scale / DB.Config.SCALE : 1);   // escala del set × multiplicador de la técnica
    if (!fs || !ft || !fh) return; const L = this.len, ws = fs.w * S, wt = ft.w * S, wh = fh.w * S, cy = Math.round(this.y - this.z);
    ctx.save(); ctx.translate(Math.round(this.x0 - camX), cy); ctx.scale(this.dir, 1);
    const c = DB.Beam.tint(ft), th = ft.h * S, pul = 1 + 0.08 * Math.sin(this.t * 45);   // resplandor del color del propio rayo
    ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createLinearGradient(0, -th * 0.9, 0, th * 0.9); gg.addColorStop(0, `rgba(${c},0)`); gg.addColorStop(0.5, `rgba(${c},${0.22 * pul})`); gg.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = gg; ctx.fillRect(0, -th * 0.9, L, th * 1.8); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.9 + 0.1 * Math.sin(this.t * 40);
    ctx.drawImage(fs.img, 0, -Math.round(fs.h * S / 2), ws, fs.h * S);
    const bodyEnd = Math.max(ws, L - wh);
    for (let x = ws; x < bodyEnd; x += wt) {            // cuerpo: se repite la pieza; la última se recorta (sin deformar)
      const w = Math.min(wt, bodyEnd - x); ctx.drawImage(ft.img, 0, 0, Math.ceil(w / S), ft.h, x, -Math.round(ft.h * S / 2), w, ft.h * S);
    }
    ctx.drawImage(fh.img, Math.round(bodyEnd), -Math.round(fh.h * S / 2), wh, fh.h * S);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';   // destello en la cabeza del rayo y en la mano
    for (const [px, r] of [[L - wh * 0.35, th * 0.9 * pul], [ws * 0.25, th * 0.42 * pul]]) { const fg = ctx.createRadialGradient(px, 0, 2, px, 0, r); fg.addColorStop(0, 'rgba(255,255,255,0.9)'); fg.addColorStop(0.4, `rgba(${c},0.55)`); fg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(px, 0, r, 0, 6.283); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = (i * 131 + this.t * 1100) % Math.max(80, L), y = (i % 2 ? -1 : 1) * th * (0.5 + 0.15 * Math.sin(this.t * 30 + i)); ctx.moveTo(x, y); ctx.lineTo(x - 22, y * 1.1); } ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    if (P.impact && L >= this.sk.maxLen) { const fi = A.frame(this.set, P.impact); if (fi) ctx.drawImage(fi.img, Math.round(L - fi.w * S * 0.35), -Math.round(fi.h * S / 2), fi.w * S, fi.h * S); }
    ctx.restore();
  }

  /** Haz procedural al estilo del anime: bandas planas (color, claro, núcleo blanco) con bordes ondulantes, destello en la mano y cabeza redondeada.
      proc = { c: 'r,g,b', w: grosor en píxeles }. */
  drawProc(ctx, camX) {
    const P = this.pieces.proc, c = P.c, W = (P.w || 34) * Math.min(1, 0.4 + this.t * 3), L = Math.max(8, this.len), t = this.t, cy = Math.round(this.y - this.z);
    const light = c.split(',').map(v => Math.round(+v + (255 - v) * 0.6)).join(','), dark = c.split(',').map(v => Math.round(v * 0.55)).join(',');
    ctx.save(); ctx.translate(Math.round(this.x0 - camX), cy); ctx.scale(this.dir, 1);
    const band = (hw, col, wob) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -hw * 0.55);
      for (let x = 0; x <= L; x += 14) { const k = Math.min(1, x / 40); ctx.lineTo(x, -hw * (0.55 + 0.45 * k) + Math.sin(x * 0.09 - t * 30) * wob); }
      ctx.arc(L, 0, hw, -Math.PI / 2, Math.PI / 2);
      for (let x = L; x >= 0; x -= 14) { const k = Math.min(1, x / 40); ctx.lineTo(x, hw * (0.55 + 0.45 * k) + Math.sin(x * 0.09 + t * 30 + 1) * wob); }
      ctx.closePath(); ctx.fill(); };
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, -W * 1.6, 0, W * 1.6); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, -W * 1.6, L + W, W * 3.2);
    ctx.globalCompositeOperation = 'source-over';
    band(W + 2, `rgb(${dark})`, 2.5); band(W, `rgb(${c})`, 2.5); band(W * 0.68, `rgb(${light})`, 1.5); band(W * 0.34, '#ffffff', 1);
    ctx.strokeStyle = `rgba(${light},0.9)`; ctx.lineWidth = 2; ctx.beginPath();   // chispas a lo largo del haz
    for (let i = 0; i < 8; i++) { const x = ((i * 97 + t * 900) % Math.max(60, L)), y = (i % 2 ? -1 : 1) * W * (1.05 + 0.25 * Math.sin(t * 40 + i)); ctx.moveTo(x, y); ctx.lineTo(x - 18, y * 1.15); } ctx.stroke();
    const fr = W * (1.25 + 0.12 * Math.sin(t * 50)); ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(0, 0, fr, 0, 6.283); ctx.fill(); ctx.fillStyle = `rgb(${light})`; ctx.beginPath(); ctx.arc(0, 0, fr * 0.72, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, fr * 0.42, 0, 6.283); ctx.fill();
    ctx.restore();
  }

  /** SOLO 1 VS 1 — haz procedural por capas: resplandor difuso enorme, cuerpo con degradado transversal (bordes que se desvanecen),
      núcleo blanco ardiente, corrientes de energía que fluyen hacia delante, espiral envolvente, cabeza esférica con destellos y chispas,
      y bola de carga en la mano con destello de lente. proc = { c: 'r,g,b', w: grosor base en píxeles }. */
  drawArena(ctx, camX) {
    const P = this.pieces.proc, c = P.c, t = this.t, grow = Math.min(1, 0.35 + t * 2.6), W = (P.w || 34) * 1.3 * grow * (1 + 0.05 * Math.sin(t * 47) + 0.03 * Math.sin(t * 113)), L = Math.max(8, this.len), cy = Math.round(this.y - this.z);
    const { sat, deep, light, pale } = DB.Beam.palette(c);
    ctx.save(); ctx.translate(Math.round(this.x0 - camX), cy); ctx.scale(this.dir, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (!this.ky && !this.kz && this.z > 4) { const gz = this.z, gg = ctx.createRadialGradient(L / 2, gz, 0, L / 2, gz, L / 2 + W * 2); gg.addColorStop(0, `rgba(${sat},0.35)`); gg.addColorStop(1, `rgba(${sat},0)`);   // luz del haz sobre el suelo
      ctx.save(); ctx.translate(L / 2, gz); ctx.scale(1, 0.12); ctx.translate(-L / 2, -gz); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(L / 2, gz, L / 2 + W * 2, 0, 6.283); ctx.fill(); ctx.restore(); }
    // 1) resplandor difuso: trazos redondos muy anchos y muy transparentes (bordes suaves sin filtros costosos)
    for (const [k, a] of [[5.0, 0.05], [3.8, 0.08], [2.8, 0.12], [2.0, 0.18]]) { ctx.strokeStyle = `rgba(${sat},${a})`; ctx.lineWidth = W * k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke(); }
    // 2) cuerpo con bordes ondulantes y degradado transversal: transparente → color → claro → blanco → claro → color → transparente
    const band = (hw, fill, wob, ph) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, -hw * 0.5);
      for (let x = 0; x <= L; x += 10) { const k = Math.min(1, x / (W * 1.6)); ctx.lineTo(x, -hw * (0.5 + 0.5 * k) + Math.sin(x * 0.07 - t * 34 + ph) * wob * k); }
      ctx.arc(L, 0, hw, -Math.PI / 2, Math.PI / 2);
      for (let x = L; x >= 0; x -= 10) { const k = Math.min(1, x / (W * 1.6)); ctx.lineTo(x, hw * (0.5 + 0.5 * k) + Math.sin(x * 0.07 + t * 34 + 1.3 + ph) * wob * k); }
      ctx.closePath(); ctx.fill(); };
    const vg = (hw, stops) => { const g = ctx.createLinearGradient(0, -hw, 0, hw); for (const [o, col] of stops) g.addColorStop(o, col); return g; };
    const H1 = W * 1.25; band(H1, vg(H1, [[0, `rgba(${deep},0)`], [0.1, `rgba(${deep},0.55)`], [0.24, `rgba(${sat},0.95)`], [0.4, `rgba(${light},1)`], [0.5, `rgba(${pale},1)`], [0.6, `rgba(${light},1)`], [0.76, `rgba(${sat},0.95)`], [0.9, `rgba(${deep},0.55)`], [1, `rgba(${deep},0)`]]), W * 0.12, 0);
    ctx.globalCompositeOperation = 'source-over'; const H2 = W * 0.62; band(H2, vg(H2, [[0, `rgba(${pale},0)`], [0.3, `rgba(${pale},0.85)`], [0.5, 'rgba(255,255,255,1)'], [0.7, `rgba(${pale},0.85)`], [1, `rgba(${pale},0)`]]), W * 0.06, 2);
    ctx.globalCompositeOperation = 'lighter';
    // 3) corrientes de energía que avanzan por dentro del haz
    for (let i = 0; i < 12; i++) { const span = Math.max(120, L), x = (i * 173 + t * 1500 * (0.8 + (i % 3) * 0.2)) % span, len = 40 + (i % 4) * 22, y = Math.sin(i * 2.3) * W * 0.75, a = 0.25 + 0.35 * Math.abs(Math.sin(t * 9 + i));
      if (x > L) continue; ctx.strokeStyle = `rgba(${i % 3 ? light : sat},${a})`; ctx.lineWidth = 1.5 + (i % 3); ctx.beginPath(); ctx.moveTo(Math.max(0, x - len), y * 0.92); ctx.lineTo(x, y); ctx.stroke(); }
    // 4) espiral de energía envolviendo el haz
    for (let sIdx = 0; sIdx < 2; sIdx++) { ctx.strokeStyle = `rgba(${sIdx ? light : sat},${0.55 + 0.2 * sIdx})`; ctx.lineWidth = 3 - sIdx; ctx.beginPath();
      for (let x = W * 0.8; x <= L - W * 0.6; x += 6) { const y = Math.sin(x * 0.03 - t * 22 + sIdx * Math.PI) * W * 1.08; x <= W * 0.8 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
    // 4b) anillos de energía que viajan por el haz (tubo de energía)
    for (let i = 0; i < 4; i++) { const x = (t * 820 + i * Math.max(60, L) / 4) % Math.max(60, L); if (x < W || x > L - W) continue; const a = 0.55 * Math.sin(Math.PI * x / L);
      ctx.strokeStyle = `rgba(${pale},${a})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, 0, W * 0.28, W * 1.22, 0, 0, 6.283); ctx.stroke(); }
    // 4c) relámpagos que chisporrotean por los bordes (se regeneran 24 veces por segundo)
    { const sd = Math.floor(t * 24), rnd = n => { const v = Math.sin(sd * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
      ctx.lineWidth = 1.8; for (let b = 0; b < 3; b++) { if (L < 80) break; let x = rnd(b) * (L - 60), y = (rnd(b + 9) < 0.5 ? -1 : 1) * W * (0.95 + rnd(b + 3) * 0.4), ex = x + 40 + rnd(b + 5) * 90;
        ctx.strokeStyle = `rgba(${b % 2 ? pale : '255,255,255'},0.95)`; ctx.beginPath(); ctx.moveTo(x, y); while (x < ex) { x += 8 + rnd(x) * 12; ctx.lineTo(x, y + (rnd(x + b) - 0.5) * W * 0.6); } ctx.stroke();
        ctx.strokeStyle = `rgba(${sat},0.5)`; ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 1.8; } }
    // 5) cabeza: esfera brillante más ancha que el cuerpo, con destellos giratorios
    ctx.globalCompositeOperation = 'source-over'; const HR = W * (1.75 + 0.15 * Math.sin(t * 38)), hx = L;
    const hg = ctx.createRadialGradient(hx, 0, 0, hx, 0, HR * 1.9); hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(0.22, `rgba(${pale},0.95)`); hg.addColorStop(0.42, `rgba(${light},0.85)`); hg.addColorStop(0.62, `rgba(${sat},0.5)`); hg.addColorStop(1, `rgba(${sat},0)`);
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, 0, HR * 1.9, 0, 6.283); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${pale},0.5)`; for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 3.2 * (i % 2 ? 1 : -1), r1 = HR * (1.3 + 0.7 * Math.abs(Math.sin(t * 13 + i * 1.7))), wA = 0.07;
      ctx.beginPath(); ctx.moveTo(hx + Math.cos(a - wA) * HR * 0.5, Math.sin(a - wA) * HR * 0.5); ctx.lineTo(hx + Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(hx + Math.cos(a + wA) * HR * 0.5, Math.sin(a + wA) * HR * 0.5); ctx.closePath(); ctx.fill(); }
    // 6) chispas que se desprenden de la cabeza
    for (let i = 0; i < 16; i++) { const ph = (i * 0.618 + t * 1.9) % 1, sd = i % 2 ? 1 : -1, x = hx - ph * W * 5 + W * 0.6, y = sd * (W * 0.9 + ph * W * 2.2 + Math.sin(i * 3.1) * W * 0.4);
      ctx.fillStyle = `rgba(${i % 3 ? sat : light},${(1 - ph) * 0.9})`; ctx.beginPath(); ctx.arc(x, y, (1 - ph) * 3 + 1, 0, 6.283); ctx.fill(); }
    // 7) bola de carga en la mano + destello de lente
    ctx.globalCompositeOperation = 'source-over'; const FR = W * (1.3 + 0.12 * Math.sin(t * 52)), fg = ctx.createRadialGradient(0, 0, 0, 0, 0, FR * 1.6);
    fg.addColorStop(0, 'rgba(255,255,255,1)'); fg.addColorStop(0.3, `rgba(${pale},0.9)`); fg.addColorStop(0.6, `rgba(${sat},0.6)`); fg.addColorStop(1, `rgba(${sat},0)`); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, FR * 1.6, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgba(${light},0.7)`; ctx.beginPath(); ctx.ellipse(0, 0, FR * 0.12, FR * 1.25, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, FR * 2.2, FR * 0.12, 0, 0, 6.283); ctx.fill();
    ctx.restore();
  }

};
/** Paleta de un color de energía: sat (más saturado), deep (borde oscuro), light y pale (hacia el blanco). Se calcula una vez por color. */
DB.Beam.palette = function (c) {
  const C = DB.Beam._pal || (DB.Beam._pal = {}); if (C[c]) return C[c]; const v = c.split(',').map(Number), m = (v[0] + v[1] + v[2]) / 3;
  const sv = v.map(x => Math.max(0, Math.min(255, Math.round(m + (x - m) * 1.6) - 10))), j = a => a.join(','), to = k => j(sv.map(x => Math.round(x + (255 - x) * k)));
  return (C[c] = { sat: j(sv), deep: j(sv.map(x => Math.round(x * 0.55))), light: to(0.5), pale: to(0.8) });
};
/** Color medio (opaco) de una pieza de rayo, para su resplandor. Se calcula una vez por imagen. */
DB.Beam.tint = function (f) {
  if (f._tint) return f._tint; let c = '180,220,255';
  try { const cv = document.createElement('canvas'), w = cv.width = Math.max(1, f.img.width), h = cv.height = Math.max(1, f.img.height), x = cv.getContext('2d'); x.drawImage(f.img, 0, 0); const d = x.getImageData(0, 0, w, h).data; let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const m = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); if (m < 40) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    if (n) c = `${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)}`; } catch (e) { /* sin acceso a píxeles: color por defecto */ }
  return (f._tint = c);
};
