/* Interfaz de combate: panel del personaje (retrato, vida con "estela" de daño, Ki con marcas), estado de forma/buffo, jefe, combo, objetivo y barra de acciones. */
DB.HUD = {
  draw(ctx, world) { const OX = DB.Config.OX; ctx.save(); ctx.translate(-OX, 0); try { this.drawIn(ctx, world); } finally { ctx.restore(); } },
  drawIn(ctx, world) {
    const C = DB.Config, U = DB.UI, p = world.player, S = DB.Settings, ch = p.character, formIdx = Object.keys(ch.forms).indexOf(p.formId);
    const th = U.THEME || {}, F = (z, w) => { ctx.font = `${w || 700} ${z}px ${U.FONT}`; };
    // ---- Placa del jugador (mismo estilo que el 1 VS 1) + nivel y tiempo de forma ----
    DB.HUD.plate(ctx, p, 1, '_hudHp', world);
    const PW = C.VIEW_W / 2 - 62 - 16; F(12); ctx.font = `italic 800 12px ${U.FONT}`; ctx.textAlign = 'center'; const lv = `NV ${p.level}`, lw = ctx.measureText(lv).width + 14; U.slant(ctx, 16 + PW - lw - 6, 86, lw + 6, 16, 6, 3); ctx.fillStyle = '#ff8a1e'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillText(lv, 16 + PW - lw / 2 - 3, 98.5);
    const drain = p.form.kiDrain, pulse = 0.75 + 0.25 * Math.sin(world.time * 8); F(11, 600); ctx.textAlign = 'right';
    if (drain && p.ki > 0) { ctx.fillStyle = `rgba(255,190,70,${pulse})`; ctx.fillText(`FORMA ${Math.ceil(p.ki / drain)}s`, 16 + PW, 122); }
    if (p.buff) { ctx.fillStyle = '#ff6a5a'; ctx.fillText(`KAIO-KEN ${Math.ceil(p.buff.t)}s`, 16 + PW, drain ? 136 : 122); }
    // ---- Jefe: placa del rival a la derecha; si no hay jefe, etapa y puntuación ----
    const bs = world.boss;
    if (bs && bs.alive) DB.HUD.plate(ctx, bs, -1, '_hudBoss', world);
    else { const sw = 300, sx = C.VIEW_W - 16 - sw; U.slant(ctx, sx, 12, sw, 62, 16, 5); ctx.fillStyle = 'rgba(6,8,14,0.78)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,200,140,0.3)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#ff4d5e'; ctx.beginPath(); ctx.moveTo(sx + sw - 6, 12); ctx.lineTo(sx + sw, 12); ctx.lineTo(sx + sw - 16, 74); ctx.lineTo(sx + sw - 22, 74); ctx.fill();
      const stageName = world.mode === 'arcade' ? `ETAPA ${world.stageIndex + 1}/${world.list.length} · ${world.stage.data.name}` : world.tdp ? `TORNEO DEL PODER · QUEDAN ${(world.tdpLeft || 0) + 1}` : world.mode === 'survival' ? `SUPERVIVENCIA · OLEADA ${world.wave}` : 'ENTRENAMIENTO';
      F(12, 600); ctx.textAlign = 'right'; ctx.fillStyle = th.muted || '#9aa3b8'; ctx.fillText(stageName, sx + sw - 30, 32);
      if (world.mode !== 'training') { F(26); ctx.fillStyle = '#ffffff'; ctx.fillText(String(world.score), sx + sw - 34, 62); const foes = world.fighters.filter(f => f.team !== 'player' && f.alive).length; if (foes) { F(11, 600); ctx.textAlign = 'left'; ctx.fillStyle = '#ff9a8a'; ctx.fillText(`ENEMIGOS ${foes}`, sx + 22, 62); } } }
    // ---- Barras de enemigos ----
    for (const f of world.fighters) if (f.team !== 'player' && f.alive && !f.isBoss && f.hp < f.stats.maxHp) {
      const sx = f.x - world.camera.renderX; if (sx < -50 || sx > C.VIEW_W + 50) continue;
      U.bar(ctx, Math.round(sx - 25), Math.round(f.y - f.stats.hurtH - 16), 50, 5, f.hp / f.stats.maxHp, '#7fe7ff', '#2a8cd0', 'rgba(8,10,16,0.7)');
    }
    // ---- Combo ----
    const cb = world.combat; if (cb.combo > 1) { const cy = 150; F(52); ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(String(cb.combo), C.VIEW_W - 84, cy + 3); ctx.fillStyle = '#ffffff'; ctx.fillText(String(cb.combo), C.VIEW_W - 86, cy); F(20); ctx.fillStyle = th.acc || '#ff8a1e'; ctx.fillText('HITS', C.VIEW_W - 26, cy); ctx.fillRect(C.VIEW_W - 146, cy + 10, 120, 2); }
    if (world.mode === 'training') U.plain(ctx, `ÚLTIMO GOLPE: ${cb.lastDmg}   ·   DAÑO DEL COMBO: ${cb.comboDmg}`, C.VIEW_W - 14, 150, 15, '#fff', 'right', true);
    // ---- Mensajes ----
    if (world.msg) { const big = /^(OLEADA|¡NIVEL|¡JEFE|¡TORNEO)/.test(world.msg.text); U.text(ctx, world.msg.text, big ? C.VIEW_W / 2 : p.x - world.camera.renderX, big ? 205 : p.y - p.stats.hurtH - 40, big ? 46 : 22, big ? ['#fff7b0', '#ffc46a'] : '#9fd0ff', 'center'); }
    if (world.goT > 0 && Math.floor(world.goT * 3) % 2 === 0) U.text(ctx, 'GO ►', C.VIEW_W - 60, C.VIEW_H / 2, 54, '#ffffff', 'right');
    if (S.showHints && !DB.Touch.visible()) DB.HUD.skillBar(ctx, p);
  },
  /** Barra inferior: cada acción con su tecla; en gris si no se puede usar (sin Ki o no disponible en la forma actual). */
  actionBar(ctx, p) {
    if (DB.Touch && DB.Touch.visible()) return;   // en móvil los propios botones táctiles ya muestran nombre y coste
    const U = DB.UI, ch = p.character, slots = [];
    slots.push(['J', 'ATAQUE', 0, true], ['K', 'SALTO', 0, !!ch.jump], ['L', 'BLOQUEO', 0, !!p.form.anims.guard], ['⇧', 'ESQUIVA', 0, p.dashCd <= 0 && !!ch.dash]);
    for (const [k, slot] of [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESP', 'ultimate']]) { const s = p.skillFor(slot); slots.push([k, s ? s.name : '—', s ? s.cost : 0, !!s && p.skillAvailable(s) && p.ki >= s.cost]); }
    slots.push(['Q', 'CARGAR KI', 0, true]); const nf = p.form.next; slots.push(['E', nf ? 'TRANSFORMAR' : p.canRevert ? 'VOLVER A BASE' : 'SIN FORMAS', nf ? p.character.forms[nf].cost : 0, !!nf || p.canRevert]);
    const w = 96, x0 = (DB.Config.VIEW_W - slots.length * w) / 2, y = DB.Config.VIEW_H - 42;
    slots.forEach(([k, name, cost, ok], i) => {
      const x = x0 + i * w; ctx.globalAlpha = ok ? 1 : 0.4; ctx.fillStyle = 'rgba(8,10,34,0.82)'; ctx.fillRect(x + 2, y, w - 4, 38); ctx.strokeStyle = '#ffb81c'; ctx.lineWidth = 1; ctx.strokeRect(x + 2, y, w - 4, 38);
      let fs = 10; ctx.font = `bold 10px ${DB.UI.BODY}`; while (fs > 7 && ctx.measureText(name).width > w - 12) { fs--; ctx.font = `bold ${fs}px ${DB.UI.BODY}`; } ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(name, x + w / 2, y + 14);
      U.key(ctx, x + 8, y + 19, k, 16); if (cost) { ctx.font = `bold 10px ${DB.UI.BODY}`; ctx.fillStyle = '#7fd0ff'; ctx.textAlign = 'right'; ctx.fillText(cost + ' Ki', x + w - 8, y + 31); } ctx.globalAlpha = 1;
    });
  }
};
