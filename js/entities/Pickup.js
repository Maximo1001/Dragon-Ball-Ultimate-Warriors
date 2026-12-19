/* Objetos que sueltan los enemigos: Senzu (cura vida) y orbe de Ki (recarga Ki). Se recogen al pasar por encima. */
DB.Pickup = class {
  constructor(x, y, type) { this.x = x; this.y = y; this.type = type; this.t = 0; this.life = type === 'ball' ? 25 : 12; }
  update(dt, world) {
    this.t += dt; this.life -= dt; const p = world.player;
    if (p.alive && Math.abs(p.x - this.x) < 46 && Math.abs(p.y - this.y) < 34) {
      if (this.type === 'ball') { const b = DB.Progress.ball(); DB.Settings.save(); world.msg = { text: b == null ? '¡BOLA DE DRAGÓN!' : `¡ESFERA DE ${b + 1} ESTRELLA${b ? 'S' : ''}!`, t: 2 }; world.effects.shockwave(p.x, p.y - 60, 160, '255,190,60'); }
      else if (this.type === 'senzu') { p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.maxHp * 0.35); world.msg = { text: '¡SENZU! +VIDA', t: 1.2 }; }
      else { p.ki = Math.min(p.stats.maxKi, p.ki + 35); world.msg = { text: '¡ORBE DE KI!', t: 1.2 }; }
      world.effects.shockwave(p.x, p.y, 70, this.type === 'senzu' ? '140,255,140' : '120,200,255'); DB.Audio.play('levelUp'); this.life = 0;
    }
  }
  draw(ctx, camX) {
    const sx = this.x - camX, bob = Math.sin(this.t * 5) * 4, blink = this.life < 3 && Math.floor(this.t * 8) % 2; if (blink) return;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sx, this.y, 16, 5, 0, 0, 6.283); ctx.fill();
    if (this.type === 'ball') { const y = this.y - 24 + bob, gl = ctx.createRadialGradient(sx, y, 4, sx, y, 34); gl.addColorStop(0, `rgba(255,200,80,${0.5 + 0.2 * Math.sin(this.t * 6)})`); gl.addColorStop(1, 'rgba(255,150,30,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - 34, y - 34, 68, 68); DB.ShenronDraw.ball(ctx, sx, y, 13, 4, 1); return; }   // la esfera brilla y bota
    if (this.type === 'senzu') { ctx.fillStyle = '#5ccf4a'; ctx.beginPath(); ctx.ellipse(sx, this.y - 18 + bob, 11, 7, 0.5, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#1d5a14'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(sx - 5, this.y - 22 + bob, 4, 2); }
    else { const g = ctx.createRadialGradient(sx, this.y - 18 + bob, 2, sx, this.y - 18 + bob, 15); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#6cc4ff'); g.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 16, this.y - 34 + bob, 32, 32); }
  }
};
