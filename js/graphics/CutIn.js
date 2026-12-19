/* PRESENTACIÓN DE LAS DEFINITIVAS (solo en el 1 VS 1): al lanzar ciertas definitivas el combate se detiene un instante y aparece
   el primer plano animado del personaje en una banda diagonal con líneas de velocidad y el nombre de la técnica.
   Hay primer plano en los definitivos (normal y alternativo) de las formas que tienen dibujo; la tabla SKILL marca además técnicas concretas.
   Los dibujos (DB.CUTINS, js/data/cutins.js) son pixel art de «Z Legends 3» (Geneildo Santos). No se puede desviar. */
DB.CutIn = {
  SKILL: { 'goku.base': 'genkidama', 'goku.ssj3': 'ssj3SuperKame', 'goku.blue': 'blueSuper', 'goku.ui': 'uiSphere', 'vegeta.ue': 'ueFlash', 'cell.perfect': 'solarKame',
    'bardock.ssj': 'spiritCannonS', 'vegito.blue': 'vegitoFinalB', 'gogeta.blue': 'ggBigBang', 'kefla.ssj': 'keflaBeam', 'bills.base': 'destructionSphere',
    'raditz.base': 'saturdayCrush', 'gokublack.rose': 'roseDivine', 'moro.base': 'moroSphere', 'trunks.base': 'swordOfHope', 'vegeta.base': 'bigBang', 'gohan2.base': 'fatherSonKame', 'gogeta4.base': 'x100Kame', 'janemba.base': 'needleShower', 'zamasu.base': 'lightningAbs', 'nappa.base': 'breakCannon', 'ginyu.base': 'bodyChange', 'tien.base': 'shinKikoho',
    'hit.base': 'timeCage', 'kidbuu.base': 'buuBeam', 'jiren.base': 'magnetron', 'a17.base': 'a17Barrier', 'piccolo.base': 'makankosappo', 'freezer.base': 'freezaBall', 'broly.lssj': 'gigaRoar', 'brolys.base': 'gigaImpact' },
  FPS: 15, MAX: 1.65, img: {},
  /** Hay primer plano si es la técnica de la tabla o CUALQUIER definitivo de esa forma (el normal o el alternativo): el dibujo es del personaje lanzando su definitivo. */
  key(f, sk) { const k = f.character.id + '.' + f.formId; if (!sk || !DB.CUTINS || !DB.CUTINS[k]) return null; const S = f.form.skills || f.character.skills || {}, isU = n => [].concat(S[n] || []).includes(sk.id);
    return this.SKILL[k] === sk.id || isU('ultimate') || isU('ultimateAlt') ? k : null; },
  /** Precarga los primeros planos de un luchador (si no, el primero sale en negro mientras se decodifica). */
  preload(id) { if (!DB.CUTINS) return; for (const k in DB.CUTINS) if (k.split('.')[0].replace('tf:', '') === id) { const im = this.image(k); if (im.decode) im.decode().catch(() => {}); } },
  image(k) { if (!this.img[k]) { const im = new Image(); im.src = DB.CUTINS[k].src; this.img[k] = im; } return this.img[k]; },
  /** Se llama al lanzar una técnica: si tiene primer plano, empieza la presentación y congela el combate mientras dura. */
  start(world, f, sk) {
    if (world.royale && !f.human) return;   // TORNEO DEL PODER: solo tu definitivo tiene retrato; el de la CPU no para la pelea
    if (!world || !world.arena) return false; const k = this.key(f, sk); if (!k) return false; const n = DB.CUTINS[k].n, dur = Math.min(this.MAX, n / this.FPS) + 0.2;
    const im0 = this.image(k); if (!(im0.complete && im0.naturalWidth)) return false; world.cutin = { k, n, t: 0, dur, name: sk.name, who: (f.character.name || '').toUpperCase(), col: (f.form.aura && f.form.aura.color) || f.auraColor || '120,190,255', side: f === world.player ? 1 : -1 };
    world.hitStop = Math.max(world.hitStop || 0, dur); return true;
  },
  /** TRANSFORMACIONES: primer plano pequeño en la esquina de su lado, sin parar el combate, solo donde el dibujo muestra esa transformación. */
  tf(world, f, formId) {
    if (!world || !world.arena) return; const k = 'tf:' + f.character.id + '.' + formId; if (!DB.CUTINS || !DB.CUTINS[k]) return; this.image(k);
    const n = DB.CUTINS[k].n; (world.tfcuts = world.tfcuts || []).push({ k, n, t: 0, dur: Math.max(1.1, n / 13), side: f === world.player ? 1 : -1, col: (f.character.forms[formId].aura && f.character.forms[formId].aura.color) || '255,255,255' });
  },
  update(world, dtReal) { const c = world.cutin; if (c && (c.t += dtReal) >= c.dur) world.cutin = null; if (world.tfcuts) world.tfcuts = world.tfcuts.filter(q => (q.t += dtReal) < q.dur); },
  drawTf(ctx, world) {
    if (!world || !world.tfcuts || !world.tfcuts.length) return; const cv = ctx.canvas, W = cv.width, H = cv.height;
    for (const q of world.tfcuts) { const im = this.image(q.k); if (!im.complete || !im.naturalWidth) continue;
      const e = Math.min(1, q.t / 0.15, (q.dur - q.t) / 0.15), w = W * 0.21, h = w * 90 / 160, sk = h * 0.22, x = (q.side > 0 ? W * 0.015 : W * 0.985 - w) - (1 - e) * (w + 40) * q.side, y = H * 0.34;
      const fi = Math.min(q.n - 1, Math.floor(q.t / q.dur * q.n));
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.max(0, e);
      const path = () => { ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sk, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
      path(); ctx.fillStyle = '#05070d'; ctx.fill(); ctx.save(); path(); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, fi * 160, 0, 160, 90, x - sk * 0.2, y, w + sk * 0.4, h + sk * 0.4 * 90 / 160); ctx.restore();
      path(); ctx.strokeStyle = '#05070d'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = `rgb(${q.col})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  },
  draw(ctx, world) {
    const c = world && world.cutin; if (!c) return; const im = this.image(c.k); const cv = ctx.canvas, W = cv.width, H = cv.height, t = c.t;
    const kin = Math.min(1, t / 0.12), kout = Math.min(1, (c.dur - t) / 0.12), e = Math.min(kin, kout), ease = 1 - Math.pow(1 - e, 3);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(0,0,0,${0.5 * ease})`; ctx.fillRect(0, 0, W, H);
    const bh = H * 0.58, cy = H * 0.48, sl = H * 0.08, off = (1 - ease) * W * c.side;
    const band = () => { ctx.beginPath(); ctx.moveTo(-20 + off, cy - bh / 2 + sl); ctx.lineTo(W + 20 + off, cy - bh / 2 - sl); ctx.lineTo(W + 20 + off, cy + bh / 2 - sl); ctx.lineTo(-20 + off, cy + bh / 2 + sl); ctx.closePath(); };
    band(); ctx.fillStyle = '#06080f'; ctx.fill(); ctx.save(); band(); ctx.clip();
    // primer plano: fotograma actual, a pantalla completa de ancho (pixel art nítido)
    const fi = Math.min(c.n - 1, Math.floor(Math.max(0, t - 0.05) * c.n / Math.max(0.1, c.dur - 0.2))), iw = W * 0.94, ih = iw * 90 / 160, ix = (W - iw) / 2 + off + (t * 30 * -c.side), iy = cy - ih / 2;
    if (im.complete && im.naturalWidth) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, fi * 160, 0, 160, 90, ix, iy, iw, ih); ctx.imageSmoothingEnabled = true; }
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${c.col},0.22)`;   // líneas de velocidad
    for (let i = 0; i < 22; i++) { const v = Math.sin(i * 77.7) * 43758.5, r = v - Math.floor(v), y = cy - bh / 2 - sl + r * (bh + sl * 2), L = W * (0.2 + r * 0.4), x = ((r * 5000 + t * 2600 * (0.6 + r)) % (W + L)) - L; ctx.fillRect(c.side > 0 ? x : W - x - L, y, L, 2 + r * 3); }
    ctx.globalCompositeOperation = 'source-over'; const vg = ctx.createLinearGradient(0, cy - bh / 2, 0, cy + bh / 2); vg.addColorStop(0, 'rgba(0,0,0,0.35)'); vg.addColorStop(0.2, 'rgba(0,0,0,0)'); vg.addColorStop(0.8, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.fillStyle = vg; ctx.fillRect(0, cy - bh, W, bh * 2);
    ctx.restore();
    band(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(3, H * 0.006); ctx.stroke();   // bordes: blanco + color del aura
    ctx.save(); ctx.translate(0, H * 0.012); band(); ctx.strokeStyle = `rgb(${c.col})`; ctx.lineWidth = Math.max(2, H * 0.004); ctx.stroke(); ctx.restore();
    // nombre de la técnica
    const fs = Math.round(H * 0.075), tx = c.side > 0 ? W * 0.95 + off : W * 0.05 + off, ty = cy + bh / 2 - sl * (c.side > 0 ? 1 : -1) * 0.2 + fs * 0.15, al = c.side > 0 ? 'right' : 'left';
    ctx.font = `italic 900 ${fs}px ${DB.UI.FONT}`; ctx.textAlign = al; ctx.lineJoin = 'round'; if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
    ctx.strokeStyle = `rgb(${c.col})`; ctx.lineWidth = fs * 0.24; ctx.strokeText(c.name, tx, ty); ctx.strokeStyle = '#05070d'; ctx.lineWidth = fs * 0.13; ctx.strokeText(c.name, tx, ty); ctx.fillStyle = '#ffffff'; ctx.fillText(c.name, tx, ty);
    ctx.font = `italic 800 ${Math.round(fs * 0.36)}px ${DB.UI.FONT}`; ctx.strokeStyle = '#05070d'; ctx.lineWidth = 4; const wy = cy - bh / 2 + sl * (c.side > 0 ? 1 : -1) * 0.2 + fs * 0.55, wx = c.side > 0 ? W * 0.05 + off : W * 0.95 + off;
    ctx.textAlign = c.side > 0 ? 'left' : 'right'; ctx.strokeText(c.who, wx, wy); ctx.fillStyle = `rgb(${c.col})`; ctx.fillText(c.who, wx, wy); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.restore();
  }
};
