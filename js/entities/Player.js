/* Jugador: un Fighter cuyo `intent` sale del teclado (controles centralizados en DB.Config.CONTROLS). */
DB.Player = class extends DB.Fighter {
  constructor(charId, x, y, loadout) { super({ character: DB.Characters[charId || 'goku'], team: 'player', x, y, loadout }); }
  readInput() {
    const I = DB.Input, it = this.intent;
    it.mx = (I.isDown('right') ? 1 : 0) - (I.isDown('left') ? 1 : 0);
    it.my = (I.isDown('down') ? 1 : 0) - (I.isDown('up') ? 1 : 0);
    it.dash = I.wasPressed('dash'); it.charge = I.isDown('charge'); it.guard = I.isDown('guard');
    it.attack = I.wasPressed('attack'); it.skill = I.wasPressed('skill'); it.special = I.wasPressed('special'); it.special2 = I.wasPressed('special2'); it.ultimate = I.wasPressed('ultimate');
    it.jump = I.wasPressed('jump'); it.transform = I.wasPressed('transform'); it.grab = I.wasPressed('grab'); it.heavy = I.wasPressed('heavy');
    if (this.forceSlot) { it[this.forceSlot] = true; this.forceSlot = null; }   // HISTORIA: un suceso lanza la técnica (p. ej. la Genkidama final)
  }
  update(dt, world) { if (this.alive && !world.inputLock) this.readInput(); else this.clearIntent(); super.update(dt, world); }   // inputLock: fin de ronda (no se puede seguir atacando)
};
