'use strict';
/* TÉCNICAS CINEMÁTICAS (tipo 'cine'): los definitivos de «Z Legends 3» con sus animaciones ORIGINALES del luchador
   (el aliento de Broly, el Meteor Explosion de Gogeta Blue…). La técnica es una secuencia de pasos, cada uno una animación:
     a: animación · lunge: se lanza hacia el rival · check: al acabar el paso, ¿lo ha atrapado? (si no: 'miss' y se acaba)
     at: distancia a la que queda del rival (el rival se queda QUIETO, apresado, y el atacante se coloca) · zip: aparece al otro lado
     hits / dmg: golpes repartidos en el paso y fracción del daño total · final: momento (0-1) del remate que lo lanza (launch)
     boom: gran explosión en el remate · beam: los golpes son de Ki (chispas del color de la técnica) · ht: momentos (0-1) de los golpes · fz: altura a la que sube el rival.
   Mientras dura, el atacante es invulnerable y el rival no puede escapar (cineBy). */
Object.assign(DB.Fighter.prototype, {
  cineStart(world) {
    const sk = this.currentSkill, foe = world.player === this ? world.opp : world.player;
    this.cine = { i: -1, t: 0, dur: 0, foe, got: false, hit: 0, sk }; this.cineNext(world);
  },
  cineNext(world) {
    const c = this.cine, S = c.sk.cine, steps = S.steps; c.i++; c.t = 0; c.hit = 0;
    if (c.miss || c.i >= steps.length) { this.cineEnd(world); return; }
    const st = steps[c.i], A = this.form.anims[st.a]; c.st = st; c.dur = A ? A.dur.reduce((a, b) => a + b, 0) / 1000 : 0.4; this.play(st.a, true);
    if (st.zip && c.got) { const f = c.foe, ox = this.x; this.facing = -this.facing; this.x = f.x - this.facing * (st.at || 70); this.y = f.y; world.effects.teleport(ox, this.y, this.auraColor); world.effects.teleport(this.x, this.y, this.auraColor); world.cameraShake(4); DB.Audio.play('teleport'); }
  },
  cineEnd(world) {
    const c = this.cine; if (c && c.foe && c.foe.cineBy === this) c.foe.cineBy = null; this.cine = null; this.invuln = Math.max(this.invuln, 0.2); this.toIdle();
  },
  /** Golpe de la cinemática: daño directo (ya repartido), sin tope de malabares ni escalado de combo. */
  cineHit(world, dmg, last) {
    const c = this.cine, f = c.foe, st = c.st, sk = c.sk; if (!f.alive) return;
    const col = sk.flash || this.auraColor || '255,230,160', hy = f.y - f.z - f.stats.hurtH * 0.5;
    const r = f.takeHit({ damage: sk.damage * dmg * this.stats.strength * world.combat.dm(this), dir: this.facing, knockback: last ? 620 : 0, stun: last ? 0.9 : 0.6, knockdown: !!last, launch: last ? (st.launch || 600) : 0, unblockable: true, hard: true, nododge: true, cine: !last, src: this });
    if (r) { world.combat.onHit && world.combat.onHit(this, f, last ? 10 : 3, last ? 0.14 : 0.03, last ? 3 : 1, sk.damage * dmg, r); }
    if (st.beam) { world.effects.kiBoom(f.x, hy, last ? 60 : 26, col, !!last); } else world.effects.hitSpark(f.x - this.facing * 10, hy, last ? 70 : 42, col, this.facing);
    world.cameraShake(last ? 12 : st.beam ? 4 : 5); world.hitStop = Math.max(world.hitStop, last ? 0.14 : 0.035);
    if (last) { world.effects.flash(0.5, col); if (world.arena) { world.arena.punch = 0.22; world.arena.roll = this.facing * 0.05; } if (st.boom) { world.effects.kiBoom(f.x, hy, 120, col, true); world.effects.kiBoom(f.x + this.facing * 40, hy - 30, 80, '255,255,255', true); } f.cineBy = null; }
  },
  updateCine(dt, world) {
    const c = this.cine; if (!c) { this.toIdle(); return; } const S = c.sk.cine, st = c.st, f = c.foe; c.t += dt; this.invuln = Math.max(this.invuln, 0.15);
    if (!f || f.ringOut) { this.cineEnd(world); return; }
    if (!c.got) {   // fase de entrada: se lanza hacia el rival
      this.facing = f.x >= this.x ? 1 : -1;
      if (st.lunge) { const dx = f.x - this.x, dy = f.y - this.y, d = Math.abs(dx), sp = 1700 * dt; if (d > S.reach * 0.7) this.x += Math.sign(dx) * Math.min(sp, d - S.reach * 0.6); this.y += Math.sign(dy) * Math.min(Math.abs(dy), 500 * dt); if (f.z > this.z + 20) { this.z = Math.min(f.z, this.z + 900 * dt); this.flying = true; this.vz = 0; }
        if (c.t >= c.dur && d > S.reach && c.t < c.dur + 0.4) return; }   // persigue un poco más si aún no ha llegado
      if (st.check && c.t >= c.dur) {
        const ok = f.alive && f.invuln <= 0 && f.state !== 'dying' && !(f.state === 'knockdown' && f.hardKD) && Math.abs(f.x - this.x) <= S.reach && Math.abs(f.y - this.y) < 70 && Math.abs(f.z - this.z) < 140;
        if (!ok) { c.miss = true; if (S.miss && this.form.anims[S.miss]) { c.st = { a: S.miss }; c.t = 0; c.dur = this.form.anims[S.miss].dur.reduce((a, b) => a + b, 0) / 1000; this.play(S.miss, true); c.i = S.steps.length; } else this.cineEnd(world); return; }
        if (f.state === 'guard') f.toIdle();
        c.got = true; f.cineBy = this; c.ax = f.x; c.ay = f.y; world.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 20, '¡ATRAPADO!', '#ffe27a', 24); this.cineHit(world, 0.04, false); world.hitStop = Math.max(world.hitStop, 0.12);
      }
    } else if (f.cineBy === this) {   // apresado: el rival se queda en su sitio (bajando si estaba en el aire) y el atacante se coloca
      f.x = c.ax; f.y = c.ay; f.kbx = 0; f.vz = 0; f.z += ((st.fz || 0) - f.z) * Math.min(1, dt * (st.fz ? 5 : 3)); f.blownT = 0; if (f.alive && f.state !== 'hurt') f.setState('hurt'); if (f.alive) { f.hitstun = f.stateTime + 0.5; if (f.form.anims.hurt && f.animName !== 'hurt' && f.animName !== 'hurt2') f.play('hurt', true); }
      if (st.at != null) { this.facing = c.ax >= this.x ? 1 : -1; const tx = c.ax - this.facing * st.at; this.x += (tx - this.x) * Math.min(1, dt * (st.zip ? 30 : 10)); this.y += (c.ay - this.y) * Math.min(1, dt * 10); }
      this.z = Math.max(0, this.z - 400 * dt); if (this.z <= 0) this.flying = false;
      const n = st.hits || 0; while (c.hit < n && c.t >= c.dur * (st.ht ? st.ht[c.hit] : (c.hit + 0.5) / n)) { c.hit++; this.cineHit(world, (st.dmg || 0) / n, false); }
      if (st.final != null && c.hit >= n && c.t >= c.dur * st.final) { c.hit = 999; this.cineHit(world, st.dmg || 0.3, true); }
      if (!f.alive) f.cineBy = null;
    }
    if (st.aura && Math.random() < dt * 20) world.effects.energy(this.x, this.y - this.z, 90, 140, `rgb(${this.auraColor || '255,255,255'})`);
    if (c.t >= c.dur) { if (c.miss) { this.cineEnd(world); return; } if (c.got || !st.check) this.cineNext(world); }
  },
});
