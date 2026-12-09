'use strict';
/* TÉCNICAS CINEMÁTICAS (tipo 'cine'): definitivos y especiales de «Z Legends 3» con las animaciones ORIGINALES del luchador
   y los sprites de efectos del juego original. La técnica es una secuencia de pasos, cada uno una animación:
     a: animación · d: duración (si la animación es más corta, se repite) · aura: chispas de energía mientras dura
     ENTRADA (hasta atrapar al rival; cine.kind = cómo):
       check: en este paso se comprueba si lo atrapa · chk: segundo del paso en que se comprueba (si no, al acabar)
       'rush': se lanza hacia él · 'warp': aparece a su lado de golpe · 'beam': le da si está en línea y a su alcance ·
       'area': alrededor · 'proj': lanza una esfera (sprite p) que vuela hasta donde estaba (se puede esquivar) y estalla (sprite x)
       Si no lo atrapa: animación 'miss' (si la hay) y se acaba.
     APRESADO (el rival se queda quieto y no puede escapar ni hacer malabares):
       at: distancia a la que se coloca el atacante · zip: aparece al otro lado · fz: altura a la que sube el rival · fly: el atacante no baja
       hits / ht / dmg: golpes, sus momentos (0-1) y fracción del daño · final: momento del remate (fdmg, launch = fuerza hacia arriba)
       beam: golpes de Ki · boom: gran explosión en el remate · fx: [[momento 0-1, set, anim, 'foe'|'self', adelante, altura, escala]] · hfx: efecto en cada golpe
   sk.abs: el daño es absoluto (no se multiplica por la fuerza: los definitivos generados quedan igualados entre formas). */
