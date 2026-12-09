/* Enemigo: un Fighter cuyo `intent` lo decide un módulo de IA (DB.AI[character.ai]). */
DB.Enemy = class extends DB.Fighter {
  constructor(typeId, x, y, opts) {
    opts = opts || {}; super({ character: DB.Characters[typeId], team: 'enemy', x, y, facing: -1, ai: opts.ai, hpMul: opts.hpMul, dmgMul: opts.dmgMul }); this.isBoss = !!opts.boss;
    this.ai = { cooldown: 0.8 + Math.random() * 1.2, slot: (Math.random() - 0.5) * 60, depth: (Math.random() - 0.5) * 50, wander: Math.random() * 6, phase: 'move', chargeT: 0, fire: false, comboLeft: 0, guardT: 0, transformed: false };
    if (this.isBoss) { this.hp = this.stats.maxHp; this.ki = this.stats.maxKi; }
    if (this.aiName === 'duelist' || this.character.ai === 'duelist') for (const s of ['skill', 'special', 'special2', 'ultimate']) this.loadout[s] = Math.floor(Math.random() * Math.max(1, this.skillOptions(s).length));   // cada jefe elige técnicas distintas
  }
  /** JEFES DEL BEAT 'EM UP POR FASES: al 50 % se transforma (o, si no puede, se cura un poco), se vuelve más agresivo y llama refuerzos
      de la tropa del escenario; al 20 % da el último esfuerzo (Ki al máximo y modo Sparking). Un instante intocable en cada cambio. */
  bossPhases(world) {
    const r = this.hp / this.stats.maxHp, fx = world.effects, hy = this.y - this.stats.hurtH - 40;
    if (!this.phase2 && r < 0.5 && ['idle', 'walk', 'hurt', 'guard'].includes(this.state)) { this.phase2 = true; this.invuln = 1.2; this.toIdle();
      if (this.form.next && this.character.forms[this.form.next]) { this.setForm(this.form.next); fx.flash(0.6); } else this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.maxHp * 0.12);
      this.dmgMul = (this.dmgMul || 1) * 1.15; this.ai.cooldown = 0; fx.shockwave(this.x, this.y - 70, 220, this.auraColor || '255,230,150'); world.cameraShake(8); fx.popup(this.x, hy, '¡FASE 2!', '#ff8a4a', 26); DB.Audio.play('transformBoom');
      const sid = world.stage && world.stage.data && world.stage.data.id; for (let i = 0; i < 2; i++) { const t = DB.gruntFor ? DB.gruntFor(sid, 'saibaman', i + 5) : 'saibaman', x = world.camera.x + (i ? -40 : DB.Config.VIEW_W + 40); world.spawnEnemy(t, x, DB.Config.FLOOR_TOP + 20 + i * 40, this.encounter); }   // refuerzos
    }
    if (this.phase2 && !this.phase3 && r < 0.2 && ['idle', 'walk', 'hurt', 'guard'].includes(this.state)) { this.phase3 = true; this.invuln = 0.8; this.ki = this.stats.maxKi; this.sparkT = 9; this.recalc(); fx.shockwave(this.x, this.y - 70, 260, '255,214,60'); fx.popup(this.x, hy, '¡ÚLTIMO ESFUERZO!', '#ffd23c', 24); world.cameraShake(6); }
  }
  update(dt, world) {
    if (world.inputLock) { this.clearIntent(); return DB.Fighter.prototype.update.call(this, dt, world); }   // fin de ronda: la CPU deja de atacar
    const brain = DB.AI[this.aiName || this.character.ai];
    const pm = world.practice && world.opp === this ? world.practice.dummy : null;
    if (pm && pm !== 'cpu') { this.clearIntent(); const it = this.intent, p = world.player;   // MODO PRÁCTICA: muñeco con comportamiento elegido
      if (pm === 'bloquea' && p && (this.state === 'idle' || this.state === 'walk' || this.state === 'guard')) { this.facing = p.x >= this.x ? 1 : -1; it.guard = true; }
      if (pm === 'salta' && this.state === 'idle' && this.stateTime > 0.8) it.jump = true;
      if (pm === 'vuela' && !this.flying && this.state === 'idle') { if (this.z <= 0) it.jump = true; } if (pm === 'vuela' && this.state === 'jump' && this.vz < 100 && !this.flying) this.startFly(world);
    } else if (this.alive && brain) brain.think(this, dt, world); else this.clearIntent();
    if (this.armorT > 0) { this.armorT -= dt; if (this.armorT <= 0 && this.armor < this.character.armorHits && this.alive) { this.armor = this.character.armorHits; world.effects.popup(this.x, this.y - this.stats.hurtH - 20, 'BLINDAJE REPARADO', '#bcd4ff', 15); } }
    if (this.isBoss && !world.arena && this.alive) this.bossPhases(world);
    super.update(dt, world);
  }
};
