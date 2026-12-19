/* Haz de Ki modular (Kamehameha). Se compone encadenando piezas: inicio + cuerpo repetido + cabeza (+ impacto).
   Crece desde la mano, atraviesa enemigos y los golpea por "ticks"; el último tick derriba. Las piezas son sprites reales (nunca se estiran). */
DB.Beam = class {
  constructor() { this.on = false; }
  init(owner, sk) {
    this.on = true; this.arena = !!(owner.world0 && owner.world0.arena); this.kfx = this.arena || DB.isZL3(owner);   /* kfx: rayo de KiFx (1 VS 1 y luchadores de Z Legends 3 en todos los modos) */ this.boomT = 0; this.owner = owner; this.team = owner.team; this.sk = sk; this.dir = owner.facing; this.len = 0; this.t = 0; this.tickT = 0; this.ticks = 0;
    if (sk.proc) { this.pieces = { proc: sk.proc }; this.set = null; }   // haz dibujado por código (estilo anime) cuando la hoja no trae un rayo limpio
    else { const k0 = sk.sprite[owner.form.spriteSet] ? owner.form.spriteSet : Object.keys(sk.sprite)[0]; this.pieces = Object.assign({ set: k0 }, sk.sprite[k0]); this.set = this.pieces.set; }
    if (this.kfx && !sk.proc) {   // 1 VS 1: rayo dibujado por código (grosor = su zona de impacto, color de la técnica): nunca se corta y los choques se ven exactos
      const f = this.pieces && DB.Assets.frame(this.set, this.pieces.tile); this.pieces = { proc: { c: f ? DB.Beam.tint(f) : (owner.auraColor || '120,200,255'), w: 0 } }; this.set = null; }
    if (this.kfx && this.pieces.proc) { this.style = DB.KiFx.beamStyle(sk); this.pieces.proc = { c: DB.KiFx.colorFor(sk, owner), w: this.style.w * 1.6 }; }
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
  sync() {
    if (this.arena) { const o = this.owner, h = o.handPos(), H = o.stats.hurtH; this.ox = Math.max(28, Math.min(H * 0.6, h.ox)); this.oy = Math.max(H * 0.45, Math.min(H * 0.78, h.oy)); }   // 1 VS 1: el haz sale de las manos del fotograma actual (a la altura del pecho)
    this.x0 = this.owner.x + this.dir * this.ox; this.y = this.owner.y; this.z = this.oy + this.owner.z;
  }
  update(dt, world) {
    const o = this.owner, sk = this.sk;
    if (!this.pieces || !o.alive || o.state !== 'cast') { this.on = false; return; }   // si interrumpen al lanzador, el haz se corta
    this.t += dt; this.sync();
    if (this.arena) {   // 1 VS 1: llega mucho más lejos (hasta la barrera) y crece más rápido
      const A = world.arena, maxL = sk.maxLen * 1.9; let cap = maxL; if (A) { let lo = 0, hi = maxL; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (A.edgeK(this.x0 + this.dir * m, this.y + this.ky * m) <= 1.02) lo = m; else hi = m; } cap = Math.max(60, lo); }
      this.len = Math.min(cap, this.len + sk.growSpeed * 1.7 * dt); this.fxT = (this.fxT || 0) - dt;
      const st = this.style || (this.style = DB.KiFx.beamStyle(sk)), P = this.pieces.proc;
      if (this.fxT <= 0) { this.fxT = st.tier === 2 ? 0.07 : 0.14; const L = this.len, ex = this.x0 + this.dir * L, ey = this.y + this.ky * L - (this.z + this.kz * L);
        if (st.tier === 2) { world.cameraShake(2.5); for (let i = 0; i < 2; i++) { const xx = this.x0 + this.dir * Math.random() * L; world.effects.dust(xx, this.y + this.ky * Math.abs(xx - this.x0)); } }
        if (L >= cap - 2 && cap < maxL - 1 && A) { world.effects.kiBoom(ex, ey, P.w * (st.tier === 2 ? 1.6 : 1.1), P.c); if (this.z + this.kz * L < 120) A.addScorch(ex - this.dir * 20, this.y + this.ky * L, P.w * 1.2, DB.Beam.palette(P.c).sat); const a = Math.atan2((this.y + this.ky * L - A.cy) / A.ry, (ex - A.cx) / A.rx); if (A.ripples.length < 10) A.ripples.push({ a, t: 0, z: this.z }); if (A.blast && Math.random() < 0.08) A.blast(ex, this.y + this.ky * L, 260, 1); } }   // el haz choca contra la barrera
      if (this.ticks === 0 && st.tier === 2) { world.effects.flash(0.35, DB.Beam.palette(P.c).pale); if (A) A.punch = Math.max(A.punch || 0, 0.1); }
    } else this.len = Math.min(sk.maxLen, this.len + sk.growSpeed * dt);
    this.tickT -= dt;
    if (this.tickT <= 0) { this.tickT = sk.tick; this.ticks++; world.combat.beamHit(this, this.t + sk.tick >= sk.life); if (this.kfx) this.arenaHitFx(world); }
    if (this.t >= sk.life) { this.on = false; if (this.kfx && this.pieces.proc) { const L = this.len; world.effects.kiBoom(this.x0 + this.dir * L, this.y + this.ky * L - (this.z + this.kz * L), this.pieces.proc.w * 2.2, this.pieces.proc.c); } }
  }
  draw(ctx, camX) {
    if (this.pieces && this.pieces.proc) { if (this.kfx) this.drawArena(ctx, camX); else this.drawProc(ctx, camX); return; }
    const A = DB.Assets, P = this.pieces, fs = A.frame(this.set, P.start), ft = A.frame(this.set, P.tile), fh = A.frame(this.set, P.head), S = ((fs && fs.s) || DB.Config.SCALE) * (this.sk.scale ? this.sk.scale / DB.Config.SCALE : 1);   // escala del set × multiplicador de la técnica
    if (!fs || !ft || !fh) return; const L = this.len, ws = fs.w * S, wt = ft.w * S, wh = fh.w * S, cy = Math.round(this.y - this.z);
    ctx.save(); ctx.translate(Math.round(this.x0 - camX), cy); ctx.scale(this.dir, 1);
    const c = DB.Beam.tint(ft), th = ft.h * S, pul = 1 + 0.08 * Math.sin(this.t * 45);   // resplandor del color del propio rayo
    ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createLinearGradient(0, -th * 0.9, 0, th * 0.9); gg.addColorStop(0, `rgba(${c},0)`); gg.addColorStop(0.5, `rgba(${c},${0.22 * pul})`); gg.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = gg; ctx.fillRect(0, -th * 0.9, L, th * 1.8); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.9 + 0.1 * Math.sin(this.t * 40);
    A.draw(ctx, fs, 0, -Math.round(fs.h * S / 2), ws, fs.h * S);
    const bodyEnd = Math.max(ws, L - wh);
    for (let x = ws; x < bodyEnd; x += wt) {            // cuerpo: se repite la pieza; la última se recorta (sin deformar)
      const w = Math.min(wt, bodyEnd - x); A.drawPart(ctx, ft, 0, 0, Math.min(ft.w, Math.ceil(w / S)), ft.h, x, -Math.round(ft.h * S / 2), w, ft.h * S);
    }
    A.draw(ctx, fh, Math.round(bodyEnd), -Math.round(fh.h * S / 2), wh, fh.h * S);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';   // destello en la cabeza del rayo y en la mano
    for (const [px, r] of [[L - wh * 0.35, th * 0.9 * pul], [ws * 0.25, th * 0.42 * pul]]) { const fg = ctx.createRadialGradient(px, 0, 2, px, 0, r); fg.addColorStop(0, 'rgba(255,255,255,0.9)'); fg.addColorStop(0.4, `rgba(${c},0.55)`); fg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(px, 0, r, 0, 6.283); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = (i * 131 + this.t * 1100) % Math.max(80, L), y = (i % 2 ? -1 : 1) * th * (0.5 + 0.15 * Math.sin(this.t * 30 + i)); ctx.moveTo(x, y); ctx.lineTo(x - 22, y * 1.1); } ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    if (P.impact && L >= this.sk.maxLen) { const fi = A.frame(this.set, P.impact); if (fi) A.draw(ctx, fi, Math.round(L - fi.w * S * 0.35), -Math.round(fi.h * S / 2), fi.w * S, fi.h * S); }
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

  /** SOLO 1 VS 1: el haz lo dibuja DB.KiFx (estilos por técnica). */
  drawArena(ctx, camX) { DB.KiFx.drawBeam(ctx, this, camX); }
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
  try { const cv = document.createElement('canvas'), w = cv.width = Math.max(1, f.iw || f.w), h = cv.height = Math.max(1, f.ih || f.h), x = cv.getContext('2d'); DB.Assets.draw(x, f, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const m = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); if (m < 40) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    if (n) c = `${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)}`; } catch (e) { /* sin acceso a píxeles: color por defecto */ }
  return (f._tint = c);
};
