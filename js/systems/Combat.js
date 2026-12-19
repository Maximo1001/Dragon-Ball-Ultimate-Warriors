/* Detección de impactos. Hitbox = rectángulo horizontal delante del atacante (datos del ataque);
   Hurtbox = anchura del objetivo. Un golpe conecta si hay solape en X y la diferencia de profundidad (Y) es tolerable. */
DB.Combat = class {
  constructor(world) { this.world = world; this.debug = []; this.combo = 0; this.comboT = 0; this.comboMax = 0; this.comboDmg = 0; this.lastDmg = 0; }
  /** Multiplicador de daño por dificultad (solo afecta al daño que hacen los enemigos). */
  /** ENLACE DE COMBO (1 VS 1): un golpe de la cadena deja al rival aturdido justo lo necesario para que el siguiente golpe (o un remate:
      lanzador, golpe fuerte, técnica) entre si lo encadenas a tiempo. Antes la cadena era más lenta que el aturdimiento y se escapaba a mitad. */
  link(att, t) {
    const A = att.anim, d = A.def; let rem = 0; if (d) { for (let i = A.frame; i < d.frames.length; i++) rem += A.frameDur(i); rem = Math.max(0, rem - A.t); }
    const nx = att.character.attacks[att.comboStep + 1]; let to = 0.3;
    if (nx) { const nd = att.form.anims[nx.anim]; if (nd) { to = 0.1; const hf = nd.hit != null ? nd.hit : nx.hitFrame || 0; const sp = att.atkSpeed ? att.atkSpeed(nd) : 1; for (let i = 0; i < hf; i++) to += (nd.dur ? nd.dur[Math.min(i, nd.dur.length - 1)] / 1000 : 1 / (nd.fps || 12)) / sp; } }
    t.hitstun = Math.min(1.1, Math.max(t.hitstun || 0, rem + to + 0.08)); t.stateTime = 0;
  }
  dm(att) {   // multiplicador de daño: dificultad + PASIVAS del atacante (daño fijo, con poca vida, furia acumulada)
    const P = att.pas || {}, low = (P.dmgLow && att.hp / att.stats.maxHp < P.dmgLow.hp ? P.dmgLow.mul : 1) * (att.cap && att.cap.low && att.hp / att.stats.maxHp < 0.3 ? 1 + att.cap.low : 1);   // + cápsula ZENKAI
    const ult = att.ultK0 != null && this.world.time - att.ultK0 < 6 ? 1.4 : 1;   // definitivo en 1 VS 1 (sus golpes y proyectiles durante unos segundos)
    return (att.team === 'enemy' && !att.human ? DB.Settings.enemyDamage() : 1) * (att.dmgMul || 1) * (P.dmgMul || 1) * low * (1 + (att.rageK || 0)) * ult;
  }
  meleeHit(att, atk, hitSet) {
    const w = this.world, C = DB.Config, G = att.giant || 1, x1 = att.x + att.facing * atk.hitbox.ox * G, x2 = x1 + att.facing * atk.hitbox.w * G;
    const lo = Math.min(x1, x2), hi = Math.max(x1, x2); this.debug.push({ x1: lo, x2: hi, y: att.y, t: 0.12 });
    let hits = 0;
    for (const t of w.fighters) {
      if (t === att || t.team === att.team || !t.alive) continue;
      if (Math.abs(t.y - att.y) > C.DEPTH_TOLERANCE * Math.max(G, t.giant || 1) || Math.abs(t.z - att.z) > 90 * Math.max(G, t.giant || 1)) continue;   // profundidad y altura
      if (hitSet && hitSet.has(t)) continue;
      const hb = t.hurtBox; if (hb.x2 < lo || hb.x1 > hi) continue;
      const cb = att.ctrBoost > 0 ? 1.5 : 1;   // CONTRAATAQUE tras guardia / esquiva perfecta: pega un 50 % más y aturde más
      const r = t.takeHit({ damage: atk.damage * att.stats.strength * this.dm(att) * cb, dir: att.facing, knockback: atk.knockback * (cb > 1 ? 1.4 : 1), stun: (atk.stun || 0) + (cb > 1 ? 0.2 : 0), knockdown: atk.knockdown, launch: atk.launch, unblockable: atk.unblockable || cb > 1, heavy: atk.heavy, bounce: atk.bounce, upper: atk.upper, counter: cb > 1, hard: att.state === 'cast' && ((att.currentSkill && att.currentSkill.cost) || 0) >= 30, src: att });
      if (cb > 1 && r === true) { att.ctrBoost = 0; this.world.effects.pfx('crit', t.x, t.y - t.z - t.stats.hurtH * 0.5, att.facing, 2.4); this.world.effects.popup(t.x, t.y - t.z - t.stats.hurtH - 30, '¡CONTRAATAQUE!', '#ffe27a', 26); this.world.effects.flash(0.12, '255,240,200'); this.world.cameraShake(8); this.world.hitStop = Math.max(this.world.hitStop, 0.1); }
      if (r === true) att.connected = att.currentAttack;   // para la RÁFAGA: el último golpe de la cadena ha conectado
      if (r) {
        if (hitSet) hitSet.add(t); hits++; this.onHit(att, t, atk.shake, atk.hitstop, atk.knockdown ? 3 : 1, atk.damage, r);
        if (this.world.arena && r === true && att.state === 'attack' && t.state === 'hurt' && !atk.knockdown && !atk.heavy && !(atk.launch >= 700)) this.link(att, t);
        att.ki = Math.min(att.stats.maxKi, att.ki + (atk.kiGain || 0));
      }
    }
    return hits;
  }
  projectileHit(p) {
    const C = DB.Config;
    for (const t of this.world.fighters) {
      if (t.team === p.team || !t.alive) continue;
      if (p.hitIds && p.hitIds.has(t)) continue;   // atraviesa (o fue esquivado): una vez por rival   // atraviesa: golpea una vez a cada rival
      if (Math.abs(t.y - p.y) > C.DEPTH_TOLERANCE + 6) continue;
      if (Math.abs(t.x - p.x) > t.stats.hurtW / 2 + p.sk.radius) continue;
      if (this.world.arena && Math.abs(t.z + t.stats.hurtH * 0.5 - p.z) > t.stats.hurtH * 0.6 + p.sk.radius) continue;   // duelo 3D: la altura cuenta (combate aéreo)
      if (t.deflectT > 0 && (p.sk.cost || 0) < 40 && !p.sk.homing && t.state !== 'hurt' && t.state !== 'knockdown') {   // DESVÍO: H en el momento justo devuelve la bola de Ki
        t.deflectT = 0; p.dir *= -1; p.ky = -(p.ky || 0); p.kz = -(p.kz || 0); p.owner = t; p.team = t.team; p.travel = 0; p.hitIds = null; p.damage *= 1.2; t.facing = p.dir; t.ki = Math.min(t.stats.maxKi, t.ki + 6);
        this.world.effects.shockwave(p.x, p.y - p.z, 90, '255,255,255'); this.world.effects.popup(t.x, t.y - t.z - t.stats.hurtH - 20, '¡DESVIADA!', '#7fdcff', 22); this.world.hitStop = Math.max(this.world.hitStop, 0.08); DB.Audio.play('hit'); return; }
      const r = t.takeHit({ damage: p.damage * this.dm(p.owner), dir: p.dir, knockback: p.sk.knockback, stun: p.sk.stun, knockdown: p.sk.knockdown, kind: 'ki', hard: (p.sk.cost || 0) >= 30, src2: p.owner });
      if (r === 'dodged') { this.onHit(p.owner, t, 0, 0, 0, 0, r); (p.hitIds || (p.hitIds = new Set())).add(t); continue; }
      if (r) {
        this.onHit(p.owner, t, p.sk.shake, p.sk.hitstop, 3, p.damage, r); this.world.effects.shockwave(t.x, t.y - 60, 70, '255,210,90'); if (p.sk.pierce) { (p.hitIds || (p.hitIds = new Set())).add(t); continue; } p.on = false; if (p.sk.boomFx && !p.zk) this.world.effects.spriteFx(p.sk.boomFx.set, p.sk.boomFx.frames, p.x, t.y, { fd: p.sk.boomFx.fd || 0.09 }); if (p.sk.aoe) this.aoe(p.owner, p.x, p.sk.aoe); return;
      }
    }
  }
  /** Haz de Ki: golpea a todo lo que esté dentro de su longitud actual (ticks periódicos; el último derriba). */
  beamHit(b, last) {
    const C = DB.Config, x1 = b.owner.x, x2 = b.x0 + b.dir * b.len, lo = Math.min(x1, x2), hi = Math.max(x1, x2);   // desde el CUERPO del lanzador: antes empezaba en la mano y no golpeaba a corta distancia
    for (const t of this.world.fighters) {
      if (t.team === b.team || !t.alive || (!this.world.arena && Math.abs(t.y - b.y) > C.DEPTH_TOLERANCE + (b.sk.depthTol || 24))) continue;
      const hb = t.hurtBox; if (hb.x2 < lo || hb.x1 > hi) continue;
      if (this.world.arena) { const dd = Math.abs(t.x - b.x0), by = b.y + (b.ky || 0) * dd, bz = b.z + (b.kz || 0) * dd; if (Math.abs(t.y - by) > C.DEPTH_TOLERANCE + (b.sk.depthTol || 24) || Math.abs(t.z + t.stats.hurtH * 0.5 - bz) > t.stats.hurtH * 0.6 + 34 * ((b.sk.scale || 3) / 3)) continue; }
      const A = this.world.arena; if (A && !A.clash && t.state === 'cast' && t.currentSkill && t.currentSkill.type === 'beam' && t.facing === -b.dir && A.forceClash(b, t)) return;
      if (A && !A.clash && t.qBeamLive && (t.qBeamLive() || t.qBeamWind()) && t.facing === -b.dir && A.qClashBeam(b, t)) return;   // contra un definitivo de rayo que sale (o va a salir) de frente: ¡CHOQUE!   // duelo 3D: si el rival está cargando su propio rayo de frente, ¡CHOQUE!
      const r = t.takeHit({ damage: b.damage * this.dm(b.owner), dir: b.dir, knockback: b.sk.knockback * (last ? 2.5 : 1), stun: b.sk.stun, knockdown: last, kind: 'ki', hard: true, src2: b.owner });
      if (r) this.onHit(b.owner, t, b.sk.shake, b.sk.hitstop, last ? 3 : 2, b.damage, r);
    }
  }
  /** Explosión en área (Genkidama): daña y derriba a todos los enemigos dentro del radio. */
  aoe(att, cx, sk, small, cy) {   // small: explosión pequeña (sin destello de pantalla) · cy: profundidad del centro (por defecto, la del lanzador)
    const w = this.world; if (cy == null) cy = att.y; if (!small) { w.effects.flash(1, '200,230,255'); w.effects.shockwave(cx, cy, sk.radius, '180,220,255'); } w.effects.shockwave(cx, cy, sk.radius * 0.6, '255,255,255');
    w.cameraShake(sk.shake); w.hitStop = Math.max(w.hitStop, sk.hitstop); DB.Audio.play('bigBoom');
    for (const t of w.fighters) {
      if (t.team === att.team || !t.alive || Math.abs(t.x - cx) > sk.radius || Math.abs(t.y - cy) > sk.depth) continue;
      const dir = t.x >= cx ? 1 : -1, r = t.takeHit({ damage: sk.damage * att.stats.strength * this.dm(att), dir, knockback: sk.knockback, stun: sk.stun, knockdown: sk.knockdown !== false, launch: sk.launch || 0, unblockable: true, hard: sk.knockdown !== false });
      if (r) this.onHit(att, t, 0, 0, 3, sk.damage, r);
      if (r === true && w.arena && (sk.cost || 0) >= 60 && DB.ImpactFrame) DB.ImpactFrame.start(w, 'ult', t, DB.KiFx ? DB.KiFx.colorFor(sk, att) : null);   // una definitiva impacta: IMPACT FRAME
    }
  }
  /** Reacción de impacto: partículas, sacudida de cámara, hit-stop y contador de combo (si golpea el jugador). */
  onHit(att, target, shake, hitstop, power, dmg, result) {
    const w = this.world;
    if (result === 'pdodge') { w.effects.popup(target.x, target.y - target.z - target.stats.hurtH - 14, '¡ESQUIVA PERFECTA!', '#bff0ff', 24); w.effects.teleport(target.x, target.y - target.z, target.auraColor || '200,230,255'); DB.Audio.play('teleport'); w.slowT = Math.max(w.slowT || 0, 0.18); return; }
    if (result === 'dodged') { const P = target.pas; w.effects.popup(target.x, target.y - target.z - target.stats.hurtH - 14, P.name || '¡ESQUIVA!', '#e8f4ff', 20); DB.Audio.play('swing'); return; }
    if (result === true && att.pas) { const P = att.pas;   // pasivas al golpear: robo de Ki / de vida
      if (P.kiSteal) { const k = Math.min(target.ki, dmg * P.kiSteal * 0.4); target.ki -= k; att.ki = Math.min(att.stats.maxKi, att.ki + k); }
      if (P.lifeSteal && att.alive) att.hp = Math.min(att.stats.maxHp, att.hp + dmg * P.lifeSteal); }
    if (result === true && att.cap && att.cap.steal && att.alive) att.hp = Math.min(att.stats.maxHp, att.hp + dmg * att.cap.steal);   // cápsula ABSORCIÓN
    if (result === 'vanished') {   // CONTRA DESVANECIMIENTO: el defensor ya está detrás del atacante
      DB.Audio.play('teleport'); w.effects.popup(target.x, (target.y - target.z) - target.stats.hurtH - 14, '¡ESQUIVA Z!', '#bff0ff', 26); w.effects.teleport(target.x, (target.y - target.z), target.auraColor || '200,230,255'); att.stun = Math.max(att.stun || 0, 0.35); return; }
    if (result === 'parried') {                                                      // parada perfecta: el atacante queda aturdido y el defensor recupera Ki
      DB.Audio.play('heavy'); w.effects.pfx('parry', target.x + target.facing * 30, (target.y - target.z) - target.stats.hurtH * 0.45, target.facing, 2.4); w.effects.flash(0.25, '200,230,255'); w.effects.impact(target.x + target.facing * 24, (target.y - target.z) - target.stats.hurtH * 0.6, 3); w.effects.popup(target.x, (target.y - target.z) - target.stats.hurtH - 14, '¡PARADA!', '#9fd0ff', 28);
      target.ki = Math.min(target.stats.maxKi, target.ki + 15); att.setState('hurt'); att.hitstun = 0.8; att.play('hurt', true); att.kbx = (att.x >= target.x ? 1 : -1) * 180; w.hitStop = Math.max(w.hitStop, 0.1);
      if (w.arena) target.counterBehind(w, att, true);   // 1 VS 1: GUARDIA PERFECTA = aparece a su espalda y le devuelve un golpe fuerte
      return;
    }
    if (result === 'blocked') { DB.Audio.play('block'); w.effects.impact(target.x + target.facing * 20, (target.y - target.z) - target.stats.hurtH * 0.6, 0); return; }
    DB.Audio.play(power >= 3 ? 'heavy' : 'hit'); w.effects.impact(target.x, (target.y - target.z) - target.stats.hurtH * 0.6, power);
    w.effects.popup(target.x, (target.y - target.z) - target.stats.hurtH - 10, String(Math.max(1, Math.round(dmg * att.stats.strength * this.dm(att) / (target.stats.defense || 1)))), power >= 3 ? '#ffd23c' : (att.team === 'player' ? '#ffffff' : '#ff8a7a'), power >= 3 ? 30 : 22);
    w.cameraShake(shake || 1); w.hitStop = Math.max(w.hitStop, hitstop || 0.04);
    if (w.arena && result === true && att.state === 'cast' && att.currentSkill && (att.currentSkill.cost || 0) >= 60 && !att._ultIF && DB.ImpactFrame) { att._ultIF = true; DB.ImpactFrame.start(w, 'ult', target, DB.KiFx.colorFor(att.currentSkill, att)); }   // definitiva que conecta
    if (w.arena && result === true) { const A = w.arena, hy = (target.y - target.z) - target.stats.hurtH * 0.6, col = att.auraColor || '255,220,140';   // 1 VS 1: sensación de golpe
      A.punch = Math.max(A.punch || 0, 0.02 + power * 0.012); if (power >= 3) A.roll = -0.025 * att.facing; w.hitStop = Math.max(w.hitStop, (hitstop || 0.04) * 1.25 + 0.015); w.effects.burst(target.x - att.facing * 6, hy, 22 + power * 8, '255,255,255'); w.effects.hitSpark(target.x - att.facing * 8, hy, 26 + power * 9, col, att.facing);
      w.effects.slash(target.x - att.facing * 10, hy, att.facing, 34 + power * 8, col);
      { const ca = att.currentAttack; if (ca && (ca.heavy || ca.upper || ca.bounce || ca.launch >= 700) && att.state === 'attack') { att.chaseTgt = target; att.chaseWin = 0.9; } }   // tras mandarlo lejos o arriba: ventana de PERSECUCIÓN (esquiva)
      if (att.currentAttack && att.currentAttack.heavy && att.state === 'attack') {   // GOLPE FUERTE: cámara lenta, destello, ondas y el rival sale volando
        w.slowT = 0.28; A.punch = 0.2; A.roll = -0.06 * att.facing; w.effects.flash(0.3, '255,240,220'); w.effects.shockwave(target.x, hy, 170, '255,255,255'); w.effects.shockwave(target.x, hy, 110, col); w.effects.kiBoom(target.x - att.facing * 10, hy, 46, col); w.effects.zfx('sonic', target.x + att.facing * 30, hy, 1.3, att.facing); if (att.auraBolts) w.effects.pfx('zap', target.x, hy, att.facing, 2.6); w.cameraShake(12); DB.Audio.play('bigBoom');
        w.effects.popup(target.x, hy - target.stats.hurtH * 0.6 - 20, '¡GOLPE BRUTAL!', '#ffcf1f', 30); A.addCrater && A.addCrater(target.x, target.y, 30); }
    }
    if (att.team === 'player') { this.combo++; this.comboT = 1.8; this.comboMax = Math.max(this.comboMax, this.combo); this.comboDmg += Math.round(dmg * att.stats.strength / (target.stats.defense || 1)) * 0 + Math.round(dmg); this.lastDmg = Math.round(dmg); }
    if (!target.alive && att.team === 'player') w.onKill(target); if (!target.alive && target.isBoss) w.onBossDown(target);
  }
  update(dt) {
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) { this.combo = 0; this.comboDmg = 0; } }
    for (let i = this.debug.length - 1; i >= 0; i--) { this.debug[i].t -= dt; if (this.debug[i].t <= 0) this.debug.splice(i, 1); }
  }
};
