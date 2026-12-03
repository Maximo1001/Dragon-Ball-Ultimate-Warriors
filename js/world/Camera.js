/* Cámara lateral con seguimiento suavizado, límites (bloqueo en encuentros) y sacudida moderada. */
DB.Camera = class {
  constructor(stageLength) { this.x = 0; this.minX = 0; this.maxX = stageLength - DB.Config.VIEW_W; this.stageLength = stageLength; this.shakeAmp = 0; this.ox = 0; this.oy = 0; }
  follow(target, dt) {
    const want = target.x - DB.Config.VIEW_W / 2 + target.facing * 60;           // ligero adelanto hacia donde mira
    const goal = Math.max(this.minX, Math.min(this.maxX, want));
    this.x += (goal - this.x) * Math.min(1, 5 * dt);                             // suavizado exponencial, sin saltos
    this.x = Math.max(this.minX, Math.min(this.maxX, this.x));
    this.shakeAmp = Math.max(0, this.shakeAmp - 22 * dt);
    this.ox = this.shakeAmp ? (Math.random() * 2 - 1) * this.shakeAmp : 0;
    this.oy = this.shakeAmp ? (Math.random() * 2 - 1) * this.shakeAmp : 0;
  }
  shake(a) { this.shakeAmp = Math.min(8, Math.max(this.shakeAmp, a)); }          // tope: sacudidas moderadas
  get renderX() { return Math.round(this.x + this.ox); }
};
