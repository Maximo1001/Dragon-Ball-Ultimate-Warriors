/* Enemigo: un Fighter cuyo `intent` lo decide un módulo de IA (DB.AI[character.ai]). */
DB.Enemy = class extends DB.Fighter {
  constructor(typeId, x, y, opts) {
    opts = opts || {}; super({ character: DB.Characters[typeId], team: 'enemy', x, y, facing: -1, ai: opts.ai, hpMul: opts.hpMul, dmgMul: opts.dmgMul }); this.isBoss = !!opts.boss;
    this.ai = { cooldown: 0.8 + Math.random() * 1.2, slot: (Math.random() - 0.5) * 60, depth: (Math.random() - 0.5) * 50, wander: Math.random() * 6, phase: 'move', chargeT: 0, fire: false, comboLeft: 0, guardT: 0, transformed: false };
    if (this.isBoss) { this.hp = this.stats.maxHp; this.ki = this.stats.maxKi; }
    if (this.aiName === 'duelist' || this.character.ai === 'duelist') for (const s of ['skill', 'special', 'special2', 'ultimate']) this.loadout[s] = Math.floor(Math.random() * Math.max(1, this.skillOptions(s).length));   // cada jefe elige técnicas distintas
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
    super.update(dt, world);
  }
};
