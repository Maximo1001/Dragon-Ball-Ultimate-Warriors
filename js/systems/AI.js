/* Módulos de IA (registro por nombre; un personaje elige el suyo en `character.ai`).
   'chaser': detecta al jugador, se acerca a su posición de ataque y golpea. Máximo N atacantes simultáneos ("fichas de ataque")
   para que no se amontonen; el resto espera a media distancia. Pensado para sustituirse por IAs más avanzadas. */
DB.AI = {
  chaser: {
    MAX_ATTACKERS: 2, RANGE: 70, WAIT_DIST: 190,
    think(e, dt, world) {
      const it = e.intent, p = world.player; it.mx = it.my = 0; it.attack = false; it.skill = false;
      if (!p || !p.alive) { it.mx = 0; return; }                                           // jugador muerto: se quedan quietos
      const a = e.ai; a.cooldown -= dt; a.wander += dt;
      if (e.state !== 'idle' && e.state !== 'walk' && e.state !== 'run') return;           // ocupado (atacando, herido...)
      const dx = p.x - e.x, dy = (p.y + a.depth * 0.3) - e.y, adx = Math.abs(dx), ady = Math.abs(dy);
      e.facing = dx >= 0 ? 1 : -1;
      const hasToken = world.attackers() < this.MAX_ATTACKERS;
      if (hasToken && a.cooldown <= 0) {                                                   // fase de ataque: alinear profundidad y acercarse
        const goalX = p.x - Math.sign(dx || 1) * (this.RANGE * 0.7);
        const gx = goalX - e.x;
        if (ady > 9) it.my = Math.sign(dy);
        if (Math.abs(gx) > 14) it.mx = Math.sign(gx);
        if (adx < this.RANGE && ady < DB.Config.DEPTH_TOLERANCE * 0.6) { it.attack = true; a.cooldown = 1.4 + Math.random() * 1.4; }
      } else {                                                                             // fase de espera: rondar a distancia
        const want = this.WAIT_DIST + a.slot, gx = (p.x - Math.sign(dx || 1) * want) - e.x;
        if (Math.abs(gx) > 20) it.mx = Math.sign(gx) * 0.7; else it.my = Math.sin(a.wander) * 0.5;
      }
    }
  }
,
  /* 'shooter': mantiene la distancia, se alinea en profundidad, CARGA Ki (aura visible = aviso) y dispara un proyectil esquivable. */
  shooter: {
    KEEP_MIN: 280, KEEP_MAX: 430, CHARGE_TIME: 0.85,
    think(e, dt, world) {
      const it = e.intent, p = world.player, a = e.ai; it.mx = it.my = 0; it.attack = false; it.skill = false; if (!p || !p.alive) { it.charge = false; return; }
      a.cooldown -= dt; a.wander += dt; if (a.meleeCd == null) a.meleeCd = 0; const dx = p.x - e.x, dy = p.y - e.y;
      if (e.state === 'charge') {                                                         // fase de carga: termina y programa el disparo
        e.facing = dx >= 0 ? 1 : -1; a.chargeT -= dt; if (a.chargeT <= 0) { it.charge = false; a.fire = true; } return;
      }
      if (e.state !== 'idle' && e.state !== 'walk' && e.state !== 'run') { it.charge = false; a.fire = false; return; }   // herido: cancela la secuencia
      if (a.fire) { a.fire = false; it.skill = true; e.facing = dx >= 0 ? 1 : -1; a.cooldown = 2.4 + Math.random() * 1.6; return; }
      e.facing = dx >= 0 ? 1 : -1; const adx = Math.abs(dx), ady = Math.abs(dy);
      if (ady > 14) it.my = Math.sign(dy);                                                // alinearse en profundidad con el jugador
      // Se mantiene DENTRO de la pantalla (si no, con la cámara bloqueada el jugador no podría alcanzarlo): fuera de vista entra; arrinconado, pelea cuerpo a cuerpo
      const cam = world.camera.x, L = cam + 80, R = cam + DB.Config.VIEW_W - 80, away = -Math.sign(dx || 1);
      if (e.x < L - 10 || e.x > R + 10) it.mx = e.x < L ? 1 : -1;
      else if (adx < this.KEEP_MIN) { const nx = e.x + away * 30; if (nx >= L && nx <= R) it.mx = away; else if (adx < 110 && a.meleeCd <= 0) { it.attack = true; a.meleeCd = 1.6; return; } }
      else if (adx > this.KEEP_MAX) it.mx = Math.sign(dx);
      a.meleeCd -= dt;
      if (a.cooldown <= 0 && ady <= 18 && adx >= this.KEEP_MIN - 60 && adx <= this.KEEP_MAX + 100) { it.charge = true; a.chargeT = this.CHARGE_TIME; }
    }
  }
,
  /* 'dummy': muñeco de entrenamiento. No ataca ni se mueve; solo mira al jugador. */
  dummy: { think(e, dt, world) { e.clearIntent(); if (world.player) e.facing = world.player.x >= e.x ? 1 : -1; } }
,
  /* 'duelist': IA de jefe. Usa los combos, técnicas y la transformación del personaje que controla (todo sale de sus datos). */
  duelist: {
    /** En el DUELO 3D la IA juega limpio: tiempo de reacción humano, pausas entre ataques, esquiva lateral de rayos y responde a los rayos con otro rayo (choque). */
    think(e, dt, world) {
      if (e.storyHold && !e.forceSlot) { for (const k in e.intent) if (typeof e.intent[k] === 'boolean') e.intent[k] = false; e.intent.alt = null; if (e.intent.dx != null) e.intent.dx = 0; if (e.intent.dy != null) e.intent.dy = 0; return; }   // HISTORIA: suceso final en marcha (queda a merced del golpe)
      if (world.arena) {
        if (e.ai.wantFly > 0 && e.state === 'jump') { e.ai.wantFly -= dt; if (e.ai.wantFly <= 0.15) { e.ai.wantFly = 0; e.startFly(world); return; } }
        const a = e.ai, d = world.diff == null ? 1 : world.diff, it = e.intent, p = world.player, S = DB.aiStyle(e); a.rt = (a.rt || 0) - dt; a.acc = (a.acc || 0) + dt;   // acc: tiempo acumulado entre decisiones (los temporizadores no se ralentizan) a.beamSeen = a.beamSeen || null;
        const pb = p && p.state === 'cast' && p.currentSkill && p.currentSkill.type === 'beam' && p.stateTime < 0.6; if (!pb) a.beamSeen = false;
        if (pb && !a.beamSeen && (e.state === 'idle' || e.state === 'walk')) {   // el jugador empieza a cargar un rayo: contestar con otro (choque) o apartarse de lado
          a.beamSeen = true; const ans = ['ultimate', 'special', 'special2', 'skill'].find(sl => { const sk = e.skillFor(sl); return sk && sk.type === 'beam' && e.skillAvailable(sk) && e.ki >= sk.cost; });
          if (ans && Math.abs(p.y - e.y) < 60 && Math.random() < [0.35, 0.55, 0.7][d]) { for (const k of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump', 'guard', 'transform', 'dash']) it[k] = false; it.alt = null; e.facing = p.x >= e.x ? 1 : -1; it[ans] = true; a.rt = 0.3; return; }
          if (Math.random() < [0.3, 0.5, 0.7][d]) { a.dodge = 0.45; a.dodgeDir = e.y > world.arena.cy ? -1 : 1; }
        }
        if (p && e.state === 'attack' && e.attackHitDone && p.state === 'hurt' && !e.flying && !a.launchTry) { a.launchTry = true; const r = Math.random() / S.combo; if (r < [0.08, 0.22, 0.4][d]) it.jump = true; else if (r < [0.14, 0.34, 0.55][d]) { it.heavy = true; const q = Math.random(); it.my = q < 0.25 ? -1 : q < 0.5 ? 1 : 0; } if (it.jump || it.heavy) return; }   // remate: neutro, impulso (↑) o rebote (↓)   // combo → lanzador o remate fuerte
        if (e.state !== 'attack') a.launchTry = false;
        if (p && this.tactics(e, dt, world, a, d, it, p)) return;
        if ((e.state === 'idle' || e.state === 'walk') && world.projectiles.some(q => q.on && q.team !== e.team && Math.sign(e.x - q.x) === q.dir && Math.abs(e.x - q.x) < 110 && Math.abs(e.y - q.y) < 50 && (q.sk.cost || 0) < 40) && !a.defl) { a.defl = true; if (Math.random() < [0.08, 0.25, 0.45][d]) { it.heavy = true; return; } } else if (!world.projectiles.some(q => q.on && q.team !== e.team)) a.defl = false;   // intenta DESVIAR bolas de Ki
        if (e.state === 'charge' && e.ki >= e.stats.maxKi - 1 && !(e.sparkT > 0) && !(e.sparkCd > 0) && Math.random() < [0.2, 0.5, 0.8][d]) { it.charge = true; return; }   // sigue cargando para entrar en SPARKING
        if (e.state === 'hurt' && (e.comboTaken || 0) >= [7, 5, 4][d] && Math.random() < [0.02, 0.05, 0.1][d] && e.burst(world)) return;   // estallido para romper combos
        if (a.dodge > 0 && (e.state === 'idle' || e.state === 'walk')) { a.dodge -= dt; for (const k of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump', 'guard', 'transform']) it[k] = false; it.mx = 0; it.my = a.dodgeDir; it.dash = e.dashCd <= 0 && !!e.character.dash && a.dodge > 0.35; return; }
        if (a.rt > 0 && e.state !== 'attack' && e.state !== 'charge') { for (const k of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump', 'transform', 'dash']) it[k] = false; return; }   // entre decisiones solo mantiene el movimiento
        a.rt = [0.3, 0.2, 0.12][d] * (0.8 + Math.random() * 0.4);
        if (p && (e.state === 'idle' || e.state === 'walk') && Math.abs(p.x - e.x) < 130 && Math.abs(p.y - e.y) < 40) {   // recursos nuevos: rompeguardia contra quien se cubre, explosión de Ki si le acorralan
          if (p.state === 'attack' && e.ki >= 25 && Math.random() < [0, 0.08, 0.18][d]) e.vanishWin = 0.3;   // esquiva Z
          if (p.state === 'guard' && Math.random() < [0.25, 0.45, 0.65][d] * S.grab) { e.facing = p.x >= e.x ? 1 : -1; if (e.tryGrab(world) || e.guardBreak(world)) return; }
          if ((p.state === 'idle' || p.state === 'walk') && Math.abs(p.x - e.x) < 100 && Math.random() < [0.03, 0.08, 0.14][d] * S.grab && e.tryGrab(world)) return;   // agarre
          if ((p.state === 'attack') && e.hp < e.stats.maxHp * 0.5 && Math.random() < [0.05, 0.12, 0.2][d] && e.kiBurst(world)) return;
        }
        const cd0 = a.cooldown, sk0 = a.skillCd, dd = a.acc; a.acc = 0; this.thinkCore(e, dd, world);
        if (it.attack && e.state !== 'attack' && a.cooldown > cd0) a.cooldown += [0.8, 0.4, 0.12][d] * S.pace;   // pausas entre combos: el jugador tiene ventanas para atacar
        if (a.skillCd > (sk0 || 0)) a.skillCd += [2.0, 1.1, 0.4][d] * S.kiPace;
        if (it.guard && Math.random() < Math.min(0.95, [0.5, 0.25, 0.05][d] * S.guardDrop)) it.guard = false;
        // COMBATE AÉREO: si el jugador vuela, la CPU despega y busca su altura; si el jugador aterriza, acaba bajando
        if (p && p.flying && !e.flying && (e.state === 'idle' || e.state === 'walk') && Math.random() < Math.min(0.95, [0.35, 0.55, 0.8][d] * S.fly)) { e.startFly(world); return; }
        if (e.flying) { const dz = p.z - e.z; it.jump = false; if (!p.flying && p.z <= 0 && Math.random() < [0.25, 0.35, 0.5][d]) { it.jump = true; return; }
          if (e.state === 'idle' || e.state === 'walk') it.my = Math.abs(dz) > 22 ? (dz > 0 ? -1 : 1) : 0; }
        else if (!e.flying && e.state !== 'jump') { if (Math.random() < [0.01, 0.03, 0.05][d] * S.fly && (e.state === 'idle' || e.state === 'walk')) { it.jump = true; e.ai.wantFly = 0.35; } }
        if (S.chaos && (e.state === 'idle' || e.state === 'walk') && Math.random() < dt * 0.5) { it.mx = Math.random() < 0.5 ? -1 : 1; it.my = Math.random() < 0.5 ? -1 : 1; if (Math.random() < 0.4) it.jump = true; }   // caótico: movimientos imprevisibles
        return;
      }
      this.thinkCore(e, dt, world);
    },
    /** TÁCTICA DEL DUELO (1 VS 1): lo que hace que la CPU «juegue» y no solo pulse botones. Cada decisión se toma UNA vez por situación
        y su probabilidad depende de la dificultad (R): defenderse al ver venir un golpe (bloqueo, paso lateral o esquiva Z), castigar
        golpes fallados, escapar de combos largos con el teletransporte, perseguir tras un golpe fuerte, entrar con ataque en carrera
        y rematar con la definitiva. Devuelve true si ya ha decidido este fotograma. */
    tactics(e, dt, world, a, d, it, p) {
      const S = DB.aiStyle(e), R0 = [0.12, 0.32, 0.58][d], R = Math.min(0.95, R0 * S.def), dx = p.x - e.x, adx = Math.abs(dx), ady = Math.abs(p.y - e.y), near = adx < 150 && ady < 45, free = e.state === 'idle' || e.state === 'walk', clr = () => { for (const k of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump', 'guard', 'transform', 'dash', 'heavy', 'grab']) it[k] = false; it.mx = it.my = 0; };
      if (e.forceSlot) { clr(); it[e.forceSlot] = true; e.forceSlot = null; e.evCast = true; return true; }   // HISTORIA: un suceso le hace lanzar su técnica
      // 0) DEFINITIVO DEL JUGADOR mientras lo prepara: cortárselo con una ráfaga de Ki, alejarse (cuerpo a cuerpo / zona) o salir de la línea (rayo / esfera)
      const pc = p.cine && p.cine.q && !p.cine.res ? p.cine : null; if (!pc) a.ultSeen = false;
      if (pc && free && !a.ultSeen) { a.ultSeen = true; const ty = pc.sk.q.open.type, left = (pc.sk.q.open.t || 0) - pc.T;
        if (Math.random() < Math.min(0.95, R * 1.5)) { clr(); e.facing = dx >= 0 ? 1 : -1;
          const ks = ['skill', 'special'].find(sl => { const sk = e.skillFor(sl); return sk && !sk.q && (sk.type === 'projectile' || sk.type === 'beam' || sk.type === 'volley' || sk.type === 'multi') && e.skillAvailable(sk) && e.ki >= sk.cost; });
          if (ks && ady < 50 && left > 0.45) { it[ks] = true; return true; }   // le corta la carga
          if (e.dashCd <= 0 && e.character.dash) { it.dash = true; if (ty === 'melee' || ty === 'area') { it.mx = -Math.sign(dx || 1); it.my = 0; } else { it.mx = 0; it.my = e.y > world.arena.cy ? -1 : 1; } return true; } } }
      if (a.guardHold > 0) { a.guardHold -= dt; if (free || e.state === 'guard') { clr(); it.guard = true; return true; } }
      // 1) DEFENSA: el jugador empieza un golpe a su alcance
      if (p.state !== 'attack' || p.attackHitDone) a.defSeen = false;
      if (near && p.state === 'attack' && !p.attackHitDone && free && !a.defSeen) { a.defSeen = true;
        if (Math.random() < R) { clr(); e.facing = dx >= 0 ? 1 : -1; const r = Math.random();
          if (d >= 1 && e.ki >= 25 && r < 0.25) { e.vanishWin = 0.3; a.guardHold = 0.3; it.guard = true; return true; }   // esquiva Z
          if (r < 0.55 && e.dashCd <= 0 && e.character.dash) { it.dash = true; it.mx = -Math.sign(dx || 1); it.my = e.y > world.arena.cy ? -1 : 1; return true; }   // paso lateral y atrás (en diagonal)
          if (e.form.anims.guard) { a.guardHold = 0.35 + Math.random() * 0.25; it.guard = true; return true; } } }
      // 2) CASTIGO: el jugador ha fallado un golpe y está recuperándose cerca
      if (near && free && p.state === 'attack' && p.attackHitDone && p.stateTime > 0.12 && !a.punSeen) { a.punSeen = true; if (Math.random() < Math.min(0.95, R0 * 1.2 * S.pun)) { clr(); e.facing = dx >= 0 ? 1 : -1; it.attack = true; a.comboLeft = e.character.attacks.length - (Math.random() < 0.4 * S.combo ? 0 : 1); a.cooldown = 0.6; return true; } }
      if (p.state !== 'attack') a.punSeen = false;
      // 3) ESCAPE: combo largo encima → teletransporte de escape
      if ((e.state === 'hurt' || (e.state === 'knockdown' && !e.hardKD && e.z > 4)) && (e.comboTaken || 0) >= [8, 5, 3][d] && !a.escTried) { a.escTried = true; if (Math.random() < R) { const sl = ['skill', 'special', 'special2', 'ultimate'].find(x => { const sk = e.skillFor(x); return sk && sk.type === 'blink'; }); clr(); it[sl || 'dash'] = true; return true; } }
      if (e.state !== 'hurt' && e.state !== 'knockdown') a.escTried = false;
      // 4) PERSECUCIÓN tras mandarlo lejos o arriba
      const chOk = e.chaseWin > 0 || (e.canChase && e.canChase(world)); if (chOk && e.ki >= 5 && !a.chaseTried) { a.chaseTried = true; if (Math.random() < Math.min(0.95, R0 * 1.4 * S.combo)) { clr(); it.dash = true; return true; } }
      if (!chOk) a.chaseTried = false;
      // 5) ATAQUE EN CARRERA para entrar desde media distancia
      if (e.state === 'dash' && a.dashAtk) { if (adx < 170) { a.dashAtk = false; clr(); it.attack = true; return true; } }
      else a.dashAtk = false;
      if (free && adx > 200 && adx < 380 && ady < 30 && e.character.runAttack && e.form.anims.runAttack && e.dashCd <= 0 && Math.random() < R0 * dt * 0.8 / S.pace) { clr(); a.dashAtk = true; it.dash = true; it.mx = Math.sign(dx); return true; }
      // 6) REMATE con la definitiva cuando el jugador está tocado y en el suelo / aturdido
      const us = e.skillFor('ultimate'), usNear = !(us && us.q && (us.q.open.type === 'melee' || us.q.open.type === 'area')) || adx < (us.q.open.reach || 150) * 0.8; if (us && usNear && free && e.skillAvailable(us) && e.ki >= us.cost && p.hp < p.stats.maxHp * 0.4 && (p.state === 'knockdown' || p.state === 'hurt') && ady < 40 && !(a.ultCd > 0) && Math.random() < R * 0.35) { a.ultCd = 6; clr(); e.facing = dx >= 0 ? 1 : -1; it.ultimate = true; return true; }
      if (a.ultCd > 0) a.ultCd -= dt;
      // 7) TRANSFORMACIÓN cuando hay distancia y Ki de sobra (no solo al ir perdiendo)
      if (d >= 1 && free && e.form.next && adx > 240 && !a.transformed) { const nf = e.character.forms[e.form.next]; if (e.ki >= (nf.cost || 0) + 25 && Math.random() < dt * [0, 0.05, 0.12][d]) { a.transformed = true; clr(); it.transform = true; return true; } }
      return false;
    },
    thinkCore(e, dt, world) {
      const it = e.intent, p = world.player, a = e.ai, S = world.arena ? DB.aiStyle(e) : DB.AI_STYLES.equilibrado, d = world.diff == null ? 1 : world.diff;
      for (const k of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump', 'guard', 'transform', 'dash', 'heavy', 'grab']) it[k] = false; it.mx = it.my = 0;
      if (!p || !p.alive) { it.charge = false; return; }
      a.cooldown -= dt; a.skillCd = (a.skillCd == null ? 1.5 : a.skillCd) - dt; a.guardT -= dt; const dx = p.x - e.x, dy = p.y - e.y, adx = Math.abs(dx), ady = Math.abs(dy);
      if (e.state === 'attack') { if (a.comboLeft > 0 && e.attackHitDone) { it.attack = true; a.comboLeft--; } return; }              // encadena su combo
      if (e.state === 'charge') { e.facing = dx >= 0 ? 1 : -1; a.chargeT -= dt; it.charge = a.chargeT > 0 && e.ki < e.stats.maxKi * 0.9; return; }
      if (e.state !== 'idle' && e.state !== 'walk') return;
      e.facing = dx >= 0 ? 1 : -1;
      if (!a.transformed && e.form.next && e.hp < e.stats.maxHp * 0.55 && e.ki >= (e.character.forms[e.form.next].cost || 0)) { it.transform = true; a.transformed = true; return; }   // se transforma al estar herido
      if (p.state === 'attack' && adx < 130 && Math.random() < 0.025 && e.form.anims.guard) a.guardT = 0.5;
      if (a.guardT > 0) { it.guard = true; return; }
      if (e.ki < (S === DB.AI_STYLES.berserker ? 10 : 25) && adx > 260) { it.charge = true; a.chargeT = 1.2; return; }
      if (S.wait && adx > 110 && adx < 240 && (p.state === 'idle' || p.state === 'walk') && Math.random() < S.wait) { if (ady > 8) it.my = Math.sign(dy); return; }   // contraataque: espera a que entres
      if (a.skillCd <= 0 && ady < 26 && adx > 130 && adx < 600) {                                                                     // técnica de Ki a media distancia
        const slots = ['skill', 'special', 'ultimate', 'special2'].sort(() => Math.random() - 0.5);
        for (const slot of slots) { const sk = e.skillFor(slot); if (!sk || !e.skillAvailable(sk) || e.ki < sk.cost) continue; if (slot === 'ultimate' && e.hp > e.stats.maxHp * 0.65) continue; if (sk.type === 'blink' && adx < 350) continue; if (sk.q && (sk.q.open.type === 'melee' || sk.q.open.type === 'area') && adx > (sk.q.open.reach || 150) * 0.8) continue;   /* definitivo cuerpo a cuerpo: solo pegado */ const alt = e.altFor(slot); if (alt && e.ki >= alt.cost && Math.random() < 0.45) it.alt = slot; it[slot] = true; a.skillCd = 2.4 + Math.random() * 2; return; }   // la IA también usa las técnicas alternativas
      }
      if (a.skillCd <= 0 && adx <= 130 && ady < 26 && Math.random() < 0.6) { it.mx = -Math.sign(dx || 1); return; }                  // técnica lista: retrocede para tener distancia y lanzarla
      if (S.range && adx > 110 && e.ki >= 15) { if (adx < S.range * 0.8) it.mx = -Math.sign(dx || 1); else if (adx > S.range * 1.3) it.mx = Math.sign(dx); if (ady > 8) it.my = Math.sign(dy); if (adx < S.range * 1.3) return; }   // estilo a distancia: guarda las distancias (y técnica en cuanto pueda)
      if (a.skillCd <= 0 && adx < 140 && ady < 22) { const cs = ['ultimate', 'special', 'special2', 'skill'].find(sl => { const sk = e.skillFor(sl); return sk && sk.q && (sk.q.open.type === 'melee' || sk.q.open.type === 'area') && e.skillAvailable(sk) && e.ki >= sk.cost && (sl !== 'ultimate' || e.hp <= e.stats.maxHp * 0.65); });   // definitivo a bocajarro
        if (cs && Math.random() < 0.5) { for (const k of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump', 'guard', 'transform', 'dash']) it[k] = false; it.alt = null; e.facing = dx >= 0 ? 1 : -1; it[cs] = true; a.skillCd = 2.4 + Math.random() * 2; return; } }
      if (adx < 110 && ady < 18) { if (a.cooldown <= 0) { it.attack = true; a.comboLeft = Math.random() < Math.min(0.9, [0.1, 0.3, 0.5][d] * S.combo) ? e.character.attacks.length : 1 + Math.floor(Math.random() * (e.character.attacks.length - 1)); a.cooldown = (0.9 + Math.random() * 0.8) * S.pace; } return; }
      if (ady > 8) it.my = Math.sign(dy); if (adx > 95) it.mx = Math.sign(dx);                                                        // se acerca y se alinea
      if (adx > 280 && e.dashCd <= 0 && e.character.dash && Math.random() < 0.012) it.dash = true;
    }
  }
,
  /* 'bomber': Saibaman kamikaze. Corre hacia el jugador, se enciende (parpadea) y explota en área. Se le puede matar antes de que estalle. */
  bomber: {
    think(e, dt, world) {
      const it = e.intent, p = world.player, a = e.ai; e.clearIntent(); if (!p || !p.alive || (e.state !== 'idle' && e.state !== 'walk')) return;
      const dx = p.x - e.x, dy = p.y - e.y; e.facing = dx >= 0 ? 1 : -1;
      if (a.fuse > 0) { a.fuse -= dt; e.fuse = a.fuse; if (a.fuse <= 0) this.explode(e, world); return; }
      if (Math.abs(dx) < 95 && Math.abs(dy) < 34) { a.fuse = 0.9; e.fuse = 0.9; world.notify && 0; DB.Audio.play('charge'); return; }
      if (Math.abs(dy) > 8) it.my = Math.sign(dy); it.mx = Math.sign(dx);
    },
    explode(e, world) {
      world.combat.aoe(e, e.x, { damage: 28, radius: 130, depth: 70, knockback: 320, stun: 0.6, hitstop: 0.1, shake: 5 }); world.effects.flash(0.3, '255,200,120');
      e.hp = 0; e.alive = false; e.fuse = 0; e.setState('dying'); e.play('vanish', true); DB.Audio.play('explosion');
    }
  }
};
