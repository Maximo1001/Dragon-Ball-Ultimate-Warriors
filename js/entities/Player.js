/* Jugador: un Fighter cuyo `intent` sale del teclado (controles centralizados en DB.Config.CONTROLS). */
DB.Player = class extends DB.Fighter {
  constructor(charId, x, y, loadout, team) { super({ character: DB.Characters[charId || 'goku'], team: team || 'player', x, y, loadout }); this.human = true; this.ctl = team ? 2 : 1; }
  get inp() { return this.ctl === 2 ? DB.Input.p2 : DB.Input; }   // 2 JUGADORES: el segundo lee sus propias teclas / mando
  readInput() {
    const I = this.inp, it = this.intent;
    it.mx = (I.isDown('right') ? 1 : 0) - (I.isDown('left') ? 1 : 0);
    it.my = (I.isDown('down') ? 1 : 0) - (I.isDown('up') ? 1 : 0);
    it.dash = I.wasPressed('dash'); it.charge = I.isDown('charge'); it.guard = I.isDown('guard');
    it.attack = I.wasPressed('attack'); it.skill = I.wasPressed('skill'); it.special = I.wasPressed('special'); it.special2 = I.wasPressed('special2'); it.ultimate = I.wasPressed('ultimate');
    it.jump = I.wasPressed('jump'); it.transform = I.wasPressed('transform'); it.grab = I.wasPressed('grab'); it.heavy = I.wasPressed('heavy');
    if (this.pend && this.pend.size) { for (const a of this.pend) it[a] = true; this.pend.clear(); }
    if (this.world0 && this.world0.arena) {   // BÚFER DE ENTRADA (1 VS 1): golpe / golpe fuerte pulsados justo antes de poder actuar (al caer, al acabar un dash o un aturdimiento) salen en cuanto puedes
      const busy = ['hurt', 'knockdown', 'cast', 'transform', 'land', 'guardBreak'].includes(this.state), free = this.state === 'idle' || this.state === 'walk';
      if (!this.ibuf) this.ibuf = {}; for (const a of ['attack', 'heavy']) { if (it[a] && busy) { this.ibuf[a] = 10; it[a] = false; } else if (this.ibuf[a] > 0) { this.ibuf[a]--; if (free) { it[a] = true; this.ibuf[a] = 0; } } } }   // pulsaciones hechas durante la congelación del golpe: no se pierden
    if (this.forceSlot) { it[this.forceSlot] = true; this.forceSlot = null; this.evCast = true; }   // HISTORIA: un suceso lanza la técnica (p. ej. la Genkidama final)
  }
  /** Durante la congelación del impacto (hitstop) no se actualiza nadie: se guardan las pulsaciones para el primer fotograma siguiente
      (antes se perdían y el combo se cortaba al pulsar justo al golpear). */
  bufferInput() { const I = this.inp; if (!this.pend) this.pend = new Set(); for (const a of ['attack', 'heavy', 'jump', 'dash', 'skill', 'special', 'special2', 'ultimate', 'grab']) if (I.wasPressed(a)) this.pend.add(a); }
  update(dt, world) { if (this.alive && !world.inputLock) this.readInput(); else this.clearIntent(); super.update(dt, world); }   // inputLock: fin de ronda (no se puede seguir atacando)
};
/** 2 JUGADORES: el rival lo maneja otra persona (bando 'enemy', controles del jugador 2). */
DB.Player2 = class extends DB.Player { constructor(charId, x, y, loadout) { super(charId, x, y, loadout, 'enemy'); this.facing = -1; } };
