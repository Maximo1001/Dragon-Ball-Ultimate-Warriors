/* EFECTOS DE KI PROCEDURALES — SOLO MODO 1 VS 1 (y su práctica). El resto de modos sigue usando los sprites de siempre.
   Cada técnica recibe un ESTILO según su nombre y su potencia:
     rayos  → kame (cabeza esférica), galick (eléctrico), flash (anchísimo y cegador), spiral (Makankosappo), twin (Double Sunday), javelin (pulsante)
     bolas  → orb, small (ráfagas), comet (teledirigidas), sphere (esferas gigantes), disc (Kienzan), needle (rayo mortal / puño), hakai
   tier 0 = rápido, 1 = normal, 2 = SUPER (el doble de grande y espectacular: destellos, temblor, polvo, ondas en la cabeza).
   El cuerpo del rayo es un degradado transversal suave: blanco ardiente en el centro que se difumina hacia arriba y hacia abajo (sin líneas internas). */
/* Colores canónicos (anime) de cada técnica en el 1 VS 1. Si la técnica no está aquí, se usa el color del Ki del personaje / de su forma. */
DB.KiFx_CANON = {
  kamehameha: '70,160,255', kameQuick: '70,160,255', instantKame: '70,160,255', superKame: '60,150,255', blueKame: '70,170,255', blueSuper: '60,160,255', godKame: '80,170,255', godSuperKame: '80,160,255',
  uiKame: '170,215,255', beastKame: '120,190,255', beastFinal: '150,210,255', kaiokenKame: '90,150,255', vegitoWave: '70,160,255', vegitoFinal: '70,160,255', vegitoWaveS: '70,160,255', vegitoFinalS: '70,160,255',
  vegitoWave2: '70,160,255', vegitoFinal2: '70,160,255', vegitoWaveB: '70,170,255', vegitoFinalB: '70,170,255', cellKame: '70,160,255', perfectKame: '70,160,255', solarKame: '80,170,255', ggBigBang: '90,180,255', ggWave: '90,180,255',
  gueKame: '190,80,255', vueKame: '180,90,255', vueEgoKame: '190,80,255', ruiKame: '230,50,140', brolySBlast: '150,255,60', meteorShower: '150,255,60', gigaImpact: '150,255,60', jirenFlick: '255,90,60', powerImpact: '255,110,50', magnetron: '255,80,40', freezaBeam: '255,80,200', freezaBall: '255,90,50', trunksGalick: '170,90,255', gohan2Blast: '255,220,90', fatherSonKame: '90,180,255', gohanfBlast: '255,215,90', superMasenko: '255,220,80', gohanfKame: '90,170,255', gogeta4Blast: '120,200,255', ubbKame: '80,180,255', x100Kame: '70,170,255', janembaBlast: '220,90,255', savageSkewer: '200,80,255', needleShower: '140,255,120', zamasuBlast: '255,120,220', divineWrath: '255,170,60', lightningAbs: '255,120,220', nappaBlast: '255,220,90', breakCannon: '255,210,90', ginyuBlast: '190,110,255', ginyuWave: '190,100,255', bodyChange: '255,220,120', dodonpa: '255,220,90', kikoho: '255,220,90', shinKikoho: '255,215,80', babyBlast: '255,200,90', fullPowerWave: '255,210,80', revengeBall: '200,90,255', trunksFlash: '255,225,90', freezaBarrage: '255,90,210', deathSaucer: '255,80,190', ssj3Kame: '70,160,255', ssj3SuperKame: '60,150,255', vgodGalick: '170,80,255', vgodFlash: '255,225,70', vgodBigBang: '120,190,255', dragonFist: '255,205,60',
  galick: '160,80,255', galickMax: '160,80,255', galickBlue: '150,90,255', ueGalick: '200,70,255', finalFlash: '255,225,70', ueFlash: '255,210,90',
  makankosappo: '255,230,110', orangeCannon: '255,200,90', piccoloWave: '240,230,120', orangeWave: '255,150,50', buuBeam: '255,110,190', zamBeam: '255,100,180', moroWave: '160,90,230',
  calamityBlaster: '220,90,170', keflaBeam: '140,255,90', doubleSunday: '190,90,255', riotJavelin: '110,170,255', riotJavelinS: '255,220,90', hellFlash: '255,205,80', hellFlashMax: '255,200,70', a17Wave: '110,230,140', powerBlitz: '255,215,100',
  hakai: '170,80,255', deathBeam: '230,90,255', cellDeath: '230,90,255', kienzan: '255,240,130', a18Disc: '255,240,130', eraserCannon: '110,255,100', eraserCannonL: '110,255,100', godEraser: '255,70,120',
  ggStardust: '240,245,255', roseSphere: '255,90,180', planetBurst: '255,110,190', zamBurst: '255,100,180', spiritCannon: '110,170,255', spiritCannonS: '255,220,90', saturdayCrush: '190,90,255', blueSphere: '80,180,255',
  genkidama: '130,200,255', blueGenki: '90,180,255', bigBang: '130,200,255', bigBangBlue: '120,200,255', ueBigBang: '190,80,255', judgmentSphere: '190,110,255', destructionSphere: '255,120,60', godMeteor: '255,80,140', deathBall: '255,110,60',
  calamityBall: '200,90,180', moroSphere: '160,90,230', keflaSphere: '150,255,100', uiSphere: '200,230,255', gueSphere: '190,80,255', gueDestruction: '190,80,255', rocketPunch: '255,150,60', brolyMeteor: '120,255,110'
};
DB.KiFx_CHAR = { vblue: '120,220,255', gssj4: '140,210,255', vssj3: '255,225,110', brolyssj3: '150,255,90', omega: '255,120,110', brolys: '150,255,60', goku: '120,190,255', vegeta: '255,215,90', gokublack: '170,110,230', gohan: '255,240,150', piccolo: '255,230,110', krillin: '255,220,120', bardock: '120,170,255', broly: '120,255,110', vegito: '120,190,255',
  gogeta: '110,190,255', kefla: '150,255,100', hit: '190,120,255', bfreezer: '220,90,255', moro: '170,100,240', superbuu: '255,120,200', kidbuu: '255,120,200', bills: '190,110,255', cell: '130,230,100', a16: '255,210,90', a17: '120,240,150', a18: '255,220,110', raditz: '190,90,255', turles: '200,90,180' };
