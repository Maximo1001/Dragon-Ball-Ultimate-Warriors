/* Proyectil de Ki (objetos reutilizados desde un pool en World). Nace en la punta de la mano; la cabeza va delante y una estela de piezas repetidas detrás. Datos en DB.Skills. */
DB.Projectile = class {
  constructor() { this.on = false; }
  init(owner, sk) {
    this.hitIds = null; this.arena = !!(owner.world0 && owner.world0.arena);
    let h = sk.spawn && sk.spawn.tip ? owner.handPos() : sk.spawn;
    if (this.arena) { const hp = owner.handPos(), H = owner.stats.hurtH; h = { ox: Math.max(30, Math.min(H * 0.6, hp.ox)), oy: Math.max(H * 0.45, Math.min(H * 0.75, hp.oy)) }; }   // 1 VS 1: sale de la mano, a la altura del pecho
    this.on = true; this.team = owner.team; this.dir = owner.facing; this.sk = sk; this.owner = owner; this.travel = 0;
    this.x = owner.x + owner.facing * h.ox; this.y = owner.y; this.z = h.oy + owner.z + ((sk.spawn && sk.spawn.lift) || 0);
    this.damage = sk.damage * owner.stats.strength; this.set = owner.form.spriteSet; const k0 = sk.sprite && (sk.sprite[this.set] ? this.set : Object.keys(sk.sprite)[0]); this.pieces = k0 ? Object.assign({ set: k0 }, sk.sprite[k0]) : null; this.drawSet = this.pieces ? this.pieces.set : this.set;
    this.orb = sk.orb || (!this.pieces ? { c: '255,220,120', core: '255,255,255', r: 15 } : null); this.age = 0;
    if (owner.world0 && owner.world0.arena && this.pieces) {   // 1 VS 1: siempre orbe dibujado por código (mismo tamaño que su zona de impacto, color de la técnica)
      const f = DB.Assets.frame(this.pieces.set, this.pieces.head); this.orb = { c: f ? DB.Beam.tint(f) : (owner.auraColor || '255,220,120'), core: '255,255,255', r: 16 }; this.pieces = null; }
    if (this.arena && this.orb) { this.style = DB.KiFx.orbStyle(sk); this.orb = Object.assign({}, this.orb, { r: this.style.r, c: DB.KiFx.colorFor(sk, owner) }); }   // sin sprite: orbe de Ki
    this.zk = null; if (this.orb || DB.isZL3(owner)) { const k = DB.zkbPick(sk, owner); if (k) { this.zk = k; const c = DB.KiFx.colorFor(sk, owner); if (!this.orb) this.orb = { c, core: '255,255,255', r: 16 }; else this.orb = Object.assign({}, this.orb, { c }); this.pieces = null; } }   // disparo en sprite de Z Legends 3
    this.ky = 0; this.kz = 0; const A = owner.aim; if (A && owner.world0 && owner.world0.arena) { const dx = Math.max(60, Math.abs(A.x - this.x)); this.ky = Math.max(-1.2, Math.min(1.2, (A.y - this.y) / dx)); this.kz = Math.max(-1.2, Math.min(1.2, (A.z - this.z) / dx)); }   // 1 VS 1: trayectoria recta hacia el punto apuntado
    if (this.arena && this.orb && owner.world0.effects) { const P = DB.Beam.palette(this.orb.c); owner.world0.effects.shockwave(this.x, this.y - this.z, this.orb.r * 2.2, P.light); owner.world0.effects.burst(this.x, this.y - this.z, this.orb.r * 2.4, P.pale); }   // fogonazo al disparar
    if (sk.spread) { this.z += (Math.random() * 2 - 1) * sk.spread.z; this.y += (Math.random() * 2 - 1) * sk.spread.y; }   // ráfaga: cada disparo sale algo desviado
  }
  update(dt, world) {
    if (this.sk.homing) { const t = world.nearestEnemy(this.owner, 1200); if (t) { const dy = t.y - this.y, dz = (t.z || 0) + 85 - this.z, m = this.sk.homing * dt; this.y += Math.max(-m, Math.min(m, dy)); this.z += Math.max(-m, Math.min(m, dz)); } }   // sigue al enemigo más cercano en profundidad y altura
    this.age += dt; const d = this.sk.speed * dt; this.x += this.dir * d; this.y += this.ky * d; this.z += this.kz * d; this.travel += d;
    if (this.travel > this.sk.range * (this.arena ? 1.6 : 1)) { this.on = false; if (this.arena && this.orb) world.effects.kiBoom(this.x, this.y - this.z, (this.orb.r || 16) * 1.2, this.orb.c); if (this.sk.boomFx && !this.zk) world.effects.spriteFx(this.sk.boomFx.set, this.sk.boomFx.frames, this.x, this.y, { fd: this.sk.boomFx.fd || 0.09 }); if (this.sk.aoe) world.combat.aoe(this.owner, this.x, this.sk.aoe); return; }
    const wasOn = this.on; world.combat.projectileHit(this); if (wasOn && !this.on && this.sk.id === 'dragonFist') world.effects.pfx('dragonRise', this.x, this.y - this.z + 40, this.dir, this.arena ? 1.7 : 2.3);   /* PUÑO DEL DRAGÓN: el dragón dorado sube enroscándose desde el impacto */
    if (wasOn && !this.on && this.zk === 'hakai') world.effects.pfx('hakaiBoom', this.x, this.y - this.z + 60, 1, this.arena ? 1.6 : 2.2); else if (wasOn && !this.on && this.zk && !this.arena) world.effects.kiBoom(this.x, this.y - this.z, (this.orb.r || 16) * 1.6, this.orb.c);
    if (!this.on && this.arena && this.orb) { const big = this.style && this.style.tier === 2, r = this.orb.r; world.effects.kiBoom(this.x, this.y - this.z, r * (big ? 2.6 : 2), this.orb.c, big); if (world.arena && this.z < 120) world.arena.addScorch(this.x, this.y, r * (big ? 2.4 : 1.4), DB.Beam.palette(this.orb.c).sat);   // 1 VS 1: explosión al impactar
      world.cameraShake(big ? 12 : 5); if (big) { world.effects.flash(0.22, DB.Beam.palette(this.orb.c).pale); world.hitStop = Math.max(world.hitStop, 0.1); if (world.arena) { world.arena.punch = Math.max(world.arena.punch || 0, 0.14); if (world.arena.craters.length < 14 && this.z < 140) world.arena.craters.push({ x: this.x, y: this.y, r: 50, t: 0 }); } } else if (world.arena) world.arena.punch = Math.max(world.arena.punch || 0, 0.05); }
  }
  draw(ctx, camX) {
    const A = DB.Assets, sx = this.x - camX, sy = this.y - this.z, set = this.drawSet, hf = this.pieces && A.frame(set, this.pieces.head), S = (hf && hf.s) || DB.Config.SCALE;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(sx, this.y, 22, 6, 0, 0, 6.283); ctx.fill();
    if (this.zk) { this.drawZk(ctx, sx, sy); return; }
    if (this.orb) { if (this.arena) this.drawOrbArena(ctx, sx, sy); else this.drawOrb(ctx, sx, sy); return; }   // orbe de energía procedural (colores por técnica)
    const head = A.frame(set, this.pieces.head); if (!head) return;
    if (this.pieces.tile && this.sk.trail) {                                   // estela: piezas repetidas detrás de la cabeza (sin estirar)
      const tile = A.frame(set, this.pieces.tile); if (tile) { const len = Math.min(this.travel, this.sk.trail), tw = tile.w * S; ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(this.dir, 1);
        for (let x = head.w * S * 0.45; x < len + head.w * S * 0.45; x += tw) A.draw(ctx, tile, -Math.round(x + tw), -Math.round(tile.h * S / 2), tw, tile.h * S); ctx.restore(); }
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
  /** Disparo de Z Legends 3 (set zkb): su tamaño sigue al del orbe (zona de impacto), con un halo suave del color de la técnica. */
  drawZk(ctx, sx, sy) {
    const z = DB.ZKB[this.zk], r = (this.orb && this.orb.r) || 16, t = this.age || 0, fr = z.a + Math.floor(t * z.fps) % z.n;
    const fixed = this.zk === 'frz' || this.zk === 'zam', k = fixed ? 3 : (this.arena ? 2.3 : 3.6) * r * (this.sk.scale && !this.arena ? Math.min(1.6, this.sk.scale / 3) : 1) / z.h;
    const c = this.orb.c, R = z.h * k * 0.75; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy, R * 0.2, sx, sy, R * 1.5);
    g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R * 1.5, 0, 6.283); ctx.fill(); ctx.restore();
    DB.drawFrame(ctx, 'zkb', fr, sx, sy, this.dir, { scale: k });
  }
  /** SOLO 1 VS 1: la bola la dibuja DB.KiFx (estilos por técnica). */
  drawOrbArena(ctx, sx, sy) { DB.KiFx.drawOrb(ctx, this, sx, sy); }
};
