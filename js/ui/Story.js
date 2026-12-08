/* ESCENAS DE HISTORIA: diálogos con retratos, texto que se escribe solo y dos modos:
   'scene'   -> pantalla completa con el fondo del escenario y los dos luchadores (intro, antes y después de cada capítulo, final)
   'overlay' -> el combate queda congelado detrás y sale una caja de texto (diálogo del jefe al aparecer, en pleno combate)
   Las líneas son [quién, texto] ('n' = narrador). Controles: ENTER / clic / toque = avanzar · ESC = saltar todo. */
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H;
  const EXTRA = { freezer: { name: 'FREEZER', color: '#d36bff', set: 'bfreezer', n: 79 }, caulifla: { name: 'CAULIFLA', color: '#ff8a5a', set: 'kefla', n: 1 }, kale: { name: 'KALE', color: '#6aff9a', set: 'kefla', n: 2 } };
  const PORTRAIT_FORM = { gohan: 'beast', kefla: 'ssj' };
  /** Datos visuales de quien habla: nombre, color y fotograma (idle de su forma "de retrato"). */
  const who = (id, fid) => {
    if (EXTRA[id]) return EXTRA[id];
    const c = DB.Characters[id]; if (!c) return null; const f = (fid && c.forms[fid]) || c.forms[PORTRAIT_FORM[id] || c.defaultForm];
    return { name: c.name.replace('GOKU BLACK', 'GOKU BLACK'), color: c.color, set: f.spriteSet, n: f.anims.idle.frames[0] };
  };
  const draw = (ctx, id, x, y, face, dim, h, t) => {
    const d = who(id); if (!d) return; const fr = DB.Assets.frame(d.set, d.n), sc = Math.min(9, h / DB.Assets.uh(fr));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - h * 0.5, 10, x, y - h * 0.5, h * 0.8); g.addColorStop(0, d.color + (dim ? '33' : '88')); g.addColorStop(1, d.color + '00'); ctx.fillStyle = g; ctx.fillRect(x - h, y - h * 1.4, h * 2, h * 1.6); ctx.restore();
    DB.drawFrame(ctx, d.set, d.n, x, y + (dim ? 8 : Math.sin(t * 3) * 2), face, { scale: sc, alpha: dim ? 0.5 : 1 });
  };
  DB.Dialogue = {
    /** Lanza una secuencia de diálogos. opts: {mode, stage, next}. seq = lista de grupos de líneas (se reproducen uno tras otro). */
    play(g, lines, opts) {
      const flat = (Array.isArray(lines[0]) && typeof lines[0][0] === 'string') ? lines : [].concat(...lines);
      if (!flat.length) { opts.next && opts.next(); return; }
      const hero = opts.hero || g.charId, other = opts.other || (flat.find(l => l[0] !== 'n' && l[0] !== hero) || [])[0];
      g.dlg = { lines: flat, i: 0, typed: 0, mode: opts.mode || 'scene', stage: opts.stage, next: opts.next, hero, other, forms: opts.forms || {}, card: opts.card, beaten: opts.beaten, t: 0, lt: 0, cardT: opts.card ? 2.1 : 0 }; g.go('dialogue');
    }
  };
  /** Fondo del escenario del capítulo (o el genérico). */
  const stageImg = stage => { const st = DB.Stages[stage] || {}, AR = DB.ARENAS && DB.ARENAS[stage];
    return (st.bg && DB.Stage.img(st.bg.img)) || (AR && AR.img && DB.Stage.img('assets/backgrounds/' + AR.img + '.png')) || (AR && stage === 'budokai' && DB.Stage.img('assets/backgrounds/torneo_bg.jpg')) || (AR && stage === 'tp' && DB.Stage.img('assets/backgrounds/poder_bg.jpg')); };
  DB.Scenes.dialogue = {
    enter(g) { this.t0 = g.t; },
    finish(g) { const d = g.dlg; g.dlg = null; if (d.next) d.next(); },
    update(g, dt) {
      const d = g.dlg, I = DB.Input, line = d.lines[d.i]; d.t += dt; d.lt += dt;
      if (I.wasPressed('pause')) { this.finish(g); return; }                                  // ESC: saltar todo
      if (d.cardT > 0) { d.cardT -= dt; if (I.wasPressed('confirm') || I.mouse.clicked || I.wasPressed('attack')) d.cardT = 0; return; }   // cartela del capítulo
      d.typed += dt * 48;
      if (I.wasPressed('confirm') || I.mouse.clicked || I.wasPressed('attack')) {
        if (d.typed < line[1].length) d.typed = line[1].length; else { DB.Audio.play('block'); d.i++; d.typed = 0; d.lt = 0; if (d.i >= d.lines.length) this.finish(g); }
      }
    },
    /** ESCENA DE HISTORIA (estilo manga): fondo con zoom lento y trama, los dos protagonistas en su forma del momento (quien habla se
        adelanta con aura y líneas cinéticas; el otro queda en sombra), bocadillo de cómic con cola hacia quien habla, cartela negra para
        el narrador, viñeta pequeña para quien habla sin estar en pantalla, sacudida en los gritos y cartela de capítulo al empezar. */
    drawScene(g, ctx, d, line, sp, t) {
      const OX = DB.Config.OX, VW = DB.Config.VIEW_W, im = stageImg(d.stage), INK = '#0b0b10', PAPER = '#fbf6e8', who0 = line[0], isH = who0 === d.hero, isO = who0 === d.other, narr = who0 === 'n';
      const shout = !narr && /¡¡|!!/.test(line[1]) && d.lt < 0.35, sh = shout ? (Math.random() - 0.5) * 10 * (1 - d.lt / 0.35) : 0;
      ctx.save(); ctx.translate(sh, sh * 0.6);
      if (im) U.cover(ctx, im, 1.12 + Math.sin(t * 0.12) * 0.03, Math.sin(t * 0.2) * 14, 0); else U.background(ctx, t);
      const vg = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.2, W / 2, H * 0.55, W * 0.7); vg.addColorStop(0, 'rgba(10,8,14,0.25)'); vg.addColorStop(1, 'rgba(10,8,14,0.82)'); ctx.fillStyle = vg; ctx.fillRect(-OX, 0, VW, H);
      if (U.tone) { ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = U.tone(ctx, 'rgba(255,255,255,0.9)', 6); ctx.fillRect(-OX, 0, VW, H); ctx.restore(); }
      const lines = (cx, cy, col) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + DB.Stage.n(i, 7) * 0.2, r0 = 150 + DB.Stage.n(i, 9) * 60 + ((t * 300 + i * 37) % 60), r1 = r0 + 80 + DB.Stage.n(i, 11) * 160; ctx.globalAlpha = 0.18 + DB.Stage.n(i, 13) * 0.2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.7); ctx.stroke(); } ctx.restore(); };
      const fig = (id, side, on) => { if (!id) return; const D = who(id, d.forms[id]); if (!D) return; const k = on ? Math.min(1, d.lt * 6) : 0, x = (side < 0 ? 250 : 710) + side * -1 * 0 + (on ? side * -18 * k : side * 10), y = 420 + (on ? 0 : 10), h = 290 + (on ? 26 * k : 0);
        const beaten = d.beaten === id; if (on && !beaten) lines(x, y - h * 0.5, D.color);
        const fr = DB.Assets.frame(D.set, D.n); if (!fr) return; const sc = Math.min(9, h / DB.Assets.uh(fr));
        if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, y - h * 0.5, 10, x, y - h * 0.5, h * 0.75); gr.addColorStop(0, D.color + '77'); gr.addColorStop(1, D.color + '00'); ctx.fillStyle = gr; ctx.fillRect(x - h, y - h * 1.3, h * 2, h * 1.5); ctx.restore(); }
        ctx.save(); if (!on) ctx.filter = 'brightness(0.35) saturate(0.6)'; if (beaten) ctx.filter = 'brightness(0.5) grayscale(0.7)';
        DB.drawFrame(ctx, D.set, D.n, x, y + (on ? Math.sin(t * 3) * 2 : 0), side < 0 ? 1 : -1, { scale: sc }); ctx.restore(); };
      fig(d.hero, -1, isH); fig(d.other, 1, isO);
      ctx.fillStyle = INK; ctx.fillRect(-OX, 0, VW, 40); ctx.fillRect(-OX, H - 28, VW, 28);   // franjas de cine
      ctx.restore();
      // ---- quien habla sin estar en pantalla: viñeta pequeña
      if (sp && !isH && !isO) { const D = who(who0), px = W / 2 - 70, py = 60; U.slant(ctx, px, py, 140, 120, 12, 3); ctx.fillStyle = PAPER; ctx.fill(); ctx.save(); ctx.clip(); if (U.tone) { ctx.fillStyle = U.tone(ctx, D.color + '88', 5); ctx.fillRect(px, py, 140, 120); }
        const fr = DB.Assets.frame(D.set, D.n); if (fr) DB.drawFrame(ctx, D.set, D.n, px + 70, py + 128 + DB.Assets.uh(fr) * Math.min(4, 150 / DB.Assets.uh(fr)) * 0.3, 1, { scale: Math.min(4, 150 / DB.Assets.uh(fr)) }); ctx.restore(); U.slant(ctx, px, py, 140, 120, 12, 3); U.ink(ctx, 3.5); }
      // ---- texto
      const txt = line[1].slice(0, Math.floor(d.typed)); ctx.font = `${narr ? 'italic ' : ''}700 21px ${DB.UI.BODY}`; const words = line[1].split(' '), rows = []; let cur = '';
      for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 560 && cur) { rows.push(cur); cur = w; } else cur = tt; } rows.push(cur);
      const bw = Math.max(300, Math.max(...rows.map(r => ctx.measureText(r).width)) + 64), bh = rows.length * 28 + 34;
      let bx, by; if (narr) { bx = (W - bw) / 2; by = 58; U.slant(ctx, bx, by, bw, bh, 12, 3); ctx.fillStyle = 'rgba(11,11,16,0.94)'; ctx.fill(); U.ink(ctx, 3, '#ffcf1f'); }
      else { bx = isO ? Math.max(30, W - 300 - bw) : isH ? Math.min(W - 30 - bw, 300) : (W - bw) / 2; by = isH || isO ? 70 : 196; const cx = bx + bw / 2, cy = by + bh / 2, tx = isO ? W - 250 : isH ? 250 : cx;
        const up = !(isH || isO), byB = up ? cy - bh / 2 : cy + bh / 2; ctx.beginPath(); ctx.ellipse(cx, cy, bw / 2 + 8, bh / 2 + 10, 0, 0, 6.283); ctx.moveTo(cx + (up ? -16 : tx > cx ? 20 : -20), byB); ctx.lineTo(up ? cx : tx, up ? 176 : 230); ctx.lineTo(cx + (up ? 16 : tx > cx ? 50 : -50), byB + (up ? 4 : -4));
        ctx.fillStyle = PAPER; ctx.fill(); U.ink(ctx, 3.5); ctx.beginPath(); ctx.ellipse(cx, cy, bw / 2 + 4, bh / 2 + 6, 0, 0, 6.283); ctx.fillStyle = PAPER; ctx.fill();
        const nm = sp.name; ctx.font = `20px "Bangers", Impact, sans-serif`; const nw = ctx.measureText(nm).width + 26, nx = isO ? bx + bw - nw - 10 : bx + 10; U.slant(ctx, nx, by - 22, nw, 26, 7, 3); ctx.fillStyle = sp.color; ctx.fill(); U.ink(ctx, 2.5); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(nm, nx + nw / 2, by - 2); }
      ctx.font = `${narr ? 'italic ' : ''}700 21px ${DB.UI.BODY}`; ctx.textAlign = 'center'; ctx.fillStyle = narr ? '#f2eee4' : INK; let left = txt.length; rows.forEach((r, i) => { ctx.fillText(r.slice(0, Math.max(0, left)), bx + bw / 2, by + 30 + i * 28); left -= r.length + 1; });
      if (d.typed >= line[1].length && Math.floor(t * 3) % 2) { ctx.textAlign = 'right'; ctx.fillStyle = '#ffcf1f'; ctx.fillText('▶', bx + bw - 12, by + bh - 6); }
      U.plain(ctx, `${d.i + 1}/${d.lines.length} · ENTER / toque avanzar · ESC saltar`, W - 24, H - 9, 11, 'rgba(255,255,255,0.75)', 'right');
      // ---- cartela del capítulo
      if (d.cardT > 0 && d.card) { const C = d.card, k = Math.min(1, (2.1 - d.cardT) * 5), out = Math.min(1, d.cardT * 4); ctx.save(); ctx.globalAlpha = out; ctx.fillStyle = 'rgba(8,7,11,0.88)'; ctx.fillRect(-OX, 0, VW, H);
        const bw2 = 720, bx2 = (W - bw2) / 2 - (1 - k) * 200, by2 = H / 2 - 70; U.slant(ctx, bx2, by2, bw2, 140, 22, 4); ctx.fillStyle = PAPER; ctx.fill(); U.ink(ctx, 4, C.color); ctx.fillStyle = C.color; ctx.fillRect(bx2 + 20, by2 + 14, 10, 112);
        ctx.font = `20px "Bangers", Impact, sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = '#6a5a4a'; ctx.fillText(`${C.saga}  ·  CAPÍTULO ${C.n}`, bx2 + 48, by2 + 44);
        const sfx = U.sfx || ((c, s2, x2, y2, z) => U.text(c, s2, x2, y2, z, '#fff')); ctx.font = `40px "Bangers", Impact, sans-serif`; const tw = ctx.measureText(C.title).width, z = Math.min(40, 40 * (bw2 - 80) / tw); sfx(ctx, C.title, bx2 + 48, by2 + 102, z, ['#ffffff', C.color], 'left'); ctx.restore(); }
    },
    draw(g, ctx) {
      const d = g.dlg; if (!d) return; const t = g.t, line = d.lines[d.i], sp = line[0] === 'n' ? null : who(line[0]);
      if (d.mode === 'overlay') { g.world.draw(ctx); ctx.fillStyle = 'rgba(12,10,14,0.35)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); }
      else { this.drawScene(g, ctx, d, line, sp, t); return; }
      // ---- caja de diálogo
      const bx = 40, by = 366, bw = W - 80, bh = 142; U.panel(ctx, bx, by, bw, bh, 0.9);
      if (sp) {
        const nw = 210; ctx.save(); ctx.fillStyle = sp.color; ctx.beginPath(); ctx.moveTo(bx + 20, by - 18); ctx.lineTo(bx + nw, by - 18); ctx.lineTo(bx + nw - 14, by + 8); ctx.lineTo(bx + 6, by + 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        U.text(ctx, sp.name, bx + 22, by + 2, 22, '#fff', 'left', '#000', 5);
        if (d.mode === 'overlay') { ctx.save(); ctx.beginPath(); ctx.rect(bx + bw - 130, by - 90, 120, 96); ctx.clip(); const fr = DB.Assets.frame(sp.set, sp.n); DB.drawFrame(ctx, sp.set, sp.n, bx + bw - 70, by + 6, -1, { scale: Math.min(4, 90 / DB.Assets.uh(fr)) }); ctx.restore(); }
      }
      const txt = line[1].slice(0, Math.floor(d.typed)); ctx.font = (sp ? '' : 'italic ') + `20px ${DB.UI.BODY}`; ctx.fillStyle = sp ? '#ffffff' : '#ffe6c0'; ctx.textAlign = 'left';
      let y = by + 46, ln = ''; for (const w of txt.split(' ')) { const test = ln + w + ' '; if (ctx.measureText(test).width > bw - 60 && ln) { ctx.fillText(ln, bx + 30, y); ln = w + ' '; y += 28; } else ln = test; } ctx.fillText(ln, bx + 30, y);
      if (d.typed >= line[1].length) U.text(ctx, '▶', bx + bw - 30, by + bh - 16, 20, '#ffd27a', 'right');
      U.plain(ctx, `${d.i + 1}/${d.lines.length} · ENTER avanzar · ESC saltar`, W - 50, by + bh + 16, 11, 'rgba(255,255,255,0.7)', 'right');
    }
  };
})();
