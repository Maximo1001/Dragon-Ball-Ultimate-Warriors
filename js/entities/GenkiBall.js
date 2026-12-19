/* Genkidama: la bola crece sobre el lanzador mientras carga y luego se lanza; al impactar explota en área sobre todos los enemigos cercanos. */
DB.GenkiBall = class {
  constructor() { this.on = false; }
  start(owner, sk) { this.on = true; this.owner = owner; this.sk = sk; this.t = 0; this.thrown = false; this.x = owner.x; this.y = owner.y; this.z = 275; this.dir = owner.facing; this.travel = 0; const k0 = typeof sk.sprite === 'object' && sk.sprite ? (sk.sprite[owner.form.spriteSet] ? owner.form.spriteSet : Object.keys(sk.sprite)[0]) : owner.form.spriteSet; const spr = typeof sk.sprite === 'object' && sk.sprite ? sk.sprite[k0] : sk.sprite; this.set = (spr && spr.set) || k0; this.frame = spr && spr.frame != null ? spr.frame : spr; this.stages = spr && spr.stages || null; this.z = sk.ballZ != null ? sk.ballZ : 275; DB.Audio.play('genkiCharge'); }   // etapas: la bola cambia de sprite según el tiempo (orbes -> fusión -> esfera grande)
  launch() { this.thrown = true; this.dir = this.owner.facing; }
  get k() { return Math.min(this.sk.maxScale, 2 + Math.floor(this.t / this.sk.growStep)); }   // píxeles de pantalla por píxel de sprite: 2 -> 3 -> 4 (escala ENTERA creciente)
  update(dt, world) {
    const o = this.owner;
    if (!this.thrown) {   // cargando: sobre su cabeza (también si está volando)
      if (!o.alive || o.state !== 'cast') { this.on = false; return; }                // interrumpida: se pierde
      this.t += dt; this.x = o.x + o.facing * (this.sk.ballX || 0); this.y = o.y; this.z = 275 + (o.z || 0); if (Math.random() < 0.6) world.effects.energy(o.x + (Math.random() - 0.5) * 400, o.y - 20, 40, 300, this.sk.particle || '#9fd0ff'); return;
    }
    const d = this.sk.speed * dt; this.x += this.dir * d; this.travel += d; this.z += (110 - this.z) * Math.min(1, 3 * dt);
    const hit = world.fighters.some(f => f.team !== o.team && f.alive && Math.abs(f.x - this.x) < 70 + this.k * 20 && Math.abs(f.y - this.y) < 60);
    if (hit || this.travel > this.sk.range) { this.on = false; world.combat.aoe(o, this.x, this.sk); if (world.arena && world.arena.blast) world.arena.blast(this.x, this.y != null ? this.y : o.y, 480, 3, '200,230,255'); }
  }
  draw(ctx, camX) {
    const OS = this.sk.ownSphere; if (OS && this.owner) {   // ESFERA DIBUJADA EN LA HOJA DEL PERSONAJE (Broly SSJ3, Omega, Vegeta SSJ3...): crece con la carga y sus fotogramas se animan
      const R = Math.min(this.thrown ? 105 : 100, 24 + this.t * 46) * (this.sk.ballSize || 1), x = this.x - camX, y = this.y - this.z, set = this.owner.form.spriteSet, c = DB.KiFx ? DB.KiFx.colorFor(this.sk, this.owner) : '255,255,255';
      const g = ctx.createRadialGradient(x, y, R * 0.5, x, y, R * 2); g.addColorStop(0, `rgba(${c},0.5)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2, 0, 6.283); ctx.fill();
      const L = OS.frames, k = OS.grow && !this.thrown ? Math.min(L.length - 1, Math.floor(this.t / (OS.grow / L.length))) : (L.length - (OS.loop || 2)) + Math.floor(this.t * (OS.fps || 10)) % (OS.loop || 2), fn = L[Math.max(0, Math.min(L.length - 1, k))], f = DB.Assets.frame(set, fn); if (!f) return;
      DB.drawFrame(ctx, set, fn, x, y, 1, { scale: (2.2 * R) / Math.max(f.w, f.h) / ((f.s || 3) / 3) }); return; }
    if (this.owner && DB.KiFx) { const R = Math.min(this.thrown ? 95 : 90, 22 + this.t * 42) * (this.sk.ballSize || 1); const zk = DB.GenkiBall_SPH[this.sk.id] || DB.GenkiBall_HUE[DB.Effects.prototype.hue(DB.KiFx.colorFor(this.sk, this.owner))], z = zk && DB.ZFX && DB.ZFX[zk], c = DB.KiFx.colorFor(this.sk, this.owner), x = this.x - camX, y = this.y - this.z;
      if (z && DB.Assets.frame('zfx', z.a)) {   // 1 VS 1: esfera gigante dibujada a mano (Z Legends 3) con nuestro resplandor alrededor
        const g = ctx.createRadialGradient(x, y, R * 0.6, x, y, R * 2.1); g.addColorStop(0, `rgba(${c},0.55)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.1, 0, 6.283); ctx.fill();
        const fr = z.a + Math.floor(this.t * z.fps) % z.n; DB.drawFrame(ctx, 'zfx', fr, x, y, 1, { scale: 3 * (2.15 * R) / (z.w * 3.1) }); return; }
      DB.KiFx.bigSphere(ctx, x, y, R, c, this.t + (this.travel || 0) / 400); return; }   // 1 VS 1: esfera procedural
    let fn = this.frame, k = this.k;
    if (this.stages) { k = this.thrown ? (this.sk.thrownScale || 4) : 3; if (!this.thrown) { fn = null; for (const s of this.stages) if (this.t >= s.from) { fn = s.frame; k = s.scale || 3; } } }
    if (fn == null) return; const f = DB.Assets.frame(this.set, fn); if (!f) return; const ks = k * (f.s ? f.s / DB.Config.SCALE : 1) * (this.sk.ballSize || 1), w = f.w * ks, h = f.h * ks;
    const sx = this.x - camX, sy = this.y - this.z; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
    ctx.fillStyle = this.sk.glow || '#7fbfff'; ctx.beginPath(); ctx.arc(sx, sy, w * 0.62, 0, 6.283); ctx.fill(); ctx.restore();
    DB.Assets.draw(ctx, f, Math.round(sx - w / 2), Math.round(sy - h / 2), w, h);
  }
};

/* Esferas de Z Legends 3 para el 1 VS 1 (clave de DB.ZFX por técnica). Solo las que son esa misma esfera. */
DB.GenkiBall_SPH = { genkidama: 'sphGoku', deathBall: 'sphDeath', freezaBall: 'sphDeath', destructionSphere: 'sphBills', moroSphere: 'sphMoro', revengeBall: 'sphRevenge' };
/** Las demás esferas gigantes: la Genkidama de Z Legends 3 recoloreada según la familia de color de su Ki (nunca la esfera dibujada por código). */
DB.GenkiBall_HUE = { b: 'sphGoku', w: 'sphSilver', p: 'sphPink', g: 'sphGreen', r: 'sphRed', o: 'sphGold', y: 'sphGold', v: 'sphViolet' };
