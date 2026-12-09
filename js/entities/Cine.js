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
    if (sk.z) { this.zStart(world, sk, foe); return; }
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
  cineFx(world, set, k, x, y, sc, face, vx, life, vy) {
    const A = DB.ZL3_ANIMS && DB.ZL3_ANIMS[set] && DB.ZL3_ANIMS[set][k]; if (!A) return 0; const fd = A.dur.reduce((a, b) => a + Math.min(b, 400), 0) / 1000 / A.frames.length;
    world.effects.spriteFx(set, A.frames, x, y, { fd, scale: 3 * (sc || 1), face: face || 1, vx: vx || 0, vy: vy || 0, loop: !!life, life }); return life || fd * A.frames.length;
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
    const c = this.cine; if (!c) { this.toIdle(); return; } if (c.z) { this.zUpdate(dt, world); return; } const S = c.sk.cine, st = c.st, f = c.foe; c.t += dt; this.invuln = Math.max(this.invuln, 0.15);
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

  /* ======================= MODO Z LEGENDS 3 (sk.z) =======================
     Igual que el definitivo de Z Legends 3 en el 1 VS 1 de javier132006: LA ANIMACIÓN MANDA. z.P son sus partes [anim, segundos, bucle];
     al llegar al momento de soltarla (z.rel = [parte, segundo]) se decide si acierta:
       rush: en la parte en bucle (z.lp) se lanza contra él; si lo toca, lo atrapa y sigue · fx.d: momento en que se lanza (embestidas de los demás tipos)
       beam / area: le da si está a su alcance (lo que mide el rayo del sprite) · proj: la esfera viaja hasta DONDE ESTABA el rival y estalla.
     Si acierta, lo atrapa hasta el final (z.H: su remate, si lo tiene) y el daño entra al acabar (o al estallar la esfera).
     Si falla: su parte de fallo (z.E), o salta las del impacto (fx.miss); los rayos y zonas siguen hasta el final (la energía pasa de largo),
     las embestidas se cortan. fx.f = [desde, hasta): partes de combo (lo va zarandeando por el escenario); en la parte «hasta» lo aparta
     en la línea del rayo del sprite (fx.ang grados: + hacia arriba, − hacia abajo: el atacante se eleva). Unidades ya convertidas a las nuestras. */
  zStart(world, sk, foe) {
    const c = this.cine = { z: sk.z, sk, foe, seq: sk.z.P, sq: 'P', si: 0, pt: 0, zt: 0, res: 0, lock: false, n: 0, kt: 0 };
    this.facing = foe && foe.x >= this.x ? 1 : -1; this.zPlay();
  },
  zPlay() { const c = this.cine, q = c.seq[c.si]; if (q) this.play(q[0], true); },
  zEnd(world) {
    const c = this.cine; if (c.res === 1 && c.lock) this.zDmg(world, c.g || 1);
    if (c.foe && c.foe.cineBy === this) c.foe.cineBy = null; this.cine = null; this.invuln = Math.max(this.invuln, 0.25); this.flying = this.z > 20; this.vz = 0; this.toIdle();
  },
  zCanHit(f) { return f && f.alive && !f.ringOut && f.invuln <= 0 && f.state !== 'dying' && !(f.state === 'knockdown' && f.hardKD); },
  zHit(world) {
    const c = this.cine, f = c.foe; c.res = 1; c.g = f.state === 'guard' ? 0.35 : 1; c.lock = true; f.cineBy = this; if (f.state !== 'hurt') f.setState('hurt'); f.kbx = 0; f.vz = 0; f.blownT = 0;
    if (c.z.k === 'rush' && c.sq === 'P' && c.si === c.z.lp) { c.si++; c.pt = 0; this.zPlay(); }
    const hy = f.y - f.z - f.stats.hurtH * 0.5; world.effects.hitSpark(f.x - this.facing * 10, hy, 60, c.sk.flash || this.auraColor, this.facing); world.cameraShake(6); world.hitStop = Math.max(world.hitStop, 0.08);
    world.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 20, c.g < 1 ? '¡BLOQUEADO!' : '¡ATRAPADO!', '#ffe27a', 22);
  },
  zMiss(world) {
    const c = this.cine, Z = c.z; c.res = 2; c.missT = c.zt; if (c.foe && c.foe.cineBy === this) c.foe.cineBy = null;
    if (Z.E && Z.E.length) { c.seq = Z.E; c.sq = 'E'; c.si = 0; c.pt = 0; this.zPlay(); }
    else if (Z.fx.miss != null && c.sq === 'P' && c.si < Z.fx.miss) { c.si = Z.fx.miss; c.pt = 0; this.zPlay(); }
  },
  /** El daño del definitivo, de una vez (con guardia, un 35 %): lo lanza por los aires. */
  zDmg(world, g) {
    const c = this.cine, f = c.foe, sk = c.sk; c.lock = false; if (f.cineBy === this) f.cineBy = null; if (!f.alive) return;
    const hy = f.y - f.z - f.stats.hurtH * 0.5, col = sk.flash || this.auraColor || '255,230,160', dir = f.x >= this.x ? 1 : -1;
    f.takeHit({ damage: sk.damage * g * (1 - Math.min(0.5, c.dealt || 0)) * world.combat.dm(this), dir, knockback: 640, stun: 1, knockdown: true, launch: sk.ult ? 760 : 520, unblockable: true, hard: true, nododge: true, src: this });
    if (!c.z.x || c.z.k !== 'proj') world.effects.kiBoom(f.x, hy, sk.ult ? 70 : 40, col, !!sk.ult); world.effects.flash(sk.ult ? 0.45 : 0.25, col); world.cameraShake(sk.ult ? 12 : 7); world.hitStop = Math.max(world.hitStop, 0.14);
    if (world.arena) { world.arena.punch = sk.ult ? 0.2 : 0.1; world.arena.roll = dir * 0.04; }
  },
  /** Golpe del combo (lo zarandea): poco daño, sin malabares. */
  zComboHit(world) {
    const c = this.cine, f = c.foe; if (!f.alive) return; c.dealt = (c.dealt || 0) + 0.025;
    f.takeHit({ damage: c.sk.damage * 0.025 * world.combat.dm(this), dir: this.facing, knockback: 0, stun: 0.6, unblockable: true, hard: true, nododge: true, cine: true, src: this });
    world.effects.hitSpark(f.x, f.y - f.z - f.stats.hurtH * 0.55, 46, c.sk.flash || this.auraColor, this.facing); world.cameraShake(4); world.hitStop = Math.max(world.hitStop, 0.03);
  },
  zUpdate(dt, world) {
    const c = this.cine, Z = c.z, f = c.foe, A = world.arena; this.invuln = Math.max(this.invuln, 0.15);
    if (!f || f.ringOut) { this.zEnd(world); return; }
    if (!c.orb && Z.k === 'proj' && Z.p && Z.orb) { c.orb = true; const rel = Z.P.slice(0, Z.rel[0]).reduce((a, r) => a + r[1], 0) + Z.rel[1]; if (rel > 0.15) this.cineFx(world, 'zfxa', Z.p, this.x, this.y - this.z - Z.oy, Z.ps, this.facing, 0, rel); }   // la esfera crece sobre él hasta que la suelta (ya pasada la cinemática)
    let q = c.seq[c.si]; c.pt += dt; c.zt += dt;
    const past = r => r && c.sq === 'P' && (c.si > r[0] || (c.si === r[0] && c.pt >= r[1])), D = Z.fx.d;
    if (D && !c.res && past(D) && c.dash === undefined) c.dash = 0;   // se lanza contra él (el primer golpe decide)
    if (c.dash !== undefined && !c.res) c.dash += dt;
    const rushing = !c.res && c.sq === 'P' && ((Z.k === 'rush' && c.si === Z.lp) || c.dash !== undefined);
    if (rushing) {   // EMBESTIDA: vuela hacia él; si lo toca, lo atrapa; si no lo alcanza a tiempo, falla
      const dx = f.x - this.x, dy = f.y - this.y, dz = f.z - this.z, d = Math.hypot(dx, dy, dz) || 1, sp = Math.min(d, 3000 * dt); this.facing = dx >= 0 ? 1 : -1;
      this.x += dx / d * sp; this.y += dy / d * sp; this.z = Math.max(0, this.z + dz / d * sp); if (this.z > 10) { this.flying = true; this.vz = 0; }
      if (d < 150 && this.zCanHit(f)) this.zHit(world); else if ((c.dash !== undefined ? c.dash : c.pt) > (c.dash !== undefined ? 0.7 : 1.2)) this.zMiss(world);
      if (!c.res && c.dash === undefined) return;   // la embestida en bucle espera a tocarlo
    }
    q = c.seq[c.si];
    if (!(rushing && c.dash === undefined && !c.res) && q && c.pt >= Math.max(q[1], q[2] ? 0.6 : 0)) {   // siguiente parte
      if (c.si < c.seq.length - 1) { c.si++; c.pt = 0; this.zPlay(); }
      else if (c.sq === 'P' && c.res === 1 && Z.H && Z.H.length) { c.seq = Z.H; c.sq = 'H'; c.si = 0; c.pt = 0; this.zPlay(); }   // acertó: su remate
      else if (!c.pj) { this.zEnd(world); return; }
    }
    // APRESADO: se queda donde lo atrapó (o donde lo manda el combo) y no puede escapar
    if (c.lock && f.cineBy === this) { f.kbx = 0; f.vz = 0; f.blownT = 0; if (f.alive) { if (f.state !== 'hurt') f.setState('hurt'); f.hitstun = f.stateTime + 0.5; if (f.form.anims.hurt && f.animName !== 'hurt' && f.animName !== 'hurt2' && f.animName !== 'airHurt') f.play(f.z > 12 && f.form.anims.airHurt ? 'airHurt' : 'hurt', true); } }
    // COMBO (fx.f): lo va zarandeando por el escenario golpe a golpe; antes del remate de energía lo aparta a la línea del rayo
    const F = Z.fx.f;
    if (c.res === 1 && c.lock && c.sq === 'P' && F) {
      if (c.si >= F[0] && c.si < F[1]) {
        if ((c.kt -= dt) <= 0) { c.kt = 0.34; const L = 145 + Math.random() * 90; let a = (this.facing > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 2.4;
          if (A && A.edgeK(f.x + Math.cos(a) * L, f.y + Math.sin(a) * L * 0.6) > 0.85) { const [cxs, cys] = A.toS(A.cx, A.cy); a = Math.atan2(cys - f.y, cxs - f.x) + (Math.random() - 0.5) * 1.4; }   // cerca del borde: hacia el centro
          c.gx = f.x + Math.cos(a) * L; c.gy = f.y + Math.sin(a) * L * 0.6; c.gz = Math.max(0, Math.min(500, f.z + (Math.random() - 0.35) * 130)); this.zComboHit(world); }
      } else if (c.si >= F[1] && !c.away && c.si < c.seq.length) {   // el remate: lo aparta para que la energía le llegue
        const g = (Z.fx.ang || 0) * Math.PI / 180, hl = Math.cos(g) * 500, vl = Math.sin(g) * 500; c.away = true;
        let dir = f.x >= this.x ? 1 : -1; if (A && A.edgeK(this.x + dir * hl, this.y) > 0.92) dir = -dir;
        let fz = this.z + vl; c.az = this.z; if (fz > 600) { c.az = this.z - (fz - 600); fz = 600; } if (fz < 0) { c.az = this.z - fz; fz = 0; }   // rayo hacia abajo: el atacante se eleva y el rival queda en el suelo
        c.az = Math.max(0, c.az); c.gx = this.x + dir * hl; c.gy = this.y; c.gz = fz; this.facing = dir; world.effects.hitSpark(f.x, f.y - f.z - f.stats.hurtH * 0.5, 60, c.sk.flash || this.auraColor, dir); world.hitStop = Math.max(world.hitStop, 0.06);
      }
      if (c.gx !== undefined) {   // el rival vuela al sitio del golpe (sin teletransportarse) y el atacante lo sigue
        const ex = c.gx - f.x, ey = c.gy - f.y, ez = c.gz - f.z, dd = Math.hypot(ex, ey, ez), k = dd > 0 ? Math.min(1, dt * 16, 3900 * dt / dd) : 1; f.x += ex * k; f.y += ey * k; f.z += ez * k;
        if (!c.away) { const k2 = Math.min(1, dt * 11), side = f.x >= this.x ? 1 : -1; this.x += (f.x - side * 100 - this.x) * k2; this.y += (f.y - this.y) * k2; this.z += (f.z - this.z) * k2; this.facing = side; this.flying = this.z > 10; }
        else if (c.az !== undefined) { this.z += (c.az - this.z) * Math.min(1, dt * 12); this.flying = this.z > 10; }
      }
    }
    // MOMENTO DE SOLTARLA
    if (!c.res && Z.k !== 'rush' && !D && c.dash === undefined && past(Z.rel)) {   // (si se lanza contra él, fx.d, decide la embestida)
      const dx = f.x - this.x, dy = f.y - this.y, dz = f.z - this.z, dh = Math.hypot(dx, dy * 1.3);
      if (!this.zCanHit(f)) this.zMiss(world);
      else if (Z.k === 'proj') {   // la esfera viaja hasta donde estaba el rival (si se aparta, la esquiva)
        const ox = this.x + (Z.orb ? 0 : this.facing * 66), oz = this.z + Z.oy, tx = f.x, ty = f.y, tz = f.z + f.stats.hurtH * 0.5, T = Math.max(0.45, Math.hypot(tx - ox, (ty - this.y), tz - oz) / Z.pv);
        c.pj = { t: 0, T, tx, ty, tz }; c.res = 3;
        if (!(Z.p && this.cineFx(world, Z.pset || 'zfxa', Z.p, ox, this.y - oz, Z.ps, this.facing, (tx - ox) / T, T, ((ty - tz) - (this.y - oz)) / T))) world.effects.kiBoom(ox, this.y - oz, 30, c.sk.flash);
      } else { const reach = Z.reach, hz = Z.k === 'area' ? 390 : 240; if (dh <= reach && Math.abs(dz) < hz && (Z.k === 'area' || Math.sign(dx || 1) === this.facing)) this.zHit(world); else this.zMiss(world); }
    }
    if (c.pj) { const j = c.pj; j.t += dt;   // la esfera en vuelo
      if (j.t >= j.T) { c.pj = null; if (!(Z.x && this.cineFx(world, 'zfxa', Z.x, j.tx, j.ty - j.tz + 70, Z.xs, this.facing))) world.effects.kiBoom(j.tx, j.ty - j.tz, 90, c.sk.flash, true); world.cameraShake(10);
        if (Math.hypot(f.x - j.tx, (f.y - j.ty) * 1.3, (f.z + f.stats.hurtH * 0.5) - j.tz) < 250 && this.zCanHit(f)) { c.res = 1; c.lock = true; this.zDmg(world, f.state === 'guard' ? 0.35 : 1); } else c.res = 2; } }
    // rayo que en Z Legends 3 es un objeto aparte (Makankosappo de Gohan Bestia): sale de la mano hacia delante
    if (Z.bfx && c.sq === 'P' && past(Z.rel) && !c.bfxOn) { c.bfxOn = true; let rest = -Z.rel[1]; for (let i = Z.rel[0]; i < Z.P.length; i++) rest += Z.P[i][1]; this.cineFx(world, 'zfxb', Z.bfx, this.x + this.facing * 50, this.y - this.z - 110, 1, this.facing, 0, Math.max(0.3, rest)); }
    // falló sin parte de fallo: los rayos y las zonas siguen hasta el final (la energía pasa de largo); las embestidas se cortan
    if (c.res === 2 && !c.pj && c.sq === 'P' && !(Z.E && Z.E.length) && Z.k !== 'beam' && Z.k !== 'area' && c.zt > (c.missT || 0) + 0.5) this.zEnd(world);
  },
});