Object.assign(DB.Fighter.prototype, {
  cineStart(world) {
    const sk = this.currentSkill, foe = world.player === this ? world.opp : world.player;
    this.cine = { i: -1, t: 0, dur: 0, foe, got: false, hit: 0, sk, fx: 0 }; this.cineNext(world);
    const S = sk.cine; if (S.kind === 'proj' && S.p && S.orb) { let pre = 0; for (const st of S.steps) { if (st.check) { pre += st.chk != null ? st.chk : this.cineDur(st); break; } pre += this.cineDur(st); }   // la esfera crece sobre su cabeza hasta que la lanza
      if (pre > 0.15) this.cineFx(world, 'zfxa', S.p, this.x, this.y - this.z - 340, (S.ps || 0.6) * 1.1, this.facing, 0, pre); }
  },
  cineDur(st) { const A = this.form.anims[st.a]; return st.d || (A ? A.dur.reduce((a, b) => a + Math.min(b, 2000), 0) / 1000 : 0.4); },
  cineNext(world) {
    const c = this.cine, S = c.sk.cine, steps = S.steps; c.i++; c.t = 0; c.hit = 0; c.fx = 0;
    if (c.miss || c.i >= steps.length) { this.cineEnd(world); return; }
    const st = steps[c.i]; c.st = st; c.dur = this.cineDur(st); this.play(st.a, true);
    if (st.zip && c.got) { const f = c.foe, ox = this.x; this.facing = -this.facing; this.x = f.x - this.facing * (st.at || 70); this.y = f.y; world.effects.teleport(ox, this.y, this.auraColor); world.effects.teleport(this.x, this.y, this.auraColor); world.cameraShake(4); DB.Audio.play('teleport'); }
  },
  cineMiss(world) {
    const c = this.cine, S = c.sk.cine; c.miss = true; c.pj = null;
    if (S.miss && this.form.anims[S.miss]) { c.st = { a: S.miss }; c.t = 0; c.dur = this.cineDur(c.st); this.play(S.miss, true); c.i = S.steps.length; } else this.cineEnd(world);
  },
  cineEnd(world) {
    const c = this.cine; if (c && c.foe && c.foe.cineBy === this) c.foe.cineBy = null; this.cine = null; this.invuln = Math.max(this.invuln, 0.2); this.toIdle();
  },
  /** Efecto en sprite de Z Legends 3 (sets zfxa / zfxb): k = animación de DB.ZL3_ANIMS[set]. Devuelve lo que dura (0 si no existe). */
  cineFx(world, set, k, x, y, sc, face, vx, life) {
    const A = DB.ZL3_ANIMS && DB.ZL3_ANIMS[set] && DB.ZL3_ANIMS[set][k]; if (!A) return 0; const fd = A.dur.reduce((a, b) => a + Math.min(b, 400), 0) / 1000 / A.frames.length;
    world.effects.spriteFx(set, A.frames, x, y, { fd, scale: 3 * (sc || 1), face: face || 1, vx: vx || 0, loop: !!life, life }); return life || fd * A.frames.length;
  },
  atFx(world, q) {   // q = [momento, set, anim, dónde, adelante, altura, escala]
    const f = this.cine.foe, foe = q[3] === 'foe', bx = foe ? f.x : this.x, by = foe ? f.y : this.y, bz = foe ? f.z : this.z;
    this.cineFx(world, q[1], q[2], bx + this.facing * (q[4] || 0), by - bz - (q[5] || 0), q[6] || 1, this.facing);
  },
  /** Golpe de la cinemática: daño ya repartido, sin tope de malabares ni escalado de combo. */
  cineHit(world, dmg, last) {
    const c = this.cine, f = c.foe, st = c.st, sk = c.sk; if (!f.alive) return;
    const col = sk.flash || this.auraColor || '255,230,160', hy = f.y - f.z - f.stats.hurtH * 0.5;
    const r = f.takeHit({ damage: sk.damage * dmg * (sk.abs ? 1 : this.stats.strength) * world.combat.dm(this), dir: this.facing, knockback: last ? 620 : 0, stun: last ? 0.9 : 0.6, knockdown: !!last, launch: last ? (st.launch || 600) : 0, unblockable: true, hard: true, nododge: true, cine: !last, src: this });
    if (r && world.combat.onHit) world.combat.onHit(this, f, last ? 10 : 3, last ? 0.14 : 0.03, last ? 3 : 1, sk.damage * dmg, r);
    if (st.hfx) this.cineFx(world, st.hfx[0], st.hfx[1], f.x + (Math.random() - 0.5) * 40, hy + (Math.random() - 0.5) * 50, st.hfx[2] || 0.8, this.facing);
    else if (st.beam) world.effects.kiBoom(f.x, hy, last ? 60 : 26, col, !!last); else world.effects.hitSpark(f.x - this.facing * 10, hy, last ? 70 : 42, col, this.facing);
    world.cameraShake(last ? 12 : st.beam ? 4 : 5); world.hitStop = Math.max(world.hitStop, last ? 0.14 : 0.035);
    if (last) { world.effects.flash(0.5, col); if (world.arena) { world.arena.punch = 0.22; world.arena.roll = this.facing * 0.05; }
      if (st.boom && !(c.sk.cine.x && this.cineFx(world, 'zfxa', c.sk.cine.x, f.x, f.y - f.z + 40, c.sk.cine.xs || 0.6, this.facing))) { world.effects.kiBoom(f.x, hy, 120, col, true); world.effects.kiBoom(f.x + this.facing * 40, hy - 30, 80, '255,255,255', true); }
      f.cineBy = null; }
  },
  /** ¿Lo atrapa? según el tipo de entrada. */
  cineCatch() {
    const c = this.cine, S = c.sk.cine, f = c.foe, K = S.kind || 'rush';
    if (!f.alive || f.invuln > 0 || f.state === 'dying' || (f.state === 'knockdown' && f.hardKD)) return false;
    const dx = Math.abs(f.x - this.x), dy = Math.abs(f.y - this.y), dz = Math.abs(f.z - this.z);
    if (K === 'area') return Math.hypot(dx, dy * 1.5) <= S.reach && dz < 200;
    if (K === 'beam') return dx <= S.reach && dy < 90 && dz < 170 && Math.sign(f.x - this.x) === this.facing;
    return dx <= S.reach && dy < 75 && dz < 150;
  },
  cineGot(world) {
    const c = this.cine, f = c.foe; if (f.state === 'guard') f.toIdle();
    c.got = true; f.cineBy = this; c.ax = f.x; c.ay = f.y; world.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 20, '¡ATRAPADO!', '#ffe27a', 24); this.cineHit(world, 0.04, false); world.hitStop = Math.max(world.hitStop, 0.12);
  },
  updateCine(dt, world) {
    const c = this.cine; if (!c) { this.toIdle(); return; } const S = c.sk.cine, st = c.st, f = c.foe; c.t += dt; this.invuln = Math.max(this.invuln, 0.15);
    if (!f || f.ringOut) { this.cineEnd(world); return; }
    const K = S.kind || 'rush', chkT = st.chk != null ? Math.min(st.chk, c.dur) : c.dur;
    if (!c.got && !c.miss) {   // ENTRADA
      if (!c.pj) this.facing = f.x >= this.x ? 1 : -1;
      if (st.check && K === 'rush' && !c.tried) { const dx = f.x - this.x, dy = f.y - this.y, d = Math.abs(dx); if (d > S.reach * 0.7) this.x += Math.sign(dx) * Math.min(1800 * dt, d - S.reach * 0.6); this.y += Math.sign(dy) * Math.min(Math.abs(dy), 600 * dt); if (f.z > this.z + 20) { this.z = Math.min(f.z, this.z + 900 * dt); this.flying = true; this.vz = 0; } }
      if (st.check && !c.tried && c.t >= chkT && !(K === 'rush' && Math.abs(f.x - this.x) > S.reach && c.t < chkT + 0.35)) {   // (en la embestida persigue un poco más si aún no ha llegado)
        c.tried = true;
        if (K === 'warp' && f.alive && f.invuln <= 0) { const ox = this.x, sd = this.x <= f.x ? 1 : -1; this.x = f.x - sd * 80; this.y = f.y; this.z = f.z; this.facing = sd; world.effects.teleport(ox, this.y, this.auraColor); world.effects.teleport(this.x, this.y, this.auraColor); DB.Audio.play('teleport'); }
        if (K === 'proj') {   // la esfera vuela hasta donde estaba el rival: si se ha apartado, falla
          const tx = f.x, ty = f.y, tz = f.z + f.stats.hurtH * 0.5, sx = this.x + this.facing * 60, sz = this.z + 120, T = Math.max(0.25, Math.min(1.1, Math.hypot(tx - sx, tz - sz) / 900));
          const sy0 = this.y - (S.orb ? this.z + 340 : sz); c.pj = { t: 0, T, tx, ty, tz }; if (!(S.p && this.cineFx(world, 'zfxa', S.p, S.orb ? this.x : sx, sy0, (S.ps || 0.6) * (S.orb ? 1.1 : 1), this.facing, ((tx - (S.orb ? this.x : sx)) / T), T))) world.effects.kiBoom(sx, this.y - sz, 30, c.sk.flash);
        } else if (this.cineCatch()) this.cineGot(world); else { this.cineMiss(world); return; }
      }
      if (c.pj && (c.pj.t += dt) >= c.pj.T) { const P = c.pj; c.pj = null; if (!(S.x && this.cineFx(world, 'zfxa', S.x, P.tx, P.ty - P.tz + 60, S.xs || 0.6, this.facing))) world.effects.kiBoom(P.tx, P.ty - P.tz, 90, c.sk.flash, true);
        world.cameraShake(10); if (f.alive && f.invuln <= 0 && f.state !== 'dying' && Math.hypot(f.x - P.tx, (f.y - P.ty) * 1.4) < 130) this.cineGot(world); else { this.cineMiss(world); return; } }
    }
    if (c.got && f.cineBy === this) {   // APRESADO: el rival se queda en su sitio (o sube) y el atacante se coloca
      f.x = c.ax; f.y = c.ay; f.kbx = 0; f.vz = 0; f.z += ((st.fz || 0) - f.z) * Math.min(1, dt * (st.fz ? 5 : 3)); f.blownT = 0; if (f.alive && f.state !== 'hurt') f.setState('hurt'); if (f.alive) { f.hitstun = f.stateTime + 0.5; if (f.form.anims.hurt && f.animName !== 'hurt' && f.animName !== 'hurt2') f.play('hurt', true); }
      if (st.at != null) { this.facing = c.ax >= this.x ? 1 : -1; const tx = c.ax - this.facing * st.at; this.x += (tx - this.x) * Math.min(1, dt * (st.zip ? 30 : 10)); this.y += (c.ay - this.y) * Math.min(1, dt * 10); }
      if (!st.fly) { this.z = Math.max(0, this.z - 400 * dt); if (this.z <= 0) this.flying = false; }
      const n = st.hits || 0; while (c.hit < n && c.t >= c.dur * (st.ht ? st.ht[c.hit] : (c.hit + 0.5) / n)) { c.hit++; this.cineHit(world, (st.dmg || 0) / n, false); }
      if (st.final != null && c.hit >= n && c.hit < 999 && c.t >= c.dur * st.final) { c.hit = 999; this.cineHit(world, st.fdmg != null ? st.fdmg : (st.dmg || 0.3), true); }
      if (!f.alive) f.cineBy = null;
    }
    if (st.fx && c.got) while (c.fx < st.fx.length && c.t >= c.dur * st.fx[c.fx][0]) this.atFx(world, st.fx[c.fx++]);
    if (st.aura && Math.random() < dt * 20) world.effects.energy(this.x, this.y - this.z, 90, 140, `rgb(${this.auraColor || '255,255,255'})`);
    if (c.t >= c.dur && !c.pj) { if (c.miss) { this.cineEnd(world); return; } if (st.check && !c.got) { if (!c.tried) return; this.cineMiss(world); return; } this.cineNext(world); }
  },
});
