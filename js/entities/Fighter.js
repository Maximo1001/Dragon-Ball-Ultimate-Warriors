/* Fighter: entidad de combate genérica (jugador y enemigos). Solo cambia quién rellena `intent` (Player: teclado; Enemy: IA).
   Estados: idle/walk/run · attack · runAttack · jump/jumpAttack · guard · cast (habilidades por línea de tiempo)
            charge · transform · powerup · hurt · knockdown · dying */
DB.Fighter = class {
  static blankIntent() { return { alt: null, mx: 0, my: 0, dash: false, attack: false, charge: false, skill: false, special: false, special2: false, ultimate: false, jump: false, guard: false, transform: false, grab: false, heavy: false }; }
  constructor(o) {
    if (DB.CutIn && o.character) DB.CutIn.preload(o.character.id);
    this.character = o.character; this.team = o.team; this.x = o.x; this.y = o.y; this.z = 0; this.vz = 0; this.facing = o.facing || 1;
    this.kbx = 0; this.anim = new DB.Animator(); this.state = 'idle'; this.stateTime = 0; this.level = 1;
    this.alive = true; this.removed = false; this.invuln = 0; this.flash = 0; this.hitstun = 0; this.auraT = 0; this.sfxT = 0;
    this.currentAttack = null; this.comboStep = 0; this.attackHitDone = false; this.attackQueued = false; this.pendingForm = null; this.hitSet = new Set(); this.airAttacked = false; this.rehitT = 0;
    this.loadout = Object.assign({ skill: 0, special: 0, special2: 0, ultimate: 0 }, o.loadout || {}); this.buff = null; this.hpMul = o.hpMul || 1; this.dmgMul = o.dmgMul || 1; this.aiName = o.ai || null; this.dashCd = 0; this.dashT = 0; this.dashDir = 1; this.ghosts = []; this.ghostT = 0;
    this.currentSkill = null; this.castIdx = -1; this.intent = DB.Fighter.blankIntent(); this.encounter = null; this.ai = null;
    const fc = this.character.finalChoice; this.finalForm = fc ? (fc.includes(this.loadout.finalForm) ? this.loadout.finalForm : (o.team === 'player' || !o.ai ? fc[0] : fc[Math.floor(Math.random() * fc.length)])) : null;   // última transformación elegida (Goku: Ultra Instinto o Ultra Ego)
    this.formId = null; this.setForm(o.formId || this.character.defaultForm);
    this.hp = this.stats.maxHp; this.ki = this.character.startKi != null ? this.character.startKi : this.stats.maxKi;
    this.play('idle', true);
  }
  clearIntent() { Object.assign(this.intent, DB.Fighter.blankIntent()); }   // se reinicia EN EL SITIO: las IA guardan una referencia a este objeto
  // ---------- Formas / estadísticas ----------
  setForm(id) {
    const f = this.character.forms[id]; if (!f) { console.error('[Fighter] Forma inexistente', id); return; }
    this.form = (this.finalForm && f.next && this.character.finalChoice.includes(f.next)) ? Object.assign({}, f, { next: this.finalForm }) : f; this.formId = id; this.recalc(); if (this.anim && this.state === 'idle') this.play('idle', true);   // al cambiar de forma en reposo, repinta con los sprites de la nueva forma
  }
  /** Stats = base del personaje × modificadores de la forma × nivel × buffo activo. Conserva el % de vida. */
  /** Pasiva de la forma actual (DB.Passives). */
  get pas() { const P = DB.Passives && DB.Passives[this.character.id]; if (!P) return {}; return P[this.formId] || P.base || P[Object.keys(P)[0]] || {}; }
  recalc() {
    const bal = this.isBoss || this.noBal ? 1 : (DB.BALANCE && DB.BALANCE[this.character.id]) || 1, f = this.form, ratio = this.stats ? this.hp / this.stats.maxHp : 1, b = this.character.stats, m = f.mods || {}, bf = (this.buff && this.buff.mods) || {}, lv = 1 + 0.07 * (this.level - 1), up = this.up || {};   // up: MEJORAS elegidas entre etapas (beat 'em up)
    this.stats = { maxHp: Math.round(b.maxHp * bal * (m.maxHp || 1) * lv * (this.hpMul || 1) * (1 + 0.15 * (up.hp || 0)) * (1 + ((this.cap && this.cap.hp) || 0))), maxKi: b.maxKi + 15 * (up.ki || 0), speed: b.speed * (m.speed || 1) * (1 + ((this.cap && this.cap.speed) || 0)) * (bf.speed || 1) * (this.pas.speedMul || 1) * (this.sparkT > 0 ? 1.12 : 1), strength: b.strength * bal * (m.strength || 1) * lv * (bf.strength || 1) * (this.sparkT > 0 ? 1.15 : 1) * (1 + 0.12 * (up.str || 0)),
      defense: b.defense * bal * (m.defense || 1) * (bf.defense || 1) * (1 + 0.12 * (up.def || 0)), kiRegen: b.kiRegen * (m.kiRegen || 1) * (1 + ((this.cap && this.cap.regen) || 0)) * (1 + 0.3 * (up.regen || 0)), hurtW: b.hurtW * (this.giant || 1), hurtH: b.hurtH * (this.giant || 1) };   // giant: JEFE gigante
    if (this.hp != null) this.hp = Math.max(1, Math.round(this.stats.maxHp * ratio));
  }
  applyBuff(b) { this.buff = { t: b.duration, mods: b.mods, color: b.color, hpDrain: b.hpDrain || 0 }; this.recalc(); }
  get name() { return this.form.name; }
  /** Su rival: en el 1 VS 1, el otro; en el TORNEO DEL PODER, el blanco que ha elegido (el jugador lucha contra el más cercano). */
  foeOf(world) { if (world.royale && this !== world.player && this.tgt && this.tgt.alive && !this.tgt.ringOut) return this.tgt;
    if (world.opp && (world.player === this || world.opp === this)) return world.player === this ? world.opp : world.player;
    // BEAT 'EM UP: el enemigo vivo más cercano, mejor si está delante (así los definitivos cinemáticos tienen a quién dar)
    let best = null, bd = Infinity; for (const f of world.fighters) if (f !== this && f.team !== this.team && f.alive && !f.removed) { const dx = f.x - this.x, d = Math.abs(dx) + Math.abs(f.y - this.y) * 2 + (dx * this.facing < 0 ? 400 : 0); if (d < bd) { bd = d; best = f; } }
    return best || (world.player === this ? world.opp : world.player); }
  play(name, restart) {
    let def = this.form.anims[name];
    if (!def && /^attack\d+$/.test(name)) { let n = parseInt(name.slice(6)); while (n > 1 && !this.form.anims['attack' + n]) n--; def = this.form.anims['attack' + n]; }   // combo más largo que las animaciones de la forma: usa el golpe anterior (evita quedarse atascado)
    if (!def) { if (!this._missing) this._missing = {}; if (!this._missing[name]) { this._missing[name] = 1; console.error(`[Fighter] ${this.character.id}/${this.formId}: animación inexistente "${name}"`); } def = Object.assign({}, this.form.anims.idle, { dur: [250], loop: false }); name = 'idle'; }   // respaldo FINITO: una animación que no termina bloqueaba al personaje
    this.animName = name; this.anim.play(def.set || this.form.spriteSet, def, restart);
    if (this.world0 && this.world0.arena && /^attack\d+$/.test(name) && (restart || this.anim.t === 0)) this.anim.speed = this.atkSpeed(def);
  }
  /** 1 VS 1: golpes con animación muy lenta (p. ej. el golpe fuerte de Gogeta Blue tardaba 1 s en pegar) se aceleran para que el
      impacto llegue como mucho a los 0,2 s y la animación entera dure ≤ 0,5 s: así todos los personajes pueden encadenar. */
  atkSpeed(def) {
    if (def._spd) return def._spd; const fd = i => def.dur ? def.dur[Math.min(i, def.dur.length - 1)] / 1000 : 1 / (def.fps || 12); let hit = 0, tot = 0; const hf = def.hit != null ? def.hit : 0;
    for (let i = 0; i < def.frames.length; i++) { if (i < hf) hit += fd(i); tot += fd(i); }
    return (def._spd = Math.min(4, Math.max(1, hit / 0.2, tot / 0.5)));
  }
  setState(s) { this.state = s; this.stateTime = 0; }
  toIdle() { this.setState('idle'); this.play('idle'); }
  get hurtBox() { const w = this.stats.hurtW; return { x1: this.x - w / 2, x2: this.x + w / 2 }; }
  /** Posición de la punta de la mano/pie del fotograma actual (medida en el sprite): de ahí nacen proyectiles y haces. ox hacia delante, oy sobre el suelo. */
  handPos() {
    const f = DB.Assets.frame(this.anim.set, this.anim.frameNumber), S = (f && f.s) || DB.Config.SCALE;
    if (!f || f.tx == null) return { ox: 55, oy: 90 }; return { ox: (f.tx - f.ax) * S, oy: (f.ay - f.ty) * S };
  }
  /** ¿Puede usar esta ranura de habilidad en la forma actual? */
  /** Lista de técnicas disponibles en una ranura (la forma actual puede sustituir la lista del personaje). */
  skillOptions(slot) { const src = (this.form.skills && this.form.skills[slot]) || (this.character.skills && this.character.skills[slot]); return src ? (Array.isArray(src) ? src : [src]) : []; }
  /** Técnica elegida para la ranura; si la elegida no existe en la forma actual, se usa la primera disponible. */
  /** Técnica ALTERNATIVA de la ranura (abajo + tecla): cada forma puede tener una segunda técnica por ranura ('skillAlt', 'specialAlt', 'special2Alt', 'ultimateAlt'). */
  altFor(slot) { const n = this.form.skills && this.form.skills[slot + 'Alt']; const sk = n && DB.Skills[Array.isArray(n) ? n[0] : n]; return sk && this.skillAvailable(sk) ? sk : null; }
  skillFor(slot) {
    if (this.intent && this.intent.my > 0.5 && !this.intent.alt0) { const a = this.altFor(slot); if (a) return a; }
    if (this.intent && this.intent.alt && this.intent.alt === slot) { const a = this.altFor(slot); if (a) return a; }
    const list = this.skillOptions(slot).map(n => DB.Skills[n]).filter(Boolean); if (!list.length) return null;
    const own = this.form.skills && this.form.skills[slot], i = this.human ? 0 : own && this.loadout[this.formId + ':' + slot] != null ? this.loadout[this.formId + ':' + slot] : (own ? 0 : (this.loadout[slot] || 0)), pick = list[Math.min(i, list.length - 1)]; return this.skillAvailable(pick) ? pick : (list.find(s => this.skillAvailable(s)) || pick);
  }
  skillAvailable(sk) { return !sk.requireAnim || !!this.form.anims[sk.requireAnim]; }
  // ---------- Bucle ----------
  update(dt, world) {
    this.world0 = world; if (this.cineBy && (!this.cineBy.cine || this.cineBy.state !== 'cast')) this.cineBy = null;   // la cinemática se cortó: queda libre
    if (this.vanishWin > 0) this.vanishWin -= dt; if (this.heavyCd > 0) this.heavyCd -= dt; if (this.sparkCd > 0 && !(this.sparkT > 0)) this.sparkCd -= dt; if (this.deflectT > 0) this.deflectT -= dt;
    if (this.sparkT > 0) { this.sparkT -= dt; this.auraT = Math.max(this.auraT, 0.3); this.auraColor = '255,215,80'; if (this.sparkT <= 0) { this.sparkT = 0; this.recalc(); } } if (this.burstCd > 0) this.burstCd -= dt;
    if (this.chaseWin > 0) this.chaseWin -= dt; if (this.rushHitT > 0) this.rushHitT -= dt;
    if (this.cap && this.cap.senzu && !this.senzuUsed && this.alive && this.hp > 0 && this.hp < this.stats.maxHp * 0.2) { this.senzuUsed = true; this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.maxHp * this.cap.senzu); world.effects && world.effects.popup(this.x, this.y - 150, '¡SEMILLA SENZU!', '#8fff6a', 22); DB.Audio.play('levelUp'); }   // cápsula SEMILLA SENZU
    { const foe = this.foeOf(world); if (foe && !(foe.comboTaken > 0)) this.chaseN = 0; }   // el contador de persecuciones vuelve a 0 cuando acaba el combo
    const PS = this.pas; if (PS.regen && this.alive && this.hp < this.stats.maxHp) this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.maxHp * PS.regen * (this.isBoss ? 0.15 : 1) * dt);   // pasiva: regeneración if (this.chaseT > 0) this.chaseT -= dt;
    this.sinceHit = (this.sinceHit || 0) + dt; if (this.comboTaken && this.sinceHit > 1.1 && this.state !== 'hurt' && this.state !== 'knockdown' && !this.grabbedBy) this.comboTaken = 0;   // el combo se acaba si pasa un rato sin encajar golpes, aunque no vuelvas a estar quieto
    if (this.state === 'idle' || this.state === 'walk' || this.state === 'guard') { if (this.comboTaken && this.stateTime > 0.25) this.comboTaken = 0; this.bouncedCombo = false; this.bounceLand = false; }
    if (this.launchFollow > 0 && world.arena) { this.launchFollow -= dt; if (this.launchFollow <= 0 && this.alive && (this.state === 'attack' || this.state === 'idle')) { this.startFly(world); this.riseT = 0.7; } }   // tras el lanzador despegas detrás del rival
    this.stateTime += dt; if (this.invuln > 0) this.invuln -= dt; if (this.flash > 0) this.flash -= dt; if (this.auraT > 0) this.auraT -= dt; if (this.sfxT > 0) this.sfxT -= dt; if (this.dashCd > 0) this.dashCd -= dt; if (this.ctrT > 0) { this.ctrT -= dt; if (this.ctrT <= 0) this.ctrT = 0; } if (this.state !== 'dash') this._pdUsed = false; if (this.ctrBoost > 0) this.ctrBoost = Math.max(0, this.ctrBoost - dt);
    for (let i = this.ghosts.length - 1; i >= 0; i--) if ((this.ghosts[i].t -= dt) <= 0) this.ghosts.splice(i, 1);
    this.anim.update(dt);
    if (this.alive && this.stats.kiRegen && this.state !== 'charge' && !(this.team === 'player' && this.form.kiDrain && !world.arena)) this.ki = Math.min(this.stats.maxKi, this.ki + this.stats.kiRegen * (this.pas.kiRegenMul || 1) * dt);
    if (this.alive && this.team === 'player' && this.form.kiDrain && !world.arena && this.state !== 'transform' && this.state !== 'powerup') {   // en el 1 VS 1 las formas no consumen Ki (solo se paga al transformarse)   // mantener una transformación consume Ki; al llegar a 0 se vuelve a la forma base
      this.ki = Math.max(0, this.ki - this.form.kiDrain * dt);
      // sin Ki la forma aguanta 3 s más (aviso en pantalla); si en ese tiempo cargas Ki se mantiene; si no, bajas UNA forma (no de golpe a la base)
      if (this.ki <= 0 && this.canRevert) { this.noKiT = (this.noKiT || 0) + dt; if (this.noKiT > 3) { this.noKiT = 0; this.revertStep(world); } else if (Math.floor(this.noKiT * 3) !== Math.floor((this.noKiT - dt) * 3)) world.notify(`¡SIN KI! CARGA KI (Q) O PIERDES LA FORMA ${Math.ceil(3 - this.noKiT)}`, this); } else this.noKiT = 0;
    }
    if (this.buff) { this.buff.t -= dt; this.auraT = 0.3; this.auraColor = this.buff.color; this.auraK = 1; if (this.buff.hpDrain) this.hp = Math.max(1, this.hp - this.buff.hpDrain * dt); if (this.buff.t <= 0) { this.buff = null; this.recalc(); } }
    if (this.flying && (!this.alive || this.state === 'knockdown' || this.state === 'dying')) { this.flying = false; this.vz = Math.min(this.vz, -200); this.fallFrom = this.z; }   // un derribo en el aire te estrella contra el suelo
    if (this.flying) { this.auraT = Math.max(this.auraT, 0.25); if (!this.auraColor) this.auraColor = (this.form.aura && this.form.aura.color) || '200,230,255'; }
    if (this.form.maxPower) { this.auraT = Math.max(this.auraT, 0.2); if (!this.auraSkin) this.auraColor = '255,80,60'; }   // MÁXIMO PODER: aura roja siempre encendida
    if (this.auraSkin && !(this.sparkT > 0) && !this.buff) this.auraColor = this.auraSkin;   // aura comprada en la tienda
    if (!this.flying && (this.z > 0 || this.vz !== 0)) {                       // gravedad (salto o golpe que levanta)
      this.vz -= 1700 * dt; this.z += this.vz * dt;
      if (this.z <= 0) { const hard = (this.fallFrom || 0) > 110 && this.state === 'knockdown'; this.z = 0; this.vz = 0; this.fallFrom = 0;
        if (hard) { world.effects.ground('rocks', this.x, this.y, 1); world.effects.ground('stone', this.x - 10, this.y, -1, 0.55); world.effects.ground('landDust', this.x, this.y, 1); world.effects.ground('landDust', this.x, this.y, -1); world.effects.shockwave(this.x, this.y, 90, '240,220,180'); world.cameraShake(7); DB.Audio.play('bigBoom'); }   // ¡estrellado contra el suelo!
        if (this.state === 'jump' || this.state === 'jumpAttack') { world.effects.ground('landDust', this.x, this.y, 1, 0.8); world.effects.ground('landDust', this.x, this.y, -1, 0.8); this.toIdle(); } }
    }
    if (this.grabbedBy) {   // agarrado: sigue al que agarra; BLOQUEO + ATAQUE a tiempo = ESCAPE
      const g = this.grabbedBy; if (!g.alive || g.state !== 'grab') this.grabbedBy = null;
      else { this.x = g.x + g.facing * 58; this.y = g.y; this.z = g.z; this.facing = -g.facing; this.kbx = 0;
        const esc = this.human ? (this.intent.guard && this.intent.attack) || (this.intent.attack && this.intent.dash) : (this.ai && this.ai.techT != null && g.grabT >= this.ai.techT);
        if (esc && g.grabT < 0.32) { this.grabbedBy = null; g.toIdle(); g.kbx = -g.facing * 300; this.kbx = g.facing * 300; this.toIdle(); this.invuln = 0.3; world.effects.impact(this.x, this.y - this.z - 60, 2); world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 14, '¡ESCAPE!', '#9fe0ff', 22); DB.Audio.play('block'); } } }
    switch (this.state) {
      case 'idle': case 'walk': case 'run': this.locomotion(dt, world); break;
      case 'attack': this.updateAttack(dt, world); break;
      case 'runAttack': this.updateRunAttack(dt, world); break;
      case 'dash': this.updateDash(dt, world); break;
      case 'jump': case 'jumpAttack': this.updateAir(dt, world); break;
      case 'grab': this.updateGrab(dt, world); break;
      case 'rush': this.updateRush(dt, world); break;
      case 'guard': if (this.intent.dash) this.vanishWin = 0.3; if (this.intent.attack && this.guardBreak(world)) break; if (!this.intent.guard) this.toIdle(); break;
      case 'cast': this.updateCast(dt, world); break;
      case 'charge': this.updateCharge(dt, world); break;
      case 'transform': this.updateTransform(dt, world); break;
      case 'powerup': this.updatePowerup(dt, world); break;
      case 'hurt': if (world.arena && this.intent.guard && this.intent.charge && this.burst(world)) break; if (world.arena && this.escapeBlink(world)) break;
        if (this.z > 12 && !this.flying && (this.animName === 'hurt' || this.animName === 'hurt2') && this.form.anims.airHurt) this.play('airHurt', true);   // golpeado en el aire: pose aérea, no la de pie
        if (this.stateTime >= this.hitstun && this.hardHit) { this.hardHit = false; this.invuln = Math.max(this.invuln, 0.5); }   // tras encajar una técnica: un instante intocable
        if (this.stateTime >= this.hitstun) { if (this.z > 12 && !this.flying && this.alive) { if (world.arena) this.invuln = Math.max(this.invuln, 0.15); this.setState('jump'); this.airAttacked = true; this.play(this.form.anims.fall ? 'fall' : 'jump', true); } else this.toIdle(); } break;   // se recupera en el aire: cae en pose de caída

      case 'knockdown': {
        // LEVANTARSE RÁPIDO (ukemi): ya en el suelo, SALTO o ESQUIVA entre 0,18 y 0,8 s te pone en pie al momento, con un instante de invulnerabilidad.
        // La CPU lo intenta según la dificultad (fácil 10 %, normal 30 %, difícil 55 %), decidido una vez por derribo.
        { const air = this.z > 4 || this.vz > 0, A = this.form.anims;   // EN EL AIRE: sale despedido de lado/hacia arriba; al TOCAR SUELO se queda tumbado
          if (this.wallPose > 0) { this.wallPose -= dt; break; }   // un instante pegado a la barrera
          if (air && world.arena && !this.hardKD && this.alive && this.escapeBlink(world)) break;   // escapar mientras sale despedido
          if (air) { const want = this.vz > 120 && A.blownUp ? 'blownUp' : A.blown ? 'blown' : 'down'; if (this.animName !== want) this.play(want, true); this.kdGround = null; break; }
          if (this.bounceLand && this.alive) { this.bounceLand = false; this.bouncedCombo = true; this.setState('hurt'); this.hitstun = 0.95; this.z = 1; this.vz = 560; this.kbx *= 0.3; this.bounceFx(); this.play(A.blownUp ? 'blownUp' : 'hurt', true); break; }   // METEORO → REBOTA contra el suelo: se puede seguir el combo (una vez por combo)
          if (this.kdGround == null) { this.kdGround = this.stateTime; if (this.animName !== 'down') this.play('down', true); if (this.stateTime > 0.05) { world.effects.ground('landDust', this.x, this.y, 1, 0.7); world.effects.ground('landDust', this.x, this.y, -1, 0.7); } } }
        const gT = this.stateTime - this.kdGround;   // tiempo ya tumbado en el suelo
        if (this.techRoll == null) this.techRoll = this.human ? 0 : (this.ai && this.alive && Math.random() < [0.1, 0.3, 0.55][DB.Settings.difficulty | 0] ? 0.25 + Math.random() * 0.4 : -1);
        const wants = this.human ? (this.intent.jump || this.intent.dash) : this.techRoll > 0 && gT >= this.techRoll;
        if (this.alive && gT >= 0.12 && gT <= 0.7 && wants) { this.techRoll = null; this.invuln = Math.max(this.invuln, 0.45); this.hardKD = false; this.toIdle();
          world.effects.ground('jumpDust', this.x, this.y, 1, 0.9); world.effects.ground('jumpDust', this.x, this.y, -1, 0.9); world.effects.popup(this.x, this.y - this.stats.hurtH - 20, '¡EN PIE!', '#9fe6ff', 20); DB.Audio.play('swing'); break; }
        if (gT >= (world.arena ? 0.65 : 0.8)) { this.techRoll = null; this.kdGround = null; this.invuln = Math.max(this.invuln, world.arena ? 0.5 : 0.6); this.hardKD = false; this.toIdle(); } break; }   // 1 VS 1: 0,65 s en el suelo y 0,5 s intocable al levantarse (como en Ultimate Survivor): nada de bucles sobre el que se levanta
      case 'dying': this.updateDying(world); break;
    }
    if (this.world0 && this.world0.arena && (this.state === 'dash' || this.state === 'rush' || this.state === 'runAttack')) { this.dashTrailT = (this.dashTrailT || 0) - dt; if (this.dashTrailT <= 0) { this.dashTrailT = 0.03; this.ghosts.push({ x: this.x, y: this.y, z: this.z, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.16 }); } }   // estela al esquivar / embestir
    if (this.blownT > 0) { this.blownT -= dt; this.trailT = (this.trailT || 0) - dt; if (this.trailT <= 0 && Math.abs(this.kbx) > 250) { this.trailT = 0.035; this.ghosts.push({ x: this.x, y: this.y, z: this.z, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.2 }); if (this.z < 6 && this.world0) this.world0.effects.dust(this.x, this.y); } }   // 1 VS 1: sale despedido con estela
    if (this.kbx) { this.x += this.kbx * dt; this.kbx *= Math.pow(this.blownT > 0 ? 0.09 : 0.0008, dt); if (Math.abs(this.kbx) < 5) this.kbx = 0; }   // retroceso con rozamiento
    world.constrain(this);
  }
  /** VUELO (duelo 3D): salto + salto otra vez en el aire. Arriba/abajo cambian la ALTURA; la profundidad se alinea sola con el rival. Salto de nuevo = bajar. */
  startFly(world) { this.flying = true; this.vz = 0; this.z = Math.max(this.z, 24); this.toIdle(); world.effects.shockwave(this.x, this.y, 60, '220,235,255'); DB.Audio.play('jump'); }
  land() { this.flying = false; this.vz = -60; this.fallFrom = 0; this.setState('jump'); this.play(this.form.anims.fall ? 'fall' : 'jump', true); }
  /** VUELO (1 VS 1): respuesta rápida y sin «patinar», siempre de cara al rival, sube hasta mucho más alto (la cámara lo sigue),
      se acerca solo en profundidad al rival y usa la pose que toca: subir (salto), bajar (caída), avanzar deprisa (acometida) o flotar. */
  flyMove(dt, world) {
    const it = this.intent, sp = this.stats.speed * 2.0, mx = it.mx, my = it.my, foe = this.foeOf(world), k = Math.min(1, 13 * dt);
    this.fvx = (this.fvx || 0) + (mx * sp - (this.fvx || 0)) * k; this.fvz = (this.fvz || 0) + (-my * sp * 0.95 - (this.fvz || 0)) * k;
    if (this.riseT > 0) { this.riseT -= dt; if (foe && !my) { this.fvz = Math.max(-900, Math.min(900, (foe.z - this.z) * 9)); if (!mx) this.fvx = Math.max(-500, Math.min(500, (foe.x - this.facing * 70 - this.x) * 6)); } }   // tras el lanzador: sube solo hasta el rival
    this.x += this.fvx * dt; this.z = Math.min(760, this.z + this.fvz * dt);
    if (foe && foe.alive && !foe.ringOut) { this.facing = foe.x >= this.x ? 1 : -1; this.y += Math.max(-260 * dt, Math.min(260 * dt, foe.y - this.y)); } else if (mx) this.facing = mx > 0 ? 1 : -1;   // de cara al rival y a su misma profundidad
    if (this.z <= 0) { this.z = 0; this.flying = false; this.fvx = this.fvz = 0; world.effects.ground('landDust', this.x, this.y, this.facing, 0.7); this.toIdle(); return; }
    const fast = Math.abs(this.fvx) + Math.abs(this.fvz) > sp * 0.6, F = this.form.anims;
    if (fast) { this.ghostT = (this.ghostT || 0) - dt; if (this.ghostT <= 0) { this.ghostT = 0.05; this.ghosts.push({ x: this.x, y: this.y, z: this.z, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.16 }); } }
    const moving = mx || my; if (moving && this.state !== 'walk') this.setState('walk'); else if (!moving && this.state !== 'idle') this.toIdle();
    const pose = mx && Math.abs(this.fvx) > sp * 0.45 && (F.flyDash || F.dash) ? (F.flyDash ? 'flyDash' : 'dash') : my < 0 && (F.flyUp || F.jump) ? (F.flyUp ? 'flyUp' : 'jump') : my > 0 && (F.flyDown || F.fall) ? (F.flyDown ? 'flyDown' : 'fall') : F.flyIdle ? 'flyIdle' : 'idle'; if (this.animName !== pose) this.play(pose);   // poses de vuelo propias si las tiene
  }
  locomotion(dt, world) {
    const it = this.intent, ch = this.character;
    if (this.flying && it.jump) { this.land(); return; }
    if (it.transform && this.tryTransform(world)) return;
    if (it.attack) { this.startAttack(0); return; }
    if (it.heavy) this.deflectT = 0.22;   // H justo antes de que llegue una bola de Ki = DESVIARLA
    if (it.dash && world.arena && (this.chaseWin > 0 || this.canChase(world)) && this.chase(world)) return;   // PERSECUCIÓN: ESQUIVA con el rival saliendo despedido
    if (it.heavy && this.heavyAttack(world)) return;
    if (it.grab && this.tryGrab(world)) return;
    if (it.dash && this.dashCd <= 0 && ch.dash) { this.startDash(); return; }
    if (it.jump && ch.jump) { this.vz = ch.jump; this.airAttacked = false; this.setState('jump'); this.play('jump', true); DB.Audio.play('jump'); if (this.world0 && this.z <= 0) this.world0.effects.ground('jumpDust', this.x, this.y, this.facing, 0.8); return; }
    for (const slot of ['skill', 'special', 'special2', 'ultimate']) if (it[slot] && this.startSkill(slot, world)) return;
    if (it.guard && this.form.anims.guard) { this.setState('guard'); this.play('guard', true); return; }
    if (it.charge && this.stats.maxKi > 0) { this.setState('charge'); this.play('charge', true); return; }
    if (this.flying) { this.flyMove(dt, world); return; }
    const mx = it.mx, my = it.my;
    if (mx || my) {
      const len = Math.hypot(mx, my) || 1, sp = this.stats.speed * (world.arena ? 1.5 : 1);   // en el 1 VS 1 todo va más rápido
      this.x += (mx / len) * sp * dt; this.y += (my / len) * sp * 0.6 * dt;     // la profundidad se recorre más despacio
      if (mx) this.facing = mx > 0 ? 1 : -1;
      if (this.state !== 'walk') this.setState('walk'); this.play('walk');
    } else if (this.state !== 'idle') this.toIdle();
  }
  // ---------- Aire ----------
  updateAir(dt, world) {
    const it = this.intent, sp = this.stats.speed;                              // control aéreo
    if (it.jump && world.arena && !this.flying && this.state === 'jump') { this.startFly(world); return; }
    if (it.dash && world.arena && !this.flying && this.state === 'jump' && this.dashCd <= 0 && this.character.dash) { this.startFly(world); this.startDash(); return; }   // SALTO + ESQUIVA = ACOMETIDA: vuela directo hacia el rival
    this.x += it.mx * sp * dt; this.y += it.my * sp * 0.4 * dt; if (it.mx) this.facing = it.mx > 0 ? 1 : -1;
    if (this.state === 'jump' && this.vz < 0 && this.animName !== 'fall' && this.form.anims.fall) this.play('fall', true);   // fase de caída
    if (this.state === 'jump' && it.attack && !this.airAttacked && this.form.anims.jumpAttack) {
      this.airAttacked = true; this.setState('jumpAttack'); this.play('jumpAttack', true); this.hitSet.clear(); DB.Audio.play('swing');
    }
    if (this.state === 'jumpAttack') world.combat.meleeHit(this, this.character.airAttack, this.hitSet);   // un golpe por objetivo y salto
  }
  // ---------- Esquiva (Shift): impulso corto con invulnerabilidad; J durante la esquiva = ataque en carrera ----------
  startDash() {
    const it = this.intent, d = this.character.dash; this.dashDir = it.mx ? Math.sign(it.mx) : this.facing; if (it.mx) this.facing = this.dashDir;
    this.dashMy = it.my; this.dashVz = 0;
    if (this.flying && this.world0) { const foe = this.foeOf(this.world0); if (foe) { if (!it.mx) { this.dashDir = foe.x >= this.x ? 1 : -1; this.facing = this.dashDir; } this.dashVz = Math.max(-700, Math.min(700, (foe.z - this.z) / d.duration)); this.dashMy = 0; } }   // en el aire la esquiva es una ACOMETIDA hacia el rival
    this.setState('dash'); this.play(this.form.anims.dash ? 'dash' : 'walk', true); this.invuln = Math.max(this.invuln, d.invuln); this.dashCd = d.cooldown; this.ghostT = 0; DB.Audio.play('swing'); if (!this.flying && this.z <= 0 && this.world0) this.world0.effects.ground('dashDust', this.x - this.dashDir * 30, this.y, this.dashDir, 0.7);
  }
  updateDash(dt, world) {
    const d = this.character.dash; this.world0 = world; if (this.flying) this.z = Math.max(1, this.z + (this.dashVz || 0) * dt); this.x += this.dashDir * d.speed * (world && world.arena ? (this.flying ? 1.9 : 1.3) : 1) * dt; this.y += (this.dashMy || 0) * d.speed * (world && world.arena ? 0.85 : 0.35) * dt;   // en la arena 3D la esquiva lateral es real
    this.ghostT -= dt; if (this.ghostT <= 0) { this.ghostT = 0.035; this.ghosts.push({ x: this.x, y: this.y, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.22 }); }
    if (this.intent.attack && this.character.runAttack && this.form.anims.runAttack) { this.startRunAttack(); return; }
    if (this.stateTime >= d.duration) this.toIdle();
  }
  /** Cancelaciones: tras el golpe de un ataque se puede cancelar en esquiva, salto o habilidad (mejora la fluidez del combate). */
  tryCancel(world) {
    const it = this.intent, ch = this.character;
    if (world.arena && (it.jump || this.launchBuf > 0) && !this.flying && this.state === 'attack' && !(this.currentAttack && this.currentAttack.launch)) { this.launchBuf = 0; this.launcher(world); return true; }   // combo + SALTO = LANZADOR
    if (it.dash && world.arena && (this.chaseWin > 0 || this.canChase(world)) && this.chase(world)) return true;   // PERSECUCIÓN
    if (it.dash && this.dashCd <= 0 && ch.dash) { this.startDash(); return true; }
    if (it.jump && ch.jump && !this.flying) { this.vz = ch.jump; this.airAttacked = false; this.setState('jump'); this.play('jump', true); DB.Audio.play('jump'); if (this.world0 && this.z <= 0) this.world0.effects.ground('jumpDust', this.x, this.y, this.facing, 0.8); return true; }
    for (const slot of ['skill', 'special', 'special2', 'ultimate']) if (it[slot] && this.startSkill(slot, world)) return true;
    return false;
  }
  /** LANZADOR (1 VS 1): golpe ascendente que manda al rival por los aires; tú despegas detrás de él para seguir el combo en el aire. */
  launcher(world) {
    const atks = this.character.attacks, a = atks[Math.min(atks.length - 1, 2)];
    this.currentAttack = Object.assign({}, a, { damage: a.damage * 1.1, launch: 760, knockdown: false, stun: 0.9, knockback: 60, lunge: 90, hitFrame: 0, hitstop: 0.1, shake: 5, kiGain: 4 });
    this.comboStep = atks.length - 1; this.setState('attack'); this.play(a.anim, true); this.attackHitDone = false; this.attackQueued = false; this.kbx = this.facing * 90; this.launchFollow = 0.35;
    world.effects.popup && world.effects.popup(this.x, this.y - this.stats.hurtH - this.z - 10, '¡LANZADOR!', '#ffd23c', 20); DB.Audio.play('heavy');
  }
  /** PERSECUCIÓN (1 VS 1): te teletransportas junto al rival que acabas de mandar lejos y sigues golpeando (10 Ki). */
  /** ¿Se puede perseguir ahora? El rival ha salido despedido (derribo normal o golpeado en el aire) y está lejos. */
  canChase(world) {
    const t = this.foeOf(world); if (!t || !t.alive || t.ringOut || t.hardKD || t.invuln > 0) return false;
    const away = (t.state === 'knockdown' && (t.z > 4 || t.vz > 0)) || (t.state === 'hurt' && (t.z > 12 || Math.abs(t.kbx || 0) > 300));
    if (!away || Math.hypot(t.x - this.x, t.y - this.y, (t.z - this.z) * 0.8) < 150) return false; this.chaseTgt = t; return true;
  }
  chase(world) {
    const t = this.chaseTgt; if (!t || !t.alive || t.ringOut || t.hardKD) return false;
    const nC = this.chaseN = (this.chaseN || 0) + 1, cost = 5; if (this.ki < cost) { this.chaseN--; return false; }   // 5 Ki, como el dash de persecución de Ultimate Survivor: lo limita el tope de golpes en el aire
    this.ki -= cost; this.rushHitT = 1.1; this.chaseT = 0; this.chaseWin = 0; this.rushTgt = t; this.rushT = 0; if (t.z > 30 && !this.flying) this.startFly(world);
    this.setState('rush'); this.play(this.form.anims.dash ? 'dash' : 'idle', true); this.invuln = Math.max(this.invuln, 0.2); world.effects.shockwave(this.x, this.y - this.z - 50, 60, this.auraColor || '220,235,255'); world.effects.popup && world.effects.popup(this.x, this.y - this.stats.hurtH - this.z - 10, (nC > 1 ? `¡PERSECUCIÓN x${nC}!` : '¡PERSECUCIÓN!'), '#9fe0ff', 18); DB.Audio.play('teleport'); return true;
  }
  /** PERSECUCIÓN visible: vuela a toda velocidad hasta el rival (sin teletransporte), dejando estela; al llegar queda listo para seguir el combo. */
  updateRush(dt, world) {
    const t = this.rushTgt; this.rushT += dt; if (!t || !t.alive || this.rushT > 0.6) { this.toIdle(); return; }
    const side = t.x >= this.x ? 1 : -1, tx = t.x - side * 72, tz = t.z, dx = tx - this.x, dz = tz - this.z, dy = t.y - this.y, d = Math.hypot(dx, dz), sp = 1500 * dt;
    this.facing = side; if (d <= sp) { this.x = tx; this.z = Math.max(0, tz); this.y = t.y; if (this.z <= 0) this.flying = false; this.toIdle();
      if (!t.hardKD && (t.state === 'knockdown' || t.state === 'hurt')) { t.kbx *= 0.15; if (t.z > 4) { t.vz = Math.max(t.vz, 280); t.hitstun = Math.max(t.hitstun || 0, t.stateTime + 0.45); } world.hitStop = Math.max(world.hitStop, 0.05); }   // al alcanzarlo queda «colgado» un instante: sigue el combo
      return; }
    this.x += dx / d * sp; this.z = Math.max(0, this.z + dz / d * sp); this.y += Math.max(-sp, Math.min(sp, dy));
    this.ghostT = (this.ghostT || 0) - dt; if (this.ghostT <= 0) { this.ghostT = 0.03; this.ghosts.push({ x: this.x, y: this.y, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.18 }); }
  }
  /** Rebote contra el suelo: cráter, polvo, onda y temblor. */
  bounceFx() { const w = this.world0; if (!w) return; w.effects.shockwave(this.x, this.y - 10, 150, '255,230,190'); w.effects.ground('landDust', this.x, this.y, 1, 1.2); w.effects.ground('landDust', this.x, this.y, -1, 1.2); w.cameraShake(9); w.hitStop = Math.max(w.hitStop, 0.08);
    if (w.arena) { w.arena.addCrater && w.arena.addCrater(this.x, this.y, 34); w.arena.punch = Math.max(w.arena.punch || 0, 0.12); } w.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 30, '¡REBOTE!', '#ff9a3c', 24); DB.Audio.play('bigBoom'); }
  /** GOLPE FUERTE (tecla H): carga breve y golpe que empuja al rival muy lejos (contra la barrera de la arena le hace daño extra). */
  heavyAttack(world) {
    if ((this.heavyCd || 0) > 0) return false; const atks = this.character.attacks, last = atks[atks.length - 1]; this.heavyCd = 0.9;
    const dv = world.arena && !this.flying && this.z < 20 ? Math.sign(this.intent.my || 0) : 0;   // GOLPE FUERTE CON DIRECCIÓN (1 VS 1): ↑ + H = IMPULSO (lo manda hacia arriba y le sigues) · ↓ + H = REBOTE (lo estampa y rebota en el suelo)
    if (dv < 0) { this.currentAttack = Object.assign({}, last, { damage: last.damage * 1.3, knockback: 40, knockdown: false, launch: 1000, stun: 1.1, lunge: 110, hitstop: 0.15, shake: 8, kiGain: 6, upper: true }); this.launchFollow = 0.4; world.effects.popup(this.x, this.y - this.stats.hurtH - this.z - 10, '¡IMPULSO!', '#ffd23c', 20); }
    else if (dv > 0) { this.currentAttack = Object.assign({}, last, { damage: last.damage * 1.4, knockback: 70, knockdown: false, launch: 720, stun: 1.0, lunge: 120, hitstop: 0.18, shake: 12, kiGain: 6, bounce: true }); world.effects.popup(this.x, this.y - this.stats.hurtH - this.z - 10, '¡REBOTE!', '#ff9a3c', 20); }
    else this.currentAttack = Object.assign({}, last, { damage: last.damage * 1.6, knockback: world.arena ? 1100 : 1300, knockdown: true, launch: world.arena ? 430 : 240, stun: 0.75, lunge: 150, hitstop: 0.17, shake: 11, kiGain: 6, heavy: true });
    this.comboStep = atks.length - 1; this.setState('attack'); this.play(last.anim, true); this.attackHitDone = false; this.attackQueued = false; this.kbx = this.facing * 120;
    world.effects.shockwave(this.x + this.facing * 30, this.y - this.z - 70, 40, '255,200,120'); DB.Audio.play('swing'); return true;
  }
  // ---------- Ataque en carrera (patada en picado / ataque rodante) ----------
  startRunAttack() { const a = this.character.runAttack; this.setState('runAttack'); this.play(a.anim, true); this.hitSet.clear(); this.rehitT = a.rehit; DB.Audio.play('swing'); }
  updateRunAttack(dt, world) {
    const a = this.character.runAttack; this.x += this.facing * a.speed * dt;
    this.rehitT -= dt; if (this.rehitT <= 0) { this.rehitT = a.rehit; if (a.rehit < 1) this.hitSet.clear(); }
    world.combat.meleeHit(this, a, this.hitSet);
    if (this.stateTime >= a.duration) { this.kbx = this.facing * 120; this.toIdle(); }
  }
  // ---------- Ataque cuerpo a cuerpo (cadena de combo) ----------
  /** 1 VS 1: la tecla de TELETRANSPORTE también sirve de ESCAPATORIA mientras te están pegando (en el aire o en el suelo):
      te saca del combo y apareces a la espalda del rival, pero cuesta un 50 % más de Ki. */
  escapeBlink(world) {
    if (this.cineBy) return false;   // apresado en una cinemática: no se escapa
    const it = this.intent; for (const slot of ['dash', 'skill', 'special', 'special2', 'ultimate']) { if (!it[slot]) continue; const sk = slot === 'dash' ? { cost: 20 } : this.skillFor(slot); if (!sk || (slot !== 'dash' && sk.type !== 'blink')) continue;   // ESCAPE: ESQUIVA (30 Ki, como en Ultimate Survivor) o su técnica de teletransporte
      if (slot === 'dash' && !(this.comboTaken >= 2)) continue;
      const cost = Math.round(sk.cost * 1.5 * (this.pas.costMul || 1) * (this.sparkT > 0 ? 0.5 : 1)); if (this.ki < cost) { if (slot !== 'dash') world.notify('KI INSUFICIENTE', this); return false; }
      const foe = this.foeOf(world); if (!foe) return false; this.ki -= cost; this.hitstun = 0; this.kbx = 0; this.blownT = 0; this.comboTaken = 0;
      const side = foe.x >= this.x ? 1 : -1, ox = this.x, tc = this.auraColor || '220,235,255'; this.ghosts.push({ x: ox, y: this.y, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.25 }); world.effects.teleport(ox, this.y - this.z, tc);
      this.x = foe.x + side * 90; this.y = foe.y; this.facing = -side; world.arena.constrain(this); this.invuln = 0.35; this.toIdle(); world.effects.teleport(this.x, this.y - this.z, tc); DB.Audio.play('teleport');
      world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 14, '¡ESCAPE!', '#bff0ff', 24); return true; }
    return false;
  }
  /** CONTRAATAQUE (1 VS 1): desaparece y aparece a la espalda del rival mirándolo; el siguiente golpe pega un 50 % más.
      auto = true: lo lanza solo (guardia perfecta) con el golpe más fuerte de su combo. */
  counterBehind(world, foe, auto) {
    if (!foe || !foe.alive) return; const side = foe.x >= this.x ? 1 : -1, ox = this.x, oy = this.y, tc = this.auraColor || '220,235,255';
    this.ghosts.push({ x: ox, y: oy, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.25 }); world.effects.teleport(ox, oy - this.z, tc);
    this.x = foe.x + side * 70; this.y = foe.y; this.z = foe.z || 0; this.facing = -side; if (world.arena) world.arena.constrain(this); if (Math.abs(this.x - foe.x) < 30) this.x = foe.x - side * 70;
    world.effects.teleport(this.x, this.y - this.z, tc); DB.Audio.play('teleport'); this.ctrT = 0; this.ctrBoost = 0.9; this.invuln = Math.max(this.invuln, 0.15);
    if (auto) { const atks = this.character.attacks, k = Math.max(0, atks.length - 1); this.startAttack(k, true); }
  }
  startAttack(step, fromCounter) {
    const atk = this.character.attacks[step]; if (!atk) return;
    if (!fromCounter && step === 0 && this.ctrT > 0 && this.world0 && this.world0.arena) { const foe = this.ctrFoe && this.ctrFoe.alive ? this.ctrFoe : (this.foeOf(this.world0)); return this.counterBehind(this.world0, foe, false) || this.startAttack(0, true); }
    this.currentAttack = atk; this.comboStep = step; this.setState('attack'); this.play(atk.anim, true);
    this.attackHitDone = false; this.attackQueued = false; this.kbx = this.facing * (atk.lunge || 0); DB.Audio.play('swing');
  }
  /** RÁFAGA (1 VS 1): si el último golpe de la cadena conecta y vuelves a pulsar GOLPE, sueltas una lluvia de golpes rápidos pegado al
      rival (te mueves con él) y un remate que lo lanza; tras él puedes ir a por él con la PERSECUCIÓN y seguir. */
  startFlurry(world) {
    const foe = this.foeOf(world); if (!foe || !foe.alive || foe.ringOut || foe.invuln > 0 || foe.hardKD || foe.state === 'dying') return false;
    if (Math.hypot(foe.x - this.x, foe.y - this.y) > 300 || Math.abs(foe.z - this.z) > 160) return false;
    if (foe.state === 'knockdown') { foe.setState('hurt'); foe.hitstun = 0.5; foe.vz = Math.max(foe.vz, foe.z > 4 ? 240 : 0); }   // lo «atrapa» antes de que caiga
    const a0 = this.character.attacks[0], aL = this.character.attacks[this.character.attacks.length - 1];
    this.flurryTgt = foe; this.setState('attack'); this.attackHitDone = true; this.attackQueued = false;
    this.currentAttack = { flurry: 6, ft: 0, anim: a0.anim, hit: Object.assign({}, a0, { damage: a0.damage * 0.42, knockback: 20, stun: 0.42, launch: 0, knockdown: false, hitstop: 0.02, shake: 2, kiGain: 1, hitbox: { ox: -10, w: 150 } }),
      end: Object.assign({}, aL, { damage: aL.damage * 1.5, knockback: 520, stun: 0.9, launch: 760, knockdown: false, hitstop: 0.12, shake: 9, kiGain: 5, hitbox: { ox: -10, w: 160 } }) };
    world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 10, '¡RÁFAGA!', '#ffd23c', 18); DB.Audio.play('swing'); this.updateFlurry(0, world); return true;
  }
  updateFlurry(dt, world) {
    const a = this.currentAttack, foe = this.flurryTgt; if (a.done && this.intent.dash && world.arena && (this.chaseWin > 0 || this.canChase(world)) && this.chase(world)) return;   // tras el remate: PERSECUCIÓN
    if (!a.done && foe && foe.alive) { const sd = foe.x >= this.x ? 1 : -1, kk = Math.min(1, dt * 22); this.x += (foe.x - sd * 70 - this.x) * kk; this.y += (foe.y - this.y) * kk; }   // se pega a él deslizándose (sin saltos de posición)
    a.ft -= dt; if (a.ft > 0) return;
    if (a.done || !foe || !foe.alive || foe.ringOut || foe.state === 'guard' || foe.state === 'dying' || (foe.invuln > 0 && !a.done)) { this.flurryTgt = null; this.toIdle(); return; }
    const side = foe.x >= this.x ? 1 : -1; this.facing = side; if (Math.abs(foe.x - side * 70 - this.x) > 140) { this.x = foe.x - side * 90; this.y = foe.y; }   // si se ha despegado mucho, lo alcanza
    if (foe.z > 20) { this.z = foe.z; this.flying = true; this.vz = 0; } else if (!this.flying) this.z = 0;
    const atks = this.character.attacks, n = atks.length - (atks.length > 2 ? 1 : 0);
    if (a.flurry > 0) {   // golpe de la ráfaga: recorre TODOS los golpes de su cadena (no dos) entrando ya en el fotograma de impacto, y el ritmo se acelera
      const k = 6 - a.flurry, at = atks[k % n], A = this.form.anims[at.anim]; a.flurry--; a.ft = 0.088 - k * 0.006; this.play(at.anim, true);
      if (A && A.frames) { const hf = A.hit != null ? A.hit : at.hitFrame || 0; this.anim.frame = Math.max(0, Math.min(A.frames.length - 1, hf - 1)); this.anim.speed = 2.4; }
      if (k % 2 === 0) this.ghosts.push({ x: this.x, y: this.y, z: this.z, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.12 });
      world.combat.meleeHit(this, a.hit); if (foe.state === 'hurt') { foe.hitstun = Math.max(foe.hitstun, foe.stateTime + 0.35); foe.kbx = side * 60; }
      world.cameraShake(1.5 + k * 0.4); }
    else { a.done = true; a.ft = 0.32; const e = a.end; this.play(e.anim, true); const keep = this.currentAttack; this.currentAttack = Object.assign({}, e); world.combat.meleeHit(this, e); this.currentAttack = keep; this.chaseTgt = foe; this.chaseWin = 1.0;
      world.cameraShake(8); if (world.arena) world.arena.punch = Math.max(world.arena.punch || 0, 0.12); world.effects.hitSpark(foe.x, foe.y - foe.z - foe.stats.hurtH * 0.55, 70, this.auraColor || '255,230,170', side); }
  }
  updateAttack(dt, world) {
    const atk = this.currentAttack; if (atk.flurry != null) { this.updateFlurry(dt, world); return; }
    if (this.intent.attack) this.attackQueued = true;                           // buffer de entrada para encadenar
    if (this.intent.jump) this.launchBuf = 0.3; else if (this.launchBuf > 0) this.launchBuf -= dt;
    const hf = atk.hitFrame === 0 || !this.anim.def || this.anim.def.hit == null ? atk.hitFrame : this.anim.def.hit;   // las animaciones importadas traen su propio fotograma de golpe
    if (!this.attackHitDone && this.anim.frame >= hf) { this.attackHitDone = true; world.combat.meleeHit(this, atk); }
    if (this.intent.heavy) this.heavyBuf = 0.25; else if (this.heavyBuf > 0) this.heavyBuf -= dt;   // J J + H: remate fuerte que cancela el combo
    if (this.attackHitDone && this.heavyBuf > 0 && !atk.heavy && world.arena && this.heavyAttack(world)) { this.heavyBuf = 0; return; }
    if (this.attackHitDone && this.tryCancel(world)) return;
    if (this.attackQueued && this.attackHitDone && world.arena && !this.character.attacks[this.comboStep + 1] && !atk.heavy && !atk.upper && !atk.bounce && !(atk.launch >= 700) && this.connected === atk && this.anim.frame > (this.anim.def && this.anim.def.hit || 0) && this.startFlurry(world)) return;   // RÁFAGA enlazada: en cuanto el último golpe conecta (sin esperar a que acabe su animación)
    if (this.anim.done) {
      if (this.attackQueued && this.character.attacks[this.comboStep + 1]) this.startAttack(this.comboStep + 1);
      else if (this.attackQueued && world.arena && !atk.heavy && !atk.upper && !atk.bounce && !(atk.launch >= 700) && this.connected === atk && this.startFlurry(world)) { /* RÁFAGA */ }
      else this.toIdle();
    }
  }
  // ---------- Habilidades de Ki: línea de tiempo definida en DB.Skills ----------
  startSkill(slot, world) {
    this.cineArmor = !!this.evCast; this.evCast = false;   // HISTORIA: la técnica que lanza un suceso no se corta (el guion manda)
    const sk = this.skillFor(slot); if (!sk) return false;
    if (!this.skillAvailable(sk)) { world.notify('NO DISPONIBLE EN ESTA FORMA', this); return false; }
    const costK = (this.pas.costMul || 1) * (this.sparkT > 0 ? 0.5 : 1) * (slot === 'ultimate' && this.cap && this.cap.ultCost ? 1 - this.cap.ultCost : 1);   // + cápsula TÉCNICA SECRETA
    if (this.ki < Math.round(sk.cost * costK)) { world.notify('KI INSUFICIENTE', this); return false; }
    this.ki -= Math.round(sk.cost * costK); this._ultIF = false; this.ultK0 = slot === 'ultimate' && world.arena ? world.time : -99; this.ultCast = slot === 'ultimate' || !!sk.ult;   // 1 VS 1: el definitivo (arriesgado: se puede cortar) pega más fuerte
    this.currentSkill = sk; this.castIdx = -1; this.cine = null; if (world.arena && DB.CutIn) DB.CutIn.start(world, this, sk);
    this.aim = null; if (world.arena) { const foe = this.foeOf(world); if (foe && foe.alive && !foe.ringOut) { this.facing = foe.x >= this.x ? 1 : -1; this.aim = { x: foe.x, y: foe.y, z: foe.z + foe.stats.hurtH * 0.5 }; } }   /* 1 VS 1: la técnica apunta a donde está el rival AL PULSAR (se puede esquivar moviéndose) */ if (sk.invuln && sk.type !== 'cine') this.invuln = Math.max(this.invuln, world.arena && sk.type !== 'blink' ? Math.min(sk.invuln, 0.5) : sk.invuln);   /* 1 VS 1: ninguna técnica es imparable (como mucho medio segundo de armadura al arrancar; el teletransporte sí esquiva) */   /* (los definitivos 'q' solo son invulnerables cuando ya han salido: se pueden cortar mientras cargan) */
    this.setState('cast'); this.updateCast(0, world); return true;
  }
  updateCast(dt, world) {
    const sk = this.currentSkill, tl = sk.timeline;
    if (sk.type === 'cine') { if (!this.cine) this.cineStart(world); else this.updateCine(dt, world); return; }   // definitivo cinemático (Cine.js)
    if (world.arena && sk.type === 'projectile' && this.intent.dash && this.dashCd <= 0 && this.character.dash && this.castIdx >= tl.findIndex(e => e.fire) && tl.some(e => e.fire)) {   // CANCELACIÓN Z: tras soltar la bola de Ki, ESQUIVA la corta (15 Ki) para seguir atacando
      if (this.ki >= 15) { this.ki -= 15; this.toIdle(); this.startDash(); world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 14, '¡CANCELACIÓN Z!', '#bff0ff', 18); world.effects.shockwave(this.x, this.y - this.z - 50, 50, this.auraColor || '220,235,255'); return; } }
    if (sk.slide && this.stateTime >= sk.slide.from && this.stateTime <= sk.slide.to) this.x += this.facing * sk.slide.speed * dt;      // técnicas que avanzan (patada cometa, torbellino)
    while (this.castIdx + 1 < tl.length && tl[this.castIdx + 1].t <= this.stateTime) {
      const e = tl[++this.castIdx];
      if (e.anim) this.play(e.anim, true);
      if (e.sfx) DB.Audio.play(e.sfx);
      if (e.start) world.skillStart(this, this.currentSkill);
      if (e.blink) world.blink(this, this.currentSkill);
      if (e.fire) world.skillFire(this, this.currentSkill);
      if (e.zfx || e.pfx) this.skillZfx(e, world);
      if (e.strike) this.strikeFoe(world, sk, e.strike);
      if (e.dome) world.effects.dome(this.x, this.y, e.dome[0], sk.flash || this.auraColor, e.dome[1]);   // cúpula de energía alrededor (Estallido Final...)   // golpe que cae SOBRE el rival (rayo, hielo, pilares...): ver strikeFoe
      if (e.end) { if (sk.type === 'melee' && sk.aoe) world.combat.aoe(this, this.x + this.facing * 90, sk.aoe); this.toIdle(); return; }   // remate en área (Guadaña divina, etc.)
    }
  }
  /** GOLPE A DISTANCIA sobre el rival más cercano de delante (sk.strike = { range, fx: [fotogramas del set de su forma], fd, sc, oy, aoe }):
      el efecto aparece donde está y el área daña a quien siga dentro. q = 'last' en el remate (más daño y derriba). */
  strikeFoe(world, sk, q) { const S = sk.strike; if (!S) return; let f = world.nearestEnemy(this, S.range || 700); if (f && Math.sign(f.x - this.x) !== this.facing && Math.abs(f.x - this.x) > Math.max(60, (S.range || 700) * 0.5)) f = null; if (f && f.x !== this.x) this.facing = Math.sign(f.x - this.x);
    const x = f ? f.x : this.x + this.facing * Math.min(S.range || 700, 320), y = f ? f.y : this.y, last = q === 'last';
    if (S.fx) world.effects.spriteFx(this.form.spriteSet, S.fx, x, y - (S.oy || 0), { fd: S.fd || 0.07, face: this.facing });
    world.combat.aoe(this, x, Object.assign({}, S.aoe, last && S.last ? S.last : {}), !last, y); if (world.arena && world.arena.blast && last) world.arena.blast(x, y, (S.aoe.radius || 120) * 1.6, 2, sk.flash); }
  /** Efecto en sprite de una técnica (Z Legends 3, DB.ZFX): at 'foe' = sobre el rival más cercano de delante (si no, delante), si no delante del luchador.
      e = { zfx: clave, at, ox: adelante, oy: altura, sc: tamaño }. Sin tope de cantidad: son parte de la propia técnica. */
  skillZfx(e, world) {
    let x = this.x + this.facing * (e.ox || 70), y = this.y; if (e.at === 'foe') { const f = world.nearestEnemy(this, 650); if (f && Math.sign(f.x - this.x) === this.facing) { x = f.x; y = f.y; } else x = this.x + this.facing * 260; }
    if (e.pfx) { world.effects.pfx(e.pfx, x, y - (e.oy || 0) - (e.at === 'foe' ? 0 : this.z), this.facing, e.sc || 3); return; }
    world.effects.ground((e.byForm && e.byForm[this.formId]) || e.zfx, x, y - (e.oy || 0) - (e.at === 'foe' ? 0 : this.z), this.facing, e.sc || 1);
  }
  // ---------- Carga de Ki ----------
  /** BLOQUEO + ATAQUE = ROMPEGUARDIA: golpe pesado que atraviesa la defensa y derriba (cuesta 12 de Ki). */
  guardBreak(world) {
    const atks = this.character.attacks, last = atks[atks.length - 1]; if (!last || this.ki < 12) return false;
    this.ki -= 12; this.currentAttack = Object.assign({}, last, { damage: last.damage * 1.35, unblockable: true, knockdown: true, knockback: 460, lunge: 230, hitstop: 0.12, shake: 6, kiGain: 0 });
    this.comboStep = atks.length - 1; this.setState('attack'); this.play(last.anim, true); this.attackHitDone = false; this.attackQueued = false; this.kbx = this.facing * 230;
    this.ghosts.push({ x: this.x, y: this.y, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.22 });
    world.effects.text && world.effects.text(this.x, this.y - 150, 'ROMPEGUARDIA', '#ffb347'); DB.Audio.play('swing'); return true;
  }
  /** AGARRE (1 VS 1): BLOQUEO + ATAQUE pegado al rival. No se puede bloquear; se escapa pulsando BLOQUEO + ATAQUE a tiempo. Lanza hacia delante (o hacia atrás si mantienes atrás). */
  tryGrab(world) {
    if (!world.arena) return false; const foe = this.foeOf(world);
    if (!foe || !foe.alive || foe.ringOut || foe.invuln > 0 || foe.grabbedBy || ['knockdown', 'dying', 'transform', 'grab'].includes(foe.state) || Math.abs(foe.x - this.x) > 105 || Math.abs(foe.y - this.y) > 40 || Math.abs(foe.z - this.z) > 60) return false;
    this.facing = foe.x >= this.x ? 1 : -1; this.setState('grab'); this.grabT = 0; this.grabVictim = foe; this.invuln = Math.max(this.invuln, 0.55); const atks = this.character.attacks; this.play(atks[Math.min(1, atks.length - 1)].anim, true);
    foe.grabbedBy = this; foe.setState('hurt'); foe.hitstun = 9; foe.play('hurt', true); if (foe.ai) foe.ai.techT = world.practice && world.practice.dummy !== 'cpu' ? null : Math.random() < [0.12, 0.3, 0.5][world.diff == null ? 1 : world.diff] ? 0.1 + Math.random() * 0.15 : null;
    world.effects.impact(foe.x, foe.y - foe.z - 60, 1); world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 14, '¡AGARRE!', '#ffd23c', 22); DB.Audio.play('heavy'); return true;
  }
  updateGrab(dt, world) {
    const g0 = this.grabT; this.grabT += dt; const v = this.grabVictim; if (!v || v.grabbedBy !== this) { this.toIdle(); return; }
    for (const tk of [0.17, 0.34]) if (g0 < tk && this.grabT >= tk) {   // rodillazos mientras lo tiene agarrado
      const a0 = this.character.attacks[0], dmg = Math.max(1, Math.round(a0.damage * 0.6 * this.stats.strength / (v.stats.defense || 1))), hy = v.y - v.z - v.stats.hurtH * 0.55;
      v.hp = Math.max(1, v.hp - dmg); v.flash = 0.08; v.comboTaken = (v.comboTaken || 0) + 1; v.comboDmg = (v.comboDmg || 0) + dmg; this.play(this.character.attacks[tk < 0.3 ? 0 : Math.min(1, this.character.attacks.length - 1)].anim, true);
      world.effects.impact(v.x - this.facing * 8, hy, 2); world.effects.burst(v.x, hy, 40, '255,255,255'); world.effects.popup(v.x, hy - 50, String(dmg), '#ffffff', 22); world.cameraShake(4); world.hitStop = Math.max(world.hitStop, 0.06); DB.Audio.play('hit'); if (world.arena) world.arena.punch = Math.max(world.arena.punch || 0, 0.04); }
    if (this.grabT >= 0.5) {   // ¡LANZAMIENTO!
      const back = this.intent.mx && Math.sign(this.intent.mx) !== this.facing, dir = back ? -this.facing : this.facing, atks = this.character.attacks, last = atks[atks.length - 1];
      v.grabbedBy = null; v.invuln = 0; v.hitstun = 0; v.setState('idle'); if (back) { this.facing = dir; this.play(last.anim, true); } else this.play(last.anim, true);
      const r = v.takeHit({ damage: last.damage * 2.2 * this.stats.strength * world.combat.dm(this), dir, knockback: 1150, knockdown: true, launch: 330, unblockable: true, heavy: true, hard: true, src: this, nododge: true });
      if (r) world.combat.onHit(this, v, 10, 0.15, 4, last.damage * 2.2, r); world.effects.shockwave(v.x, v.y - v.z - 50, 160, '255,230,170'); world.effects.kiBoom(v.x, v.y - v.z - 60, 40, this.auraColor || '255,220,150'); world.slowT = 0.22; if (world.arena) world.arena.punch = 0.16; world.effects.popup(v.x, v.y - v.z - v.stats.hurtH - 14, '¡LANZAMIENTO!', '#ffb347', 22);
      this.setState('attack'); this.currentAttack = Object.assign({}, last, { damage: 0 }); this.attackHitDone = true; this.attackQueued = false; return;
    }
  }
  /** ESTALLIDO (1 VS 1): BLOQUEO + CARGAR mientras te están golpeando. Rompe el combo con una onda que aparta al rival. 50 Ki, una vez cada 20 s. */
  burst(world) {
    if (this.cineBy) return false;
    if (this.ki < 50 || (this.burstCd || 0) > 0 || this.grabbedBy) return false; this.ki -= 50; this.burstCd = 20; this.comboTaken = 0;
    this.flying = this.z > 20; this.vz = 0; this.setState('cast'); this.currentSkill = { type: 'buff', timeline: [{ t: 0.4, end: true }] }; this.castIdx = -1; this.play(this.form.anims.charge ? 'charge' : 'idle', true); this.invuln = 0.7;
    world.combat.aoe(this, this.x, { damage: 8, radius: 230, depth: 120, knockback: 520, stun: 0.6, hitstop: 0.08, shake: 6 }, true); world.effects.shockwave(this.x, this.y - this.z - 60, 220, this.auraColor || '255,240,200'); world.effects.flash(0.4);
    world.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 14, '¡ESTALLIDO!', '#ffffff', 24); DB.Audio.play('bigBoom'); return true;
  }
  /** CARGAR KI + ATAQUE = EXPLOSIÓN DE KI: onda alrededor que aparta a todos los enemigos cercanos (cuesta 20 de Ki). */
  kiBurst(world) {
    if (this.ki < 20) return false; this.ki -= 20; this.setState('cast'); this.currentSkill = { type: 'buff', timeline: [{ t: 0.35, end: true }] }; this.castIdx = -1; this.play(this.form.anims.blast ? 'blast' : 'charge', true);
    world.combat.aoe(this, this.x, { damage: 16, radius: 170, depth: 70, knockback: 380, stun: 0.5, hitstop: 0.06, shake: 4 }, true); this.invuln = Math.max(this.invuln, 0.3); return true;
  }
  /** MODO SPARKING (como en Budokai Tenkaichi): con el Ki lleno, seguir cargando desata 9 s de poder: +15% de fuerza, +12% de velocidad, técnicas a mitad de Ki, superarmadura ligera y aura dorada. */
  startSparking(world) {
    this.sparkT = 9; this.sparkHold = 0; this.sparkCd = 6; this.recalc(); this.invuln = Math.max(this.invuln, 0.4); this.toIdle();
    const y = this.y - this.z - this.stats.hurtH * 0.5; world.effects.shockwave(this.x, y, 220, '255,220,90'); world.effects.shockwave(this.x, y, 140, '255,255,255'); world.effects.flash(0.3, '255,240,190'); world.cameraShake(8);
    if (world.effects.kiBoom) world.effects.kiBoom(this.x, y, 50, '255,215,80'); world.effects.popup(this.x, y - this.stats.hurtH * 0.7, '¡SPARKING!', '#ffd23c', 30); DB.Audio.play('transform'); if (world.arena) world.arena.punch = Math.max(world.arena.punch || 0, 0.12);
  }
  updateCharge(dt, world) {
    if (this.intent.attack && this.kiBurst(world)) return;
    if (!this.intent.charge) { this.toIdle(); return; }                    // solo termina al soltar la tecla (aunque el Ki esté lleno, por estética)
    this.ki = Math.min(this.stats.maxKi, this.ki + 35 * dt);
    if (this.ki >= this.stats.maxKi - 0.5 && !(this.sparkT > 0) && !(this.sparkCd > 0)) { this.sparkHold = (this.sparkHold || 0) + dt; if (this.sparkHold > 0.7) { this.startSparking(world); return; } } else this.sparkHold = 0;   // seguir cargando con el Ki lleno = ¡SPARKING!
    if (this.sfxT <= 0) { this.sfxT = 0.28; DB.Audio.play('charge'); }
    const ca = this.form.anims.chargeAura || (this.form.aura && this.form.aura.color); if (ca) { this.auraT = 0.3; this.auraColor = ca; }   // aura del motor mientras carga (color de la forma)
    if (Math.random() < 0.5) world.effects.energy(this.x, this.y, 70, 150, ca ? `rgb(${ca})` : (this.formId === 'base' ? '#9fd0ff' : '#ffe27a'));
  }
  // ---------- Transformación ----------
  /** ¿Puede volver a la forma base? (Kefla, Gogeta y Gohan Bestia no tienen forma base jugable) */
  get canRevert() { return this.formId !== 'base' && !!this.character.forms.base && !this.character.lockForm; }
  /** Baja a la forma anterior de la cadena (la que lleva a la actual); si no hay, a la base. */
  revertStep(world) { const F = this.character.forms; let prev = null; for (const k in F) if (F[k].next === this.formId || (this.character.finalChoice && this.character.finalChoice.includes(this.formId) && F[k].next && this.character.finalChoice.includes(F[k].next))) { prev = k; break; }
    if (!prev || prev === this.formId) { this.revertForm(world, 'SIN KI: VUELVES A LA FORMA BASE'); return; } this.setForm(prev); world.effects.flash(0.4); world.effects.shockwave(this.x, this.y, 120, '200,220,255'); world.notify('SIN KI: BAJAS A ' + (F[prev].name || '').replace(this.character.name + ' ', ''), this); if (this.state !== 'dying') this.toIdle(); this.ki = Math.max(this.ki, 4); }
  revertForm(world, msg) { const F = this.character.forms; this.setForm(F.base ? 'base' : this.character.defaultForm); world.effects.flash(0.5); world.effects.shockwave(this.x, this.y, 120, '200,220,255'); if (msg) world.notify(msg, this); if (this.state !== 'dying') this.toIdle(); }
  tryTransform(world) {
    const next = this.form.next;
    if (!next) {
      if (this.canRevert) { this.revertForm(world); return true; }   // lockForm: personajes sin forma base jugable (Gohan Bestia)
      world.notify('SIN TRANSFORMACIONES', this); return false;
    }
    const target = this.character.forms[next], cost = target.cost || 0;
    if (this.ki < cost) { world.notify(`KI INSUFICIENTE (${cost})`, this); return false; }
    this.ki -= cost; this.pendingForm = next; this.setState('transform'); const tin = target.anims.transformIn; if (tin) { this.animName = 'transform'; this.anim.play(tin.set || target.spriteSet, tin, true); } else this.play('transform', true); this.invuln = 99; this.tFlashed = false;   // transformIn: la animación vive en la forma de destino (útil cuando hay varias formas finales posibles)
    world.cameraShake(2); DB.Audio.play('transformStart'); return true;
  }
  /** Entrada animada de personajes con 'intro' (p.ej. Kefla: fusión + transformación, Gohan Bestia). Reutiliza la transformación sin coste de Ki. */
  startIntro(world) {
    const it = this.character.intro; if (!it) return; this.pendingForm = it.to; this.introing = true; this.setState('transform'); this.play(it.anim || 'intro', true); this.invuln = 99; this.tFlashed = false;
    world.cameraShake(1); DB.Audio.play('transformStart');
  }
  updateTransform(dt, world) {
    const target = this.character.forms[this.pendingForm], seq = target.sequence || {}, k = Math.min(1, this.stateTime / 1.2);
    this.auraT = 0.5; this.auraColor = (target.aura && target.aura.color) || '255,215,60'; this.auraK = k;
    if (Math.random() < 0.8) world.effects.energy(this.x, this.y, 90, 160, `rgb(${this.auraColor})`);
    if (this.stateTime > 0.2) world.cameraShake(1.2 + 2 * k);
    if (!this.tFlashed && this.anim.frame >= ((this.introing ? seq.introFlash : seq.flashFrame) || 0)) {            // cambio de pelo: destello y onda expansiva
      this.tFlashed = true; if (DB.Fighter.boltsOf(this.character.forms[this.pendingForm])) world.effects.pfx('thunder', this.x, this.y, 1, 2.6); world.effects.flash(0.95); world.effects.shockwave(this.x, this.y, 260, '255,235,140'); world.cameraShake(6); world.hitStop = Math.max(world.hitStop, 0.08); DB.Audio.play('transformBoom'); if (world.arena && DB.CutIn) DB.CutIn.tf(world, this, this.pendingForm);
    }
    if (this.anim.done) {                                                        // fin de la secuencia: nuevo set de sprites y stats, y aura final de la nueva forma
      this.setForm(this.pendingForm); this.pendingForm = null; this.introing = false; this.invuln = 1; this.auraT = 3; this.auraK = 1;
      this.setState('powerup'); this.play('charge', true);
    }
  }
  updatePowerup(dt, world) {
    this.auraT = 0.5; if (Math.random() < 0.7) world.effects.energy(this.x, this.y, 90, 160, `rgb(${this.auraColor})`);
    if (this.stateTime >= 0.5) { this.invuln = 0.4; this.auraT = 3; this.toIdle(); }
  }
  // ---------- Daño: devuelve false (ignorado), true (impacto) o 'blocked' ----------
  takeHit(h) {
    this.sinceHit = 0;
    if (this.storyDoom && this.alive && (h.src || h.src2) === this.storyDoom) {   // HISTORIA: golpe final de un suceso (la Genkidama…): no se esquiva ni se aguanta
      this.storyDoom = null; this.invuln = 0; this.hp = 0; this.alive = false; this.kbx = (h.dir || 1) * 520; this.vz = 380; this.z = Math.max(this.z, 4); this.facing = -(h.dir || 1); this.setState('dying'); this.play(this.form.anims.death ? 'death' : 'down', true); this.flash = 0.2; return true; }
    if (this.alive && this.state === 'dash' && this.world0 && this.world0.arena && (h.src || h.src2) && !h.unblockable && this.stateTime < 0.3 && !this._pdUsed) {   // 1 VS 1: ESQUIVA PERFECTA (esquivar justo cuando llega el golpe): 0,7 s para contraatacar
      this._pdUsed = true; this.ctrT = 0.7; this.ki = Math.min(this.stats.maxKi, this.ki + 8); this.invuln = Math.max(this.invuln, 0.3); this.ctrFoe = h.src || h.src2;
      this.ghosts.push({ x: this.x, y: this.y, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.3 }); return 'pdodge';
    }
    const AR = this.world0 && this.world0.arena;   // 1 VS 1: un derribo NORMAL en el aire se puede seguir (malabar); solo los remates (técnicas, meteoro, agarre…) lo dejan intocable
    if (!this.alive || this.invuln > 0 || this.state === 'dying' || (this.state === 'knockdown' && !(AR && !this.hardKD && (this.z > 4 || this.vz > 0)))) return false;
    if (this.ultCast && (this.cine || this.state === 'cast') && !h.cine && this.world0 && !this.world0.opp && this.team === 'player') return false;   // BEAT 'EM UP: rodeado de enemigos, tu definitivo no se corta
    if (this.cineArmor && this.cine && this.state === 'cast' && !h.cine) { this.hp = Math.max(1, this.hp - Math.max(1, Math.round(h.damage * 0.5 / this.stats.defense))); this.flash = 0.08; return true; }   // técnica de un suceso: aguanta sin cortarse
    if (this.vanishWin > 0 && h.src && this.ki >= 25 && (this.state === 'guard' || this.state === 'idle' || this.state === 'walk')) {   // BLOQUEO + ESQUIVA justo antes del golpe = ESQUIVA Z: aparece detrás del atacante
      const a = h.src, ox = this.x; this.ki -= 25; this.vanishWin = 0; this.x = a.x - h.dir * 74; this.y = a.y; this.facing = h.dir; this.invuln = 0.35; this.toIdle();
      this.ghosts.push({ x: ox, y: this.y, f: -h.dir, set: this.anim.set, n: this.anim.frameNumber, t: 0.22 }); return 'vanished';
    }
    if (this.state === 'guard' && this.facing === -h.dir && !h.unblockable) {   // bloqueo: solo de frente, reduce el daño un 75%; justo al empezar a bloquear es una PARADA PERFECTA
      if (this.stateTime < (this.world0 && this.world0.arena ? 0.15 : 0.22) && h.src) { this.invuln = 0.35; this.kbx = h.dir * 40; return 'parried'; }
      this.hp = Math.max(1, this.hp - Math.max(1, Math.round(h.damage * 0.25 / this.stats.defense))); this.kbx = h.dir * 90; this.flash = 0.05; return 'blocked';
    }
    const PS = this.pas, src = h.src || h.src2;
    if (!h.unblockable && !h.nododge && ((h.kind === 'ki' && PS.kiDodge && Math.random() < PS.kiDodge) || (!h.kind && h.src && PS.meleeDodge && Math.random() < PS.meleeDodge)) && this.state !== 'knockdown') {   // PASIVA: esquiva automática (Ultra Instinto, Salto temporal...)
      this.invuln = 0.3; const ox = this.x; if (this.world0 && this.world0.arena) this.y += (Math.random() < 0.5 ? -1 : 1) * 46; else this.x -= h.dir * 30;
      this.ghosts.push({ x: ox, y: this.y, f: this.facing, set: this.anim.set, n: this.anim.frameNumber, t: 0.25 });
      if (PS.counter && h.src && h.src.alive && !this._countering) { this._countering = true; const a = h.src, atk = this.character.attacks[1] || this.character.attacks[0]; this.x = a.x - h.dir * 64; this.facing = h.dir; this.setState('attack'); this.currentAttack = Object.assign({}, atk, { hitFrame: 0 }); this.play(atk.anim, true); this.attackHitDone = true;
        a.takeHit({ damage: atk.damage * this.stats.strength * 1.3, dir: h.dir, knockback: 220, stun: 0.5, src: this }); this._countering = false; }
      return 'dodged';
    }
    if (src && src.pas && src.pas.execute && this.hp / this.stats.maxHp < src.pas.execute.hp) h = Object.assign({}, h, { damage: h.damage * src.pas.execute.mul });   // pasiva del atacante: remate
    if (PS.defMul) h = Object.assign({}, h, { damage: h.damage * PS.defMul });
    if (this.cap && this.cap.def) h = Object.assign({}, h, { damage: h.damage * (1 - this.cap.def) });   // cápsula ARMADURA SAIYAN
    if (this.overwhelm) h = Object.assign({}, h, { damage: h.damage * 0.3 });
    if (PS.rage) this.rageK = Math.min(0.3, (this.rageK || 0) + 0.015);
    if (this.world0 && this.world0.arena && !h.cine && ((this.state === 'attack' && !this.attackHitDone) || (this.state === 'cast' && this.castIdx < 1) || this.state === 'runAttack')) {   // GOLPE DE CONTRA: cazar al rival mientras inicia un ataque
      h = Object.assign({}, h, { damage: h.damage * 1.2, stun: (h.stun || 0.3) * 1.5 }); this.world0.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 30, '¡CONTRA!', '#ff6a4a', 20); }
    const A = this.world0 && this.world0.arena, juggled = this.state === 'hurt' || this.state === 'knockdown' || (this.z > 10 && !this.flying);
    const spike = A && h.heavy && this.z > 50 && !(this.state === 'knockdown' && this.hardKD);   // METEORO: golpe fuerte a un rival en el aire = lo estrella contra el suelo (+25 %)
    if (spike) h = Object.assign({}, h, { damage: h.damage * 1.25, launch: 0, knockdown: true });
    if (A && !h.cine) { this.airHits = this.z > 10 && juggled ? (this.airHits || 0) + 1 : 0; if (this.airHits >= 6 && !h.knockdown) { h = Object.assign({}, h, { knockdown: true, launch: 0 }); this.airHits = 0; this.jugInv = true; this.world0.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 30, '¡SE ZAFA!', '#9fe6ff', 18); } }   // tope de malabares (como JUG_MAX = 6 del 1 VS 1 de Ultimate Survivor): al 6.º golpe seguido en el aire cae intocable
    if (A) { this.comboTaken = juggled ? (this.comboTaken || 0) + 1 : 1; this.comboDmg = juggled ? (this.comboDmg || 0) : 0; }
    if (A && !h.cine && this.comboTaken >= 24 && !h.knockdown) { h = Object.assign({}, h, { knockdown: true, launch: 300, hard: true }); this.world0.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 30, '¡SE ZAFA!', '#9fe6ff', 20); }   // tope de combo: al golpe 24 se libera
    if (A) this.comboTag(h, spike);
    const vr = A && this.cTags ? Math.min(7, this.cTags.size) : 0, scale = A && !h.cine ? Math.max(0.35 + 0.04 * vr, 1 - 0.07 * (1 - 0.09 * vr) * Math.max(0, (this.comboTaken || 1) - 3)) : 1;   // 1 VS 1: escalado de daño en combos largos; la VARIEDAD lo suaviza
    const dmg = Math.max(1, Math.round(h.damage * scale / this.stats.defense)); this.hp = Math.max(0, this.hp - dmg); if (A) { this.comboDmg += dmg; this.lastDmg = dmg; }
    if (this.immortal && this.hp <= 0) this.hp = 1;   // modo práctica: el muñeco no muere
    if (this.hp <= 0 && this.cap && this.cap.revive && !this.reviveUsed && this.world0 && !this.world0.royale) { this.reviveUsed = true; this.hp = Math.round(this.stats.maxHp * this.cap.revive); this.invuln = 1.6; const w = this.world0; w.effects.shockwave(this.x, this.y - 70, 280, '255,230,120'); w.effects.popup(this.x, this.y - this.stats.hurtH - 30, '¡SEGUNDA VIDA!', '#ffe27a', 26); DB.Audio.play('transformBoom'); }   // cápsula SEGUNDA VIDA (deseo de Shenron)
    if (this.cine && !h.cine && this.cineCancel) this.cineCancel(this.world0);   // le cortan la técnica que estaba preparando
    if (this.overwhelm && this.hp < this.stats.maxHp * 0.3) this.hp = this.stats.maxHp * 0.3;   // en «aguanta» no se le puede tumbar: hay que resistir
    if (A && !h.launch && !this.flying && this.z > 10 && !h.knockdown) { this.vz = Math.max(this.vz, 330); }   // malabar: los golpes en el aire lo mantienen arriba
    this.flash = 0.1; this.facing = -h.dir; this.kbx = h.dir * h.knockback; this.hpShown = 2.5;
    if (h.launch) { this.vz = h.launch; this.z = Math.max(this.z, 1); }
    if (h.heavy && A && !spike) this.blownT = 0.8;          // golpe que lanza al aire
    if (spike) { this.bounceLand = false; this.flying = false; this.vz = -1300; this.kbx *= 0.25; this.fallFrom = this.z + 220; this.world0.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 30, '¡METEORO!', '#ffb02e', 24); this.world0.cameraShake(8); }
    if (this.hp <= 0) { this.alive = false; this.setState('dying'); this.play('death', true); this.kbx = h.dir * Math.max(h.knockback, 260); return true; }
    const arm = (PS.armor || 0) + (PS.dmgLow && PS.dmgLow.armor && this.hp / this.stats.maxHp < PS.dmgLow.hp ? PS.dmgLow.armor : 0);
    if (arm && !h.knockdown && !h.launch && h.damage < arm && this.state !== 'hurt') { this.kbx = h.dir * h.knockback * 0.25; this.facing = this.facing; return true; }   // PASIVA: superarmadura (recibe el daño pero no se inmuta)
    if (A) { const hard = !!(h.hard || spike); if (h.knockdown) this.hardKD = hard; else if (hard) this.hardHit = true; }   // REMATE: técnica, meteoro, agarre → al levantarse, un instante invulnerable
    if (this.jugInv) { this.jugInv = false; this.invuln = Math.max(this.invuln, 0.9); }
    if (h.knockdown) { this.techRoll = null; this.kdGround = null; this.setState('knockdown'); const F = this.form.anims; this.play(this.z > 4 || this.vz > 0 ? (this.vz > 120 && F.blownUp ? 'blownUp' : F.blown ? 'blown' : 'down') : 'down', true); }
    else { this.hitstun = A ? (h.stun * 1.35 + 0.12) * Math.max(0.6, 1 - 0.02 * Math.max(0, (this.comboTaken || 0) - 8)) : h.stun; this.setState('hurt'); const F = this.form.anims; if (h.bounce && A) { this.bounceFx(); this.play(F.blownUp ? 'blownUp' : 'hurt', true); return true; } this.play(this.z > 12 && !this.flying && F.airHurt ? (this.hurtAlt ^= 1) && F.airHurt2 ? 'airHurt2' : 'airHurt' : (this.hurtAlt ^= 1) && F.hurt2 ? 'hurt2' : 'hurt', true); }   // alterna dos poses de dolor; en el aire, las aéreas   // 1 VS 1: más aturdimiento para poder encadenar combos
    return true;
  }
  /** COMBO Z — RUTAS: cada tipo de golpe distinto dentro del mismo combo (cadena, lanzador, impulso, aéreo, meteoro, rebote, golpe fuerte,
      persecución, Ki, contraataque, agarre) suma VARIEDAD: da Ki al atacante, suaviza el escalado de daño y sube el rango del combo
      (3 = COMBO Z · 5 = LEGENDARIO · 7 = DEFINITIVO). Repetir lo mismo no suma: premia combos con recorrido. */
  comboTag(h, spike) {
    if ((this.comboTaken || 0) <= 1 || !this.cTags) this.cTags = new Set(); const src = h.src || h.src2;
    let tg = h.counter ? 'contra' : spike ? 'meteoro' : h.bounce ? 'rebote' : h.upper ? 'impulso' : h.launch >= 700 ? 'lanzador' : h.heavy ? 'fuerte' : h.kind === 'ki' ? 'ki' : h.grab ? 'agarre' : this.z > 40 ? 'aereo' : 'cadena';
    if (src && src.rushHitT > 0) { src.rushHitT = 0; tg = 'persecucion'; }
    if (this.cTags.has(tg)) return; this.cTags.add(tg); const n = this.cTags.size; if (n < 2 || !src || !src.stats) return;
    src.ki = Math.min(src.stats.maxKi, src.ki + 3 + n); const w = this.world0; if (!w) return;
    const R = { 3: ['¡COMBO Z!', '#ffd23c'], 5: ['¡COMBO LEGENDARIO!', '#ff9a3c'], 7: ['¡COMBO DEFINITIVO!', '#ff4a6a'] }[n];
    if (R) { w.effects.popup(this.x, this.y - this.z - this.stats.hurtH - 48, R[0], R[1], 26); w.effects.flash(0.12, '255,240,200'); if (w.arena) w.arena.punch = Math.max(w.arena.punch || 0, 0.08); DB.Audio.play('heavy'); }
  }
  updateDying() {
    if (!this.anim.done) return;
    const d = this.anim.def;
    if (d.next) { this.play(d.next, true); if (d.next === 'vanish') DB.Audio.play('explosion'); } else if (d.removeOnDone) this.removed = true;
  }
  // ---------- Dibujo ----------
  draw(ctx, camX, effects) {
    if (this.giant && !this._gd) { const gx = this.x - camX, gy = this.y, G = this.giant; ctx.save(); ctx.translate(gx, gy); ctx.scale(G, G); ctx.translate(-gx, -gy); this._gd = true; try { this.draw(ctx, camX, effects); } finally { this._gd = false; ctx.restore(); } return; }   // JEFE gigante: el mismo dibujo, más grande
    const sx = this.x - camX, sy = this.y, k = 1 / (1 + this.z / 160);
    { const f = DB.Assets.frame(this.anim.set, this.anim.frameNumber), S = (f && f.s) || DB.Config.SCALE, ox = f ? (f.w / 2 - f.ax) * S * this.facing : 0, hw = f ? Math.max(30, Math.min(110, f.w * S * 0.42)) : 38;   // sombra centrada en el cuerpo REAL del fotograma (tumbado = larga)
      const a = 0.34 * Math.max(0.25, k * k), cx = sx + ox * 0.5 * k, rx = hw * k, ry = Math.max(7, hw * 0.24) * k;   // SOMBRA: halo suave + núcleo oscuro justo bajo los pies (contacto); se aclara y encoge al subir
      const gr = ctx.createRadialGradient(cx, sy, 0, cx, sy, rx); gr.addColorStop(0, `rgba(0,0,0,${a * 1.25})`); gr.addColorStop(0.6, `rgba(0,0,0,${a * 0.75})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.translate(cx, sy); ctx.scale(1, ry / rx); ctx.translate(-cx, -sy); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, sy, rx, 0, 6.283); ctx.fill(); ctx.restore();
      if (this.z < 30 && this.state !== 'knockdown' && this.state !== 'dying') { ctx.fillStyle = `rgba(0,0,0,${0.32 * (1 - this.z / 30)})`; ctx.beginPath(); ctx.ellipse(sx, sy + 1, rx * 0.55, ry * 0.55, 0, 0, 6.283); ctx.fill(); } }
    const auraI = this.auraT > 0 && this.auraColor ? Math.min(1, this.auraT) * (this.state === 'transform' ? (this.auraK || 1) : 0.8) : 0, auraH = this.stats.hurtH + 40;
    if (auraI) effects.drawAura(ctx, sx, sy - this.z, auraH, this.auraColor, auraI, true, this.auraBolts);
    { const P = DB.PFX && DB.PFX.electro, bolts = this.auraBolts;   // rayos de pixelfx sobre el cuerpo: cargando Ki en las formas con relámpagos (SSJ2, Gohan Definitivo...)
      if (P && bolts && (this.state === 'charge' || this.state === 'transform') && DB.Assets.frame('pfx', P.a)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; DB.drawFrame(ctx, 'pfx', P.a + Math.floor((this.age || this.stateTime) * P.fps) % P.n, sx, sy - this.z + 4, this.facing, { scale: Math.min(4, this.stats.hurtH / 40) }); ctx.restore(); } }
    let alpha = 1; if (this.invuln > 0 && this.invuln < 5 && this.state !== 'transform' && this.state !== 'powerup' && this.state !== 'cast') alpha = (Math.floor(this.invuln * 20) % 2) ? 0.5 : 1;
    if (this.state === 'cast' && this.currentSkill && this.currentSkill.type === 'blink') { const t = this.stateTime; alpha = t < 0.12 ? 1 - t / 0.12 : t < 0.22 ? 0 : Math.min(1, (t - 0.22) / 0.16); }   // teletransporte: el propio luchador se desvanece y reaparece (sin sprites ajenos)
    for (const g of this.ghosts) DB.drawFrame(ctx, g.set, g.n, g.x - camX, g.y - (g.z != null ? g.z : this.z), g.f, { alpha: Math.max(0, g.t / 0.22) * 0.38 });   // imágenes residuales de la esquiva
    const bob = this.anim.def && this.anim.def.bob ? -Math.abs(Math.sin(this.stateTime * this.anim.def.bob[1])) * this.anim.def.bob[0] : this.state === 'idle' ? Math.sin(this.stateTime * 3.2 + this.x * 0.01) * 1.6 : this.state === 'walk' ? -Math.abs(Math.sin(this.stateTime * 9)) * 2.5 : this.flying ? Math.sin(this.stateTime * 2.4) * 4 : 0;   // respiración, paso y flotación    // rebote suave: un solo sprite fijo por estado
    const CL = this.world0 && this.world0.arena && this.world0.arena.clash, clip = CL && this.cine && this.cine.q;   // CHOQUE: su rayo (parte del sprite) se corta en el punto de choque
    if (clip) { const X = CL.x - camX; ctx.save(); ctx.beginPath(); if (this.facing > 0) ctx.rect(X - 1e5, -1e5, 1e5, 2e5); else ctx.rect(X, -1e5, 1e5, 2e5); ctx.clip(); }
    if (this.skinFilter) { ctx.save(); ctx.filter = this.skinFilter; }   // TRAJE comprado en la tienda (paleta de color)
    this.anim.draw(ctx, sx, sy - this.z + bob, this.facing, { flash: (this.flash > 0 || (this.fuse > 0 && Math.floor(this.fuse * 14) % 2)) ? 1 : 0, alpha, feet: true });
    if (this.skinFilter) ctx.restore();
    if (clip) ctx.restore();
    if (auraI) effects.drawAura(ctx, sx, sy - this.z, auraH, this.auraColor, auraI, false, this.auraBolts);
    if (this.world0 && (this.world0.arena || DB.isZL3(this)) && this.state === 'cast' && this.currentSkill && (this.currentSkill.type === 'beam' || this.currentSkill.type === 'projectile') && DB.KiFx) DB.KiFx.drawCharge(ctx, this, sx, sy);   // 1 VS 1: bola de energía que se carga en las manos
  }
  /** Relámpagos en el aura: formas tipo SSJ2 / Legendario / Ego / Bestia (o form.aura.bolts). */
  get auraBolts() { return DB.Fighter.boltsOf(this.form); }
};
/** ¿La forma lleva relámpagos en el aura? (SSJ2, Legendario, Ultra Ego, Bestia, Kefla, Rosé...) */
DB.Fighter.boltsOf = f => { if (!f) return false; const a = f.aura; if (a && a.bolts != null) return a.bolts; return /SSJ ?2|SUPER SAIYAN 2|LEGENDARIO|EGO|BESTIA|ULTRA|KEFLA|ROS[EÉ]/i.test(f.name || ''); };
