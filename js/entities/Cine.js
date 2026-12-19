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
    const sk = this.currentSkill, foe = this.foeOf(world);
    if (sk.q) { this.qStart(world, sk, foe); return; }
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
    this.cineFx(world, q[1], q[2], bx + this.facing * (q[4] || 0), by - bz - (q[5] || 0), q[6] || 1, this.facing, q[8] || 0, q[7] || 0, q[9] || 0);   // q[7] = segundos en bucle, q[8]/q[9] = velocidad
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
    if (last) { world.effects.flash(0.5, col); if (world.arena) { world.arena.punch = 0.22; world.arena.roll = this.facing * 0.05; if (world.arena.blast) world.arena.blast(f.x, f.y, 420, 3, col); }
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
    const c = this.cine; if (!c) { this.toIdle(); return; } if (c.q) { this.qUpdate(dt, world); return; } const S = c.sk.cine, st = c.st, f = c.foe; c.t += dt; if (c.tried || c.res === 1 || (c.sk.armorUp && !c.miss) || (world.storyLock && world.storyLock.f === this) || (!world.opp && c.sk.ult)) this.invuln = Math.max(this.invuln, 0.15);   // beat 'em up: rodeado de enemigos, el definitivo no se puede cortar   // (vulnerable mientras prepara)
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

  /* ======================= DEFINITIVOS DE Z LEGENDS 3 (sk.q) =======================
     Hechos a mano sobre las animaciones originales (datos: js/data/zl3Ults.js, generado por tools/zl3_ults.py desde tools/zl3_specs.py).
     q.parts = [[anim, segundos]...] en una línea de tiempo continua; todos los momentos son segundos desde el principio.
       open: cuándo y cómo decide si lo atrapa · { t, type: 'melee' (golpe a bocajarro) | 'beam' (rayo: en línea y a su alcance) | 'area' |
             'proj' (la esfera de orb), reach, h (tolerancia de altura), dash: [desde, hasta, velocidad] (se lanza hacia él) }
       miss: 'cut' (se corta: parte de fallo missParts o fin) | 'play' (la energía sale igual y la animación acaba, sin daño)
       hits: momentos de los golpes · fin: el remate (lo lanza: launch = [empuje, altura])
       at / fz / az: [[t, valor]...] distancia del atacante al rival, altura del rival, altura del atacante (se interpolan: sin saltos)
       fx: [[t, set, anim, 'foe'|'self', adelante, altura, escala, soloSiAcierta]] · orb: la esfera (t0 aparece sobre él, t1 la lanza) */
  qStart(world, sk, foe) {
    const q = sk.q; this.cine = { q: true, sk, foe, T: 0, pi: -1, res: 0, fx: 0, hit: 0, done: false, ox: this.x, end: q.total };
    this.facing = foe && foe.x >= this.x ? 1 : -1;
    const L = world.storyLock, o = q.open;   // HISTORIA (golpe final preparado): se coloca donde la técnica lo alcanza, para que entre siempre
    if (L && L.f === this && foe && o.type !== 'proj') { const d = o.type === 'melee' ? 95 : o.type === 'area' ? Math.min(140, o.reach * 0.5) : Math.min(320, o.reach * 0.5), ox = this.x;
      this.x = foe.x - this.facing * d; this.y = foe.y; this.z = 0; this.flying = false; if (Math.abs(ox - this.x) > 60) { world.effects.teleport(ox, this.y, this.auraColor); world.effects.teleport(this.x, this.y, this.auraColor); } }
    this.qPart();
  },
  qPart() { const c = this.cine, P = c.sk.q.parts; let acc = 0, i = 0; for (; i < P.length; i++) { if (c.T < acc + P[i][1] || i === P.length - 1) break; acc += P[i][1]; } if (i !== c.pi) { c.pi = i; this.play(P[i][0], true); } },
  qKey(K, t, def) { if (!K || !K.length) return def; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i], k = (t - a[0]) / Math.max(1e-3, b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return K[K.length - 1][1]; },
  qEnd(world) { const c = this.cine; if (c.foe && c.foe.cineBy === this) c.foe.cineBy = null; this.cine = null; this.invuln = Math.max(this.invuln, 0.25); this.flying = this.z > 20; this.vz = 0; this.toIdle(); },
  /** Le cortan la técnica mientras la prepara: se pierde (y el Ki gastado), la esfera que sostenía se deshace y suelta al rival si lo tenía. */
  cineCancel(world) {
    const c = this.cine; if (!c) return; if (c.orbS && !c.thrown) c.orbS.life = 0; if (c.foe && c.foe.cineBy === this) c.foe.cineBy = null; this.cine = null;
    if (world) world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 34, '¡INTERRUMPIDO!', '#ff8a5a', 22);
  },
  /** Rayo de técnica 'q' que está saliendo ahora mismo (para el choque de rayos). */
  qBeamLive() { const c = this.cine; if (!c || !c.q || c.done || c.res === 2) return null; const q = c.sk.q; if (q.open.type !== 'beam' || c.T < q.open.t || (q.fin != null && c.T >= q.fin - 0.05)) return null; return c; },
  /** Esfera lanzada en vuelo (no la que cae desde lo alto): dónde está ahora (para el choque con un rayo). */
  qOrbFly() { const c = this.cine; if (!c || !c.q || !c.pj || c.pj.drop || c.pj.sx == null) return null; const j = c.pj, k = Math.max(0, Math.min(1, j.t / j.T));
    return { c, x: j.sx + (j.tx - j.sx) * k, y: j.sy + (j.ty - j.sy) * k, z: j.sz + (j.tz - j.sz) * k }; },
  /** Tras ganar el choque, la esfera sigue desde donde estaba hasta el que disparó el rayo (y le estalla encima). */
  qOrbRetarget(world, x, y, z, tgt) { const c = this.cine, B = c.sk.q.orb; if (c.pjS) c.pjS.life = 0; const tx = tgt.x, ty = tgt.y, tz = tgt.z + tgt.stats.hurtH * 0.5, Tt = Math.max(0.25, Math.hypot(tx - x, (ty - y) * 1.2, tz - z) / (B.speed * 1.2));
    c.foe = tgt; c.pj = { t: 0, T: Tt, tx, ty, tz, sx: x, sy: y, sz: z }; this.cineFx(world, B.set || 'zfxa', B.key, x, y - z, B.sc, this.facing, (tx - x) / Tt, Tt, ((ty - tz) - (y - z)) / Tt); c.pjS = world.effects.sprites[world.effects.sprites.length - 1]; },
  qBeamWind() { const c = this.cine; if (!c || !c.q || c.res) return null; const q = c.sk.q; return q.open.type === 'beam' && c.T < q.open.t ? c : null; },
  qCan(f) { return f && f.alive && !f.ringOut && f.invuln <= 0 && f.state !== 'dying' && !(f.state === 'knockdown' && f.hardKD); },
  qGot(world) {
    const c = this.cine, f = c.foe; c.res = 1; c.g = f.state === 'guard' ? 0.35 : 1; f.cineBy = this; if (f.state !== 'hurt') f.setState('hurt'); f.kbx = 0; f.vz = 0; f.blownT = 0; c.fx0 = f.x; c.fy0 = f.y; c.fz0 = f.z;
    if (c.sk.q.open.type === 'melee') { const hy = f.y - f.z - f.stats.hurtH * 0.5; world.effects.hitSpark(f.x - this.facing * 10, hy, 62, c.sk.flash || this.auraColor, this.facing); world.cameraShake(7); world.hitStop = Math.max(world.hitStop, 0.1); }
    world.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 20, c.g < 1 ? '¡BLOQUEADO!' : '¡ATRAPADO!', '#ffe27a', 22);
  },
  qMiss(world) {
    const c = this.cine, q = c.sk.q; c.res = 2;
    if (q.miss === 'cut') { if (q.missParts && q.missParts.length) { c.sk = Object.assign({}, c.sk, { q: Object.assign({}, q, { parts: q.missParts, total: q.missParts.reduce((a, p) => a + p[1], 0), hits: [], fin: null, fx: [], orb: null }) }); c.T = 0; c.pi = -1; this.qPart(); } else c.cutT = 0.25; }
  },
  qDamage(world, frac, last) {
    const c = this.cine, f = c.foe, sk = c.sk, q = sk.q; if (!f.alive) return; const dir = f.x >= this.x ? 1 : -1, col = sk.flash || this.auraColor || '255,230,160', hy = f.y - f.z - f.stats.hurtH * 0.5;
    const dmg = sk.damage * frac * (c.g || 1) * world.combat.dm(this), r = f.takeHit({ damage: dmg, dir, knockback: last ? (q.launch ? q.launch[0] : 600) : 0, stun: last ? 1 : 0.6, knockdown: !!last, launch: last ? (q.launch ? q.launch[1] : 620) : 0, unblockable: true, hard: true, nododge: true, cine: true, src: this });
    if (r && world.combat.onHit) world.combat.onHit(this, f, 0, 0, last ? 3 : 1, dmg, r);
    if (last) { if (f.cineBy === this) f.cineBy = null; world.effects.flash(sk.ult ? 0.45 : 0.25, col); world.cameraShake(sk.ult ? 12 : 7); world.hitStop = Math.max(world.hitStop, 0.14); if (world.arena) { world.arena.punch = sk.ult ? 0.2 : 0.1; world.arena.roll = dir * 0.04; if (world.arena.blast) world.arena.blast(f.x, f.y, sk.ult ? 440 : 260, sk.ult ? 3 : 2, col); } if (q.boom !== false) world.effects.kiBoom(f.x, hy, sk.ult ? 60 : 36, col, !!sk.ult); }
    else { if (q.beamHits) world.effects.kiBoom(f.x + (Math.random() - 0.5) * 30, hy + (Math.random() - 0.5) * 40, 20, col); else world.effects.hitSpark(f.x - dir * 10, hy + (Math.random() - 0.5) * 40, 44, col, dir); world.cameraShake(4); world.hitStop = Math.max(world.hitStop, 0.03); }
  },
  /** BEAT 'EM UP: el remate de un definitivo alcanza también a los demás enemigos cercanos (en 1 VS 1 no hay más). */
  qSplash(world, x, y, r, frac) { const sk = this.cine ? this.cine.sk : this.currentSkill; if (!sk) return;
    for (const e of world.fighters) if (e !== this && e.team !== this.team && e.alive && (!this.cine || e !== this.cine.foe || !this.cine.done) && Math.hypot(e.x - x, (e.y - y) * 1.3) < r && e.invuln <= 0) {
      const dir = e.x >= x ? 1 : -1, dmg = sk.damage * frac * world.combat.dm(this); e.takeHit({ damage: dmg, dir, knockback: 520, stun: 0.8, knockdown: true, launch: 480, unblockable: true, hard: true, nododge: true, src: this }); world.effects.kiBoom(e.x, e.y - e.z - e.stats.hurtH * 0.5, 40, sk.flash || this.auraColor); } },
  qFx(world, e) { const c = this.cine, f = c.foe, foe = e[3] === 'foe', bx = foe ? f.x : this.x, by = foe ? f.y : this.y, bz = foe ? f.z : this.z; this.cineFx(world, e[1], e[2], bx + this.facing * (e[4] || 0), by - bz - (e[5] || 0), e[6] || 1, this.facing, 0, e[8] || 0); },
  qUpdate(dt, world) {
    const c = this.cine, q = c.sk.q, f = c.foe, A = world.arena;
    // INVULNERABLE solo cuando la técnica ya ha salido (lo tiene atrapado, la esfera va en vuelo o el rayo ya dispara) o en el golpe final preparado de la historia.
    // Mientras carga (Genkidama, Death Ball, la preparación de un rayo o de un golpe) se le puede cortar con cualquier golpe o ráfaga de Ki
    if (c.res === 1 || c.thrown || (q.open.type === 'beam' && c.T >= q.open.t && c.res !== 2) || (world.storyLock && world.storyLock.f === this)) this.invuln = Math.max(this.invuln, 0.15);
    if (!f || f.ringOut) { this.qEnd(world); return; }
    if (c.cutT != null) { if ((c.cutT -= dt) <= 0) this.qEnd(world); return; }
    c.T += dt; const T = c.T; this.qPart(); const o = q.open;
    // ENTRADA: se lanza hacia él (si la técnica lo hace) y, en su momento, decide si lo atrapa
    if (!c.res) {
      if (T < o.t) this.facing = f.x >= this.x ? 1 : -1;
      if (o.dash && T >= o.dash[0] && T <= o.dash[1]) { const dx = f.x - this.x, dy = f.y - this.y, dz = f.z - this.z, d = Math.hypot(dx, dy, dz), stop = (o.reach || 140) * 0.6;
        if (d > stop) { const sp = Math.min(d - stop, o.dash[2] * dt); this.x += dx / d * sp; this.y += dy / d * sp; this.z = Math.max(0, this.z + dz / d * sp); this.flying = this.z > 10; } else if (o.type === 'melee' && this.qCan(f)) { this.qGot(world); } }
      if (o.warp && !c.warped && T >= o.warp[0]) { c.warped = true; const d = Math.hypot(f.x - this.x, f.y - this.y);   // SALTO TEMPORAL / TELETRANSPORTE corto: aparece pegado a él (solo si está a su alcance)
        if (d <= o.warp[1] && d > 120 && this.qCan(f)) { const ox = this.x; this.x = f.x - this.facing * (o.warp[3] || 95); this.y = f.y; this.z = f.z + (o.warp[2] || 0); this.flying = this.z > 10; world.effects.teleport(ox, this.y, this.auraColor); world.effects.teleport(this.x, this.y, this.auraColor); DB.Audio.play('teleport'); } }
      if (!c.res && T >= o.t && o.type === 'beam') {   // RAYO: la onda crece con su sprite; atrapa al rival SOLO cuando la punta de la energía lo alcanza (si no llega, sale igual y no daña)
        const fr = DB.Assets.frame(this.anim.set, this.anim.frameNumber); if (fr) { const fl = this.anim.def.flip && this.anim.def.flip[this.anim.frame]; c.br = Math.max(c.br || 0, (fl ? fr.ax : fr.w - fr.ax) * (fr.s || DB.Config.SCALE)); } if (o.grow) c.br = Math.max(c.br || 0, o.grow[2] * Math.min(1, Math.max(0, (T - o.grow[0]) / Math.max(0.01, o.grow[1] - o.grow[0]))));   // (onda en un efecto aparte)
        const dx = f.x - this.x, ady = Math.abs(f.y - this.y), dz = f.z + f.stats.hurtH * 0.5 - (this.z + (o.z || 80)), front = Math.sign(dx || this.facing) === this.facing;
        const fw = f.qBeamWind && f.qBeamWind(); if (fw && f.facing === -this.facing && fw.sk.q.open.t - fw.T < 0.9) { fw.T = fw.sk.q.open.t; }   // el rival cargaba su rayo de frente: lo suelta ya (y chocan)
        if (A && f.qBeamLive && f.qBeamLive() && f.facing === -this.facing && ady < 110) { /* los dos rayos de frente: el choque lo decide la arena */ }
        else if (this.qCan(f) && front && Math.abs(dx) - 30 <= Math.min(o.reach, c.br || 0) && ady < 90 && Math.abs(dz) < (o.h || 150)) { this.qGot(world); const H = q.hits || []; while (c.hit < H.length && H[c.hit] < T) c.hit++; }
        else if (T >= (q.fin != null ? q.fin : q.total) - 0.05) this.qMiss(world);
      }
      if (!c.res && T >= o.t && o.type !== 'beam') {
        const dx = f.x - this.x, ady = Math.abs(f.y - this.y), dz = f.z + f.stats.hurtH * 0.5 - (this.z + (o.z || 80)), front = Math.sign(dx || this.facing) === this.facing;
        if (o.type === 'melee' && !world.opp && !(this.qCan(f) && Math.abs(dx) <= o.reach && ady < 75)) {   // BEAT 'EM UP: el golpe busca al enemigo más cercano y aparece pegado a él (los enemigos no se quedan quietos)
          let best = null, bd = 520; for (const e of world.fighters) if (e !== this && e.team !== this.team && this.qCan(e)) { const d = Math.hypot(e.x - this.x, (e.y - this.y) * 1.4); if (d < bd) { bd = d; best = e; } }
          if (best) { const ox = this.x; c.foe = best; this.facing = best.x >= this.x ? 1 : -1; this.x = best.x - this.facing * Math.min(o.reach * 0.6, 90); this.y = best.y; world.effects.teleport(ox, this.y, this.auraColor); this.qGot(world); return; } }
        if (o.type === 'proj') { c.res = 3; }
        else if (!this.qCan(f)) this.qMiss(world);
        else if (o.type === 'melee' ? Math.abs(dx) <= o.reach && ady < 75 && Math.abs(dz) < (o.h || 130) && front
          : Math.hypot(dx, ady * 1.4) <= o.reach && Math.abs(dz) < (o.h || 260)) this.qGot(world);
        else this.qMiss(world);
        if (c.cutT != null || (c.res === 2 && q.miss === 'cut')) return;
      }
    }
    // AYUDANTE (p. ej. Vegeta Blue junto a Goku): aparece con teletransporte, carga y dispara a su lado (sprites de su forma)
    const Hh = q.helper; if (Hh) { const hx = () => this.x - this.facing * (Hh.dx || 80), hy = () => this.y - (Hh.dy || 0) - this.z;
      if (!c.h0 && T >= Hh.t0) { c.h0 = true; world.effects.teleport(hx(), hy(), Hh.col || this.auraColor); world.effects.spriteFx(Hh.set, Hh.cf, hx(), hy(), { fd: 0.1, loop: true, life: Math.max(0.05, Hh.t1 - Hh.t0), face: this.facing }); }
      if (!c.h1 && T >= Hh.t1) { c.h1 = true; world.effects.spriteFx(Hh.set, Hh.ff, hx(), hy(), { fd: 0.1, loop: true, life: Math.max(0.05, Hh.t2 - Hh.t1), face: this.facing }); }
      if (!c.h2 && T >= Hh.t2) { c.h2 = true; if (Hh.out) world.effects.teleport(hx(), hy(), Hh.col || this.auraColor); } }
    // ESFERA: aparece sobre él, la lanza y viaja hasta donde estaba el rival (si se aparta, la esquiva)
    const B = q.orb;
    if (B && !c.orbOn && T >= B.t0) { c.orbOn = true; this.cineFx(world, B.set || 'zfxa', B.key, this.x + this.facing * (B.ox || 0), this.y - this.z - B.oy, B.sc, this.facing, 0, Math.max(0.1, B.t1 - B.t0)); c.orbS = world.effects.sprites[world.effects.sprites.length - 1]; }
    if (B && c.orbS && !c.thrown && T < B.t1) { const k = Math.min(1, (T - B.t0) / Math.max(0.05, (B.gt || (B.t1 - B.t0) * 0.8))), e = k * (2 - k), oy = B.oy0 != null ? B.oy0 + (B.oy - B.oy0) * e : B.oy, ox = B.ox0 != null ? B.ox0 + ((B.ox || 0) - B.ox0) * e : (B.ox || 0);   // CRECE sobre él (de la mano a lo alto)
      if (B.grow !== false) c.orbS.scale = 3 * B.sc * (0.12 + 0.88 * e); c.orbS.x = this.x + this.facing * ox; c.orbS.y = this.y - this.z - oy; }
    if (B && B.drop && !c.pj && !c.thrown && T >= B.t1) { c.thrown = true;   // la lanza hacia arriba y CAE sobre el rival desde lo alto
      this.cineFx(world, B.set || 'zfxa', B.key, this.x + this.facing * (B.ox || 0), this.y - this.z - B.oy, B.sc, this.facing, 0, 0.22, -2200);
      const tx = f.x, ty = f.y, tz = f.z + f.stats.hurtH * 0.5, Tt = B.drop / B.speed; c.pj = { t: -0.3, T: Tt, tx, ty, tz, drop: true }; }
    if (c.pj && c.pj.drop && !c.pj.sp && c.pj.t + dt >= 0) { c.pj.sp = true; const j = c.pj; this.cineFx(world, B.set || 'zfxa', B.key, j.tx, j.ty - j.tz - B.drop, B.sc, this.facing, 0, j.T, B.drop / j.T); }
    if (B && !c.pj && !c.thrown && T >= B.t1) { c.thrown = true; const sx = this.x + this.facing * (B.ox || 0), sz = this.z + B.oy, tx = f.x, ty = f.y, tz = f.z + f.stats.hurtH * 0.5, Tt = Math.max(0.3, Math.hypot(tx - sx, (ty - this.y) * 1.2, tz - sz) / B.speed);
      c.pj = { t: 0, T: Tt, tx, ty, tz, sx, sy: this.y, sz }; this.cineFx(world, B.set || 'zfxa', B.key, sx, this.y - sz, B.sc, this.facing, (tx - sx) / Tt, Tt, ((ty - tz) - (this.y - sz)) / Tt); c.pjS = world.effects.sprites[world.effects.sprites.length - 1]; }
    if (c.pj && !world.opp && f.alive && !c.pj.drop && c.pj.sx != null) { const j = c.pj; j.tx += (f.x - j.tx) * Math.min(1, dt * 4); j.ty += (f.y - j.ty) * Math.min(1, dt * 4); if (c.pjS) { const k = Math.min(1, (j.t + dt) / j.T), rem = Math.max(0.05, j.T - j.t); c.pjS.vx = (j.tx - c.pjS.x) / rem; } }   // BEAT 'EM UP: la esfera persigue a su blanco (los enemigos no paran quietos)
    if (c.pj && (c.pj.t += dt) >= c.pj.T) { const j = c.pj; c.pj = null; c.landed = true; if (!(B.x && this.cineFx(world, B.xset || B.set || 'zfxa', B.x, j.tx, j.ty - j.tz + (B.xoy || 60), B.xs || 1, this.facing))) world.effects.kiBoom(j.tx, j.ty - j.tz, 90, c.sk.flash, true); world.cameraShake(10);
      if (this.qCan(f) && Math.hypot(f.x - j.tx, (f.y - j.ty) * 1.3, (f.z + f.stats.hurtH * 0.5) - j.tz) < (B.r || 170)) { c.res = 1; c.g = f.state === 'guard' ? 0.35 : 1; this.qDamage(world, 1, true); c.done = true; } else c.res = 2;
      if (!world.opp) this.qSplash(world, j.tx, j.ty, (B.r || 170) * 1.3, 0.8); }
    // APRESADO: nada de zarandeos; el rival se queda en su sitio (o sube/se aparta donde lo dice la técnica) y el atacante se coloca suave
    if (c.res === 1 && !c.done && f.cineBy === this) {
      f.kbx = 0; f.vz = 0; f.blownT = 0; if (f.alive) { if (f.state !== 'hurt') f.setState('hurt'); f.hitstun = f.stateTime + 0.5; const ah = f.z > 12 && f.form.anims.airHurt ? 'airHurt' : 'hurt'; if (f.form.anims[ah] && f.animName !== ah) f.play(ah, true); }
      if (q.fz) f.z += (this.qKey(q.fz, T, 0) - f.z) * Math.min(1, dt * 8);
      if (q.push) { const pk = this.qKey(q.push, T, 0), tx = c.fx0 + this.facing * pk; f.x += (tx - f.x) * Math.min(1, dt * 8); }
      if (q.at && T <= q.at[q.at.length - 1][0] + 0.3) { const tx = f.x - this.facing * this.qKey(q.at, T, 80); this.x += (tx - this.x) * Math.min(1, dt * 9); this.y += (f.y - this.y) * Math.min(1, dt * 9); }
      while (c.hit < (q.hits || []).length && T >= q.hits[c.hit]) { c.hit++; this.qDamage(world, 0.35 / q.hits.length, false); }
      if (q.fin != null && T >= q.fin) { c.done = true; this.qDamage(world, q.hits && q.hits.length ? 0.65 : 1, true); if (!world.opp) this.qSplash(world, f.x, f.y, 240, 0.6); }
    }
    if (q.az && (c.res !== 2 || q.miss === 'play') && T <= q.az[q.az.length - 1][0] + 0.4 && !(!c.res && o.dash && T >= o.dash[0] && T <= o.dash[1])) { this.z += (this.qKey(q.az, T, 0) - this.z) * Math.min(1, dt * 8); this.flying = this.z > 10; this.vz = 0; } else if (!c.res || c.res === 1) { if (!(o.dash && T <= o.dash[1])) { this.z = Math.max(0, this.z - 500 * dt); if (this.z <= 0) this.flying = false; } }
    while (c.fx < (q.fx || []).length && T >= q.fx[c.fx][0]) { const e = q.fx[c.fx++]; if (!e[7] || c.res === 1) this.qFx(world, e); }
    if (T >= c.sk.q.total && !c.pj) this.qEnd(world);
  },
});
