/* Mundo de juego: escenario, cámara, luchadores, proyectiles/haces (pools), efectos, combate y modos de juego.
   Modos: 'arcade' (4 oleadas con bloqueo de cámara) · 'survival' (oleadas infinitas en una arena) · 'training' (muñecos, Ki infinito). */
DB.World = class {
  constructor(opts) {
    opts = opts || {}; DB.Input.twoP = false; this.mode = opts.mode || 'arcade'; this.charId = opts.charId || 'goku'; this.stageIndex = opts.stageIndex || 0; this.loadout = opts.loadout || {};
    this.list = opts.list || DB.Campaign.map(id => ({ stage: id }));   // lista de capítulos: Arcade (escenarios) o Historia de personaje (escenario + texto + oleadas propias)
    const ent = this.mode === 'arcade' ? this.list[this.stageIndex] : null, sid = ent && ent.stage, base0 = DB.Stages[sid || opts.stageId || DB.StageList[Math.floor(Math.random() * DB.StageList.length)]];
    this.entry = ent;   // capítulo actual (con sus diálogos si es Historia)
    const base = ent && ent.waves ? Object.assign({}, base0, { encounters: ent.waves, name: ent.title || base0.name, subtitle: ent.text || base0.subtitle }) : base0;
    this.stage = new DB.Stage(sid ? base : Object.assign({}, base, { id: 'arena', name: 'ARENA', length: DB.Config.VIEW_W, playerStart: { x: DB.Config.VIEW_W / 2, y: 450 }, encounters: [] })); this.camera = new DB.Camera(this.stage.length);
    this.effects = new DB.Effects(); this.combat = new DB.Combat(this);
    this.fighters = []; this.projectiles = Array.from({ length: 24 }, () => new DB.Projectile());
    this.beams = Array.from({ length: 4 }, () => new DB.Beam()); this.genki = new DB.GenkiBall(); this.score = 0; this.kills = 0; this.xp = 0;
    const s = this.stage.data.playerStart; this.player = new DB.Player(this.charId, s.x, s.y, this.loadout); this.player.hpMul = 1.3; this.player.recalc(); this.player.hp = this.player.stats.maxHp; if (this.mode !== 'training' && this.mode !== 'versus') DB.Progress.equip(this.player, this); this.fighters.push(this.player); this.timeTotal = 0;   // un poco más de aguante en los modos de campaña
    if (opts.carry) {                                                  // paso de etapa: se conservan nivel, puntos y estado
      const c = opts.carry, p = this.player; this.score = c.score; this.kills = c.kills; this.xp = c.xp; this.timeTotal = c.timeTotal + c.time; this.combat.comboMax = c.combat.comboMax;
      p.level = c.player.level; p.up = Object.assign({}, c.player.up || {}); p.recalc(); p.hp = Math.min(p.stats.maxHp, c.player.hp + p.stats.maxHp * 0.4); p.ki = Math.min(p.stats.maxKi, c.player.ki + 20);
    }
    this.camera.x = this.mode === 'arcade' ? 0 : this.camera.minX; this.hitStop = 0; this.msg = null; this.goT = 0; this.finished = false; this.time = 0; this.lock = null;
    this.timers = [];   // acciones retardadas (lluvias de Ki, remates...)
    this.wave = 0; this.waveT = 1.5; this.trainT = 0; this.pickups = []; this.boss = null;
    if (this.mode === 'training') this.spawnDummies();
    if (this.mode === 'versus') { if (opts.practice) this.practice = { dummy: 'quieto', infKi: true, maxDmg: 0, maxHits: 0, regenT: 0 };
      this.oppId = opts.oppId; this.diff = DB.Settings.difficulty; const VS = DB.Settings.vs || {}; const RU = this.rules = opts.vsRules || null; this.stageKey = (opts.boss && (DB.BOSSES.find(b => b.id === opts.boss) || {}).stage) || (RU && RU.stage) || VS.stage || 'tp'; if (this.stageKey === 'rnd') { const ks = Object.keys(DB.ARENAS).filter(k => k !== 'rnd' && !DB.ARENAS[k].exclusive); this.stageKey = ks[Math.floor(Math.random() * ks.length)]; } this.vTime = opts.practice ? 99 : RU ? (RU.survive || 99) : (VS.time || Infinity); this.need = RU && RU.rounds === 1 ? 1 : 2;
      this.p2 = !opts.practice && !!opts.p2; DB.Input.twoP = this.p2;   // 2 JUGADORES
      this.bossCfg = !opts.practice && opts.boss ? DB.BOSSES.find(b => b.id === opts.boss) : null; if (this.bossCfg) { this.oppId = this.bossCfg.id; this.need = 1; this.vTime = Infinity; }   // MODO JEFE
      this.royale = !opts.practice && !!opts.royale; if (this.royale) { this.need = 1; this.vTime = 180; if (!this.oppId || this.oppId === opts.charId) this.oppId = DB.PLAYABLE.find(k => k !== this.charId); }   // TORNEO DEL PODER
      this.teams = !opts.practice && opts.teams ? Object.assign({ pi: 0, oi: 0 }, opts.teams) : null; this.arena = new DB.Arena3D(this); this.v = { round: 1, wins: [0, 0], timer: 99, phase: 'intro', t: 0, text: '' }; this.newRound(); }   // 1 contra 1: rondas, cuenta atrás y K.O.
  }
  // ===== MODO 1 VS 1 (arena fija de una pantalla, una sola línea de combate, al mejor de 3 rondas, 99 s) =====
  /** (Re)crea a los dos luchadores en sus posiciones de inicio. Cada ronda empieza de cero (forma base, vida y Ki completos). */
  /** Práctica: vuelve a colocar a los dos luchadores (mantiene formas y opciones). */
  practiceReset() { const A = this.arena, p = this.player, o = this.opp; A.resetFrame();
    for (const [f, x, y, fc] of [[p, A.cx - 230, A.cy + 30, 1], [o, A.cx + 230, A.cy - 30, -1]]) { f.ringOut = false; f.rofall = 0; f.alive = true; f.hp = f.stats.maxHp; f.x = x; f.y = y; f.z = 0; f.vz = 0; f.flying = false; f.kbx = 0; f.facing = fc; f.toIdle(); }
    for (const q of this.projectiles) q.on = false; for (const b of this.beams) b.on = false; A.clash = null; A.craters = []; this.effects.flash(0.3); }
  newRound() { this.koFocus = null;
    const A = this.arena, lane = this.lane = A.cy, d = this.diff; A.resetFrame(); A.clash = null; A.craters = []; this.msgRO = null; this.vClashText = null;
    this.fighters = []; for (const q of this.projectiles) q.on = false; for (const b of this.beams) b.on = false; this.genki.on = false; this.effects.flash(0.4);
    const T = this.teams; if (T) { this.charId = T.p[T.pi]; this.loadout = (T.lo && T.lo[T.pi]) || {}; this.oppId = T.o[T.oi]; }
    this.player = new DB.Player(this.charId, A.cx - 230, lane + 30, this.loadout); this.fighters.push(this.player);
    const ci = DB.Characters[this.charId].intro; if (ci) this.player.setForm(ci.to);
    const RU = this.rules || {};
    if (this.p2) { this.opp = new DB.Player2(this.oppId, A.cx + 230, lane - 30, DB.Scenes.charselect.loadoutOf ? DB.Scenes.charselect.loadoutOf(this.oppId) : {}); const ci2 = this.opp.character.intro; if (ci2 && this.opp.character.forms[ci2.to]) this.opp.setForm(ci2.to); this.fighters.push(this.opp); }   // 2 JUGADORES: el rival es otra persona
    else this.opp = this.spawnEnemy(this.oppId, A.cx + 230, lane - 30, null, { ai: 'duelist', boss: false, hpMul: [1.6, 2.05, 2.4][d] * (RU.oHp || 1), dmgMul: [0.6, 0.8, 1.0][d] * (RU.oDmg || 1) });
    const oi = DB.Characters[this.oppId].intro; if (oi) this.opp.setForm(oi.to);
    if (RU.pForms) this.restrictForms(this.player, RU.pForms); if (RU.oForms) this.restrictForms(this.opp, RU.oForms);   // HISTORIA: solo las transformaciones que tenía en ese momento
    if (RU.oForm && this.opp.character.forms[RU.oForm]) this.opp.setForm(RU.oForm); if (RU.pForm && this.player.character.forms[RU.pForm]) this.player.setForm(RU.pForm);   // y empieza en la forma del momento
    if (RU.story) { if (!RU.pForms) this.restrictForms(this.player, [this.player.formId]); if (!RU.oForms) this.restrictForms(this.opp, [this.opp.formId]); }   // HISTORIA: sin lista = sin transformaciones (lo canónico)
    if (RU.events) for (const e of RU.events) e.done = false;
    this.storyLock = null; if (RU.story && RU.survive) this.overwhelm(this.opp);
    this.player.hpMul = 2.1; this.player.recalc(); this.player.hp = this.player.stats.maxHp; this.player.facing = 1; this.opp.facing = -1;
    if (this.p2) { this.opp.hpMul = 2.1; this.opp.recalc(); this.opp.hp = this.opp.stats.maxHp; }   // en el duelo todos tienen más vida: combates más largos y tácticos
    DB.Progress.equip(this.player, this); this.player.ki = Math.min(this.player.stats.maxKi, this.player.stats.maxKi * 0.4 + ((this.player.cap && this.player.cap.kiStart) || 0)); this.opp.ki = this.opp.stats.maxKi * 0.4;   // cápsulas del jugador
    if (this.royale) { this.royaleSpawn(); DB.Progress.equip(this.player, this); }
    if (this.bossCfg) this.bossSpawn();
    if (RU.pHp) this.player.hp = this.player.stats.maxHp * Math.max(0.05, Math.min(1, RU.pHp));   // SUPERVIVENCIA: la vida se arrastra
    if (T && T.save) for (const [f, id] of [[this.player, this.charId], [this.opp, this.oppId]]) { const sv = T.save[id]; if (sv) { if (sv.form && f.character.forms[sv.form]) f.setForm(sv.form); f.hp = Math.min(f.stats.maxHp, sv.hp); f.ki = sv.ki; delete T.save[id]; } }   // vuelve quien salió con un CAMBIO: con lo que tenía
    if (DB.Replay) DB.Replay.reset();
    this.inputLock = false; this.v.timer = this.vTime || 99; this.v.phase = 'intro'; this.v.t = 0; this.finished = false; this._hudHp = null; this.combat.combo = 0;
    if (this.practice) { this.v.phase = 'fight'; this.v.t = 2; this.opp.immortal = true; this.player.immortal = true; this.player.ki = this.player.stats.maxKi; }
  }
  /** POR EQUIPOS: entra el siguiente guerrero del bando que ha perdido; el que ganó sigue con su vida (recupera un 25 %), su Ki (+25) y su forma. */
  nextBout(w) {
    const keep = w === 0 ? this.player : w === 1 ? this.opp : null, st = keep && { hp: keep.hp, ki: keep.ki, form: keep.formId };
    this.newRound(); this.v.text = '¡RELEVO!';
    if (keep) { const f = w === 0 ? this.player : this.opp; if (st.form && f.character.forms[st.form]) f.setForm(st.form); f.hp = Math.min(f.stats.maxHp, st.hp + f.stats.maxHp * 0.25); f.ki = Math.min(f.stats.maxKi, st.ki + 25); }
  }
  /** Deja al luchador solo con las formas de la lista (en ese orden: cada una lleva a la siguiente). Clona el personaje: no toca los datos. */
  restrictForms(f, list) {
    const ch = f.base0 || f.character; f.base0 = ch; const ok = list.filter(id => ch.forms[id]); if (!ok.length) return; const forms = {};
    ok.forEach((id, i) => { forms[id] = Object.assign({}, ch.forms[id], { next: ok[i + 1] || null }); });
    f.character = Object.assign(Object.create(Object.getPrototypeOf(ch)), ch, { forms, defaultForm: ok[0], finalChoice: [], lockForm: !forms.base || ch.lockForm }); f.finalForm = null;
    const cur = forms[f.formId] ? f.formId : ok[0]; f.setForm(cur);
  }
  /** HISTORIA — «AGUANTA»: el rival es claramente superior (pega mucho más, encaja un 30 % y no baja del 30 % de vida) y la CPU juega un nivel por encima. */
  overwhelm(o) { o.overwhelm = true; o.dmgMul = (o.dmgMul || 1) * 1.6; this.diff = Math.min(2, (this.diff == null ? 1 : this.diff) + 1); }
  /** HISTORIA — SUCESO FINAL (finish): el lanzador no puede ser interrumpido, el rival queda a merced del golpe y ese golpe lo derrota.
      Si la técnica no llega a salir (estado raro), se reintenta y al final el suceso se resuelve igualmente. */
  updateStoryLock(dt) {
    const L = this.storyLock; if (!L) return; const c = L.f, t = L.tgt; L.t += dt;
    if (!t.alive || t.state === 'dying') { this.storyLock = null; c.invuln = 0; return; }
    c.invuln = Math.max(c.invuln, 0.25); t.invuln = 0; t.storyHold = true; t.storyDoom = c;
    const busy = c.state === 'cast' || c.state === 'attack' || c.state === 'runAttack' || this.genki.on || this.beams.some(b => b.on && b.owner === c) || this.projectiles.some(q => q.on && q.owner === c) || (this.arena && this.arena.clash);
    if (busy) L.started = true;
    else if (!L.started && L.t > 1.2 && !c.forceSlot) { c.toIdle(); c.ki = c.stats.maxKi; c.forceSlot = L.slot; }
    if ((L.started && !busy && L.t > 0.5) || L.t > 12) { if (t.alive) { this.effects.flash(1); this.cameraShake(10); t.takeHit({ damage: 1, dir: c.facing, src: c }); } this.storyLock = null; c.invuln = 0; }
  }
  /** HISTORIA — SUCESOS: cuando se cumple su condición (vida del jugador/rival por debajo de un umbral, o segundos de combate) el combate se
      congela, se cuenta lo que pasa en bocadillos y después se aplica: nuevas formas (y transformación forzada), curación, Ki, modo Sparking,
      técnica lanzada, o cambio de objetivo (aguantar X segundos). */
  storyTrigger(e) { const p = this.player, o = this.opp, w = e.when || {}; if (!p.alive || !o.alive || p.ringOut || o.ringOut) return false; if (!['idle', 'walk', 'guard', 'hurt', 'jump', 'fly', 'attack', 'charge'].includes(p.state)) return false;
    return (w.pHp != null && p.hp <= p.stats.maxHp * w.pHp) || (w.oHp != null && o.hp <= o.stats.maxHp * w.oHp) || (w.t != null && this.vsStats && this.vsStats.t >= w.t); }
  storyApply(e) {
    const p = this.player, o = this.opp, fx = this.effects, slotOf = (f, k) => k !== 'beam' ? k : ['special', 'special2', 'skill', 'ultimate'].find(s => { const sk = f.skillFor(s); return sk && sk.type === 'beam'; });
    for (const f of [p, o]) { f.clearIntent(); if (f.state !== 'dying') { f.flying = false; f.toIdle(); } }
    if (e.pUnlock) this.restrictForms(p, e.pUnlock); if (e.oUnlock) this.restrictForms(o, e.oUnlock);
    const force = (f, id) => { if (!f.character.forms[id] || f.formId === id) return; if (e.instant) { f.setForm(id); fx.flash(0.5); return; } const keep = f.form.next, cost = f.character.forms[id].cost || 0; f.form.next = id; f.ki += cost; f.tryTransform(this); f.form.next = keep; };
    if (e.pForm) force(p, e.pForm); if (e.oForm) force(o, e.oForm);
    if (e.pHeal) p.hp = Math.max(p.hp, p.stats.maxHp * e.pHeal); if (e.oHeal) o.hp = Math.max(o.hp, o.stats.maxHp * e.oHeal);
    if (e.pKi) p.ki = p.stats.maxKi * e.pKi; if (e.oKi) o.ki = o.stats.maxKi * e.oKi;
    for (const [f, on] of [[p, e.pSpark], [o, e.oSpark]]) if (on) { f.sparkT = 9; f.sparkCd = 6; f.recalc(); fx.shockwave(f.x, f.y - f.stats.hurtH * 0.5, 220, '255,220,90'); }
    if (e.pCast) p.forceSlot = slotOf(p, e.pCast); if (e.oCast) o.forceSlot = slotOf(o, e.oCast);
    if (e.finish && p.forceSlot) { this.storyLock = { f: p, tgt: o, t: 0, started: false, slot: p.forceSlot }; o.storyHold = true; o.storyDoom = p; this.v.timer = Math.max(this.v.timer, 20); }
    if (e.survive) this.overwhelm(o);
    for (const [f, st] of [[o, e.oStun], [p, e.pStun]]) if (st && f.alive) { f.hitstun = st; f.setState('hurt'); f.play('hurt', true); fx.popup(f.x, f.y - f.stats.hurtH - 30, '¡INMOVILIZADO!', '#ffe27a', 24); }   // p. ej. Goku sujeta a Raditz
    if (e.survive) { this.rules.survive = e.survive; this.v.timer = e.survive; this.vTime = e.survive; } if (e.goal) this.rules.goal = e.goal;
    fx.flash(0.35); this.cameraShake(6); if (this.arena) this.arena.punch = 0.15;
  }
  // ===== TORNEO DEL PODER (1 VS 1 · 3D): ocho guerreros todos contra todos en la arena. Cada rival es su propio bando y elige a quién
  //       atacar (`tgt`, se reelige cada pocos segundos); world.opp es siempre el rival más cercano al jugador (cámara, marcador, choques).
  royaleSpawn() {
    const A = this.arena, d = this.diff, p = this.player, pool = DB.PLAYABLE.filter(k => k !== this.charId && k !== this.oppId && !/saibaman/.test(k));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const ids = [this.oppId].concat(pool.slice(0, 6)), R = Math.min(A.rx, A.ry) * 0.5;
    p.x = A.cx; p.y = A.cy + R * 0.55; this.opp.removed = true; this.fighters = this.fighters.filter(f => f !== this.opp);
    ids.forEach((id, i) => { const a = -Math.PI / 2 + (i - 3) * 0.62, x = A.cx + Math.cos(a) * R * 1.05, y = A.cy + Math.sin(a) * R * 0.75 - R * 0.1;
      const e = this.spawnEnemy(id, x, y, null, { ai: 'duelist', boss: false, hpMul: [0.8, 1.0, 1.15][d], dmgMul: [0.45, 0.6, 0.75][d] }); e.team = 'tdp' + i; e.facing = x > p.x ? -1 : 1; e.tgtT = 0.5 + Math.random() * 2; e.ki = e.stats.maxKi * 0.4; if (i === 0) this.opp = e; });
    p.hpMul = 2.4; p.recalc(); p.hp = p.stats.maxHp; this.v.timer = this.vTime; this._roOut = new Set();
  }
  royaleLeft() { return this.fighters.filter(f => f !== this.player && f.alive && !f.ringOut).length; }
  royaleTarget(e) { const foes = this.fighters.filter(f => f !== e && f.alive && !f.ringOut); if (!foes.length) return null;
    const onP = this.fighters.filter(f => f !== e && f.tgt === this.player && f.alive && !f.ringOut).length;   // como mucho dos a la vez a por el jugador: es un todos contra todos, no siete contra uno
    if (this.player.alive && !this.player.ringOut && onP < 2 && Math.random() < 0.38) return this.player;
    if (onP >= 2) { const i = foes.indexOf(this.player); if (i >= 0 && foes.length > 1) foes.splice(i, 1); }
    let best = null, bd = 1e9; for (const f of foes) { const dd = Math.hypot(f.x - e.x, (f.y - e.y) * 1.3) + Math.random() * 260; if (dd < bd) { bd = dd; best = f; } } return best; }
  royaleUpdate(dt) {
    const p = this.player;
    for (const e of this.fighters) if (e !== p && e.alive && !e.ringOut) { e.tgtT = (e.tgtT || 0) - dt; if (e.tgtT <= 0 || !e.tgt || !e.tgt.alive || e.tgt.ringOut) { e.tgt = this.royaleTarget(e); e.tgtT = 2.5 + Math.random() * 3; } }
    { let best = null, bd = 1e9; for (const f of this.fighters) if (f !== p && f.alive && !f.ringOut) { const dd = Math.hypot(f.x - p.x, (f.y - p.y) * 1.4) - (f.tgt === p ? 120 : 0); if (dd < bd) { bd = dd; best = f; } } if (best && best !== this.opp && !this.arena.clash && !p.cine && !(this.opp && this.opp.cine)) { this.opp = best; this._hudHp2 = null; } }   // el rival del marcador: el más cercano (o el que te ataca)
    for (const f of this.fighters) if (f !== p && (!f.alive || f.ringOut) && !this._roOut.has(f)) { this._roOut.add(f); this.effects.popup(f.x, f.y - f.z - 150, `¡${f.character.name} ELIMINADO!`, '#ffd23c', 22); DB.Audio.play('explosion'); }
  }
  // ===== MODO JEFE: un jefe gigante con tres fases, ataques de área avisados y resistencia (al vaciarla queda aturdido) =====
  bossSpawn() {
    const B = this.bossCfg, o = this.opp, d = this.diff; if (B.form && o.character.forms[B.form]) o.setForm(B.form); this.restrictForms(o, [o.formId]);
    o.giant = B.giant; o.isBoss = true;  o.hpMul = B.hp * [0.45, 0.6, 0.8][d]; o.dmgMul = (o.dmgMul || 1) * B.dmg * [0.5, 0.6, 0.8][d]; const p = this.player; p.noBal = true; p.hpMul = 3; p.dmgMul = (p.dmgMul || 1) * 1.15; p.recalc(); p.hp = p.stats.maxHp; const R = DB.Game && DB.Game.rush; if (R && R.i > 0) p.hp = Math.round(p.stats.maxHp * Math.min(1, R.hp + 0.3)); o.recalc(); o.hp = o.stats.maxHp; o.poise = o.poiseMax = 100; o.x = this.arena.cx + 300;   // vida del jugador: no depende del equilibrio entre personajes · JEFES SEGUIDOS: llegas con la que te quedó (+30 %)
    this.bossPhase = 1; this.bossT = 5; this.bossFx = []; this.bossHp0 = o.hp; this.bossStunT = 0; this.bossTired = 0; this.rules = Object.assign({}, this.rules || {}, { noQuotes: true }); this.v.timer = Infinity;   // sin frases previas: lo presenta su propia cartela
  }
  /** Daño de un ataque de área del jefe al jugador (si está dentro y no lo esquiva saltando alto). */
  bossHurt(p, o, dmg, dir, launch) { if (!p.alive || p.ringOut || p.invuln > 0 || p.z > 60) return; p.takeHit({ damage: dmg * o.stats.strength * (o.dmgMul || 1), dir, knockback: 520, stun: 0.6, knockdown: true, launch: launch || 0, heavy: true }); this.effects.impact(p.x, p.y - 70, 4); this.cameraShake(9); }
  bossUpdate(dt) {
    const B = this.bossCfg, o = this.opp, p = this.player, fx = this.effects, A = this.arena; if (!o) return;
    for (let i = this.bossFx.length - 1; i >= 0; i--) { const F = this.bossFx[i]; F.t += dt; if (F.t >= F.dur && !F.done) { F.done = true;
        if (F.k === 'ring') { if (Math.hypot(p.x - F.x, (p.y - F.y) * 1.3) < F.r) this.bossHurt(p, o, 26, p.x >= F.x ? 1 : -1, 500); fx.shockwave(F.x, F.y, F.r * 1.3, '255,120,80'); fx.kiBoom(F.x, F.y - 30, 120, '255,140,60'); this.cameraShake(10); DB.Audio.play('bigBoom'); A.addScorch(F.x, F.y, F.r * 0.6); }
        if (F.k === 'dot') { if (Math.hypot(p.x - F.x, (p.y - F.y) * 1.3) < F.r) this.bossHurt(p, o, 18, p.x >= F.x ? 1 : -1, 400); fx.kiBoom(F.x, F.y - 40, 80, B.col || '255,200,90'); A.addScorch(F.x, F.y, F.r * 0.5); DB.Audio.play('explosion'); }
        if (F.k === 'line') { const dx = Math.cos(F.a), dy = Math.sin(F.a), rx = p.x - F.x, ry = p.y - F.y, along = rx * dx + ry * dy, side = Math.abs(-rx * dy + ry * dx); if (along > -40 && along < F.len && side < F.w / 2) this.bossHurt(p, o, 24, dx >= 0 ? 1 : -1, 300);
          o.x = F.x + dx * F.len * 0.92; o.y = F.y + dy * F.len * 0.92; A.constrain(o); o.facing = dx >= 0 ? 1 : -1; fx.dust(o.x, o.y); fx.shockwave(o.x, o.y - 60, 160, '255,230,180'); this.cameraShake(7); DB.Audio.play('heavy'); o.invuln = 0; if (this.bossStunT <= 0) { this.bossTired = 1.4; fx.popup(o.x, o.y - o.stats.hurtH - 30, '¡AGOTADO!', '#9fe0ff', 24); } }   // tras la embestida queda resoplando: momento para castigarle
        if (F.k === 'meteor') { if (Math.hypot(p.x - F.x, (p.y - F.y) * 1.3) < F.r) this.bossHurt(p, o, 34, p.x >= F.x ? 1 : -1, 650); fx.shockwave(F.x, F.y, F.r * 1.6, '255,160,80'); fx.kiBoom(F.x, F.y - 60, 150, B.col || '255,170,80', true); fx.flash(0.35, '255,220,180'); this.cameraShake(16); DB.Audio.play('bigBoom'); A.addScorch(F.x, F.y, F.r * 0.8); }
        if (F.k === 'sweep') F.live = true; }
      if (F.k === 'meteor' && !F.done && F.t < F.lock) { F.x += (p.x - F.x) * Math.min(1, dt * 3); F.y += (p.y - F.y) * Math.min(1, dt * 3); }   // METEORO: la diana te persigue y luego se fija
      if (F.k === 'sweep') { const sp = F.t - F.dur; if (sp >= 0 && sp <= F.spin) { F.a = F.a0 + F.dir * F.arc * (sp / F.spin); const dx = Math.cos(F.a), dy = Math.sin(F.a), rx = p.x - o.x, ry = p.y - o.y, along = rx * dx + ry * dy, side = Math.abs(-rx * dy + ry * dx); F.x = o.x; F.y = o.y;   // BARRIDO: un rayo gigante que gira desde el jefe
          if (!F.hitP && along > 0 && along < F.len && side < F.w / 2) { F.hitP = true; this.bossHurt(p, o, 28, dx >= 0 ? 1 : -1, 300); }
          if (Math.random() < 0.5) fx.kiBoom(o.x + dx * along, o.y + dy * along - 30, 30, B.col || '255,200,120'); } else if (sp < 0) { F.x = o.x; F.y = o.y; } }
      if (F.t > F.dur + (F.spin || 0) + 0.4) this.bossFx.splice(i, 1); }
    if (!dt || !o.alive) return;
    // FASES: al 66 % y al 33 % de vida ruge, aparta al jugador y se vuelve más rápido y agresivo
    const k = o.hp / o.stats.maxHp, ph = k <= 0.33 ? 3 : k <= 0.66 ? 2 : 1;
    if (ph > this.bossPhase) { this.bossPhase = ph; o.invuln = 1.6; o.clearIntent(); o.toIdle(); if (o.form.anims.charge) { o.setState('charge'); o.play('charge', true); } o.auraT = 2.5; o.dmgMul *= 1.15; o.stats.speed *= 1.1; this.bossFx = this.bossFx.filter(F => F.done);
      fx.shockwave(o.x, o.y - 80, 520, '255,90,60'); fx.flash(0.4, '255,200,160'); this.cameraShake(14); DB.Audio.play('transformBoom'); const dir = p.x >= o.x ? 1 : -1; if (p.alive && !p.ringOut) { p.kbx = dir * 700; if (p.state !== 'knockdown') p.setState('hurt'); p.hitstun = Math.max(p.hitstun || 0, 0.5); }
      fx.popup(o.x, o.y - o.stats.hurtH - 40, `FASE ${ph}`, '#ff6a4a', 34); this.msgBoss = { t: 2.4, text: (B.ph || [])[ph - 2] || '¡GRAAAH!' }; this.bossT = 2.5; }
    if (this.msgBoss && (this.msgBoss.t -= dt) <= 0) this.msgBoss = null;
    if (this.bossPhase === 3) { o.auraT = Math.max(o.auraT || 0, 0.4); if (Math.random() < dt * 6) fx.energy(o.x + (Math.random() - 0.5) * 160, o.y - 20, 40, 260, '#ff5a3c'); }   // FASE 3: enfurecido, aura roja permanente
    if (this.bossTired > 0) { this.bossTired -= dt; o.clearIntent(); o.hitstun = Math.max(o.hitstun || 0, 0.15); if (o.state !== 'hurt' && o.state !== 'knockdown' && o.state !== 'dying') { o.setState('hurt'); o.play('hurt', true); } }
    // RESISTENCIA: cada golpe la gasta; vacía = aturdido 3,5 s (recibe un 35 % más de daño)
    const lost = Math.max(0, this.bossHp0 - o.hp); this.bossHp0 = o.hp;
    if (this.bossStunT > 0) { this.bossStunT -= dt; o.hitstun = Math.max(o.hitstun || 0, 0.2); if (o.state !== 'hurt' && o.state !== 'knockdown' && o.state !== 'dying') { o.setState('hurt'); o.play('hurt', true); }
      if (this.bossStunT <= 0) { o.poise = o.poiseMax; o.cap = Object.assign({}, o.cap, { def: 0 }); } }
    else { o.poise = Math.min(o.poiseMax, o.poise + dt * 3 - lost * 600 / o.stats.maxHp);
      if (o.poise <= 0) { o.poise = 0; this.bossStunT = 3.5; o.cap = Object.assign({}, o.cap, { def: -0.35 }); o.clearIntent(); fx.popup(o.x, o.y - o.stats.hurtH - 30, '¡ATURDIDO!', '#ffe27a', 30); fx.flash(0.2, '255,250,200'); DB.Audio.play('heavy'); this.bossFx = this.bossFx.filter(F => F.done); } }
    // ATAQUES DE ÁREA (avisados en el suelo): cada vez más seguidos según la fase
    if (this.bossStunT > 0 || this.bossTired > 0 || o.cine || o.state === 'cast' || !p.alive) return;
    this.bossT -= dt; if (this.bossT > 0) return; this.bossT = [7, 5.5, 4.2][ph - 1] + Math.random() * 1.5;
    const L = [...B.attacks.slice(0, ph + 1), ...(ph >= 2 ? ['meteor'] : []), ...(ph >= 3 ? ['sweep'] : [])], kind = L[Math.floor(Math.random() * L.length)], G = o.giant || 1;   // fase 2: + meteoro · fase 3: + barrido
    if (kind === 'quake') { this.bossFx.push({ k: 'ring', x: o.x, y: o.y, r: 220 * G, t: 0, dur: 1.2 - ph * 0.1 }); o.clearIntent(); if (o.form.anims.charge) { o.setState('charge'); o.play('charge', true); } fx.popup(o.x, o.y - o.stats.hurtH - 20, '¡ONDA SÍSMICA!', '#ff8a5a', 22); }
    if (kind === 'rain') { const n = 3 + ph * 2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = i === 0 ? 0 : 60 + Math.random() * 260; this.bossFx.push({ k: 'dot', x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.7, r: 95, t: -i * 0.18, dur: 1.3 }); } fx.popup(o.x, o.y - o.stats.hurtH - 20, '¡LLUVIA DE KI!', '#ffd25a', 22); }
    if (kind === 'meteor') { this.bossFx.push({ k: 'meteor', x: p.x, y: p.y, r: 170, t: 0, lock: 1.5, dur: 2.2 }); o.clearIntent(); if (o.form.anims.charge) { o.setState('charge'); o.play('charge', true); } fx.popup(o.x, o.y - o.stats.hurtH - 20, '¡METEORO!', '#ffb05a', 22); }
    if (kind === 'sweep') { const a0 = Math.atan2(p.y - o.y, p.x - o.x) - 1.0; this.bossFx.push({ k: 'sweep', x: o.x, y: o.y, a: a0, a0, dir: 1, arc: 2.0, len: 1100, w: 110 * G, t: 0, dur: 1.1, spin: 1.5 }); o.clearIntent(); o.invuln = 2.8; if (o.form.anims.beamCharge) { o.setState('charge'); o.play('beamCharge', true); } fx.popup(o.x, o.y - o.stats.hurtH - 20, '¡BARRIDO!', '#ff6a6a', 22); }
    if (kind === 'charge') { const a = Math.atan2(p.y - o.y, p.x - o.x), len = Math.min(900, Math.hypot(p.x - o.x, p.y - o.y) + 220); this.bossFx.push({ k: 'line', x: o.x, y: o.y, a, len, w: 130 * G, t: 0, dur: 0.95 - ph * 0.08 }); o.clearIntent(); o.invuln = 1.2; fx.popup(o.x, o.y - o.stats.hurtH - 20, '¡EMBESTIDA!', '#ff6a6a', 22); }
  }
  /** Al empezar un suceso: si están pegados, cada uno da un salto atrás (en la pantalla de cine se ven los dos de frente). */
  separate() { const p = this.player, o = this.opp, d = o.x - p.x; if (Math.abs(d) >= 170 || p.z > 20 || o.z > 20) return; const m = (p.x + o.x) / 2, s = d >= 0 ? 1 : -1;
    p.x = m - s * 95; o.x = m + s * 95; p.facing = s; o.facing = -s; if (this.arena) { this.arena.constrain(p); this.arena.constrain(o); } this.effects.dust(p.x, p.y); this.effects.dust(o.x, o.y); }
  updateStoryEvent(dtReal) {
    const v = this.v, E = v.ev, L = E.e.lines || [], I = DB.Input, m = I.mouse; E.t += dtReal;
    if ((E.e.vid || E.e.panel) && !E.vidDone && (E.e.vidFirst ? E.i === 0 : E.i >= L.length)) { E.vidDone = true; DB.Cinema.seq([['vid', E.e.vid], ['panel', E.e.panel]]); return; }   // escena del anime (antes o después de las frases)
    for (const f of this.fighters) f.anim.update(dtReal * 0.6);   // todo quieto, solo respiran
    const line = L[E.i], dur = line ? 1.6 + line[1].length * 0.05 : 0;
    if (line && E.act !== E.i) { E.act = E.i; this.storyAct(line, E.i === 0); }   // cada frase: su gesto (cargar, gritar...) y, en la primera, el golpe de efecto
    // pasar frases: ENTER / ESPACIO / clic, nunca el botón de ataque, y no antes de 0,9 s (si vienes machacando no te saltas la escena)
    if (line && E.t > 0.9 && (I.isKeyPressed('Enter') || I.isKeyPressed('Space') || I.isKeyPressed('NumpadEnter') || m.clicked || (DB.Input.padDown && I.wasPressed('confirm') && !I.isKeyPressed('KeyJ')))) { if (E.t < line[1].length * 0.03) E.t = line[1].length * 0.03 + 0.01; else E.t = dur + 1; }   // tocar: completa el texto o pasa
    if (!line || E.t > dur) { E.i++; E.t = 0; if (E.i >= L.length && !((E.e.vid || E.e.panel) && !E.vidDone)) { v.phase = 'fight'; v.ev = null; this.storyApply(E.e); } }   // si queda la escena del anime, se pone antes de volver al combate
  }
  /** Gesto de quien habla en un suceso: 'charge' (eleva su poder), 'shout' (grito con onda), 'calm' (nada); sin indicarlo, las frases
      con ¡! o en mayúsculas son un grito y las que hablan de energía/poder son una carga. La primera frase abre con un destello de cine. */
  storyAct(line, first) {
    const fx = this.effects, [who, txt, act0] = line, f = this.fighters.find(x => x.alive && x.character.id === who);
    if (first) { fx.flash(0.45, '255,255,255'); this.cameraShake(7); DB.Audio.play('heavy'); if (this.arena) this.arena.punch = 0.12; }
    if (!f) return;
    const loud = /!!|[A-ZÁÉÍÓÚÑ]{5,}/.test(txt), power = /energ|poder|fuerza|kaioken|super saiyan|ultra instinto|transform|l[ií]mite|furia/i.test(txt), act = act0 || (power ? 'charge' : loud ? 'shout' : '');
    f.storyAct = act; f.storyActT = 0;
    if (act === 'charge') { if (f.form.anims.charge) { f.setState('charge'); f.play('charge', true); } f.auraT = Math.max(f.auraT || 0, 2.2); fx.shockwave(f.x, f.y - f.stats.hurtH * 0.5, 180, f.auraColor || '255,230,140'); this.cameraShake(5); DB.Audio.play('charge'); }
    else if (act === 'shout') { f.auraT = Math.max(f.auraT || 0, 1.2); fx.shockwave(f.x, f.y - f.stats.hurtH * 0.6, 260, '255,255,255'); this.cameraShake(9); if (this.arena) this.arena.punch = 0.1; DB.Audio.play('transformBoom'); }
  }
  /** POR EQUIPOS — CAMBIO (T): el guerrero activo sale y entra el siguiente de la reserva cayendo desde arriba; el que sale guarda su vida,
      su Ki y su forma para cuando vuelva. Enfriamiento de 6 s por bando. La IA cambia cuando va muy tocada. */
  /** FUSIÓN (por equipos, 1 vez por combate y bando): si el guerrero en pista es Goku o Vegeta y el otro sigue vivo en el banquillo,
      F (o el botón FUSIÓN) los fusiona: con Goku en pista, la Danza de la Fusión → GOGETA; con Vegeta en pista, los pendientes Potara →
      VEGITO. Cuesta 50 Ki, dura 25 s y luego se separan con la vida repartida. Si derrotan a la fusión, caen los dos. */
  fusionOf(side) {
    const T = this.teams; if (!T || !this.arena || this.v.phase !== 'fight' || T['fused' + side] || T['fz' + side]) return null;
    const arr = side ? T.o : T.p, idx = side ? T.oi : T.pi, cur = side ? this.opp : this.player, id = arr[idx], other = id === 'goku' ? 'vegeta' : id === 'vegeta' ? 'goku' : null;
    if (!other || !arr.slice(idx + 1).includes(other) || !cur.alive || cur.ki < 50 || !['idle', 'walk', 'guard', 'jump', 'fly'].includes(cur.state)) return null;
    const fid = id === 'goku' ? 'gogeta' : 'vegito'; return DB.Characters[fid] ? { fid, other } : null;
  }
  fuse(side) {
    const F = this.fusionOf(side); if (!F) return false; const T = this.teams, arr = side ? T.o : T.p, idx = side ? T.oi : T.pi, cur = side ? this.opp : this.player, id = arr[idx], d = this.diff;
    T.save = T.save || {}; const rA = cur.hp / cur.stats.maxHp, sv = T.save[F.other], rB = sv ? Math.min(1, sv.hp / Math.max(1, cur.stats.maxHp)) : 1;
    T['fz' + side] = { a: id, b: F.other, t: 25, form: cur.formId }; T['fused' + side] = true; arr.splice(arr.indexOf(F.other, idx + 1), 1); arr[idx] = F.fid;
    let f; if (!side) { f = new DB.Player(F.fid, cur.x, cur.y, {}); f.hpMul = 2.1; f.recalc(); DB.Progress.equip(f, this); } else f = new DB.Enemy(F.fid, cur.x, cur.y, { ai: 'duelist', boss: false, hpMul: [1.6, 2.05, 2.4][d], dmgMul: [0.6, 0.8, 1.0][d] });
    const ch = f.character, top = ['blue', 'ssj', 'base'].find(k => ch.forms[k]); if (top) f.setForm(top);
    f.hp = f.stats.maxHp * Math.min(1, (rA + rB) / 2 + 0.25); f.ki = f.stats.maxKi; f.facing = cur.facing; f.z = cur.z; f.flying = cur.flying; f.invuln = 1; f.world0 = this; f.toIdle();
    this.fighters = this.fighters.filter(q => q !== cur); this.fighters.push(f); if (side) this.opp = f; else this.player = f; this[side ? '_hudHp2' : '_hudHp'] = null;
    this.fuseFx = { t: 0, name: ch.name, how: F.fid === 'gogeta' ? '¡FU-SIÓN! ¡HA!' : '¡PENDIENTES POTARA!', col: ch.color || '#ffd23c' };
    this.hitStop = 0.5; this.effects.flash(0.9, '255,250,220'); this.effects.shockwave(f.x, f.y - 70, 260, '255,240,180'); this.effects.shockwave(f.x, f.y - 70, 160, '255,255,255'); this.cameraShake(12); DB.Audio.play('transformBoom'); if (this.arena) this.arena.punch = 0.2;
    return true;
  }
  /** Fin de la fusión: vuelven a separarse (el que estaba en pista vuelve a ella; el otro, al banquillo), con la vida de la fusión repartida. */
  defuse(side) {
    const T = this.teams, Z = T['fz' + side], arr = side ? T.o : T.p, idx = side ? T.oi : T.pi, cur = side ? this.opp : this.player, d = this.diff; if (!Z || !cur.alive) return;
    if (!['idle', 'walk', 'guard', 'jump', 'fly'].includes(cur.state) && Z.t > -3) return; const r = cur.hp / cur.stats.maxHp; T['fz' + side] = null;
    arr[idx] = Z.a; arr.splice(idx + 1, 0, Z.b); T.save = T.save || {}; let f;
    if (!side) { f = new DB.Player(Z.a, cur.x, cur.y, {}); f.hpMul = 2.1; f.recalc(); DB.Progress.equip(f, this); } else f = new DB.Enemy(Z.a, cur.x, cur.y, { ai: 'duelist', boss: false, hpMul: [1.6, 2.05, 2.4][d], dmgMul: [0.6, 0.8, 1.0][d] });
    if (Z.form && f.character.forms[Z.form]) f.setForm(Z.form); f.hp = f.stats.maxHp * Math.max(0.1, r); f.ki = f.stats.maxKi * 0.3; f.facing = cur.facing; f.z = cur.z; f.flying = cur.flying; f.invuln = 0.6; f.world0 = this; f.toIdle();
    T.save[Z.b] = { hp: f.stats.maxHp * Math.max(0.1, r), ki: f.stats.maxKi * 0.3 };
    this.fighters = this.fighters.filter(q => q !== cur); this.fighters.push(f); if (side) this.opp = f; else this.player = f; this[side ? '_hudHp2' : '_hudHp'] = null;
    this.effects.flash(0.5); this.effects.shockwave(f.x, f.y - 70, 160, '255,255,255'); this.effects.popup(f.x, f.y - 200, '¡SE SEPARAN!', '#ffffff', 24); DB.Audio.play('heavy');
  }
  tagSwap(side) {
    const T = this.teams; if (!T || !this.arena || this.v.phase !== 'fight') return false;
    const arr = side ? T.o : T.p, idx = side ? T.oi : T.pi, cur = side ? this.opp : this.player, ck = 'tagCd' + side;
    if (T['fz' + side]) return false;   // fusionados no se puede cambiar
    if (idx + 1 >= arr.length || !cur.alive || (T[ck] || 0) > 0 || !['idle', 'walk', 'guard', 'jump', 'fly'].includes(cur.state)) return false;
    T.save = T.save || {}; T.save[arr[idx]] = { hp: cur.hp, ki: cur.ki, form: cur.formId };
    [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]]; if (!side && T.lo) [T.lo[idx], T.lo[idx + 1]] = [T.lo[idx + 1], T.lo[idx]];
    const id = arr[idx], d = this.diff, x = cur.x - cur.facing * 140, y = cur.y; let f;
    if (!side) { f = new DB.Player(id, x, y, (T.lo && T.lo[idx]) || {}); f.hpMul = 2.1; f.recalc(); DB.Progress.equip(f, this); }
    else { f = new DB.Enemy(id, x, y, { ai: 'duelist', boss: false, hpMul: [1.6, 2.05, 2.4][d], dmgMul: [0.6, 0.8, 1.0][d] }); }
    const sv = T.save[id]; if (sv) { if (sv.form && f.character.forms[sv.form]) f.setForm(sv.form); f.hp = Math.min(f.stats.maxHp, sv.hp); f.ki = sv.ki; } else { const ci = f.character.intro; if (ci && f.character.forms[ci.to]) f.setForm(ci.to); f.hp = f.stats.maxHp; f.ki = f.stats.maxKi * 0.4; }
    f.facing = cur.facing; f.z = 420; f.vz = -200; f.setState('jump'); f.play(f.form.anims.fall ? 'fall' : 'jump', true); f.invuln = 0.6; f.world0 = this;
    this.fighters = this.fighters.filter(q => q !== cur); this.fighters.push(f); if (side) this.opp = f; else this.player = f;
    this[side ? '_hudHp2' : '_hudHp'] = null; T[ck] = 6;
    this.effects.flash(0.35); this.effects.shockwave(cur.x, cur.y - 60, 120, '255,255,255'); this.effects.popup(x, y - 200, '¡CAMBIO!', side ? '#ff8a8a' : '#ffd27a', 26); DB.Audio.play('swing'); DB.Audio.play('heavy'); this.cameraShake(4);
    return true;
  }
  updateVersus(dtReal) {
    { const S = this.vsStats || (this.vsStats = { maxCombo: 0, maxDmg: 0, dealt: 0, taken: 0, t: 0 }), p = this.player, o = this.opp;   // estadísticas para el RANGO final
      if (this.v.phase === 'fight') S.t += dtReal; S.maxCombo = Math.max(S.maxCombo, o.comboTaken || 0); S.maxDmg = Math.max(S.maxDmg, (o.comboTaken || 0) >= 2 ? o.comboDmg || 0 : 0);
      S.maxVar = Math.max(S.maxVar || 0, o.cTags && (o.comboTaken || 0) >= 2 ? o.cTags.size : 0); if (p.state === 'cast' && S.pst !== 'cast') S.casts = (S.casts || 0) + 1; S.pst = p.state;   // para los DESAFÍOS
      { const fl = p.state === 'attack' && p.currentAttack && p.currentAttack.flurry != null; if (fl && !S.inFl) S.flurries = (S.flurries || 0) + 1; S.inFl = fl; } if (o.ringOut) S.roWin = true; if (S.f0 == null) S.f0 = p.formId; if (p.formId !== S.f0) S.tf = true; if (!o.alive && S.koCast == null) S.koCast = p.state === 'cast' || !!p.cine;   // para los LOGROS
      if (S.o === o && o.hp < S.oh) S.dealt += S.oh - o.hp; if (S.p === p && p.hp < S.ph) S.taken += S.ph - p.hp; S.o = o; S.oh = o.hp; S.p = p; S.ph = p.hp; }
    { const T = this.teams; if (T) { T.tagCd0 = Math.max(0, (T.tagCd0 || 0) - dtReal); T.tagCd1 = Math.max(0, (T.tagCd1 || 0) - dtReal);
      if (DB.Input.wasPressed('tag')) this.tagSwap(0); if (DB.Input.wasPressed('fuse')) this.fuse(0);
      for (const sd of [0, 1]) { const Z = T['fz' + sd]; if (Z && this.v.phase === 'fight') { Z.t -= dtReal; if (Z.t <= 0) this.defuse(sd); } }
      if (this.fuseFx) { this.fuseFx.t += dtReal; if (this.fuseFx.t > 2.2) this.fuseFx = null; }
      { const oo = this.opp; if (this.fusionOf(1) && oo.hp < oo.stats.maxHp * 0.6 && Math.random() < dtReal * 0.5) this.fuse(1); }   // la CPU también se fusiona
      const o = this.opp, nx = T.o[T.oi + 1], sv = nx && T.save && T.save[nx], nk = sv ? sv.hp / Math.max(1, o.stats.maxHp) : 1;   // la IA solo cambia si quien entra está bastante mejor
      if (nx && o.alive && o.hp < o.stats.maxHp * 0.35 && nk > o.hp / o.stats.maxHp + 0.25 && Math.random() < dtReal * 0.6) this.tagSwap(1); } }
    const v = this.v, p = this.player, o = this.opp, lane = this.lane; v.t += dtReal; this.time += dtReal;
    const dt = v.phase === 'ko' && v.t < 1.3 && v.text !== 'EMPATE' ? dtReal * 0.28 : dtReal;   // K.O. a cámara lenta
    const step = () => {
      if (this.arena.updateClash(dt)) return;   // choque de rayos: todo lo demás queda congelado
      for (const f of this.fighters) { if (f.ringOut) { f.anim.update(dt); continue; } f.update(dt, this); if (f.alive && (f.state === 'idle' || f.state === 'walk' || f.state === 'guard')) { const t = this.royale ? f.foeOf(this) : f === p ? o : p; if (t) f.facing = t.x >= f.x ? 1 : -1; } }   // se miran siempre (la profundidad es libre: 3D)
      for (const q of this.projectiles) if (q.on) q.update(dt, this); for (const b of this.beams) if (b.on) b.update(dt, this); if (this.genki.on) this.genki.update(dt, this);
      this.fighters = this.fighters.filter(f => !f.removed || f === p || f === o); this.combat.update(dt);
      { const L = this.royale ? this.fighters.filter(f => f.alive && !f.ringOut) : [p, o]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (Math.abs(a.x - b.x) < 46 && Math.abs(a.y - b.y) < 30) { const s = (a.x >= b.x ? 1 : -1) * 90 * dt; a.x += s; b.x -= s; } } }   // no se atraviesan
      this.arena.checkClash();
    };
    if (this.royale && v.phase === 'fight') this.royaleUpdate(dtReal);
    if (this.bossCfg && (v.phase === 'fight' || v.phase === 'ko')) this.bossUpdate(v.phase === 'fight' ? dtReal : 0);
    if (v.phase === 'intro' && v.round === 1 && !this.practice && !this.royale) {   // PRESENTACIÓN: voz y bocadillo de cada uno
      if (!v._q && !(this.rules && this.rules.noQuotes)) { const RQ = this.rules || {}; v._q = { p: RQ.qP || DB.quoteFor(this.player.character.id, this.opp.character.id), o: RQ.qO || DB.quoteFor(this.opp.character.id, this.player.character.id) }; } }
    if (v.phase === 'intro') { const QL = v.round === 1 && !this.practice && !this.royale && (!(this.rules && this.rules.noQuotes) || this.bossCfg) ? 2.6 : 0; v.text = v.t < QL ? '' : v.t < QL + 1.4 ? (this.royale ? '¡TORNEO DEL PODER!' : this.bossCfg ? '¡JEFE: ' + this.bossCfg.name + '!' : this.teams ? `COMBATE ${v.round}` : `ROUND ${v.round}`) : '¡FIGHT!'; for (const f of this.fighters) { f.anim.update(dt); } if (v.t > 2.2 + QL) { v.phase = 'fight'; v.t = 0; v.text = ''; } }
    else if (v.phase === 'fight' && this.practice) {   // MODO PRÁCTICA: sin tiempo ni rondas; el muñeco se cura solo
      const P = this.practice; step(); v.timer = 99; v.text = '';
      if (P.infKi) p.ki = p.stats.maxKi;
      const ct = o.comboTaken || 0; if (ct > 0) { P.curHits = ct; P.curDmg = o.comboDmg || 0; P.maxHits = Math.max(P.maxHits, ct); P.maxDmg = Math.max(P.maxDmg, P.curDmg); P.regenT = 1.2; }
      if ((P.regenT -= dt) <= 0 && o.state !== 'hurt' && o.state !== 'knockdown') { o.hp = Math.min(o.stats.maxHp, o.hp + o.stats.maxHp * 1.5 * dt); }
      if (p.hp < p.stats.maxHp && p.state !== 'hurt' && p.state !== 'knockdown') p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.maxHp * 0.5 * dt);
      if (p.ringOut || o.ringOut || !o.alive || !p.alive) this.practiceReset();
      const I = DB.Input; if (I.isKeyPressed('KeyR')) this.practiceReset();
      const D = ['quieto', 'bloquea', 'salta', 'vuela', 'cpu']; for (let k = 0; k < D.length; k++) if (I.isKeyPressed('Digit' + (k + 1))) { P.dummy = D[k]; o.clearIntent(); if (o.flying && D[k] !== 'vuela') { o.flying = false; o.vz = -10; } }
      if (I.isKeyPressed('Digit0')) P.infKi = !P.infKi;
      const m = I.mouse; if (m.clicked) { const r = this.practiceRects || []; for (const b of r) if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) { m.clicked = false; if (b.d) { P.dummy = b.d; o.clearIntent(); if (o.flying && b.d !== 'vuela') { o.flying = false; o.vz = -10; } } else if (b.ki) P.infKi = !P.infKi; else if (b.combos) P.combos = !P.combos; else if (b.reset) this.practiceReset(); } }
      if (I.isKeyPressed('KeyC')) P.combos = !P.combos;
    }
    else if (v.phase === 'event') this.updateStoryEvent(dtReal);
    else if (v.phase === 'fight') {
      if (!this.storyLock) v.timer -= dt; step(); this.updateStoryLock(dt); if (v.t > 0.9) v.text = '';
      if (this.rules && this.rules.events && !this.storyLock) { const e = this.rules.events.find(x => !x.done && this.storyTrigger(x)); if (e) { e.done = true; for (const b of this.beams) b.on = false; for (const q of this.projectiles) q.on = false; if (this.arena) this.arena.clash = null; v.phase = 'event'; v.ev = { e, i: 0, t: 0 }; this.separate(); return; } }
      const over = this.royale ? (!p.alive || p.ringOut || v.timer <= 0 || !this.royaleLeft()) : (!p.alive || !o.alive || p.ringOut || o.ringOut || v.timer <= 0);
      if (over) {
        if (this.royale) { const left = this.royaleLeft(); let rw = !p.alive || p.ringOut ? 1 : !left ? 0 : -2; if (rw === -2) { const mine = p.hp / p.stats.maxHp, best = Math.max(...this.fighters.filter(f => f !== p && f.alive && !f.ringOut).map(f => f.hp / f.stats.maxHp)); rw = mine >= best ? 0 : 1; }
          v.winner = rw; v.perfect = false; v.wins[rw]++; v.text = p.ringOut ? '¡FUERA DEL RING!' : rw === 0 ? (left ? '¡TIEMPO!' : '¡ÚLTIMO EN PIE!') : 'ELIMINADO'; v.phase = 'ko'; v.t = 0; DB.Audio.play('bigBoom'); this.cameraShake(6); this.inputLock = true; for (const b of this.beams) b.on = false; for (const q of this.projectiles) q.on = false; if (rw === 1) this.koFocus = p; else { this.slowT = Math.max(this.slowT || 0, 1.2); } return; }
        let w = -1; if (this.rules && this.rules.survive && v.timer <= 0 && p.alive && !p.ringOut) w = 0; else if (p.ringOut) w = 1; else if (o.ringOut) w = 0; else if (!p.alive && !o.alive) w = 1; else if (!o.alive) w = 0; else if (!p.alive) w = 1; else { const a = p.hp / p.stats.maxHp, b = o.hp / o.stats.maxHp; w = a > b + 0.001 ? 0 : b > a + 0.001 ? 1 : -1; }
        v.winner = w; v.perfect = w >= 0 && (w === 0 ? p : o).hp >= (w === 0 ? p : o).stats.maxHp - 0.5; if (w >= 0) v.wins[w]++; v.text = p.ringOut || o.ringOut ? '¡RING OUT!' : v.timer <= 0 && p.alive && o.alive ? '¡TIEMPO!' : 'K.O.'; if (w < 0) v.text = 'EMPATE'; v.phase = 'ko'; v.t = 0; if (v.text !== 'K.O.') this.effects.flash(0.5); DB.Audio.play('bigBoom'); this.cameraShake(6); this.inputLock = true;
        for (const b of this.beams) b.on = false; for (const q of this.projectiles) q.on = false;   // se cortan las técnicas en curso
        if (v.text === '¡TIEMPO!' && w >= 0) { const loser = w === 0 ? o : p; loser.setState('hurt'); loser.play('hurt', true); loser.hitstun = 9; loser.kbx = 0; }   // por tiempo: el perdedor se queda tocado
        if (v.text === 'K.O.') { this.slowT = Math.max(this.slowT || 0, 1.4); this.koFocus = !p.alive ? p : o; const L = this.koFocus, fx = this.effects, hy = L.y - L.z - L.stats.hurtH * 0.5;   // K.O.: estallido sobre el que cae
          fx.shockwave(L.x, hy, 420, '255,255,255'); fx.shockwave(L.x, L.y, 300, '255,200,120'); fx.kiBoom(L.x, hy, 55, L.auraColor || '255,220,150'); fx.impact(L.x, hy, 5); if (DB.ImpactFrame) DB.ImpactFrame.start(this, 'ko', L, L.auraColor); for (let i = 0; i < 3; i++) fx.dust(L.x + (i - 1) * 60, L.y); this.cameraShake(16); this.after(0.3, () => { this.cameraShake(12); DB.Audio.play('bigBoom'); }); }   // K.O.: cámara lenta y zoom sobre el que cae (sin fogonazo)
      }
    } else if (v.phase === 'ko') {
      step(); if (v.t > 1.2 && v.winner >= 0) { const wf = v.winner === 0 ? p : o; if (wf.alive && (wf.state === 'idle' || wf.state === 'walk') && wf.form.anims.taunt && wf.animName !== 'taunt') { wf.setState('idle'); wf.play('taunt', true); } } if (v.t > 1.1 && v.winner >= 0) v.text = v.perfect ? '¡PERFECTO!' : (v.winner === 0 ? '¡GANAS LA RONDA!' : 'RONDA PARA EL RIVAL');
      if (v.t > 3.2) { const T = this.teams;
        if (T) { if (v.winner !== 0) T.fz0 = null; if (v.winner !== 1) T.fz1 = null; if (v.winner !== 0) T.pi++; if (v.winner !== 1) T.oi++; if (T.pi >= T.p.length || T.oi >= T.o.length) { this.vWin = T.oi >= T.o.length && T.pi < T.p.length; this.finished = true; v.phase = 'end'; } else { v.round++; this.nextBout(v.winner); } }
        else if (v.wins[0] >= this.need || v.wins[1] >= this.need) { this.vWin = v.wins[0] >= this.need; this.finished = true; v.phase = 'end'; } else { v.round++; this.newRound(); } }
    }
    this.effects.update(dt); this.camera.follow(this.player, dt); this.arena.update(dt); if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
  }

  // ----- API que usan las entidades -----
  cameraShake(a) { if (DB.Settings.shake) this.camera.shake(a); }
  notify(text, who) { if (who === this.player) this.msg = { text, t: 1.2 }; }
  attackers() { let n = 0; for (const f of this.fighters) if (f.team === 'enemy' && f.alive && f.state === 'attack') n++; return n; }
  spawnProjectile(owner, sk) { const p = this.projectiles.find(q => !q.on); if (p) p.init(owner, sk); DB.Audio.play('blast'); }
  spawnEnemy(type, x, y, enc, opts) { const e = new DB.Enemy(type, x, y, opts); e.encounter = enc || null; const ci = e.character.intro; if (ci && e.character.forms[ci.to]) e.setForm(ci.to);   // quien tiene animación inicial sale ya transformado
    this.fighters.push(e); return e; }
  /** Jefe: otro personaje jugable controlado por la IA 'duelist' (usa sus combos, técnicas y transformación). */
  spawnBoss(x, enc, hpMul) {
    const pool = DB.PLAYABLE.filter(id => id !== this.charId), id = pool[Math.floor(Math.random() * pool.length)];
    const b = this.spawnEnemy(id, x, DB.Config.FLOOR_TOP + 40, enc, { ai: 'duelist', boss: true, hpMul: hpMul || 2.6, dmgMul: 0.75 }); this.boss = b;
    this.msg = { text: `¡JEFE: ${b.character.name}!`, t: 2.4 }; this.effects.flash(0.5); DB.Audio.play('bigBoom'); return b;
  }
  onBossDown(b) { this.score += 1000; this.effects.flash(0.9); this.effects.shockwave(b.x, b.y, 300, '255,240,160'); this.hitStop = Math.max(this.hitStop, 0.25); this.cameraShake(8); DB.Audio.play('bigBoom'); this.pickups.push(new DB.Pickup(b.x - 30, b.y, 'senzu'), new DB.Pickup(b.x + 30, b.y, 'ki')); this.msg = { text: '¡JEFE DERROTADO!', t: 2.4 }; }
  nearestEnemy(of, maxDist) {
    let best = null, bd = maxDist || 1e9;
    for (const f of this.fighters) if (f.team !== of.team && f.alive) { const d = Math.abs(f.x - of.x) + Math.abs(f.y - of.y) * 2; if (d < bd) { bd = d; best = f; } }
    return best;
  }
  /** Despacho de habilidades según su tipo (datos en DB.Skills). start = inicio de la carga, fire = disparo. */
  skillStart(owner, sk) { if (sk.type === 'genki') this.genki.start(owner, sk); }
  skillFire(owner, sk) {
    if (sk.type === 'projectile') this.spawnProjectile(owner, sk);
    else if (sk.type === 'beam') { const b = this.beams.find(q => !q.on); if (b) b.init(owner, sk); DB.Audio.play('kameFire'); this.cameraShake(3); }
    else if (sk.type === 'genki') this.genki.launch();
    else if (sk.type === 'scatter') {   // BALA DISPERSA: una bola sube y estalla en el cielo; caen proyectiles sobre la zona del rival
      const S = sk.scatter, t = this.nearestEnemy(owner, 1400), cx = t ? t.x : owner.x + owner.facing * 300, cy = t ? t.y : owner.y;
      this.effects.spriteFx(S.set, S.ball, owner.x + owner.facing * 20, owner.y - 120, { vy: -620, fd: 0.12, life: 0.5 }); DB.Audio.play('blast');
      for (let i = 0; i < S.count; i++) { const d = 0.5 + i * S.every, last = i === S.count - 1;   // cada bola apunta a donde está el rival al caer (la lluvia lo persigue); la última es el remate
        this.after(d, () => { const tx = t && t.alive ? t.x : cx, ty = t && t.alive ? t.y : cy, x = tx + (last ? 0 : (Math.random() * 2 - 1) * S.spread), y = this.arena ? ty + (last ? 0 : (Math.random() * 2 - 1) * S.spread * 0.6) : Math.max(DB.Config.FLOOR_TOP, Math.min(DB.Config.FLOOR_BOTTOM, ty + (Math.random() * 2 - 1) * 40));
          this.effects.spriteFx(S.set, S.drop, x, y - 420, { vy: 1050, fd: 0.06, life: 0.4 });
          this.after(0.4, () => { this.effects.spriteFx(S.set, S.boom, x, y - 40, { fd: 0.08, scale: last ? 1.8 : 1 }); if (last) { this.effects.shockwave(x, y, 200, '255,230,150'); this.cameraShake(8); } this.combat.aoe(owner, x, last && S.finish ? S.finish : S.aoe, true, y); }); }); }
    }
    else if (sk.type === 'nova') { if (sk.selfDamage) owner.hp = Math.max(1, owner.hp - owner.stats.maxHp * sk.selfDamage); if (sk.drain) owner.hp = Math.min(owner.stats.maxHp, owner.hp + sk.drain); /* técnicas que cuestan vida */ this.effects.flash(0.5, sk.flash || '255,255,255'); this.effects.shockwave(owner.x, owner.y - 60, sk.aoe.radius, sk.flash || '255,240,200'); this.effects.shockwave(owner.x, owner.y - 60, sk.aoe.radius * 0.6, '255,255,255'); if (this.arena && this.arena.blast) this.arena.blast(owner.x, owner.y, sk.aoe.radius, sk.cost >= 70 ? 3 : 2, sk.flash); this.effects.dome(owner.x, owner.y, sk.aoe.radius * 0.8, sk.flash || '255,240,200', 0.8); this.effects.kiBoom(owner.x, owner.y - 90, Math.min(120, sk.aoe.radius * 0.3), sk.flash || '255,240,200', true); this.cameraShake(sk.aoe.shake || 8); this.combat.aoe(owner, owner.x, sk.aoe); }
    else if (sk.type === 'buff') { owner.applyBuff(sk.buff); this.effects.flash(0.35, '255,120,100'); this.effects.shockwave(owner.x, owner.y, 150, '255,80,60'); DB.Audio.play('transformBoom'); }
    else if (sk.type === 'melee') { owner.hitSet.clear(); DB.Audio.play('swing'); const at = sk.attack || {}; this.effects.slash(owner.x + owner.facing * ((at.ox || 40) + (at.w || 80) * 0.45), owner.y - owner.z - owner.stats.hurtH * 0.55, owner.facing, Math.max(46, (at.w || 80) * 0.7), owner.auraColor || '200,230,255'); const lastE = owner.currentSkill === sk && sk.lastAttack && sk.timeline[owner.castIdx] && sk.timeline[owner.castIdx].last; if (lastE) { this.cameraShake(8); this.effects.shockwave(owner.x + owner.facing * 80, owner.y, 150, owner.auraColor || '200,230,255'); this.effects.dust(owner.x + owner.facing * 60, owner.y); }   // remate más fuerte (sk.lastAttack)
      this.combat.meleeHit(owner, lastE ? Object.assign({}, sk.attack, sk.lastAttack) : sk.attack, owner.hitSet); }
    else if (sk.type === 'blink' && sk.attack) { owner.hitSet.clear(); this.effects.dust(owner.x, owner.y); this.effects.shockwave(owner.x, owner.y, 120, '255,230,200'); this.combat.meleeHit(owner, sk.attack, owner.hitSet); }
  }
  /** Teletransporte / emerger: mueve al lanzador junto al enemigo más cercano (o hacia delante si no hay ninguno). */
  blink(owner, sk) {
    const t = this.nearestEnemy(owner, 900), dir = t ? (t.x >= owner.x ? 1 : -1) : owner.facing;
    const tc = (owner.form.aura && owner.form.aura.color) || '255,255,255'; this.effects.teleport(owner.x, owner.y, tc);
    if (sk.move === 'front') { owner.x = t ? t.x - dir * (sk.dist || 230) : owner.x + owner.facing * 250; owner.y = t ? t.y : owner.y; owner.facing = t ? dir : owner.facing; }   // aparece justo frente al enemigo, mirándolo
    else if (sk.move === 'under') { owner.x = t ? t.x : owner.x + dir * 250; owner.y = t ? t.y : owner.y; owner.facing = dir; }
    else { owner.x = t ? t.x + dir * 85 : owner.x + owner.facing * 300; owner.y = t ? t.y : owner.y; owner.facing = t ? -dir : owner.facing; }   // aparece a la espalda del enemigo
    this.constrain(owner); this.effects.teleport(owner.x, owner.y, tc);
  }
  /** Muerte de un enemigo: puntuación, experiencia y subida de nivel del jugador (progresión inicial). */
  onKill(f) {
    if (f.character.id.indexOf('saibaman') === 0 && !f.isBoss && Math.random() < 0.22) this.pickups.push(new DB.Pickup(f.x, f.y, Math.random() < 0.5 ? 'senzu' : 'ki'));
    else if (!this.arena && !this.ballDrop && DB.Progress && DB.Progress.P.balls.some(b => !b) && Math.random() < (DB.Progress.P.own.radar ? 0.05 : 0.025)) { this.ballDrop = true; this.pickups.push(new DB.Pickup(f.x, f.y, 'ball')); this.msg = { text: '¡UNA BOLA DE DRAGÓN!', t: 1.6 }; }   // como mucho una por partida
    this.kills++; this.score += 100 + 10 * Math.min(this.combat.combo, 20); this.xp += 10; const p = this.player;
    while (this.xp >= 40 * p.level) {
      this.xp -= 40 * p.level; p.level++; p.setForm(p.formId); p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.maxHp * 0.25);
      this.msg = { text: `¡NIVEL ${p.level}!`, t: 2 }; this.effects.shockwave(p.x, p.y, 140, '255,230,120'); DB.Audio.play('levelUp');
    }
  }
  /** Mantiene a cada luchador dentro del escenario; el jugador además dentro de la pantalla. */
  constrain(f) {
    if (this.arena) { this.arena.constrain(f); return; }   // duelo 3D: la plataforma elíptica manda
    const C = DB.Config, cam = this.camera; f.y = Math.max(C.FLOOR_TOP, Math.min(C.FLOOR_BOTTOM, f.y));
    let lo = 40, hi = this.stage.length - 40;
    if (f === this.player) { lo = Math.max(lo, cam.x + 50); hi = Math.min(hi, cam.x + C.VIEW_W - 50); }
    f.x = Math.max(lo, Math.min(hi, f.x));
  }
  // ----- Modo arcade: encuentros (oleadas con bloqueo de cámara) -----
  updateEncounters() {
    const p = this.player, C = DB.Config;
    for (const enc of this.stage.pending) {
      const one = !!this.stage.data.bg, idx = this.stage.pending.indexOf(enc);
      let go = !enc.triggered && p.x >= enc.x;
      if (one && !enc.triggered) { go = false; if (idx === 0 || this.stage.pending[idx - 1].done) { if (enc.readyAt == null) enc.readyAt = this.time + (idx ? 1.6 : 1.2); go = this.time >= enc.readyAt; } }   // mapa de una pantalla: las oleadas salen una tras otra
      if (go) {
        enc.triggered = true; this.lock = enc; const lockX = Math.max(this.camera.minX, Math.min(this.stage.length - C.VIEW_W, enc.x - 330));
        this.camera.minX = this.camera.maxX = lockX;
        enc.enemies.forEach((type, i) => {   // cada elemento: 'saibaman' o {type, boss, hpMul, dmgMul}
          const right = i % 2 === 0, x = right ? lockX + C.VIEW_W + 50 + (i >> 1) * 70 : lockX - 50 - (i >> 1) * 70;
          const spec = typeof type === 'string' ? { type } : type;
          if (spec.type === 'boss') this.spawnBoss(x, enc, spec.hpMul);
          else if (spec.boss) { const b = this.spawnEnemy(spec.type, x, C.FLOOR_TOP + 40, enc, { ai: 'duelist', boss: true, hpMul: spec.hpMul || 2, dmgMul: spec.dmgMul || 0.8 }); this.boss = b; if (spec.form && b.character.forms[spec.form]) b.setForm(spec.form); if (this.entry && this.entry.bossLines && this.entry.bossLines.length && !this.bossTalked) { this.bossTalked = true; this.pendingDialogue = this.entry.bossLines; } this.msg = { text: `¡JEFE: ${b.character.name}!`, t: 2.4 }; this.effects.flash(0.5); DB.Audio.play('bigBang'); }
          else this.spawnEnemy(spec.type, x, C.FLOOR_TOP + 10 + Math.random() * (C.FLOOR_BOTTOM - C.FLOOR_TOP - 20), enc);
        });
        this.msg = { text: `OLEADA ${this.stage.pending.indexOf(enc) + 1}/${this.stage.pending.length}`, t: 2 };
      }
      if (enc.triggered && !enc.done && !this.fighters.some(f => f.encounter === enc && f.alive)) {
        enc.done = true; this.lock = null; this.camera.minX = this.camera.x; this.camera.maxX = this.stage.length - C.VIEW_W; this.goT = 4;
      }
    }
    if (this.stage.pending.every(e => e.done) && p.alive && (this.stage.data.bg || p.x >= this.stage.length - 90)) this.finished = true;
  }
  // ----- Supervivencia: oleadas infinitas con dificultad creciente -----
  updateSurvival(dt) {
    if (this.fighters.some(f => f.team === 'enemy' && f.alive)) return;
    if (this.wave > 0 && this.waveT <= 0 && !this.waveClearedPaid) { this.waveClearedPaid = true; this.score += 200 * this.wave; const p = this.player; p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.maxHp * 0.2); p.ki = Math.min(p.stats.maxKi, p.ki + 30); }
    this.waveT -= dt; if (this.waveT > 0) return;
    this.wave++; this.waveT = 3; this.waveClearedPaid = false; const isBoss = this.wave % 5 === 0, n = isBoss ? 2 : Math.min(10, 2 + this.wave), casters = isBoss ? 0 : Math.min(4, Math.floor(this.wave / 2));
    if (isBoss) this.spawnBoss(this.stage.length - 70, null, 2 + this.wave / 5 * 0.6);
    for (let i = 0; i < n; i++) {
      const left = i % 2 === 0, bombers = Math.min(4, Math.floor(this.wave / 3)), type = i < casters ? 'saibamanCaster' : i < casters + bombers ? 'saibamanBomber' : 'saibaman', x = left ? 70 : this.stage.length - 70, y = DB.Config.FLOOR_TOP + 10 + Math.random() * 100;
      this.spawnEnemy(type, x, y); this.effects.shockwave(x, y, 70, '200,255,120');
    }
    this.msg = { text: `OLEADA ${this.wave}`, t: 2 };
  }
  // ----- Entrenamiento: muñecos que reaparecen, Ki infinito -----
  spawnDummies() { [560, 700, 830].forEach((x, i) => this.spawnEnemy('saibamanDummy', x, 420 + (i % 2) * 40)); }
  updateTraining(dt) {
    this.player.ki = this.player.stats.maxKi;
    if (!this.fighters.some(f => f.team === 'enemy' && f.alive)) { this.trainT += dt; if (this.trainT > 1.5 && !this.fighters.some(f => f.team === 'enemy')) { this.trainT = 0; this.spawnDummies(); } }
  }
  after(t, fn) { this.timers.push({ t, fn }); }
  runTimers(dt) { for (let i = this.timers.length - 1; i >= 0; i--) { const q = this.timers[i]; q.t -= dt; if (q.t <= 0) { this.timers.splice(i, 1); try { q.fn(); } catch (e) { console.error(e); } } } }
  update(dt) {
    if (DB.ImpactFrame) DB.ImpactFrame.update(this, dt); if (DB.CutIn) DB.CutIn.update(this, dt);
    if (this.royale && this.v && this.v.phase === 'fight') { this.slowT = 0; this.hitStop = Math.min(this.hitStop, 0.02); }   // TORNEO DEL PODER: sin parones por golpes fuertes ni cámara lenta (cortan el ritmo con tantos luchadores)
    if (this.slowT > 0) { this.slowT -= dt; dt *= 0.3; }   // cámara lenta tras golpes brutales
    this.runTimers(dt);
    if (this.hitStop > 0) { this.hitStop -= dt; this.effects.update(dt); if (this.player && this.player.bufferInput && !this.inputLock) this.player.bufferInput(); if (this.p2 && this.opp && this.opp.bufferInput && !this.inputLock) this.opp.bufferInput(); return; }     // congelación breve al impactar (peso del golpe)
    if (this.mode === 'versus') { this.updateVersus(dt); return; }
    this.time += dt;
    if (this.mode === 'arcade') this.updateEncounters(); else if (this.mode === 'survival') this.updateSurvival(dt); else this.updateTraining(dt);
    for (const f of this.fighters) f.update(dt, this);
    // Separación entre enemigos: evita que se superpongan o se acumulen
    const en = this.fighters.filter(f => f.team !== 'player' && f.alive);
    for (let i = 0; i < en.length; i++) for (let j = i + 1; j < en.length; j++) {
      const a = en[i], b = en[j], dx = a.x - b.x, dy = a.y - b.y;
      if (Math.abs(dx) < 38 && Math.abs(dy) < 14) { const s = (dx >= 0 ? 1 : -1) * 40 * dt; a.x += s; b.x -= s; const sy = (dy >= 0 ? 1 : -1) * 30 * dt; a.y += sy; b.y -= sy; }
    }
    for (const k of this.pickups) k.update(dt, this); this.pickups = this.pickups.filter(k => k.life > 0);
    for (const p of this.projectiles) if (p.on) p.update(dt, this);
    for (const b of this.beams) if (b.on) b.update(dt, this);
    if (this.genki.on) this.genki.update(dt, this);
    this.fighters = this.fighters.filter(f => !f.removed);
    this.combat.update(dt); this.effects.update(dt); this.camera.follow(this.player, dt);
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null; if (this.goT > 0) this.goT -= dt;
  }
  draw(ctx) {
    if (this.arena) { this.arena.draw(ctx); return; }
    const C = DB.Config, cam = this.camera, camX = cam.renderX; ctx.save(); ctx.translate(-C.OX, cam.oy | 0);   // el mundo ocupa todo el ancho visible
    this.stage.draw(ctx, camX);
    // Orden de dibujado por profundidad: lo más cercano a la cámara (mayor y) se pinta encima
    const list = [];
    for (const f of this.fighters) if (f.x - camX > -220 && f.x - camX < C.VIEW_W + 220) list.push(f);   // descarta lo que está fuera de pantalla
    for (const p of this.projectiles) if (p.on) list.push(p);
    for (const b of this.beams) if (b.on) list.push(b);
    for (const k of this.pickups) list.push(k);
    if (this.genki.on) list.push(this.genki);
    list.sort((a, b) => a.y - b.y);
    for (const e of list) e.draw(ctx, camX, this.effects);
    this.effects.draw(ctx, camX);
    if (C.DEBUG_BOXES) this.drawDebug(ctx, camX);
    ctx.restore(); this.effects.drawFlash(ctx);
  }
  drawDebug(ctx, camX) {
    ctx.lineWidth = 1;
    for (const f of this.fighters) { ctx.strokeStyle = f.team === 'player' ? '#0f0' : '#0cf'; ctx.strokeRect(f.hurtBox.x1 - camX, f.y - f.stats.hurtH, f.stats.hurtW, f.stats.hurtH); ctx.strokeRect(f.x - camX - 2, f.y - 2, 4, 4); }
    ctx.strokeStyle = '#f33'; for (const d of this.combat.debug) ctx.strokeRect(d.x1 - camX, d.y - 120, d.x2 - d.x1, 120);
  }
};