DB.KiFx_FORM = { 'goku.kaioken': '255,80,70', 'goku.ssj1': '255,220,90', 'goku.ssj3': '255,215,80', 'vegeta.god': '255,90,90', 'vegeta.ssj': '255,220,90', 'freezer.black': '220,110,255', 'goku.god': '255,90,90', 'goku.blue': '80,180,255', 'goku.ui': '200,230,255', 'goku.ue': '200,80,255', 'vegeta.blue': '80,180,255', 'vegeta.ue': '200,80,255',
  'gokublack.ssj': '255,220,90', 'gokublack.rose': '255,90,180', 'gokublack.rui': '255,90,180', 'broly.lssj': '120,255,110', 'broly.god': '255,80,130', 'vegito.ssj': '255,220,90', 'vegito.ssj2': '255,220,90', 'vegito.blue': '80,180,255', 'vegito.ue': '190,90,255',
  'gogeta.blue': '80,180,255', 'gohan.beast': '230,230,255', 'piccolo.orange': '255,150,50', 'bardock.ssj': '255,220,90', 'cell.perfect': '130,230,100' };
DB.KiFx = {
  /** Color de una técnica con sentido en el anime: técnica concreta → forma → personaje → aura. */
  colorFor(sk, f) { return DB.KiFx_CANON[sk.id] || sk.kc || (f && (DB.KiFx_FORM[f.character.id + '.' + f.formId] || DB.KiFx_CHAR[f.character.id])) || (f && f.auraColor) || '150,210,255'; },

  beamStyle(sk) {
    const n = (sk.name || '').toUpperCase(), cost = sk.cost || 40, tier = cost >= 60 ? 2 : cost <= 30 ? 0 : 1;
    let kind = 'kame';
    if (/GALICK|CALAMITY|DEVASTADOR|ARCANA|JUICIO/.test(n)) kind = 'galick';
    else if (/FINAL FLASH/.test(n)) kind = 'flash';
    else if (/MAKANKO/.test(n)) kind = 'spiral';
    else if (/DOUBLE SUNDAY/.test(n)) kind = 'twin';
    else if (/JAVELIN/.test(n)) kind = 'javelin';
    const sc = Math.max(1, Math.min(1.35, (sk.scale || 2) / 2));
    let w = [20, 27, 40][tier] * sc; if (kind === 'flash') w *= 1.1; if (kind === 'spiral') w *= 0.55; if (kind === 'twin') w *= 0.8;
    return { kind, tier, w, glow: tier === 2 ? 1.5 : 1, head: kind === 'javelin' ? 1.5 : kind === 'spiral' ? 0.9 : 1 };
  },
  orbStyle(sk) {
    const n = (sk.name || '').toUpperCase(), big = (sk.radius || 26) >= 50;
    let kind = 'orb';
    if (/DRAGÓN/.test(n)) kind = 'dragon';
    else if (/HAKAI/.test(n)) kind = 'hakai';
    else if (/KIENZAN/.test(n)) kind = 'disc';
    else if (/RAYO MORTAL|PUÑO/.test(n)) kind = 'needle';
    else if (big || /ESFERA|CAÑÓN|BOLA DE|STARDUST|SATURDAY|ERASER|ESPÍRITU/.test(n)) kind = 'sphere';
    else if (/RÁFAGA|LLUVIA/.test(n) || sk.spread) kind = 'small';
    else if (/COMETA|TELEDIRIGIDO/.test(n) || sk.homing) kind = 'comet';
    const r = kind === 'sphere' ? Math.min(64, (sk.radius || 60) * 0.9) : kind === 'hakai' ? 40 : kind === 'dragon' ? 44 : kind === 'small' ? 15 : kind === 'needle' ? 14 : kind === 'disc' ? 50 : kind === 'comet' ? 28 : 25;
    return { kind, r, tier: kind === 'sphere' || kind === 'hakai' || kind === 'dragon' ? 2 : kind === 'small' ? 0 : 1 };
  },
  /** Rejilla de paradas de un degradado transversal: blanco en el centro → pálido → claro → saturado → borde oscuro transparente. */
  bodyGrad(ctx, H, P, k) {
    k = k || 1; const g = ctx.createLinearGradient(0, -H, 0, H);
    const S = [[0, P.deep, 0], [0.07, P.deep, 0.18 * k], [0.16, P.sat, 0.55 * k], [0.26, P.sat, 0.92], [0.35, P.light, 1], [0.43, P.pale, 1], [0.5, '255,255,255', 1]];
    for (const [o, c, a] of S) g.addColorStop(o, `rgba(${c},${a})`); for (let i = S.length - 2; i >= 0; i--) { const [o, c, a] = S[i]; g.addColorStop(1 - o, `rgba(${c},${a})`); }
    return g;
  },
  /** Silueta del haz con bordes que hierven: nace estrecho en la mano y se ensancha; yo(x) desplaza el eje (rayos gemelos). */
  band(ctx, L, H, t, wob, ph, yo, taper) {
    ctx.beginPath(); const tp = taper || H * 1.4, step = 9; const top = [], bot = [];
    for (let x = 0; x <= L; x += step) { const k = Math.min(1, 0.45 + 0.55 * x / tp), y0 = yo ? yo(x) : 0, wv = Math.sin(x * 0.055 - t * 31 + ph) * wob + Math.sin(x * 0.13 + t * 19 + ph * 2) * wob * 0.5;
      top.push([x, y0 - H * k - wv]); bot.push([x, y0 + H * k + wv * 0.8]); }
    ctx.moveTo(top[0][0], top[0][1]); for (const p of top) ctx.lineTo(p[0], p[1]);
    const ye = yo ? yo(L) : 0; ctx.arc(L, ye, H, -Math.PI / 2, Math.PI / 2);
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath();
  },
  rnd(n) { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); },

  /** ---------------------------------- RAYOS ----------------------------------
     Estilo anime en capas "cel": vaina exterior de llamas de energía, cuerpo saturado de borde nítido, capas clara/pálida y núcleo blanco,
     vetas de energía que corren hacia delante, hélice alrededor del haz y una cabeza con forma de bulbo de pinchos (como en el anime).
       kame   Kamehameha y similares: azul, hélice y cabeza de pinchos hacia atrás
       galick Galick Gun: borde oscuro, cuerpo que se retuerce y relámpagos constantes
       flash  Final Flash: muy ancho, cónico, rayos de luz y destello de lente enorme
       spiral Makankosappo: rayo fino con espiral · twin: Double Sunday · javelin: Riot Javelin */
  spikePath(ctx, x, y, R, n, t, len, seed, back) {   // bulbo de pinchos: los pinchos traseros son más largos (la energía se abre hacia atrás)
    ctx.beginPath(); const N = n * 2;
    for (let i = 0; i <= N; i++) { const a = i / N * 6.2832 + Math.sin(t * 3 + seed) * 0.08, tip = i % 2 === 0, rb = 0.6 + 0.4 * Math.abs(Math.sin(i * 7.3 + seed + Math.floor(t * 18) * 0.7));
      const bk = back ? 0.35 + 0.9 * Math.max(0, -Math.cos(a)) + 0.25 * Math.abs(Math.sin(a)) : 1, r = tip ? R * (1 + len * rb * bk) : R * 0.92;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath();
  },
  drawBeam(ctx, b, camX) {
    const st = b.style || (b.style = this.beamStyle(b.sk)), P = DB.Beam.palette(b.pieces.proc.c), t = b.t, L = Math.max(8, b.len), T2 = st.tier === 2, K = st.kind;
    const grow = Math.min(1, 0.3 + t * 3), fl = 1 + 0.06 * Math.sin(t * 47) + 0.035 * Math.sin(t * 113), W = st.w * grow * fl * (K === 'galick' ? 1 + 0.08 * Math.sin(t * 90) : 1);
    ctx.save(); ctx.translate(Math.round(b.x0 - camX), Math.round(b.y - b.z)); ctx.scale(b.dir, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // luz sobre el suelo
    if (!b.ky && !b.kz && b.z > 4) { const gz = b.z, R = L / 2 + W * 3, gg = ctx.createRadialGradient(L / 2, gz, 0, L / 2, gz, R); gg.addColorStop(0, `rgba(${P.sat},${T2 ? 0.5 : 0.32})`); gg.addColorStop(1, `rgba(${P.sat},0)`);
      ctx.save(); ctx.translate(L / 2, gz); ctx.scale(1, 0.11); ctx.translate(-L / 2, -gz); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(L / 2, gz, R, 0, 6.283); ctx.fill(); ctx.restore(); }
    // resplandor exterior
    const gl = st.glow * (K === 'flash' ? 1.5 : 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [k, a] of [[8.5, 0.035], [6, 0.06], [4.3, 0.1], [3, 0.16], [2.1, 0.2]]) { ctx.strokeStyle = `rgba(${P.sat},${a * (T2 ? 1.3 : 1)})`; ctx.lineWidth = W * k * gl; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke(); }
    ctx.restore();
    const zb = K !== 'twin' && K !== 'spiral' && DB.ZBEAM && DB.Assets.frame('zbeam', 1) ? DB.ZBEAM[DB.ZBEAM_HUE[DB.Effects.prototype.hue(b.pieces.proc.c)]] : 0;
    const twin = K === 'twin', bodies = twin ? [x => Math.sin(x * 0.011 - t * 6) * W * 1.6 * Math.min(1, x / 160), x => -Math.sin(x * 0.011 - t * 6) * W * 1.6 * Math.min(1, x / 160)] : [null];
    if (twin) for (let i = 0; i < 2; i++) {   // Double Sunday: dos haces trenzados
      const yo = bodies[i]; ctx.beginPath(); for (let x = 0; x <= L; x += 6) { const y = yo(x); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (const [k, col, a] of [[2.2, P.deep, 0.2], [1.6, P.sat, 0.7], [1.15, P.sat, 1], [0.8, P.light, 1], [0.48, P.pale, 1], [0.22, '255,255,255', 1]]) { ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = W * k; ctx.stroke(); }
    } else if (zb) {   // rayo en sprite de Z Legends 3: bola de salida + cuerpo repetido + cabeza, con nuestro resplandor y vetas encima
      const H = W * 1.35, k = H * 1.9 / 48, f3 = Math.floor(t * 16) % 3, tw = Math.max(2, Math.floor(18 * k)), x1 = L - 70 * k;
      for (let x = 50 * k; x < x1; x += tw - 1) DB.drawFrame(ctx, 'zbeam', zb + 3 + f3, x, 0, 1, { scale: k });
      DB.drawFrame(ctx, 'zbeam', zb + f3, 0, 0, 1, { scale: k * (T2 ? 1 : 0.85) });
      DB.drawFrame(ctx, 'zbeam', zb + 6 + f3, L, 0, 1, { scale: k * st.head * (T2 ? 1.2 : 1) });
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      { const cw = H * 0.34 * (1 + 0.18 * Math.sin(t * 61) + 0.08 * Math.sin(t * 137)); ctx.strokeStyle = `rgba(${P.pale},0.35)`; ctx.lineWidth = cw * 1.9; ctx.beginPath(); ctx.moveTo(20 * k, 0); ctx.lineTo(L - 30 * k, 0); ctx.stroke();   // núcleo blanco que palpita
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = cw; ctx.stroke(); }
      for (let q = 0; q < (T2 ? 4 : 3); q++) { const ph = (t * 1.7 + q / (T2 ? 4 : 3)) % 1, x = ph * L, a = 0.55 * Math.sin(ph * Math.PI), gp = ctx.createRadialGradient(x, 0, 0, x, 0, H * 1.5);   // pulsos de energía que recorren el haz hacia delante
        gp.addColorStop(0, `rgba(255,255,255,${a})`); gp.addColorStop(0.45, `rgba(${P.pale},${a * 0.6})`); gp.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = gp; ctx.save(); ctx.translate(x, 0); ctx.scale(1.8, 1); ctx.beginPath(); ctx.arc(0, 0, H * 1.5, 0, 6.283); ctx.fill(); ctx.restore(); }
      { const nS = Math.max(6, Math.round(L / 30)), sd = Math.floor(t * 20); for (let q = 0; q < nS; q++) { const ph = (q / nS + t * 1.6) % 1, x = ph * L, sg = q % 2 ? 1 : -1, y0 = sg * H * 0.85, ln = W * (1.6 + this.rnd(q + sd * 0.1) * 2), hgt = W * (0.5 + this.rnd(q * 3.1) * 0.8);   // llamas de energía en los bordes
        ctx.fillStyle = `rgba(${q % 3 ? P.sat : P.light},${0.55 * (1 - Math.abs(ph - 0.5) * 2) + 0.05})`; ctx.beginPath(); ctx.moveTo(x + ln * 0.3, y0); ctx.quadraticCurveTo(x - ln * 0.2, y0 + sg * hgt * 1.3, x - ln, y0 + sg * hgt * 0.45); ctx.quadraticCurveTo(x - ln * 0.4, y0 + sg * hgt * 0.2, x + ln * 0.3, y0); ctx.fill(); } }
      { const HR = H * 1.3 * st.head * (T2 ? 1.25 : 1); ctx.fillStyle = `rgba(${P.pale},0.45)`; this.spikePath(ctx, L, 0, HR, T2 ? 12 : 9, t, 1.1, 2, true); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; this.spikePath(ctx, L, 0, HR * 0.55, 8, t * 1.3, 0.7, 5, true); ctx.fill(); }   // cabeza con pinchos de energía
      const nV = Math.max(5, Math.round(L / 45));
      for (let q = 0; q < nV; q++) { const ph = (this.rnd(q * 1.3) + t * (2.2 + this.rnd(q) * 1.4)) % 1, x = ph * L, y = (this.rnd(q * 5.7) - 0.5) * H * 0.9, ln = W * (1.5 + this.rnd(q * 2.2) * 3);
        ctx.strokeStyle = `rgba(255,255,255,${0.55 * Math.sin(ph * Math.PI)})`; ctx.lineWidth = Math.max(1.2, W * 0.07); ctx.beginPath(); ctx.moveTo(x - ln, y); ctx.lineTo(x, y); ctx.stroke(); }
      ctx.restore();
    } else {
      const H = W * 1.35, taper = K === 'flash' ? L * 0.35 + H : H * 1.4, wobK = K === 'galick' ? 0.16 : 0.09;
      // vaina de llamas: mechones de energía que se escapan por los bordes y fluyen hacia atrás
      const nS = Math.max(6, Math.round(L / 34)), sd = Math.floor(t * 20);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < nS; k++) { const ph = (k / nS + t * 1.6) % 1, x = ph * L, sg = k % 2 ? 1 : -1, kk = Math.min(1, 0.45 + 0.55 * x / taper), y0 = sg * H * kk * 0.9, ln = W * (1.6 + this.rnd(k + sd * 0.1) * 1.8), hgt = W * (0.5 + this.rnd(k * 3.1) * 0.7);
        ctx.fillStyle = `rgba(${k % 3 ? P.sat : P.light},${0.5 * (1 - Math.abs(ph - 0.5))})`; ctx.beginPath(); ctx.moveTo(x + ln * 0.3, y0); ctx.quadraticCurveTo(x - ln * 0.2, y0 + sg * hgt * 1.2, x - ln, y0 + sg * hgt * 0.4); ctx.quadraticCurveTo(x - ln * 0.4, y0 + sg * hgt * 0.2, x - ln * 0.1, y0 - sg * W * 0.15); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      // halo blando + capas cel de borde nítido
      ctx.fillStyle = this.bodyGrad(ctx, H * 1.18, P, 0.8); this.band(ctx, L, H * 1.18, t, W * wobK * 1.3, 0.7, null, taper); ctx.fill();
      const layers = K === 'galick' ? [[1, P.deep, 0.95], [0.86, P.sat, 1], [0.6, P.light, 1], [0.38, P.pale, 1], [0.2, '255,255,255', 1]]
        : K === 'flash' ? [[1, P.sat, 0.95], [0.8, P.light, 1], [0.6, P.pale, 1], [0.42, '255,255,255', 1]]
        : [[1, P.sat, 0.95], [0.74, P.light, 1], [0.5, P.pale, 1], [0.28, '255,255,255', 1]];
      layers.forEach(([k, col, a], li) => { ctx.fillStyle = `rgba(${col},${a})`; this.band(ctx, L, H * k, t, W * wobK * k, li * 1.3, null, taper); ctx.fill(); });
      // vetas de energía que corren hacia delante dentro del haz
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const nV = Math.max(5, Math.round(L / 45));
      for (let k = 0; k < nV; k++) { const ph = (this.rnd(k * 1.3) + t * (2.2 + this.rnd(k) * 1.4)) % 1, x = ph * L, y = (this.rnd(k * 5.7) - 0.5) * H * 1.1 * Math.min(1, 0.45 + 0.55 * x / taper), ln = W * (1.5 + this.rnd(k * 2.2) * 3);
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * Math.sin(ph * Math.PI)})`; ctx.lineWidth = Math.max(1.2, W * 0.07); ctx.beginPath(); ctx.moveTo(x - ln, y); ctx.lineTo(x, y); ctx.stroke(); }
      ctx.restore();
      // hélice que se enrosca alrededor del haz (Kamehameha y similares)
      if (K === 'kame' || K === 'javelin') { for (let s2 = 0; s2 < (T2 ? 2 : 1); s2++) { ctx.beginPath(); for (let x = 0; x <= L; x += 6) { const kk = Math.min(1, 0.45 + 0.55 * x / taper), y = Math.sin(x * 0.03 - t * 26 + s2 * Math.PI) * H * 1.1 * kk; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = `rgba(${P.light},0.35)`; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.6; ctx.stroke(); } }
      // Galick: el cuerpo se retuerce con bandas oscuras
      if (K === 'galick') { ctx.save(); ctx.globalAlpha = 0.5; for (let s2 = 0; s2 < 2; s2++) { ctx.beginPath(); for (let x = 0; x <= L; x += 6) { const kk = Math.min(1, 0.45 + 0.55 * x / taper), y = Math.sin(x * 0.045 + t * 30 + s2 * 2.4) * H * 0.7 * kk; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = `rgba(${P.deep},1)`; ctx.lineWidth = W * 0.12; ctx.stroke(); } ctx.restore(); }
      // Final Flash: rayos de luz que salen del haz
      if (K === 'flash') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const x = ((this.rnd(k) + t * 0.8) % 1) * L, sg = k % 2 ? 1 : -1, kk = Math.min(1, 0.45 + 0.55 * x / taper), len2 = H * (1.5 + this.rnd(k + Math.floor(t * 12)) * 2.5);
        ctx.fillStyle = `rgba(${P.pale},0.35)`; ctx.beginPath(); ctx.moveTo(x - W * 0.3, sg * H * kk); ctx.lineTo(x - W * 0.8, sg * (H * kk + len2)); ctx.lineTo(x + W * 0.2, sg * H * kk); ctx.fill(); } ctx.restore(); }
    }
    // relámpagos (Galick siempre, el resto solo en las definitivas)
    if (K === 'galick' || T2) {
      const sd = Math.floor(t * 26), n = K === 'galick' ? (T2 ? 8 : 5) : 3; for (let k = 0; k < n && L > 80; k++) {
        let x = this.rnd(sd + k) * (L - 60), sgn = this.rnd(sd * 3 + k) < 0.5 ? -1 : 1, y = sgn * W * (1.3 + this.rnd(sd + k * 7) * 0.8); const ex = x + 50 + this.rnd(sd + k * 5) * 130;
        ctx.beginPath(); ctx.moveTo(x, y); while (x < ex) { x += 7 + this.rnd(x + k) * 12; ctx.lineTo(x, y + (this.rnd(x * 1.7 + sd) - 0.5) * W * 1.1); }
        ctx.strokeStyle = `rgba(${P.sat},0.5)`; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.8; ctx.stroke(); } }
    if (K === 'spiral') {   // MAKANKOSAPPO: hélice 3D de dos hebras que se enrosca al rayo (la mitad de atrás queda tenue tras el núcleo, la de delante brilla encima) y anillos de energía
      const R = W * 2.5, kf = 0.026, sp = t * 24;
      for (const front of [false, true]) for (let s2 = 0; s2 < 2; s2++) { ctx.beginPath(); let pen = false;
        for (let x = 0; x <= L; x += 4) { const a = x * kf - sp + s2 * Math.PI, fr = Math.cos(a) > 0, rr = R * Math.min(1, 0.35 + x / 120), y = Math.sin(a) * rr; if (fr === front) { if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; } } else pen = false; }
        if (front) { ctx.strokeStyle = `rgba(${P.sat},0.55)`; ctx.lineWidth = W * 0.9; ctx.stroke(); ctx.strokeStyle = `rgba(${P.pale},1)`; ctx.lineWidth = W * 0.38; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = W * 0.14; ctx.stroke(); }
        else { ctx.strokeStyle = `rgba(${P.deep || P.sat},0.35)`; ctx.lineWidth = W * 0.6; ctx.stroke(); ctx.strokeStyle = `rgba(${P.light},0.35)`; ctx.lineWidth = W * 0.22; ctx.stroke(); } }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let x = ((t * 900) % 90); x < L - 20; x += 90) { const k = Math.min(1, x / 160); ctx.strokeStyle = `rgba(${P.pale},${0.35 * k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, 0, W * 0.55, R * 1.05 * k, 0, 0, 6.283); ctx.stroke(); } ctx.restore();   // anillos que viajan por el rayo
    }
    // CABEZA: bulbo de pinchos en capas cel
    const HR = W * (1.75 + 0.16 * Math.sin(t * 38)) * st.head * (T2 ? 1.25 : 1) * (K === 'flash' ? 1.25 : 1), hx = L, hy = 0;
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, HR * 2.6); hg.addColorStop(0, `rgba(${P.pale},0.9)`); hg.addColorStop(0.35, `rgba(${P.sat},0.45)`); hg.addColorStop(1, `rgba(${P.sat},0)`);
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, HR * 2.6, 0, 6.283); ctx.fill();
    const nsp = K === 'galick' ? 9 : T2 ? 13 : 10, sl = K === 'spiral' ? 0.5 : K === 'galick' ? 0.9 : 1.1;
    if (!zb) for (const [k, col, a] of K === 'galick' ? [[1.12, P.deep, 0.9], [1, P.sat, 1], [0.78, P.light, 1], [0.55, P.pale, 1], [0.34, '255,255,255', 1]] : [[1, P.sat, 0.95], [0.8, P.light, 1], [0.6, P.pale, 1], [0.38, '255,255,255', 1]]) {
      ctx.fillStyle = `rgba(${col},${a})`; this.spikePath(ctx, hx, hy, HR * k, nsp, t, sl * (0.4 + k * 0.6), k * 3, true); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${P.pale},0.4)`; const ns = T2 ? 16 : 10;   // destellos giratorios
    for (let i = 0; i < ns; i++) { const a = i * 6.283 / ns + t * 2.6 * (i % 2 ? 1 : -1), r1 = HR * (1.6 + 1.0 * Math.abs(Math.sin(t * 11 + i * 1.7))), wA = 0.05;
      ctx.beginPath(); ctx.moveTo(hx + Math.cos(a - wA) * HR * 0.5, hy + Math.sin(a - wA) * HR * 0.5); ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); ctx.lineTo(hx + Math.cos(a + wA) * HR * 0.5, hy + Math.sin(a + wA) * HR * 0.5); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < (T2 ? 3 : 2); i++) { const ph = (t * 2.4 + i / 3) % 1; ctx.strokeStyle = `rgba(${P.light},${(1 - ph) * 0.8})`; ctx.lineWidth = 4 * (1 - ph) + 1; ctx.beginPath(); ctx.ellipse(hx - ph * W, hy, HR * (0.5 + ph * 0.9), HR * (1 + ph * 2.2), 0, 0, 6.283); ctx.stroke(); }   // ondas de choque en la cabeza
    for (let i = 0; i < (T2 ? 26 : 14); i++) { const ph = (i * 0.618 + t * 1.9) % 1, sd = i % 2 ? 1 : -1, x = hx - ph * W * 6 + W, y = hy + sd * (W * 1.1 + ph * W * 2.8 + Math.sin(i * 3.1) * W * 0.5);   // chispas
      ctx.fillStyle = `rgba(${i % 3 ? P.sat : P.light},${(1 - ph) * 0.95})`; ctx.beginPath(); ctx.arc(x, y, (1 - ph) * (T2 ? 4 : 3) + 1, 0, 6.283); ctx.fill(); }
    // ORIGEN: bola en las manos con pinchos + destello de lente
    const FR = W * (1.05 + 0.12 * Math.sin(t * 52)) * (T2 ? 1.1 : 1) * (K === 'flash' ? 1.1 : 1), fg = ctx.createRadialGradient(0, 0, 0, 0, 0, FR * 1.9);
    fg.addColorStop(0, 'rgba(255,255,255,1)'); fg.addColorStop(0.3, `rgba(${P.pale},0.95)`); fg.addColorStop(0.6, `rgba(${P.sat},0.55)`); fg.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, FR * 1.9, 0, 6.283); ctx.fill();
    for (const [k, col] of [[0.8, P.light], [0.55, P.pale], [0.34, '255,255,255']]) { ctx.fillStyle = `rgba(${col},${k > 0.7 ? 0.85 : 1})`; this.spikePath(ctx, 0, 0, FR * k, 7, t * 1.5, 0.32, 9 + k, false); ctx.fill(); }
    const fx = (K === 'flash' ? 4.5 : T2 ? 3 : 2.2) * (1 + Math.max(0, 0.6 - t) * 2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${P.light},0.6)`; ctx.beginPath(); ctx.ellipse(0, 0, FR * fx, FR * 0.1, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, FR * 0.09, FR * 1.3, 0, 0, 6.283); ctx.fill(); ctx.restore();
    // RAYOS ELÉCTRICOS que chisporrotean a lo largo del haz (se rehacen 15 veces por segundo)
    { const sd = Math.floor(t * 15), nA = Math.max(2, Math.round(L / 260)) + (T2 ? 2 : 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'miter';
      for (let q = 0; q < nA; q++) { const x0 = this.rnd(q * 3.1 + sd) * L * 0.85, len = 70 + this.rnd(q + sd * 1.7) * 160, sg = this.rnd(q * 7 + sd) > 0.5 ? 1 : -1; ctx.beginPath(); let x = x0, y = sg * W * (0.6 + this.rnd(q + sd) * 0.6); ctx.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += len / 6; y = sg * W * (0.5 + this.rnd(q * 11 + k + sd) * 1.6); ctx.lineTo(Math.min(L, x), y); }
        ctx.strokeStyle = `rgba(${P.light},0.5)`; ctx.lineWidth = 3.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.3; ctx.stroke(); }
      ctx.restore(); }
    ctx.restore();
  },

  /** ---------------------------------- BOLAS DE KI ---------------------------------- */
  drawOrb(ctx, q, sx, sy) {
    const st = q.style || (q.style = this.orbStyle(q.sk)), P = DB.Beam.palette(q.orb.c), t = q.age || 0, d = q.dir;
    const R = st.r * (1 + 0.07 * Math.sin(t * 38) + 0.04 * Math.sin(t * 91)) * Math.min(1, 0.4 + t * 6), tl = Math.min(q.travel, (st.kind === 'comet' ? 2.2 : st.kind === 'small' ? 0.7 : 1) * (q.sk.trail || st.r * 8));
    ctx.save(); ctx.translate(Math.round(sx), Math.round(sy)); ctx.scale(d, 1); ctx.lineCap = 'round';
    if (st.kind === 'disc') { ctx.save(); ctx.scale(1, 0.3); const hg = ctx.createRadialGradient(0, 0, R, 0, 0, R * 2.6); hg.addColorStop(0, `rgba(${P.sat},0.35)`); hg.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, R * 2.6, 0, 6.283); ctx.fill(); ctx.restore(); this.disc(ctx, R, tl, t, P); ctx.restore(); return; }   // disco: halo plano, sin bola
    const halo = ctx.createRadialGradient(0, 0, R * 0.3, 0, 0, R * (st.tier === 2 ? 3.6 : 3)); halo.addColorStop(0, `rgba(${P.sat},0.5)`); halo.addColorStop(0.4, `rgba(${P.sat},0.16)`); halo.addColorStop(1, `rgba(${P.sat},0)`);
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 3.6, 0, 6.283); ctx.fill();
    if (st.kind === 'dragon') { this.dragon(ctx, R, Math.max(tl, Math.min(q.travel + 60, 140)), t, P); ctx.restore(); return; }
    if (st.kind === 'needle') { this.needle(ctx, R, tl, t, P); ctx.restore(); return; }
    // estela
    const tail = (len, w, col, a) => { if (len < 4) return; const g = ctx.createLinearGradient(0, 0, -len, 0); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`);
      const wob = Math.sin(t * 25) * w * 0.15; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(R * 0.1, -w); ctx.bezierCurveTo(-len * 0.3, -w * 0.95 + wob, -len * 0.7, -w * 0.4 + wob, -len, wob * 0.6); ctx.bezierCurveTo(-len * 0.7, w * 0.4 + wob, -len * 0.3, w * 0.95 + wob, R * 0.1, w); ctx.closePath(); ctx.fill(); };
    const tc = st.kind === 'hakai' ? P.deep : P.sat;
    tail(tl * 1.1, R * 1.25, tc, 0.55); tail(tl * 0.9, R * 0.95, tc, 0.75); tail(tl * 0.7, R * 0.68, P.light, 0.9); tail(tl * 0.45, R * 0.38, '255,255,255', st.kind === 'hakai' ? 0.3 : 0.95);
    for (let i = 0; i < (st.tier === 2 ? 14 : 8); i++) { const ph = (i * 0.37 + t * 3) % 1, x = -ph * tl, y = Math.sin(i * 2.7 + t * 6) * R * (0.4 + ph); ctx.fillStyle = `rgba(${i % 2 ? P.sat : P.light},${(1 - ph) * 0.9})`; ctx.beginPath(); ctx.arc(x, y, (1 - ph) * R * 0.14 + 0.8, 0, 6.283); ctx.fill(); }
    if (st.kind === 'sphere' || st.kind === 'hakai') {   // corona de llamas de energía
      ctx.save(); ctx.globalCompositeOperation = st.kind === 'hakai' ? 'source-over' : 'lighter'; ctx.fillStyle = `rgba(${st.kind === 'hakai' ? P.sat : P.light},0.5)`;
      for (let i = 0; i < 18; i++) { const a = i * 0.349 + t * 1.5, r1 = R * (1.15 + 0.4 * Math.abs(Math.sin(t * 14 + i * 2.3))); ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.17) * R * 0.9, Math.sin(a - 0.17) * R * 0.9); ctx.quadraticCurveTo(Math.cos(a) * r1 * 0.9, Math.sin(a) * r1 * 0.9, Math.cos(a + 0.08) * r1, Math.sin(a + 0.08) * r1); ctx.lineTo(Math.cos(a + 0.17) * R * 0.9, Math.sin(a + 0.17) * R * 0.9); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
    // cuerpo en capas cel (borde de color nítido → claro → pálido → núcleo blanco desplazado hacia delante), con llamitas alrededor
    if (st.kind === 'hakai') { const g = ctx.createRadialGradient(R * 0.2, -R * 0.08, 0, 0, 0, R * 1.35); g.addColorStop(0, 'rgba(20,0,30,1)'); g.addColorStop(0.5, `rgba(${P.deep},1)`); g.addColorStop(0.72, `rgba(${P.sat},1)`); g.addColorStop(0.85, `rgba(${P.pale},0.9)`); g.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.35, 0, 6.283); ctx.fill(); }
    else {
      const g = ctx.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 1.6); g.addColorStop(0, `rgba(${P.sat},0.7)`); g.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.6, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(${P.sat},0.85)`; this.spikePath(ctx, 0, 0, R * 1.05, st.tier === 0 ? 7 : 10, t * 2, 0.32, 1, true); ctx.fill();
      for (const [k, col, ox] of [[1, P.deep, 0], [0.93, P.sat, 0], [0.76, P.light, 0.06], [0.55, P.pale, 0.12], [0.34, '255,255,255', 0.18]]) { ctx.fillStyle = `rgba(${col},1)`; ctx.beginPath(); ctx.arc(R * ox, -R * ox * 0.4, R * k, 0, 6.283); ctx.fill(); }
    }
    if (st.kind === 'sphere') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = t * (3 + i) + i * 1.6, bx = Math.cos(a) * R * 0.45, by = Math.sin(a * 1.3) * R * 0.4, bg = ctx.createRadialGradient(bx, by, 0, bx, by, R * 0.55);   // turbulencia interior
      bg.addColorStop(0, `rgba(${P.pale},0.35)`); bg.addColorStop(1, `rgba(${P.pale},0)`); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, R * 0.55, 0, 6.283); ctx.fill(); } ctx.restore(); }
    { const pk = (t * 3.2) % 1; ctx.strokeStyle = `rgba(${P.light},${(1 - pk) * 0.7})`; ctx.lineWidth = 2.5 * (1 - pk) + 0.5; ctx.beginPath(); ctx.arc(0, 0, R * (1.1 + pk * 1.3), 0, 6.283); ctx.stroke(); }   // pulso
    for (let i = 0; i < 2; i++) { ctx.save(); ctx.rotate(t * (i ? -7 : 9) + i); ctx.strokeStyle = `rgba(${i ? P.pale : P.light},${0.85 - i * 0.15})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.15, R * (0.35 + 0.15 * i), 0, 0.2, 2.6); ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = `rgba(${P.deep},0.6)`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, R * 1.02, 0, 6.283); ctx.stroke();   // contorno: se lee bien sobre el suelo claro
    ctx.fillStyle = `rgba(${P.light},0.6)`; ctx.beginPath(); ctx.ellipse(R * 0.1, 0, R * 2.4, R * 0.08, 0, 0, 6.283); ctx.fill();
    ctx.restore();
  },
  /** PUÑO DEL DRAGÓN: un dragón dorado de energía que serpentea; la cabeza va delante (x > 0) y el cuerpo se ondula detrás. */
  dragon(ctx, R, tl, t, P) {
    const L = Math.min(560, tl + 40), n = 30, pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, x = -k * L, env = Math.min(1, k * 4) * (1 - k * 0.3); pts.push([x, Math.sin(k * 7.5 - t * 14) * R * 0.75 * env, R * (0.62 - 0.5 * k)]); }
    ctx.globalCompositeOperation = 'lighter';
    for (let i = n; i >= 0; i--) { const [x, y, r] = pts[i], g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, `rgba(${P.sat},0.35)`); g.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    const stroke = (w, col) => { ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; ctx.lineWidth = (a[2] + b[2]) * w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } };
    stroke(1.15, `rgba(${P.deep || P.sat},0.95)`); stroke(0.95, `rgba(${P.sat},1)`); stroke(0.55, `rgba(${P.light},1)`); stroke(0.18, 'rgba(255,255,255,0.95)');
    // escamas / aletas dorsales
    ctx.fillStyle = `rgba(${P.light},0.95)`;
    for (let i = 2; i < n - 2; i += 2) { const [x, y, r] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 0.9, y - Math.sin(a) * r * 0.9); ctx.lineTo(x + (x2 - x) * 0.5 - Math.cos(a) * r * 1.7, y + (y2 - y) * 0.5 - Math.sin(a) * r * 1.7); ctx.lineTo(x2 - Math.cos(a) * r * 0.9, y2 - Math.sin(a) * r * 0.9); ctx.fill(); }
    // cabeza
    const hy = pts[0][1], H = R * 1.05, jaw = 0.25 + 0.12 * Math.sin(t * 20);
    ctx.save(); ctx.translate(R * 0.15, hy);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, H * 2.6); glow.addColorStop(0, 'rgba(255,255,255,0.7)'); glow.addColorStop(0.35, `rgba(${P.light},0.45)`); glow.addColorStop(1, `rgba(${P.sat},0)`);
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, H * 2.6, 0, 6.283); ctx.fill();
    ctx.strokeStyle = `rgba(${P.light},0.9)`; ctx.lineWidth = 3;   // bigotes
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(H * 0.9, s * H * 0.12); ctx.bezierCurveTo(H * 0.2, s * H * 0.9, -H * 1.2, s * H * (0.5 + 0.3 * Math.sin(t * 9 + s)), -H * 2.4, s * H * (0.9 + 0.3 * Math.sin(t * 7))); ctx.stroke(); }
    ctx.fillStyle = `rgba(${P.sat},1)`;   // cuernos
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-H * 0.2, s * H * 0.35); ctx.lineTo(-H * 1.5, s * H * 0.95); ctx.lineTo(-H * 0.55, s * H * 0.2); ctx.fill(); }
    const body = (c, k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-H * 0.6 * k, -H * 0.5 * k); ctx.quadraticCurveTo(H * 0.6, -H * 0.62 * k, H * 1.45 * k, -H * 0.1 * k); ctx.lineTo(H * 1.1 * k, H * (0.05 + jaw) * k * 0.4); ctx.lineTo(H * 0.2, H * 0.08); ctx.lineTo(H * 1.15 * k, H * (0.3 + jaw) * k); ctx.quadraticCurveTo(H * 0.3, H * 0.62 * k, -H * 0.6 * k, H * 0.45 * k); ctx.closePath(); ctx.fill(); };
    body(`rgba(${P.deep || P.sat},1)`, 1.08); body(`rgba(${P.sat},1)`, 1); body(`rgba(${P.light},1)`, 0.78); body('rgba(255,255,255,0.9)', 0.45);
    ctx.fillStyle = 'rgba(255,60,40,1)'; ctx.beginPath(); ctx.ellipse(H * 0.35, -H * 0.28, H * 0.16, H * 0.08, -0.3, 0, 6.283); ctx.fill();   // ojo
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(H * 0.38, -H * 0.29, H * 0.04, 0, 6.283); ctx.fill();
    ctx.restore();
  },
  needle(ctx, R, tl, t, P) {   // rayo mortal / puño: aguja de luz alargada
    const len = R * 5 + Math.min(tl, R * 6), g = ctx.createLinearGradient(0, 0, -len, 0); g.addColorStop(0, `rgba(${P.pale},1)`); g.addColorStop(0.3, `rgba(${P.sat},0.8)`); g.addColorStop(1, `rgba(${P.sat},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(R * 1.2, 0); ctx.quadraticCurveTo(0, -R * 0.55, -len, 0); ctx.quadraticCurveTo(0, R * 0.55, R * 1.2, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(R * 0.2, 0, R * 1.3, R * 0.22, 0, 0, 6.283); ctx.fill();
    const hg = ctx.createRadialGradient(R, 0, 0, R, 0, R * 1.6); hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(0.4, `rgba(${P.light},0.6)`); hg.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(R, 0, R * 1.6, 0, 6.283); ctx.fill();
  },
  disc(ctx, R, tl, t, P) {   // Kienzan: disco giratorio afilado
    ctx.fillStyle = `rgba(${P.sat},0.25)`; if (tl > 0) for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(-i * R * 0.7, 0, R * 1.7, R * 0.4, 0, 0, 6.283); ctx.fill(); }   // estela (no mientras se carga)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.8); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, `rgba(${P.pale},1)`); g.addColorStop(0.85, `rgba(${P.sat},0.95)`); g.addColorStop(1, `rgba(${P.sat},0)`);
    ctx.save(); ctx.scale(1, 0.34); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.8, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * 1.65, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = `rgba(${P.sat},0.9)`; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = t * 30 + i * 2.09; ctx.beginPath(); ctx.arc(0, 0, R * 1.1, a, a + 1.2); ctx.stroke(); }
    ctx.restore();
  },
  /** Color de una técnica (rayo procedural, orbe o tinte de su sprite). */
  skillColor(sk, f) {
    return this.colorFor(sk, f);
    const map = sk.sprite || {}, k0 = map[f.form.spriteSet] ? f.form.spriteSet : Object.keys(map)[0], P = k0 && map[k0], fr = P && DB.Assets.frame(P.set || k0, P.tile || P.head);
    return fr ? (sk._kc = DB.Beam.tint(fr)) : (f.auraColor || '150,210,255');
  },
  /** 1 VS 1: mientras carga un rayo (o una esfera grande) aparece una bola de energía en las manos que crece, con partículas que convergen y rayitos. */
  drawCharge(ctx, f, sx, sy) {
    const sk = f.currentSkill, w = f.world0; if (w.beams.some(b => b.on && b.owner === f)) return; if (sk.type === 'projectile' && (sk.cost || 0) < 30) return;
    if (w.projectiles.some(q => q.on && q.owner === f && q.age < 0.2 && f.stateTime > 0.25)) return;
    const P = DB.Beam.palette(this.skillColor(sk, f)), t = f.stateTime, big = (sk.cost || 0) >= 60, h = f.handPos(), x = sx + f.facing * h.ox, y = sy - f.z - h.oy;
    if (this.orbStyle(sk).kind === 'disc') {   // Kienzan: el disco crece GIRANDO sobre la cabeza, como en el anime
      if (w.projectiles.some(q => q.on && q.owner === f)) return; const g0 = Math.min(1, t / 0.55), R = 50 * g0, hy = sy - f.z - f.stats.hurtH - 20 - R * 0.1;
      ctx.save(); ctx.translate(sx + f.facing * 14, hy); this.disc(ctx, R, 0, performance.now() / 1000, P); ctx.restore(); return; }
    const R = Math.min(1, t / (big ? 1.0 : 0.7)) * (big ? 30 : 20) * (1 + 0.08 * Math.sin(t * 40));
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < (big ? 16 : 10); i++) { const ph = (t * 1.8 + this.rnd(i + 3)) % 1, a = this.rnd(i + 7) * 6.283 + t * 0.6, d = (1 - ph) * R * 5 + R;   // partículas que convergen
      ctx.strokeStyle = `rgba(${i % 2 ? P.sat : P.light},${ph * 0.85})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); ctx.lineTo(x + Math.cos(a) * (d + 12 + 10 * (1 - ph)), y + Math.sin(a) * (d + 12 + 10 * (1 - ph))); ctx.stroke(); }
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 2.4); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, `rgba(${P.pale},0.95)`); g.addColorStop(0.5, `rgba(${P.sat},0.55)`); g.addColorStop(1, `rgba(${P.sat},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.4, 0, 6.283); ctx.fill();
    if (R > 6) { const sd = Math.floor(t * 20); ctx.strokeStyle = `rgba(${P.pale},0.9)`; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { let a = this.rnd(sd + k) * 6.283, r0 = R * 0.8; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); for (let j = 1; j < 4; j++) { a += (this.rnd(sd * 7 + k * 3 + j) - 0.5) * 0.8; ctx.lineTo(x + Math.cos(a) * (r0 + j * R * 0.5), y + Math.sin(a) * (r0 + j * R * 0.5)); } ctx.stroke(); } }
    ctx.restore();
  },
  /** Esfera gigante (Genkidama, Esfera del Juicio, Bola de la Muerte...): halo, corona de llamas, turbulencia interior, anillos y rayos. */
  bigSphere(ctx, x, y, R, c, t) {
    const P = DB.Beam.palette(c); ctx.save(); ctx.translate(x, y);
    const halo = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 2.6); halo.addColorStop(0, `rgba(${P.sat},0.45)`); halo.addColorStop(0.5, `rgba(${P.sat},0.12)`); halo.addColorStop(1, `rgba(${P.sat},0)`); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 2.6, 0, 6.283); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${P.light},0.45)`;
    for (let i = 0; i < 24; i++) { const a = i * 0.2618 + t * 0.8, r1 = R * (1.12 + 0.28 * Math.abs(Math.sin(t * 9 + i * 2.1))); ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.13) * R * 0.92, Math.sin(a - 0.13) * R * 0.92); ctx.quadraticCurveTo(Math.cos(a) * r1 * 0.95, Math.sin(a) * r1 * 0.95, Math.cos(a + 0.06) * r1, Math.sin(a + 0.06) * r1); ctx.lineTo(Math.cos(a + 0.13) * R * 0.92, Math.sin(a + 0.13) * R * 0.92); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const g = ctx.createRadialGradient(-R * 0.25, -R * 0.3, R * 0.05, 0, 0, R * 1.05); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, `rgba(${P.pale},1)`); g.addColorStop(0.65, `rgba(${P.light},0.98)`); g.addColorStop(0.9, `rgba(${P.sat},0.95)`); g.addColorStop(1, `rgba(${P.deep},0.6)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const a = t * (1.2 + i * 0.3) + i, bx = Math.cos(a) * R * 0.5, by = Math.sin(a * 1.4) * R * 0.45, bg = ctx.createRadialGradient(bx, by, 0, bx, by, R * 0.5); bg.addColorStop(0, `rgba(${P.pale},0.35)`); bg.addColorStop(1, `rgba(${P.pale},0)`); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, R * 0.5, 0, 6.283); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(t * (i % 2 ? -1.4 : 1.1) + i * 1.1); ctx.strokeStyle = `rgba(${P.pale},${0.55 - i * 0.12})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, R * (1.15 + i * 0.12), R * (0.28 + i * 0.1), 0, 0.3, 2.9); ctx.stroke(); ctx.restore(); }
    const sd = Math.floor(t * 18); ctx.strokeStyle = `rgba(${P.pale},0.9)`; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { let a = this.rnd(sd + k) * 6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R); for (let j = 1; j < 5; j++) { a += (this.rnd(sd * 3 + k * 5 + j) - 0.5) * 0.5; ctx.lineTo(Math.cos(a) * R * (1 + j * 0.16), Math.sin(a) * R * (1 + j * 0.16)); } ctx.stroke(); }
    ctx.restore();
  }
};
