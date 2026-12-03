/* ANIMACIONES INICIALES (cinemáticas NO jugables): fusiones y transformaciones de entrada (Kefla, Gogeta, Gohan Bestia, Black Freezer...).
   Se reproducen sobre el escenario elegido al empezar la partida; al terminar empieza el combate con el personaje ya en su forma final.
   DATO puro: DB.Intros[idPersonaje] = [ segmento, ... ]  con  segmento = { d: duración(s), actors: [...], flash: [a, b], text }
   actor = { set, fr: [fotogramas que se alternan], fps, x: [x0, x1], y, face: 1|-1, s: escala, a: [alfa0, alfa1], glow: '#color' }   (x/alfa interpolados durante el segmento) */
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H;
  const seq = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  // actor = { set, fr: [fotogramas EN ORDEN, cada uno una sola vez], fd: duración por fotograma (s) o lista, x: [x0,x1], y, face, s: escala, glow }
  // La duración de cada segmento es la de su propia animación: sin bucles ni fotogramas repetidos para rellenar tiempo.
  DB.Intros = {
    // KEFLA (set kefla): Caulifla y Kale A LA VEZ -> se acercan -> fusión -> esfera verde -> Kefla -> aura -> Super Saiyan
    kefla: [
      { text: 'CAULIFLA  ·  KALE', actors: [{ set: 'kefla', fr: [1, 3, 5], fd: [0.6, 0.5, 0.5], x: [260, 350], y: 440, face: 1, s: 6 }, { set: 'kefla', fr: [2, 4, 6], fd: [0.6, 0.5, 0.5], x: [700, 610], y: 440, face: -1, s: 6 }] },
      { text: '¡FUSIÓN!', flash: [0, 0.6], actors: [{ set: 'kefla', fr: [7], fd: 1.2, x: [480, 480], y: 440, face: 1, s: 6, glow: '#8dffb5' }] },
      { flash: [0.7, 0.2], actors: [{ set: 'kefla', fr: [8, 9], fd: [0.55, 0.7], x: [480, 480], y: 440, face: 1, s: 6, glow: '#8dffb5' }] },
      { text: 'KEFLA', flash: [0.7, 0], actors: [{ set: 'kefla', fr: [10, 11], fd: [0.35, 0.9], x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffffff' }] },
      { actors: [{ set: 'kefla', fr: [22, 23, 24, 25], fd: [0.3, 0.3, 0.32, 0.4], x: [480, 480], y: 440, face: 1, s: 6, glow: '#bfe6ff' }] },
      { flash: [0, 0.9], actors: [{ set: 'kefla', fr: [26, 27], fd: [0.3, 0.35], x: [480, 480], y: 440, face: 1, s: 6, glow: '#9dff4a' }] },
      { text: 'SUPER SAIYAN', flash: [0.9, 0], actors: [{ set: 'kefla', fr: [28], fd: 1.5, x: [480, 480], y: 440, face: 1, s: 6, glow: '#9dff4a' }] }
    ],
    // GOGETA (set gogeta): Goku (2-11) y Vegeta (12-21) bailan A LA VEZ -> se unen -> luz (22-24) -> Gogeta (29-31) -> forma negra -> aura -> SSJ -> SSJ Blue
    gogeta: [
      { text: '¡FU... SIÓN!', actors: [{ set: 'gogeta', fr: [2, 3, 4, 5, 6, 7, 8, 9], fd: 0.4, x: [230, 330], y: 440, face: 1, s: 6 }, { set: 'gogeta', fr: [12, 13, 14, 15, 16, 17, 18, 19], fd: 0.4, x: [730, 630], y: 440, face: -1, s: 6 }] },
      { actors: [{ set: 'gogeta', fr: [10, 11], fd: 0.3, x: [330, 462], y: 400, face: 1, s: 6 }, { set: 'gogeta', fr: [20, 21], fd: 0.3, x: [630, 498], y: 400, face: -1, s: 6 }] },
      { flash: [0, 0.8], actors: [{ set: 'gogeta', fr: [22, 23, 24], fd: 0.38, x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffe9a0' }] },
      { flash: [0.8, 0], text: 'GOGETA', actors: [{ set: 'gogeta', fr: [29, 30, 31], fd: [0.5, 0.35, 0.5], x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffffff' }] },
      { actors: [{ set: 'gogeta', fr: [32, 33, 34, 37, 38, 39, 40], fd: 0.22, x: [480, 480], y: 440, face: 1, s: 6 }] },
      { actors: [{ set: 'gogeta', fr: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52], fd: 0.19, x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffe27a' }] },
      { flash: [0, 0.7], text: 'SUPER SAIYAN', actors: [{ set: 'gogeta', fr: [60, 61, 62, 63, 64], fd: 0.2, x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffd23c' }] },
      { flash: [0.7, 0], text: 'SUPER SAIYAN BLUE', actors: [{ set: 'gogeta', fr: [65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75], fd: [0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.4, 0.9], x: [480, 480], y: 440, face: 1, s: 6, glow: '#7fd0ff' }] }
    ],
    // GOHAN BESTIA (set beast): la animación ENTERA de la hoja, a escala uniforme (Gohan siempre del mismo tamaño):
    // 1-2 Gohan · 3 silueta de furia · 4-6 destello rojo · 12-16 el pelo crece · 7-11 la columna de luz se ensancha (Gohan dentro) · 17-18 aura · 21 Bestia
    gohan: [
      { text: 'GOHAN', actors: [{ set: 'beast', fr: [1, 2], fd: [0.8, 0.6], x: [480, 480], y: 470, face: 1, s: 4.2 }] },
      { flash: [0, 0.25], actors: [{ set: 'beast', fr: [3, 4, 5, 6], fd: [0.45, 0.3, 0.3, 0.55], x: [480, 480], y: 470, face: 1, s: 4.2, glow: '#ff4a4a' }] },
      { actors: [{ set: 'beast', fr: [12, 13, 14, 15, 16], fd: [0.32, 0.28, 0.28, 0.3, 0.45], x: [480, 480], y: 470, face: 1, s: 4.2 }] },
      { flash: [0.2, 0.5], actors: [{ set: 'beast', fr: [7, 8, 9, 10, 11], fd: [0.28, 0.28, 0.3, 0.32, 0.55], x: [480, 480], y: 470, face: 1, s: 4.2, glow: '#aab8ff' }] },
      { flash: [0.5, 0.2], actors: [{ set: 'beast', fr: [17, 18], fd: [0.55, 0.5], x: [480, 480], y: 470, face: 1, s: 4.2, glow: '#b7a2ff' }] },
      { flash: [0.9, 0], text: 'GOHAN BESTIA', actors: [{ set: 'beast', fr: [21], fd: 1.6, x: [480, 480], y: 470, face: 1, s: 4.6, glow: '#ffffff' }] }
    ],
    // VEGITO (set vegito_blue): Goku y Vegeta, los pendientes Potara, se atraen, destello y aparece Vegito
    vegito: [
      { text: 'POTARA', actors: [{ set: 'vegito_blue', fr: [3, 11], fd: [0.9, 0.9], x: [250, 320], y: 440, face: 1, s: 6 }, { set: 'vegito_blue', fr: [5, 13], fd: [0.9, 0.9], x: [710, 640], y: 440, face: -1, s: 6 }] },
      { flash: [0, 0.9], actors: [{ set: 'vegito_blue', fr: [11], fd: 0.6, x: [320, 470], y: 440, face: 1, s: 6 }, { set: 'vegito_blue', fr: [13], fd: 0.6, x: [640, 490], y: 440, face: -1, s: 6 }] },
      { flash: [0.9, 0], text: 'VEGETTO', actors: [{ set: 'vegito_blue', fr: [22, 23, 24, 25], fd: [0.3, 0.3, 0.3, 0.9], x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffffff' }] }
    ],
    // BLACK FREEZER (set bfreezer): Freezer -> aura -> transformación -> destello -> Black Freezer
    bfreezer: [
      { text: 'FREEZER', actors: [{ set: 'bfreezer', fr: [79, 78], fd: [0.9, 0.7], x: [480, 480], y: 440, face: 1, s: 6 }] },
      { flash: [0, 0.3], actors: [{ set: 'bfreezer', fr: [4, 5], fd: [0.5, 0.55], x: [480, 480], y: 440, face: 1, s: 6, glow: '#c07bff' }] },
      { flash: [0.2, 0.7], actors: [{ set: 'bfreezer', fr: [2, 3], fd: [0.5, 0.55], x: [480, 480], y: 440, face: 1, s: 6, glow: '#d89bff' }] },
      { flash: [0.9, 0.9], actors: [{ set: 'bfreezer', fr: [1], fd: 0.55, x: [480, 480], y: 440, face: 1, s: 6, glow: '#ffffff' }] },
      { flash: [0.9, 0], text: 'BLACK FREEZER', actors: [{ set: 'bfreezer', fr: [6, 8], fd: [0.6, 1.3], x: [480, 480], y: 440, face: 1, s: 6, glow: '#d36bff' }] }
    ]
  };
  const durOf = a => a.fr.reduce((t, _, i) => t + (Array.isArray(a.fd) ? a.fd[i] : (a.fd || 0.3)), 0);
  const frameAt = (a, t) => { let acc = 0; for (let i = 0; i < a.fr.length; i++) { acc += Array.isArray(a.fd) ? a.fd[i] : (a.fd || 0.3); if (t < acc) return a.fr[i]; } return a.fr[a.fr.length - 1]; };
  DB.Intro = {
    /** ¿Tiene este personaje animación inicial? */ has: id => !!DB.Intros[id],
    /** Reproduce la animación inicial y llama a next() al terminar (ENTER/ESC la saltan tras medio segundo). */
    play(g, id, next) { const segs = DB.Intros[id].map(sg => Object.assign({}, sg, { d: Math.max(...sg.actors.map(durOf)) + 0.12 })); g.intro = { id, segs, i: 0, t: 0, next }; g.go('intro'); }
  };
  DB.Scenes.intro = {
    enter(g) { this.t0 = g.t; },
    finish(g) { const n = g.intro.next; g.intro = null; n && n(); },
    update(g, dt) {
      const it = g.intro; it.t += dt; const seg = it.segs[it.i];
      if (it.t >= seg.d) { it.i++; it.t = 0; if (it.i >= it.segs.length) { this.finish(g); return; } }
      if (g.t - this.t0 > 0.6 && (DB.Input.wasPressed('pause') || DB.Input.wasPressed('confirm') || DB.Input.mouse.clicked)) this.finish(g);
    },
    draw(g, ctx) {
      const it = g.intro, seg = it.segs[it.i], k = Math.min(1, it.t / seg.d), lerp = (r, d) => r ? r[0] + (r[1] - r[0]) * k : d;
      const st = g.world && g.world.stage && g.world.stage.data, im = st && st.bg && DB.Stage.img(st.bg.img);
      if (im) U.cover(ctx, im, 1); else U.background(ctx, g.t);
      ctx.fillStyle = 'rgba(3,5,25,0.55)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H);
      for (const a of seg.actors) {
        const f = frameAt(a, it.t), x = lerp(a.x, 480), al = lerp(a.a, 1), fr = DB.Assets.frame(a.set, f);
        if (a.glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, a.y - 120, 10, x, a.y - 120, 230); gr.addColorStop(0, a.glow + 'aa'); gr.addColorStop(1, a.glow + '00'); ctx.fillStyle = gr; ctx.fillRect(x - 240, a.y - 360, 480, 460); ctx.restore(); }
        DB.drawFrame(ctx, a.set, f, x, a.y, a.face || 1, { scale: a.s || 6, alpha: al });
      }
      const fl = lerp(seg.flash, 0); if (fl > 0.01) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); }
      ctx.fillStyle = '#000'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, 46); ctx.fillRect(-DB.Config.OX, H - 46, DB.Config.VIEW_W, 46);   // barras de cine
      if (seg.text) { ctx.globalAlpha = Math.min(1, it.t * 3); U.text(ctx, seg.text, W / 2, H - 58, 40, ['#fffbd0', '#ffb81c'], 'center'); ctx.globalAlpha = 1; }
      U.plain(ctx, 'ENTER · saltar', W - 20, H - 14, 11, 'rgba(255,255,255,0.6)', 'right');
    }
  };
})();
