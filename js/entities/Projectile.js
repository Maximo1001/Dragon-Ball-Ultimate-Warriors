/* Proyectil de Ki (objetos reutilizados desde un pool en World). Nace en la punta de la mano; la cabeza va delante y una estela de piezas repetidas detrás. Datos en DB.Skills. */
DB.Projectile = class {
  constructor() { this.on = false; }
  init(owner, sk) {
    this.hitIds = null; this.arena = !!(owner.world0 && owner.world0.arena);
    const h = sk.spawn && sk.spawn.tip ? owner.handPos() : sk.spawn;
    this.on = true; this.team = owner.team; this.dir = owner.facing; this.sk = sk; this.owner = owner; this.travel = 0;
    this.x = owner.x + owner.facing * h.ox; this.y = owner.y; this.z = h.oy + owner.z + ((sk.spawn && sk.spawn.lift) || 0);
    this.damage = sk.damage * owner.stats.strength; this.set = owner.form.spriteSet; const k0 = sk.sprite && (sk.sprite[this.set] ? this.set : Object.keys(sk.sprite)[0]); this.pieces = k0 ? Object.assign({ set: k0 }, sk.sprite[k0]) : null; this.drawSet = this.pieces ? this.pieces.set : this.set;
    this.orb = sk.orb || (!this.pieces ? { c: '255,220,120', core: '255,255,255', r: 15 } : null); this.age = 0;
    if (owner.world0 && owner.world0.arena && this.pieces) {   // 1 VS 1: siempre orbe dibujado por código (mismo tamaño que su zona de impacto, color de la técnica)
      const f = DB.Assets.frame(this.pieces.set, this.pieces.head); this.orb = { c: f ? DB.Beam.tint(f) : (owner.auraColor || '255,220,120'), core: '255,255,255', r: Math.max(14, Math.min(38, (sk.radius || 24) * 0.85)) }; this.pieces = null; }   // sin sprite: orbe de Ki
    this.ky = 0; this.kz = 0; const A = owner.aim; if (A && owner.world0 && owner.world0.arena) { const dx = Math.max(60, Math.abs(A.x - this.x)); this.ky = Math.max(-1.2, Math.min(1.2, (A.y - this.y) / dx)); this.kz = Math.max(-1.2, Math.min(1.2, (A.z - this.z) / dx)); }   // 1 VS 1: trayectoria recta hacia el punto apuntado
    if (this.arena && this.orb && owner.world0.effects) { const P = DB.Beam.palette(this.orb.c); owner.world0.effects.shockwave(this.x, this.y - this.z, this.orb.r * 2.2, P.light); owner.world0.effects.burst(this.x, this.y - this.z, this.orb.r * 2.4, P.pale); }   // fogonazo al disparar
    if (sk.spread) { this.z += (Math.random() * 2 - 1) * sk.spread.z; this.y += (Math.random() * 2 - 1) * sk.spread.y; }   // ráfaga: cada disparo sale algo desviado
  }
  update(dt, world) {
    if (this.sk.homing) { const t = world.nearestEnemy(this.owner, 1200); if (t) { const dy = t.y - this.y, dz = (t.z || 0) + 85 - this.z, m = this.sk.homing * dt; this.y += Math.max(-m, Math.min(m, dy)); this.z += Math.max(-m, Math.min(m, dz)); } }   // sigue al enemigo más cercano en profundidad y altura
    this.age += dt; const d = this.sk.speed * dt; this.x += this.dir * d; this.y += this.ky * d; this.z += this.kz * d; this.travel += d;
    if (this.travel > this.sk.range) { this.on = false; if (this.arena && this.orb) world.effects.kiBoom(this.x, this.y - this.z, (this.orb.r || 16) * 1.2, this.orb.c); if (this.sk.boomFx) world.effects.spriteFx(this.sk.boomFx.set, this.sk.boomFx.frames, this.x, this.y, { fd: this.sk.boomFx.fd || 0.09 }); if (this.sk.aoe) world.combat.aoe(this.owner, this.x, this.sk.aoe); return; }
    world.combat.projectileHit(this);
    if (!this.on && this.arena && this.orb) { const r = (this.orb.r || 16) * (this.sk.scale || 1); world.effects.kiBoom(this.x, this.y - this.z, r * 1.8, this.orb.c); }   // 1 VS 1: explosión al impactar
  }
  draw(ctx, camX) {
    const A = DB.Assets, sx = this.x - camX, sy = this.y - this.z, set = this.drawSet, hf = this.pieces && A.frame(set, this.pieces.head), S = (hf && hf.s) || DB.Config.SCALE;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx, this.y, 22, 6, 0, 0, 6.283); ctx.fill();
    if (this.orb) { if (this.arena) this.drawOrbArena(ctx, sx, sy); else this.drawOrb(ctx, sx, sy); return; }   // orbe de energía procedural (colores por técnica)
    const head = A.frame(set, this.pieces.head); if (!head) return;
    if (this.pieces.tile && this.sk.trail) {                                   // estela: piezas repetidas detrás de la cabeza (sin estirar)
      const tile = A.frame(set, this.pieces.tile); if (tile) { const len = Math.min(this.travel, this.sk.trail), tw = tile.w * S; ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(this.dir, 1);
        for (let x = head.w * S * 0.45; x < len + head.w * S * 0.45; x += tw) ctx.drawImage(tile.img, -Math.round(x + tw), -Math.round(tile.h * S / 2), tw, tile.h * S); ctx.restore(); }
    }
    DB.drawFrame(ctx, set, this.pieces.head, sx, sy, this.dir, this.sk.scale ? { scale: this.sk.scale } : undefined);
  }
  /** Bola de Ki al estilo del anime: cometa con bandas de color planas (cel), núcleo blanco desplazado hacia delante, chispas de energía y estela.
      orb = {c:'r,g,b' color principal, core:'r,g,b' núcleo, r: radio}. */
  drawOrb(ctx, sx, sy) {
    const o = this.orb, d = this.dir, t = this.age || 0, r = (o.r || 16) * (this.sk.scale || 1), fl = 1 + 0.07 * Math.sin(t * 38) + 0.04 * Math.sin(t * 91), R = r * fl, tl = Math.min(this.travel, this.sk.trail || r * 7);
    const c = o.c, light = c.split(',').map(v => Math.round(+v + (255 - v) * 0.55)).join(','), core = o.core || '255,255,255';
    ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(d, 1);
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R * 2.6); halo.addColorStop(0, `rgba(${c},0.55)`); halo.addColorStop(0.5, `rgba(${c},0.18)`); halo.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 2.6, 0, 6.283); ctx.fill();
    // estela en tres bandas (exterior de color, media clara, interior blanca), afilada y con ondulación
    const tail = (len, w, col) => { const wob = Math.sin(t * 25) * w * 0.12; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(R * 0.2, -w); ctx.quadraticCurveTo(-len * 0.45, -w * 0.8 + wob, -len, wob * 0.5); ctx.quadraticCurveTo(-len * 0.45, w * 0.8 + wob, R * 0.2, w); ctx.closePath(); ctx.fill(); };
    if (tl > 4) { tail(tl, R * 0.95, `rgba(${c},0.38)`); tail(tl * 0.7, R * 0.62, `rgba(${light},0.45)`); tail(tl * 0.42, R * 0.32, 'rgba(255,255,255,0.55)'); }
    ctx.globalCompositeOperation = 'source-over';
    // chispas de energía (rayitos alrededor del borde)
    ctx.strokeStyle = `rgba(${light},0.95)`; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 7; i++) { const a = i * 0.898 + t * 9 + Math.sin(t * 50 + i) * 0.4, k = 1.12 + 0.35 * Math.abs(Math.sin(t * 40 + i * 2.1)); ctx.moveTo(Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95); ctx.lineTo(Math.cos(a + 0.18) * R * k, Math.sin(a + 0.18) * R * k); }
    ctx.stroke();
    // cuerpo: bandas planas de color con contorno oscuro fino (look de anime)
    ctx.fillStyle = `rgba(${c.split(',').map(v => Math.round(v * 0.45)).join(',')},0.9)`; ctx.beginPath(); ctx.arc(0, 0, R + 1.5, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgb(${light})`; ctx.beginPath(); ctx.arc(R * 0.12, -R * 0.04, R * 0.74, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgb(${core})`; ctx.beginPath(); ctx.arc(R * 0.22, -R * 0.08, R * 0.48, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(R * 0.3, -R * 0.3, R * 0.16, R * 0.09, -0.5, 0, 6.283); ctx.fill();   // brillo
    ctx.restore();
  }
  /** SOLO 1 VS 1 — bola de Ki procedural: halo difuso, estela de cometa que se desvanece, esfera con borde suave (degradado radial), anillos de energía
      que giran, pequeños rayos eléctricos y destello de lente. orb = {c:'r,g,b' color principal, core:'r,g,b' núcleo, r: radio}. */
  drawOrbArena(ctx, sx, sy) {
    const o = this.orb, d = this.dir, t = this.age || 0, r = (o.r || 16) * (this.sk.scale || 1) * 1.2, R = r * (1 + 0.07 * Math.sin(t * 38) + 0.04 * Math.sin(t * 91)), tl = Math.min(this.travel, this.sk.trail || r * 8);
    const { sat, deep, light, pale } = DB.Beam.palette(o.c), c = sat, core = o.core || '255,255,255';
    ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(d, 1); ctx.lineCap = 'round';
    const halo = ctx.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 3.2); halo.addColorStop(0, `rgba(${c},0.45)`); halo.addColorStop(0.4, `rgba(${c},0.14)`); halo.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 3.2, 0, 6.283); ctx.fill();
    // estela: tres capas que se afinan y se desvanecen hacia atrás
    const tail = (len, w, col, a) => { if (len < 4) return; const g = ctx.createLinearGradient(0, 0, -len, 0); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.6, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`);
      const wob = Math.sin(t * 25) * w * 0.15; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(R * 0.1, -w); ctx.bezierCurveTo(-len * 0.3, -w * 0.95 + wob, -len * 0.7, -w * 0.4 + wob, -len, wob * 0.6); ctx.bezierCurveTo(-len * 0.7, w * 0.4 + wob, -len * 0.3, w * 0.95 + wob, R * 0.1, w); ctx.closePath(); ctx.fill(); };
    ctx.globalCompositeOperation = 'source-over'; tail(tl * 1.05, R * 1.15, c, 0.6); tail(tl * 0.75, R * 0.72, light, 0.75); tail(tl * 0.45, R * 0.36, '255,255,255', 0.85);
    for (let i = 0; i < 8; i++) { const ph = (i * 0.37 + t * 3) % 1, x = -ph * tl, y = Math.sin(i * 2.7 + t * 6) * R * (0.4 + ph * 0.9); ctx.fillStyle = `rgba(${i % 2 ? c : light},${(1 - ph) * 0.9})`; ctx.beginPath(); ctx.arc(x, y, (1 - ph) * R * 0.14 + 0.8, 0, 6.283); ctx.fill(); }   // partículas en la estela
    for (let i = 1; i <= 3; i++) { const gx = -i * R * 0.9, a = 0.32 - i * 0.08; if (tl < i * R) break; const gg = ctx.createRadialGradient(gx, 0, 0, gx, 0, R * (1.1 - i * 0.15)); gg.addColorStop(0, `rgba(${light},${a})`); gg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, 0, R * (1.1 - i * 0.15), 0, 6.283); ctx.fill(); }   // imágenes residuales
    { const pk = (t * 3.2) % 1; ctx.strokeStyle = `rgba(${light},${(1 - pk) * 0.7})`; ctx.lineWidth = 2.5 * (1 - pk) + 0.5; ctx.beginPath(); ctx.arc(0, 0, R * (1.1 + pk * 1.3), 0, 6.283); ctx.stroke(); }   // pulso de energía
    // esfera con borde difuminado
    const g = ctx.createRadialGradient(R * 0.22, -R * 0.08, 0, 0, 0, R * 1.35); g.addColorStop(0, `rgba(${core},1)`); g.addColorStop(0.3, `rgba(${pale},1)`); g.addColorStop(0.55, `rgba(${light},0.95)`); g.addColorStop(0.75, `rgba(${c},0.95)`); g.addColorStop(0.88, `rgba(${deep},0.5)`); g.addColorStop(1, `rgba(${deep},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.35, 0, 6.283); ctx.fill();
    // anillos de energía que giran alrededor
    for (let i = 0; i < 2; i++) { ctx.save(); ctx.rotate(t * (i ? -7 : 9) + i); ctx.strokeStyle = `rgba(${i ? light : c},${0.8 - i * 0.15})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.08, R * (0.35 + 0.15 * i), 0, 0.2, 2.6); ctx.stroke(); ctx.restore(); }
    // rayitos eléctricos en zigzag
    ctx.strokeStyle = `rgba(${c},0.95)`; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let i = 0; i < 4; i++) { if (Math.sin(t * 31 + i * 1.9) < 0.1) continue; let a = i * 1.57 + t * 5, x = Math.cos(a) * R * 0.9, y = Math.sin(a) * R * 0.9; ctx.moveTo(x, y);
      for (let j = 1; j <= 3; j++) { const rr = R * (0.9 + j * 0.22), aa = a + Math.sin(t * 60 + i * 7 + j * 3) * 0.35; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } }
    ctx.stroke();
    // destello de lente: núcleo blanco y raya horizontal
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(R * 0.2, -R * 0.06, R * 0.32, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgba(${light},0.6)`; ctx.beginPath(); ctx.ellipse(R * 0.1, 0, R * 2.4, R * 0.09, 0, 0, 6.283); ctx.fill();
    ctx.restore();
  }
};
