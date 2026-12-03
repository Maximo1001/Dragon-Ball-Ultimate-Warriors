/* Interfaz de combate: panel del personaje (retrato, vida con "estela" de daño, Ki con marcas), estado de forma/buffo, jefe, combo, objetivo y barra de acciones. */
DB.HUD = {
  draw(ctx, world) { const OX = DB.Config.OX; ctx.save(); ctx.translate(-OX, 0); try { this.drawIn(ctx, world); } finally { ctx.restore(); } },
  drawIn(ctx, world) {
    const C = DB.Config, U = DB.UI, p = world.player, S = DB.Settings, ch = p.character, formIdx = Object.keys(ch.forms).indexOf(p.formId);
    if (world._hudHp == null || Math.abs(world._hudHp - p.hp) > p.stats.maxHp) world._hudHp = p.hp; world._hudHp += (p.hp - world._hudHp) * 0.07;   // la barra blanca "persigue" a la vida: muestra el daño reciente
    // ---- Panel del jugador (estilo Dragon Ball: placa inclinada, retrato circular, barras sesgadas con segmentos) ----
    const sk = (x, y, w, h, k) => { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + w + k, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
    const pg = ctx.createLinearGradient(0, 10, 0, 100); pg.addColorStop(0, 'rgba(20,28,78,0.88)'); pg.addColorStop(1, 'rgba(6,8,30,0.88)');
    sk(14, 12, 470, 84, 18); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = 'rgba(255,184,28,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,184,28,0.9)'; sk(30, 96, 160, 4, 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(58, 56, 42, 0, 6.283); ctx.clip(); const bg = ctx.createRadialGradient(58, 40, 4, 58, 56, 46); bg.addColorStop(0, ch.color + 'ee'); bg.addColorStop(1, '#0c1236'); ctx.fillStyle = bg; ctx.fillRect(14, 12, 90, 90);
    const fr = p.form.anims.idle.frames[0], m = DB.SPRITE_MANIFEST[p.form.anims.idle.set || p.form.spriteSet][String(fr).padStart(3, '0')]; DB.drawFrame(ctx, p.form.anims.idle.set || p.form.spriteSet, fr, 58, 16 + m.h * 2 - 4, 1, { scale: 2 }); ctx.restore();
    const rg = ctx.createLinearGradient(16, 14, 100, 100); rg.addColorStop(0, '#fff3a0'); rg.addColorStop(0.5, formIdx ? '#ffb81c' : '#ff9a14'); rg.addColorStop(1, '#a8460a');
    ctx.strokeStyle = rg; ctx.lineWidth = formIdx ? 5 : 4; ctx.beginPath(); ctx.arc(58, 56, 42, 0, 6.283); ctx.stroke();
    if (formIdx) { for (let i = 0; i < formIdx; i++) { const a = Math.PI * 0.62 + i * 0.26; U.plain(ctx, '★', 58 + Math.cos(a) * 46, 60 + Math.sin(a) * 46, 12, '#ffe14d', 'center', true); } }
    U.text(ctx, p.name, 112, 36, p.name.length > 20 ? 15 : p.name.length > 14 ? 18 : p.name.length > 11 ? 21 : 25, formIdx ? ['#fff7b0', '#ffb81c'] : '#ffffff');
    ctx.fillStyle = 'rgba(255,184,28,0.95)'; sk(420, 18, 50, 20, 6); ctx.fill(); U.text(ctx, `NV ${p.level}`, 448, 34, 15, '#1a0c00', 'center', 'rgba(255,255,255,0.6)', 2);
    const hpK = Math.max(0, p.hp / p.stats.maxHp), trail = Math.max(0, world._hudHp / p.stats.maxHp), bx = 108, bw = 340;
    sk(bx, 44, bw, 18, 9); ctx.fillStyle = '#2a0a0a'; ctx.fill();
    ctx.save(); sk(bx, 44, bw, 18, 9); ctx.clip();
    ctx.fillStyle = '#f4f4f4'; ctx.fillRect(bx, 44, (bw + 9) * trail, 18);
    const hg = ctx.createLinearGradient(0, 44, 0, 62); const low = hpK <= 0.3; hg.addColorStop(0, low ? '#ffb0a0' : '#fff06a'); hg.addColorStop(0.5, low ? '#ff4a3a' : '#ffb81c'); hg.addColorStop(1, low ? '#a81010' : '#e06a10'); ctx.fillStyle = hg; ctx.fillRect(bx, 44, (bw + 9) * hpK, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, 44, (bw + 9) * hpK, 4); ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 1; i < 10; i++) ctx.fillRect(bx + i * bw / 10 + 4, 44, 1.5, 18);
    ctx.restore(); sk(bx, 44, bw, 18, 9); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    U.plain(ctx, `${Math.ceil(p.hp)} / ${p.stats.maxHp}`, bx + bw - 4, 58, 11, '#fff', 'right', true);
    const drain = p.form.kiDrain, kiK = Math.max(0, p.ki / p.stats.maxKi), pulse = drain ? 0.75 + 0.25 * Math.sin(world.time * 8) : 1, cells = 10, cw = 270 / cells;
    for (let i = 0; i < cells; i++) { const f = Math.max(0, Math.min(1, kiK * cells - i)), x = bx - 4 + i * cw; sk(x, 68, cw - 3, 10, 5); ctx.fillStyle = '#0b1a33'; ctx.fill();
      if (f > 0) { ctx.save(); sk(x, 68, cw - 3, 10, 5); ctx.clip(); const kg = ctx.createLinearGradient(0, 68, 0, 78); kg.addColorStop(0, drain ? '#ffe0a0' : '#c8f4ff'); kg.addColorStop(1, drain ? '#e06a10' : '#2a8cf0'); ctx.fillStyle = kg; ctx.fillRect(x, 68, (cw + 2) * f, 10); ctx.restore(); }
      if (f >= 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * pulse; sk(x, 68, cw - 3, 10, 5); ctx.fillStyle = drain ? '#ffb040' : '#6ad0ff'; ctx.fill(); ctx.restore(); } }
    U.text(ctx, `KI ${Math.floor(p.ki)}`, bx + 280, 79, 14, drain ? '#ffd080' : '#9fe0ff', 'left', 'rgba(0,0,30,0.9)', 3);
    if (drain && p.ki > 0) U.plain(ctx, `FORMA ${Math.ceil(p.ki / drain)}s`, 470, 92, 11, `rgba(255,190,70,${pulse})`, 'right', true);
    if (p.buff) U.plain(ctx, `KAIO-KEN ${Math.ceil(p.buff.t)}s`, 112, 92, 11, '#ff6a5a', 'left', true);
    // ---- Etapa / modo / puntuación ----
    const stageName = world.mode === 'arcade' ? `ETAPA ${world.stageIndex + 1}/${world.list.length} · ${world.stage.data.name}` : world.mode === 'survival' ? `SUPERVIVENCIA · OLEADA ${world.wave}` : 'ENTRENAMIENTO';
    U.plain(ctx, stageName, C.VIEW_W - 14, 24, 13, '#9fd0ff', 'right', true); if (world.mode !== 'training') U.text(ctx, `${world.score}`, C.VIEW_W - 14, 56, 28, '#fff', 'right');
    const foes = world.fighters.filter(f => f.team === 'enemy' && f.alive).length; if (world.mode !== 'training' && foes) U.plain(ctx, `ENEMIGOS: ${foes}`, C.VIEW_W - 14, 74, 12, '#ffb0a0', 'right', true);
    // ---- Jefe ----
    const bs = world.boss; if (bs && bs.alive) { const bw = 460, bx = (C.VIEW_W - bw) / 2 + 60, by = 124; U.panel(ctx, bx - 20, by - 26, bw + 40, 46, 0.7); U.bar(ctx, bx, by, bw, 12, bs.hp / bs.stats.maxHp, '#ff7a6a', '#b01818', '#2a0808'); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 1; i < 10; i++) ctx.fillRect(bx + i * bw / 10, by, 1, 12); U.text(ctx, '☠ ' + bs.name, bx + bw / 2, by - 6, 17, '#ffd23c', 'center'); }
    // ---- Barras de enemigos ----
    for (const f of world.fighters) if (f.team === 'enemy' && f.alive && !f.isBoss && f.hp < f.stats.maxHp) {
      const sx = f.x - world.camera.renderX; if (sx < -50 || sx > C.VIEW_W + 50) continue;
      U.bar(ctx, Math.round(sx - 25), Math.round(f.y - f.stats.hurtH - 16), 50, 6, f.hp / f.stats.maxHp, '#ff7a5c', '#b21d1d', '#2a0808');
    }
    // ---- Combo ----
    const cb = world.combat; if (cb.combo > 1) U.text(ctx, `${cb.combo} HITS!`, C.VIEW_W - 14, 118, 34 + Math.min(16, cb.combo), cb.combo >= 10 ? ['#fff7b0', '#ff7a14'] : '#ffd23c', 'right');
    if (world.mode === 'training') U.plain(ctx, `ÚLTIMO GOLPE: ${cb.lastDmg}   ·   DAÑO DEL COMBO: ${cb.comboDmg}`, C.VIEW_W - 14, 150, 15, '#fff', 'right', true);
    // ---- Mensajes ----
    if (world.msg) { const big = /^(OLEADA|¡NIVEL|¡JEFE)/.test(world.msg.text); U.text(ctx, world.msg.text, big ? C.VIEW_W / 2 : p.x - world.camera.renderX, big ? 205 : p.y - p.stats.hurtH - 40, big ? 46 : 22, big ? ['#fff7b0', '#ff9a14'] : '#9fd0ff', 'center'); }
    if (world.goT > 0 && Math.floor(world.goT * 3) % 2 === 0) U.text(ctx, 'GO ►', C.VIEW_W - 60, C.VIEW_H / 2, 54, '#ffd23c', 'right');
    if (S.showHints && !DB.Touch.visible()) this.actionBar(ctx, p);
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
