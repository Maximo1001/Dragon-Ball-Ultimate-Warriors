/* MENÚS v2 (sustituye title/menu/charselect de Scenes.js, elimina loadout y viewer) + mejora de los primitivos de UI (texto, paneles, botones, fondo).
   settings/controls de Scenes.js siguen vivos y heredan el nuevo estilo a través de DB.UI. */
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H, ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  const GOLD = ['#fffbd0', '#ff8a1e'], BG = 'assets/backgrounds/';
  const rr = (ctx, x, y, w, h, r) => { if (U.slant) return U.slant(ctx, x, y, w, h, Math.min(18, Math.max(7, h * 0.1)), Math.min(5, r)); ctx.beginPath(); ctx.rect(x, y, w, h); };   // tarjetas en ángulo (estilo Tenkaichi)

  // ------------------------------------------------------------------ TIPOGRAFÍA (afecta a TODO el juego: HUD, daño, combos, menús)
  /** Texto con doble contorno (negro + azul oscuro), degradado metálico, brillo superior y resplandor en tamaños grandes. */
  U.text = function (ctx, s, x, y, size, fill, align, stroke, lw) {
    ctx.font = `italic ${Math.round(size * 1.08)}px ${this.FONT}`; ctx.textAlign = align || 'left'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const w = lw || Math.max(3, size / 5);
    if (size >= 30) { ctx.save(); ctx.shadowColor = Array.isArray(fill) ? fill[1] : (typeof fill === 'string' ? fill : '#ff8a1e'); ctx.shadowBlur = size * 0.45; ctx.strokeStyle = 'rgba(0,0,0,0.01)'; ctx.lineWidth = w; ctx.strokeText(s, x, y + 1); ctx.restore(); }
    ctx.strokeStyle = '#05060f'; ctx.lineWidth = w + 3; ctx.strokeText(s, x, y + 2);      // sombra/contorno exterior
    ctx.strokeStyle = stroke || '#10246e'; ctx.lineWidth = w; ctx.strokeText(s, x, y);    // contorno de color
    let f = fill; if (Array.isArray(fill)) { f = ctx.createLinearGradient(0, y - size * 0.82, 0, y + size * 0.12); f.addColorStop(0, fill[0]); f.addColorStop(0.55, fill[1]); f.addColorStop(1, fill[1]); }
    ctx.fillStyle = f; ctx.fillText(s, x, y);
    if (size >= 22) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.rect(x - 600, y - size * 0.86, 1200, size * 0.22); ctx.clip(); ctx.fillText(s, x, y); ctx.restore(); }   // brillo superior
  };

  // ------------------------------------------------------------------ FONDO, PANELES, BOTONES
  const sparks = Array.from({ length: 46 }, (_, i) => ({ x: (i * 211) % W, s: 0.15 + (i % 7) * 0.05, r: 1 + (i % 3), o: i * 0.173 }));
  /** Fondo cinemático: imagen de mapa con paneo lento, rayos de luz, chispas de Ki y viñeta. bg = nombre de imagen (opcional, se recuerda). */
  U.background = function (ctx, t, bg) {
    ctx.save(); ctx.translate(-DB.Config.OX, 0); const W = DB.Config.VIEW_W;   // ocupa todo el ancho visible (pantallas panorámicas)
    if (bg) this.bgName = bg; const im = DB.Stage.img(BG + (this.bgName || 'montanas_bg') + '.jpg');
    if (im) { const sc = Math.max(H / im.height, W / im.width) * 1.12, w = im.width * sc, off = (Math.sin(t * 0.06) * 0.5 + 0.5) * (w - W); ctx.drawImage(im, off / sc, 0, W / sc, im.height, 0, -20 + Math.sin(t * 0.3) * 6, W, H * 1.12); }
    else { ctx.fillStyle = '#10204f'; ctx.fillRect(0, 0, W, H); }
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(16,12,14,0.78)'); g.addColorStop(0.5, 'rgba(26,20,22,0.42)'); g.addColorStop(1, 'rgba(10,8,10,0.86)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(W * 0.5, H * 1.05); ctx.rotate(t * 0.03);
    for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI * 2 / 14); ctx.fillStyle = i % 2 ? 'rgba(255,230,150,0.045)' : 'rgba(255,190,110,0.04)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -1300); ctx.lineTo(70, -1300); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const p of sparks) { const k = (t * p.s + p.o) % 1, y = H - k * (H + 20); ctx.fillStyle = `rgba(255,225,140,${0.7 * Math.sin(k * 3.14)})`; ctx.fillRect(p.x * W / 960 + Math.sin(t + p.o * 9) * 14, y, p.r, p.r * 2.4); }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.98); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,12,0.7)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  };
  /** Panel de cristal oscuro con borde dorado, esquinas marcadas y franja de brillo. */
  U.panel = function (ctx, x, y, w, h, alpha) {
    ctx.save(); const sk = 12; ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sk, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(60,30,18,${alpha == null ? 0.82 : alpha})`); g.addColorStop(1, `rgba(14,12,14,${alpha == null ? 0.9 : alpha})`); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#ff8a1e'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x, y, w, Math.min(26, h * 0.2)); ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + sk + 4, y + 1); ctx.lineTo(x + sk + 34, y + 1); ctx.moveTo(x + w - 4, y + h - 1); ctx.lineTo(x + w - 34, y + h - 1); ctx.stroke();
  };
  U.button = function (ctx, x, y, w, h, label, selected, value, t) {
    const sk = 18, off = selected ? Math.sin(t * 6) * 2 + 6 : 0; x += off;
    ctx.save(); ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - sk, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (selected) { g.addColorStop(0, '#fffbd0'); g.addColorStop(0.5, '#ffd27a'); g.addColorStop(1, '#ff8a10'); } else { g.addColorStop(0, 'rgba(110,50,20,0.88)'); g.addColorStop(1, 'rgba(26,20,22,0.9)'); }
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = selected ? '#fff' : 'rgba(255,138,30,0.9)'; ctx.lineWidth = selected ? 3.5 : 2; ctx.stroke(); ctx.clip();
    if (selected) { const sx = x - 80 + ((t * 260) % (w + 160)); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + 26, y); ctx.lineTo(sx + 8, y + h); ctx.lineTo(sx - 18, y + h); ctx.fill(); } else { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h * 0.4); }
    ctx.restore();
    this.text(ctx, label, x + 34, y + h * 0.7, h * 0.52, selected ? '#2a1200' : '#fff', 'left', selected ? '#fff4b0' : '#140a06', selected ? 1 : undefined);
    if (value != null) this.text(ctx, value, x + w - 34, y + h * 0.7, h * 0.46, selected ? '#2a1200' : '#ffd27a', 'right', selected ? '#fff4b0' : '#140a06', selected ? 1 : undefined);
    if (selected) this.dragonBall(ctx, x + 12, y + h / 2, 11 + Math.sin(t * 8) * 1.5, 4);
  };
  U.logo = function (ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    this.text(ctx, 'DRAGON BALL', 0, 0, 84, ['#fffbd0', '#ffc46a'], 'center', '#3a1608', 12);
    ctx.globalAlpha = 0.9; ctx.fillStyle = 'rgba(255,138,30,0.9)'; ctx.fillRect(-250, 18, 500, 4); ctx.globalAlpha = 1;
    this.text(ctx, 'ULTIMATE WARRIORS', 0, 62, 40, ['#ffffff', '#8fcaff'], 'center', '#3a1608', 7);
    this.dragonBall(ctx, -350, -30 + Math.sin(t * 2) * 3, 26, 4); this.dragonBall(ctx, 350, -30 + Math.sin(t * 2 + 2) * 3, 26, 7); ctx.restore();
  };

  // ------------------------------------------------------------------ utilidades de menú
  const frameOf = (ch, t, formId) => { const f = ch.forms[formId || ch.portraitForm || ch.defaultForm], fr = f.anims.idle.frames; /* portraitForm: forma más reconocible para el retrato (Vegetto en Blue) */ return { set: f.spriteSet, n: fr[Math.floor(t * 3) % fr.length] }; };
  const glow = (ctx, x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const wrap = (ctx, text, x, y, w, size, color) => { ctx.font = `${size}px ${DB.UI.BODY}`; ctx.fillStyle = color || '#fff4e0'; ctx.textAlign = 'left'; let line = '', yy = y; for (const word of text.split(' ')) { const test = line + word + ' '; if (ctx.measureText(test).width > w && line) { ctx.fillText(line, x, yy); line = word + ' '; yy += size + 6; } else line = test; } ctx.fillText(line, x, yy); return yy; };
  DB.Scenes.menu_wrap = wrap;
  const hint = (ctx, s) => U.hint ? U.hint(ctx, s) : U.plain(ctx, s, W / 2, H - 10, 12, 'rgba(255,255,255,0.8)', 'center');
  const inRect = (m, r) => m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;
  const drawChar = (ctx, ch, t, x, y, scale, face, formId, alpha) => { const f = frameOf(ch, t, formId); DB.drawFrame(ctx, f.set, f.n, x, y, face == null ? 1 : face, { scale, alpha }); };
  DB.Scenes.loadout = undefined; DB.Scenes.viewer = undefined;   // la selección de habilidades y el visor de animaciones ya no existen

  // ------------------------------------------------------------------ TÍTULO
  DB.Scenes.title = {
    enter(g) { this.t0 = g.t; U.bgName = 'kame_bg'; },
    update(g) { if (DB.Input.wasPressed('confirm') || DB.Input.mouse.clicked) { DB.Audio.play('transformBoom'); g.go('menu'); } },
    draw(g, ctx) {
      const t = g.t, k = ease((t - this.t0) / 1.1); U.background(ctx, t, 'kame_bg');
      const line = [['kidbuu', 110, 1, 4.2], ['vegeta', 290, 1, 4.6], ['goku', 480, 1, 6], ['gokublack', 670, -1, 4.6], ['bills', 850, -1, 4.2]];
      line.forEach(([id, x, face, sc], i) => { const ch = DB.Characters[id]; if (!ch) return; glow(ctx, x, 380, sc * 38, ch.color + '88'); drawChar(ctx, ch, t + i * 0.37, x, 505 + (1 - k) * 280, sc, face); });
      const bar = ctx.createLinearGradient(0, 0, 0, 250); bar.addColorStop(0, 'rgba(12,10,14,0.7)'); bar.addColorStop(1, 'rgba(12,10,14,0)'); ctx.fillStyle = bar; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, 250);
      ctx.save(); ctx.translate(W / 2, 140); ctx.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); ctx.globalAlpha = k; U.logo(ctx, 0, 0, 1.08, t); ctx.restore(); ctx.globalAlpha = 1;
      if (t - this.t0 < 0.5) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - this.t0) / 0.5})`; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); }
      const pulse = 0.65 + 0.35 * Math.sin(t * 4); ctx.globalAlpha = pulse; { const lab = DB.Touch && DB.Touch.active ? 'TOCA PARA EMPEZAR' : 'PULSA ENTER'; ctx.globalAlpha = 1; rr(ctx, W / 2 - 150, 214, 300, 40, 4); ctx.fillStyle = 'rgba(7,8,13,0.82)'; ctx.fill(); ctx.strokeStyle = '#ff8a1e'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = pulse; U.text(ctx, lab, W / 2, 244, 26, '#ffffff', 'center'); } ctx.globalAlpha = 1;
      U.hint(ctx, 'Versión de desarrollo · haz clic en el juego para activar el teclado');
    }
  };

  // ------------------------------------------------------------------ MENÚ PRINCIPAL
  DB.Scenes.menu = {
    enter(g) {
      U.bgName = 'montanas_bg';
      this.menu = new DB.Menu([
        { label: 'JUGAR', action: () => g.go('modes') },
        { label: 'CORPORACIÓN CÁPSULA', action: () => g.go('capsule') },
        { label: 'CONFIGURACIÓN', action: () => { g.settingsReturn = 'menu'; g.go('settings'); } },
        { label: 'CONTROLES Y MOVIMIENTOS', action: () => { g.controlsReturn = 'menu'; g.go('controls'); } },
        { label: 'VOLVER AL INICIO', action: () => g.go('title') }]);
    },
    wrap,
    update(g) { this.menu.update(); if (DB.Input.wasPressed('back')) g.go('title'); },
    draw(g, ctx) {
      const t = g.t; U.background(ctx, t, 'montanas_bg'); U.logo(ctx, 270, 92, 0.62, t);
      this.menu.draw(ctx, 40, 168, 420, 54, 14, t);
      // Escaparate del roster: un luchador grande con aura que rota
      const ids = DB.PLAYABLE, per = 3.2, i = Math.floor(t / per), id = ids[i % ids.length], ch = DB.Characters[id], k = (t % per) / per;
      const x = 725, a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 6);
      glow(ctx, x, 330, 200, ch.color + 'aa'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * a; ctx.fillStyle = ch.color; ctx.beginPath(); ctx.ellipse(x, 470, 150, 24, 0, 0, 6.283); ctx.fill(); ctx.restore();
      drawChar(ctx, ch, t, x + (1 - ease(k * 6)) * 60, 470, 7, 1, null, a);
      U.text(ctx, ch.name, x, 506, 30, GOLD, 'center'); U.plain(ctx, `${DB.PLAYABLE.length} guerreros disponibles`, x, 526, 12, '#ffe08a', 'center', true);
      hint(ctx, '↑↓ elegir · ENTER aceptar · ESC volver');
    }
  };

  // ------------------------------------------------------------------ SELECCIÓN DE MODO
  const MODES = [
    { id: 'arcade', name: 'CAMPAÑA ARCADE', bg: 'kame_bg', tag: '5 ETAPAS', desc: () => `Recorre ${DB.Campaign.length} escenarios: ${DB.Campaign.map(s => DB.Stages[s].name).join(' · ')}. Oleadas, jefes y Turles.` },
    { id: 'survival', name: 'SUPERVIVENCIA', bg: 'poder_bg', tag: 'INFINITO', desc: () => 'Oleadas sin fin en la arena del Torneo del Poder. Más enemigos cada ronda y un jefe cada 5.' },
    { id: 'training', name: 'ENTRENAMIENTO', bg: 'torneo_bg', tag: 'LIBRE', desc: () => 'Practica combos y técnicas contra muñecos con Ki infinito y el daño del combo en pantalla.' },
    { id: 'campaign', name: 'HISTORIA DE PERSONAJE', bg: 'namek_bg', tag: '3 CAPÍTULOS', desc: () => 'Una campaña propia para cada guerrero: su historia, escenarios y rivales (Goku contra Vegeta, Hit contra el Dios Saiyan, Gohan contra Buu...).' }
  ];
  // ------------------------------------------------------------------ JUGAR: los dos grandes bloques del juego
  const HUB = [
    { id: 'be', go: 'bemodes', name: "BEAT 'EM UP", tag: 'CAMPAÑA · HISTORIAS · SUPERVIVENCIA · ENTRENAMIENTO', bg: 'kame_bg', who: ['goku', 'piccolo', 'krillin'], desc: () => `Avanza por los escenarios contra oleadas de enemigos y jefes: campaña arcade de ${DB.Campaign.length} etapas, la historia de cada guerrero, supervivencia sin fin y entrenamiento.` },
    { id: 'vs', go: 'vsmode', name: 'LUCHA 1 VS 1 · 3D', tag: 'COMBATE · HISTORIA Z · TORNEO · DESAFÍOS · PRÁCTICA', bg: 'poder_bg', who: ['vegeta', 'goku', 'jiren'], desc: () => `Duelos en la arena 3D: combate libre o por equipos (con fusiones), ${DB.storyChapters().length} combates de la Historia Z, el Torneo de Artes Marciales, los desafíos y la práctica.` } ];
  DB.Scenes.modes = {
    enter(g) { this.sel = g.hub != null ? g.hub : 0; },
    rect(i) { return { x: 40 + i * 450, y: 112, w: 430, h: 310 }; },
    pick(g) { DB.Audio.play('transformBoom'); g.hub = this.sel; g.go(HUB[this.sel].go); },
    update(g) { const I = DB.Input; if (I.wasPressed('left') || I.wasPressed('right')) { this.sel = 1 - this.sel; DB.Audio.play('block'); }
      const m = I.mouse; if (m.moved || m.clicked) for (let i = 0; i < 2; i++) if (inRect(m, this.rect(i))) { this.sel = i; if (m.clicked) { this.pick(g); return; } }
      if (I.wasPressed('confirm')) this.pick(g); if (I.wasPressed('back')) g.go('menu'); },
    draw(g, ctx) {
      const t = g.t; U.background(ctx, t, HUB[this.sel].bg); U.text(ctx, 'ELIGE TU FORMA DE LUCHAR', W / 2, 74, 40, GOLD, 'center');
      HUB.forEach((m, i) => { const r = this.rect(i), on = i === this.sel, up = DB.UI.ease(this.ekey + i, on ? 12 : 0), im = DB.Stage.img(BG + m.bg + '.jpg');
        ctx.save(); rr(ctx, r.x, r.y - up, r.w, r.h, 14); ctx.clip(); if (im) ctx.drawImage(im, 0, 0, im.width, im.height, r.x - 40, r.y - up, r.w + 80, r.h);
        const sh = ctx.createLinearGradient(0, r.y - up, 0, r.y - up + r.h); sh.addColorStop(0, 'rgba(12,10,14,0.15)'); sh.addColorStop(0.6, 'rgba(12,10,14,0.55)'); sh.addColorStop(1, 'rgba(12,10,14,0.95)'); ctx.fillStyle = sh; ctx.fillRect(r.x, r.y - up, r.w, r.h);
        m.who.forEach((id, k) => { const ch = DB.Characters[id]; if (!ch) return; const x = r.x + r.w / 2 + (k - 1) * 125, sc = k === 1 ? 3.4 : 2.9; glow(ctx, x, r.y - up + 170, sc * 30, ch.color + (on ? '88' : '33')); drawChar(ctx, ch, t + k * 0.4, x, r.y - up + 236, sc, k === 2 ? -1 : 1, null, on ? 1 : 0.55); });
        if (!on) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(r.x, r.y - up, r.w, r.h); } ctx.restore();
        ctx.save(); if (on) { ctx.shadowColor = 'rgba(255,170,40,0.75)'; ctx.shadowBlur = 22; } ctx.strokeStyle = on ? '#ffd24a' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = on ? 3 : 1.5; rr(ctx, r.x, r.y - up, r.w, r.h, 14); ctx.stroke(); ctx.restore();
        U.text(ctx, m.name, r.x + r.w / 2, r.y - up + r.h - 44, 38, on ? GOLD : '#fff', 'center'); U.plain(ctx, m.tag, r.x + r.w / 2, r.y - up + r.h - 16, 12, '#ffc46a', 'center', true); });
      U.panel(ctx, 30, 438, 900, 66); wrap(ctx, HUB[this.sel].desc(), 52, 464, 860, 15); hint(ctx, '← → elegir · ENTER aceptar · ESC volver');
    }
  };
  // ------------------------------------------------------------------ 1 VS 1: COMBATE REAL o PRÁCTICA
  const VSM = [
    { id: 'versus', who: ['goku','vegeta'], name: 'COMBATE REAL', tag: 'VS CPU · EQUIPOS', bg: 'poder_bg', desc: 'Duelo contra la CPU en la arena 3D, en 15 escenarios (del Torneo del Poder a la Ciudad del Oeste o el fondo del océano) que se rompen con las explosiones. 1 VS 1 al mejor de 3, o 2 VS 2 y 3 VS 3 con relevos y CAMBIO (T); dificultad, escenario y tiempo en la selección. Por equipos, si llevas a Goku y Vegeta, puedes FUSIONARLOS (F): Gogeta o Vegito durante 25 s.' },
    { id: 'p2', who: ['goku','gokublack'], name: '2 JUGADORES', tag: 'TECLADO · MANDOS', bg: 'torneo_bg', desc: 'Duelo contra otra persona en la arena 3D. JUGADOR 1: el teclado de siempre (WASD, J K L H G, U I O, ESPACIO). JUGADOR 2: flechas + teclado numérico (1 golpe · 2 salto · 3 guardia · 4 fuerte · 5 agarre · 0 dash · 7 8 9 técnicas · INTRO definitivo · + cargar · − transformarse) o un mando. Con dos mandos, uno para cada uno.' },
    { id: 'royale', who: ['jiren','hit'], name: 'TORNEO DEL PODER', tag: '8 · TODOS CONTRA TODOS', bg: 'poder_bg', desc: 'Ocho guerreros a la vez en la arena 3D, todos contra todos: los rivales también se pelean entre ellos. Se cae por K.O. o fuera del ring (un golpe fuerte contra el borde te tira de la plataforma). ¡Solo uno puede quedar en pie! Escenario y dificultad en la selección de personaje.' },
    { id: 'boss', who: ['broly'], name: 'MODO JEFE', tag: 'JEFES GIGANTES · 3 FASES', bg: 'namek_bg', desc: 'Jefes gigantes con muchísima vida y tres fases: al 66 % y al 33 % se enfurecen. Avisan sus ataques de área en el suelo (onda sísmica, lluvia de Ki, embestida): sal de la zona roja o salta. Cada golpe gasta su RESISTENCIA y, si la vacías, queda ATURDIDO y recibe más daño.' },
    { id: 'vstory', who: ['goku','freezer'], name: 'HISTORIA Z', get tag() { return `${DB.VS_STORY.length} SAGAS · ${DB.storyChapters().length} COMBATES`; }, bg: 'namek_bg', desc: 'Revive las grandes peleas de Dragon Ball, de Raditz a Jiren y las películas, y descubre qué habría pasado en la saga ¿Y SI...?: escenas antes y después de cada combate, las formas de cada momento y retos especiales (aguantar a Nappa, ganar tiempo contra Freezer...). Cada capítulo superado desbloquea el siguiente y guarda tu mejor rango.' },
    { id: 'tour', who: ['krillin','tien'], name: 'TORNEO', tag: 'TENKAICHI · 8', bg: 'torneo_bg', desc: 'El Tenkaichi Budokai: eliges guerrero y te enfrentas a un cuadro eliminatorio de 8 (cuartos, semifinal y gran final al mejor de 3) en el ring del torneo. ¡Fuera del ring pierdes! Cada ronda el rival es más duro.' },
    { id: 'surv', who: ['gohan'], name: 'SUPERVIVENCIA Z', tag: 'SIN FIN · RÉCORD', bg: 'poder_bg', desc: 'Elige guerrero y aguanta todos los combates que puedas contra rivales al azar, cada vez más duros. La vida se arrastra de un combate al siguiente (con un poco de cura) y tu mejor marca se guarda por personaje.' },
    { id: 'chal', who: ['vegito'], name: 'DESAFÍOS', get tag() { return `${Object.keys(DB.Settings.chal || {}).length} / ${DB.VS_CHALLENGES.length} SUPERADOS`; }, bg: 'kame_bg', desc: 'Combates con condiciones: ganar sin transformarte, con un COMBO LEGENDARIO, ganando un choque de rayos, por ring out, sin Ki, rompiendo el escenario, contrarreloj… Cada desafío superado queda marcado con una estrella.' },
    { id: 'open', who: ['vblue','omega'], name: 'CIUDAD ABIERTA', tag: 'MAPA GIGANTE · DESTRUCCIÓN', bg: 'poder_bg', desc: 'Un 1 VS 1 normal, pero en una ciudad entera: calles, parques, aparcamientos y cientos de edificios, en un mapa enorme que solo existe en este modo. Vuela entre los rascacielos, estampa al rival contra un edificio para derrumbarlo y arrasa manzanas enteras con los definitivos. Al mejor de 3.' },
    { id: 'practice', who: ['piccolo'], name: 'PRÁCTICA', tag: 'MUÑECO', bg: 'montanas_bg', desc: 'Entrena combos contra un muñeco que no muere y se cura solo. Ki infinito, golpes y daño del combo en pantalla, y comportamiento del muñeco a elegir (quieto, bloquea, salta, vuela o CPU).' }
  ];
  DB.Scenes.vsmode = {
    enter(g) { this.sel = Math.max(0, VSM.findIndex(m => m.id === (g.vsRules && g.vsRules.open ? 'open' : g.p2 && g.mode === 'versus' ? 'p2' : g.mode))); g.series = null; g.vsRules = null; DB.Input.twoP = false; },
    rect(i) { const w = Math.floor((W - 36 - 40) / 5); return { x: 18 + (i % 5) * (w + 10), y: 106 + Math.floor(i / 5) * 162, w, h: 150 }; },   // dos filas de 5
    pick(g) { DB.Audio.play('transformBoom'); let id = VSM[this.sel].id; g.p2 = id === 'p2'; if (g.p2) id = 'versus'; if (id === 'open') { id = 'versus'; g.vsRules = { stage: 'metro', open: true }; } g.mode = id; g.p1Id = null; g.p1Team = []; g.oppTeam = []; g.go(id === 'vstory' ? 'vstory' : id === 'chal' ? 'chal' : id === 'boss' ? 'bosssel' : 'charselect'); },
    update(g) { const I = DB.Input, n = VSM.length; if (I.wasPressed('left')) { this.sel = (this.sel + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('right')) { this.sel = (this.sel + 1) % n; DB.Audio.play('block'); }
      if (I.wasPressed('up') || I.wasPressed('down')) { this.sel = this.sel < 5 ? Math.min(n - 1, this.sel + 5) : this.sel - 5; DB.Audio.play('block'); }
      const m = I.mouse; if (m.moved || m.clicked) for (let i = 0; i < n; i++) if (inRect(m, this.rect(i))) { this.sel = i; if (m.clicked) { this.pick(g); return; } }
      if (I.wasPressed('confirm')) this.pick(g); if (I.wasPressed('back')) { g.hub = 1; g.go('modes'); } },
    draw(g, ctx) {
      U.background(ctx, g.t, VSM[this.sel].bg); U.text(ctx, 'LUCHA 1 VS 1 · 3D', W / 2, 74, 44, GOLD, 'center');
      VSM.forEach((m, i) => { const r = this.rect(i), on = i === this.sel, up = DB.UI.ease(this.ekey + i, on ? 12 : 0), im = DB.Stage.img(BG + m.bg + '.jpg');
        ctx.save(); rr(ctx, r.x, r.y - up, r.w, r.h, 12); ctx.clip(); if (im) ctx.drawImage(im, 0, 0, im.width, im.height, r.x - 60, r.y - up, r.w + 120, r.h); 
        const sh = ctx.createLinearGradient(0, r.y - up, 0, r.y - up + r.h); sh.addColorStop(0, 'rgba(12,10,14,0.3)'); sh.addColorStop(0.55, 'rgba(12,10,14,0.7)'); sh.addColorStop(1, 'rgba(12,10,14,0.96)'); ctx.fillStyle = sh; ctx.fillRect(r.x, r.y - up, r.w, r.h);
        (m.who || []).forEach((id, k) => { const ch = DB.Characters[id]; if (!ch) return; const n = m.who.length, x = r.x + r.w / 2 + (k - (n - 1) / 2) * 62; glow(ctx, x, r.y - up + 62, 44, ch.color + (on ? '77' : '22')); drawChar(ctx, ch, g.t + k * 0.5, x, r.y - up + 96, 1.55, k ? -1 : 1, null, on ? 1 : 0.5); });   // los luchadores del modo
        if (!on) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(r.x, r.y - up, r.w, r.h); } ctx.restore();
        ctx.save(); if (on) { ctx.shadowColor = 'rgba(255,170,40,0.75)'; ctx.shadowBlur = 22; } ctx.strokeStyle = on ? '#ffd24a' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = on ? 3 : 1.5; rr(ctx, r.x, r.y - up, r.w, r.h, 12); ctx.stroke(); ctx.restore();
        { let fs = 32; ctx.font = `italic 900 ${fs}px ${U.FONT}`; while (fs > 14 && ctx.measureText(m.name).width > r.w - 20) { fs--; ctx.font = `italic 900 ${fs}px ${U.FONT}`; } U.text(ctx, m.name, r.x + r.w / 2, r.y - up + r.h - 62, fs, on ? GOLD : '#fff', 'center'); }
        { let fs = 13; ctx.font = `700 ${fs}px ${U.FONT}`; while (fs > 9 && ctx.measureText(m.tag).width > r.w - 12) { fs--; ctx.font = `700 ${fs}px ${U.FONT}`; } U.plain(ctx, m.tag, r.x + r.w / 2, r.y - up + r.h - 34, fs, '#ffc46a', 'center', true); } });
      U.panel(ctx, 30, 428, 900, 84); wrap(ctx, VSM[this.sel].desc, 52, 452, 860, 15); hint(ctx, '← → ↑ ↓ elegir · ENTER aceptar · ESC volver');
    }
  };
  DB.Scenes.bemodes = {
    enter(g) { this.sel = Math.max(0, MODES.findIndex(m => m.id === g.mode)); },
    rect(i) { const n = MODES.length, w = Math.floor((W - 36 - (n - 1) * 10) / n); return { x: 18 + i * (w + 10), y: 120, w, h: 300 }; },
    pick(g) { const m = MODES[this.sel]; if (m.locked) { DB.Audio.play('block'); return; } DB.Audio.play('transformBoom'); g.mode = m.id; g.stageId = null; g.p1Id = null; g.go(m.id === 'arcade' || m.id === 'campaign' ? 'charselect' : 'stageselect'); },
    update(g) {
      const I = DB.Input, n = MODES.length;
      if (I.wasPressed('left')) { this.sel = (this.sel + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('right')) { this.sel = (this.sel + 1) % n; DB.Audio.play('block'); }
      const m = I.mouse; if (m.moved || m.clicked) for (let i = 0; i < n; i++) if (inRect(m, this.rect(i))) { this.sel = i; if (m.clicked) { this.pick(g); return; } }
      if (I.wasPressed('confirm')) this.pick(g); if (I.wasPressed('back')) { g.hub = 0; g.go('modes'); }
    },
    draw(g, ctx) {
      const t = g.t; U.background(ctx, t, MODES[this.sel].bg); U.text(ctx, "BEAT 'EM UP", W / 2, 74, 44, GOLD, 'center');
      MODES.forEach((m, i) => {
        const r = this.rect(i), on = i === this.sel, up = DB.UI.ease(this.ekey + i, on ? 14 : 0), im = DB.Stage.img(BG + m.bg + '.jpg');
        ctx.save(); rr(ctx, r.x, r.y - up, r.w, r.h, 10); ctx.clip();
        if (im) ctx.drawImage(im, 0, 0, im.width, im.height, r.x - (on ? 0 : 0), r.y - up, r.w, r.h); else { ctx.fillStyle = '#16205a'; ctx.fillRect(r.x, r.y - up, r.w, r.h); }
        const sh = ctx.createLinearGradient(0, r.y - up, 0, r.y - up + r.h); sh.addColorStop(0, 'rgba(12,10,14,0.1)'); sh.addColorStop(0.55, 'rgba(12,10,14,0.55)'); sh.addColorStop(1, 'rgba(12,10,14,0.95)'); ctx.fillStyle = sh; ctx.fillRect(r.x, r.y - up, r.w, r.h);
        if (!on) { ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(r.x, r.y - up, r.w, r.h); } if (m.locked) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(r.x, r.y - up, r.w, r.h); }
        ctx.restore();
        ctx.strokeStyle = on ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = on ? 2 : 1; rr(ctx, r.x, r.y - up, r.w, r.h, 10); ctx.stroke(); if (on) { ctx.save(); ctx.shadowColor = 'rgba(255,138,30,0.8)'; ctx.shadowBlur = 24; ctx.strokeStyle = '#ffc46a'; ctx.lineWidth = 3; rr(ctx, r.x, r.y - up, r.w, r.h, 10); ctx.stroke(); ctx.restore(); }
        { let fs = 25; ctx.font = `italic 900 ${fs}px ${U.FONT}`; while (fs > 12 && ctx.measureText(m.name).width > r.w - 24) { fs--; ctx.font = `italic 900 ${fs}px ${U.FONT}`; } U.text(ctx, m.name, r.x + r.w / 2, r.y - up + r.h - 70, fs, on ? '#ffffff' : 'rgba(230,235,245,0.8)', 'center'); }
        U.plain(ctx, m.tag, r.x + r.w / 2, r.y - up + r.h - 44, 13, m.locked ? '#ff9a8a' : '#ffc46a', 'center', true);
        if (m.locked) U.text(ctx, '🔒', r.x + r.w / 2, r.y - up + 110, 56, '#fff', 'center');
      });
      U.panel(ctx, 30, 438, 900, 66); wrap(ctx, MODES[this.sel].desc(), 52, 464, 860, 15);
      hint(ctx, '← → elegir · ENTER aceptar · ESC volver');
    }
  };

  // ------------------------------------------------------------------ SELECCIÓN DE PERSONAJE (roster escalable: rejilla con scroll)
  const COLS = 4, TILE = 74, GAP = 7, ROWS = 5, GX = 330, GY = 96;
  DB.Scenes.charselect = {
    enter(g) { this.sel = Math.max(0, DB.PLAYABLE.indexOf(g.charId)); this.scroll = 0; g.p1Team = []; g.oppTeam = []; g.p1Id = null; this.drag = null; this.ensureVisible(); this.formAnim = 0; U.bgName = 'torneo_bg'; this.slots = Math.max(COLS * ROWS, Math.ceil(DB.PLAYABLE.length / COLS) * COLS); },
    tile(i) { const r = Math.floor(i / COLS) - this.scrollRow(); return { x: GX + (i % COLS) * (TILE + GAP), y: GY + r * (TILE + GAP), w: TILE, h: TILE, r }; },
    scrollRow() { return this.scroll; },
    /** Elección de la ÚLTIMA transformación (solo personajes con finalChoice, p. ej. Goku: Ultra Instinto o Ultra Ego). */
    finalOf(ch) { const fc = ch.finalChoice, S = DB.Settings; return fc ? (fc.includes(S.finalForms[ch.id]) ? S.finalForms[ch.id] : fc[0]) : null; },
    setFinal(ch, f) { DB.Settings.finalForms[ch.id] = f; DB.Settings.save(); DB.Audio.play('transformStart'); this.finalFlash = 0.4; },
    loadoutOf(id) { const ch = DB.Characters[id]; return ch.finalChoice ? { finalForm: this.finalOf(ch) } : {}; },
    pill(i) { return { x: 30 + i * 140, y: 100, w: 134, h: 46 }; },
    // ---- AJUSTES DEL COMBATE (solo 1 VS 1 real): formato por equipos, dificultad, escenario y tiempo. Teclas 1-4 o tocar el recuadro.
    vsOpts(g) { return g.mode === 'versus' || g.mode === 'royale'; },
    opt(i) { return { x: 20 + i * 232, y: 507, w: 224, h: 28 }; },
    optLabel(i) { const S = DB.Settings, V = S.vs; return [['FORMATO', `${V.size} VS ${V.size}`], ['DIFICULTAD', S.difficultyName()], ['ESCENARIO', (DB.ARENAS[V.stage] || DB.ARENAS.tp).name], ['TIEMPO', V.time ? V.time + ' s' : 'SIN LÍMITE']][i]; },
    cycleOpt(g, i) { const S = DB.Settings, V = S.vs; DB.Audio.play('block');
      if (i === 0) { V.size = V.size % 3 + 1; g.p1Team = []; g.oppTeam = []; g.p1Id = null; } else if (i === 1) S.difficulty = (S.difficulty + 1) % 3;
      else if (i === 2) { const k = Object.keys(DB.ARENAS).filter(q => !DB.ARENAS[q].exclusive); V.stage = k[(k.indexOf(V.stage) + 1) % k.length]; } else V.time = { 99: 60, 60: 0, 0: 99 }[V.time] ?? 99; S.save(); },
    teamSize(g) { return g.mode === 'versus' && !g.p2 ? DB.Settings.vs.size : 1; },
    pickingRival(g) { return (g.mode === 'versus' || g.mode === 'practice') && (g.p1Team || []).length >= this.teamSize(g); },
    ensureVisible() { const row = Math.floor(this.sel / COLS); if (row < this.scroll) this.scroll = row; if (row >= this.scroll + ROWS) this.scroll = row - ROWS + 1; },
    maxScroll() { return Math.max(0, Math.ceil(this.slots / COLS) - ROWS); },
    arrows() { const x = GX + COLS * (TILE + GAP) - 2, bh = ROWS * (TILE + GAP) - GAP; return [[{ x, y: GY, w: 34, h: 44 }, -1], [{ x, y: GY + bh - 44, w: 34, h: 44 }, 1]]; },
    confirm(g) {
      DB.Audio.play('transformBoom'); const id = DB.PLAYABLE[this.sel];
      if (g.mode === 'versus' || g.mode === 'practice') {   // 1 vs 1: primero tu guerrero y después el rival (CPU)
        const n = this.teamSize(g); g.p1Team = g.p1Team || []; g.oppTeam = g.oppTeam || [];
        if (!this.pickingRival(g)) { g.p1Team.push(id); g.charId = g.p1Team[0]; if (g.p1Team.length >= n) g.p1Id = g.p1Team[0]; return; }
        g.oppTeam.push(id); if (g.oppTeam.length < n) return;
        g.oppId = g.oppTeam[0]; g.charId = g.p1Team[0]; g.teams = n > 1 ? { p: g.p1Team.slice(), o: g.oppTeam.slice(), lo: g.p1Team.map(c => this.loadoutOf(c)) } : null;
        g.p1Id = null; g.p1Team = []; g.oppTeam = []; g.startGame(g.charId, this.loadoutOf(g.charId)); return;
      }
      if (g.mode === 'tour') { DB.VsModes.tourStart(g, id, this.loadoutOf(id)); return; }   // TORNEO: tu guerrero y al cuadro
      if (g.mode === 'surv') { DB.VsModes.survStart(g, id, this.loadoutOf(id)); return; }   // SUPERVIVENCIA Z
      g.charId = id; g.startGame(g.charId, this.loadoutOf(id));
    },   // sin pantalla de habilidades: cada forma trae su kit fijo
    update(g) {
      const I = DB.Input, n = DB.PLAYABLE.length, mv = d => { const s = this.sel + d; if (s >= 0 && s < n) { this.sel = s; DB.Audio.play('block'); } };
      const s0 = this.sel; if (I.wasPressed('left')) mv(-1); if (I.wasPressed('right')) mv(1); if (I.wasPressed('up')) mv(-COLS); if (I.wasPressed('down')) mv(COLS); if (this.sel !== s0) this.ensureVisible();
      if (this.vsOpts(g)) for (let i = 0; i < 4; i++) if (I.isKeyPressed('Digit' + (i + 1))) this.cycleOpt(g, i);
      const cc = DB.Characters[DB.PLAYABLE[this.sel]]; if (this.finalFlash > 0) this.finalFlash -= 1 / 60;
      if (cc.finalChoice) { if (I.wasPressed('transform')) { const fc = cc.finalChoice; this.setFinal(cc, fc[(fc.indexOf(this.finalOf(cc)) + 1) % fc.length]); }
        const m0 = I.mouse; if (m0.clicked) for (let k = 0; k < cc.finalChoice.length; k++) if (inRect(m0, this.pill(k))) { this.setFinal(cc, cc.finalChoice[k]); m0.clicked = false; return; } }
      const m = I.mouse, grid = { x: GX, y: GY, w: COLS * (TILE + GAP) + 10, h: ROWS * (TILE + GAP) };
      // desplazar la rejilla: rueda del ratón o ARRASTRAR con el dedo (en el móvil un toque corto elige y otro toque sobre el mismo guerrero confirma)
      if (m.wheel && inRect(m, grid)) this.scroll = Math.max(0, Math.min(this.maxScroll(), this.scroll + m.wheel));
      { const ar = this.arrows(); for (const [r, d] of ar) if (m.clicked && inRect(m, r)) { this.scroll = Math.max(0, Math.min(this.maxScroll(), this.scroll + d)); DB.Audio.play('block'); m.clicked = false; return; } }   // flechas ▲ ▼ (táctil)
      if (m.down && m.clicked && m.x < 688 && m.y > GY - 10 && m.y < GY + ROWS * (TILE + GAP)) this.drag = { s0: this.scroll };   // arrastrar en cualquier punto de la zona de la rejilla y del retrato
      if (this.drag && m.down && m.dragged) this.scroll = Math.max(0, Math.min(this.maxScroll(), Math.round(this.drag.s0 - m.dragDY / (TILE + GAP))));
      if (m.released) { const d = this.drag; this.drag = null;
        if (d && m.touch && !m.dragged) for (let i = 0; i < n; i++) { const r = this.tile(i); if (r.r >= 0 && r.r < ROWS && inRect(m, r)) { if (this.sel === i) { this.confirm(g); return; } this.sel = i; DB.Audio.play('block'); } } }
      if (m.clicked && this.vsOpts(g)) for (let i = 0; i < 4; i++) if (inRect(m, this.opt(i))) { this.cycleOpt(g, i); return; }
      if ((m.moved || m.clicked) && !m.touch) {
        for (let i = 0; i < n; i++) { const r = this.tile(i); if (r.r >= 0 && r.r < ROWS && inRect(m, r)) { this.sel = i; if (m.clicked) { this.confirm(g); return; } } }
      }
      if (m.clicked && inRect(m, { x: 700, y: 440, w: 235, h: 58 })) { this.confirm(g); return; }
      if (I.wasPressed('confirm')) this.confirm(g); if (I.wasPressed('back')) { if ((g.mode === 'versus' || g.mode === 'practice') && ((g.oppTeam || []).length || (g.p1Team || []).length)) { if ((g.oppTeam || []).length) g.oppTeam.pop(); else g.p1Team.pop(); g.p1Id = this.pickingRival(g) ? g.p1Team[0] : null; return; } g.go(g.mode === 'versus' || g.mode === 'practice' || g.mode === 'tour' || g.mode === 'surv' || g.mode === 'royale' ? 'vsmode' : g.mode === 'boss' ? 'bosssel' : g.mode === 'arcade' || g.mode === 'campaign' ? 'bemodes' : 'stageselect'); }
    },
    draw(g, ctx) {
      const t = g.t, n = DB.PLAYABLE.length, ch = DB.Characters[DB.PLAYABLE[this.sel]]; U.background(ctx, t, 'torneo_bg');
      const tsz = this.teamSize(g), riv = this.pickingRival(g), cnt = riv ? (g.oppTeam || []).length + 1 : (g.p1Team || []).length + 1;
      U.text(ctx, g.p2 && g.mode === 'versus' ? (riv ? 'JUGADOR 2: ELIGE GUERRERO' : 'JUGADOR 1: ELIGE GUERRERO') : (g.mode === 'versus' || g.mode === 'practice') && riv ? (g.mode === 'practice' ? 'ELIGE AL MUÑECO DE PRÁCTICA' : tsz > 1 ? `EQUIPO RIVAL (CPU) · ${cnt}/${tsz}` : 'ELIGE A TU RIVAL (CPU)') : tsz > 1 ? `ELIGE A TU EQUIPO · ${cnt}/${tsz}` : 'ELIGE A TU GUERRERO', W / 2, 62, 40, GOLD, 'center'); const mode = { arcade: 'CAMPAÑA ARCADE', survival: 'SUPERVIVENCIA', training: 'ENTRENAMIENTO', campaign: 'HISTORIA DE PERSONAJE', versus: `COMBATE ${DB.Settings.vs.size} VS ${DB.Settings.vs.size}`, practice: 'PRÁCTICA 1 VS 1' }[g.mode] || ''; U.plain(ctx, mode, W / 2, 82, 13, '#ffe08a', 'center', true);
      // ---- Vista previa grande (izquierda)
      U.panel(ctx, 20, 92, 295, 412, 0.7); glow(ctx, 167, 330, 170, ch.color + 'bb');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = ch.color; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(167, 452, 105, 17, 0, 0, 6.283); ctx.fill(); ctx.restore();
      const fid = ch.portraitForm || ch.defaultForm, fr0 = DB.Assets.frame(ch.forms[fid].spriteSet, frameOf(ch, 0).n), sc = Math.max(3, Math.min(7, 250 / DB.Assets.uh(fr0)));
      drawChar(ctx, ch, t, 167, 450, sc, 1); U.text(ctx, ch.name, 167, 486, ch.name.length > 12 ? 24 : 30, GOLD, 'center');
      if (ch.finalChoice) {   // selector de la última transformación: solo puede haber una
        const cur = this.finalOf(ch); U.plain(ctx, 'ÚLTIMA TRANSFORMACIÓN  ·  E para cambiar', 167, 162, 11, '#ffe08a', 'center', true);
        ch.finalChoice.forEach((fid2, k) => { const r = this.pill(k), on = fid2 === cur, F = ch.forms[fid2], col = F.aura ? `rgb(${F.aura.color})` : GOLD;
          ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fillStyle = on ? 'rgba(40,20,70,0.95)' : 'rgba(16,12,12,0.75)'; ctx.fill(); ctx.clip(); if (on) glow(ctx, r.x + 24, r.y + 24, 40, col.replace('rgb', 'rgba').replace(')', ',0.8)'));
          const id0 = F.anims.idle, f0 = id0.frames[Math.floor(t * 4) % id0.frames.length], st0 = id0.set || F.spriteSet, fr = DB.Assets.frame(st0, f0); if (fr) DB.drawFrame(ctx, st0, f0, r.x + 24, r.y + r.h - 2, 1, { scale: Math.min(2, 42 / DB.Assets.uh(fr)) }); ctx.restore();
          ctx.strokeStyle = on ? '#fff' : 'rgba(255,138,30,0.6)'; ctx.lineWidth = on ? 3 : 1.5; rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.stroke();
          U.text(ctx, F.name.replace('GOKU ', ''), r.x + 48, r.y + 28, 15, on ? ['#ffffff', col] : '#aab', 'left', 'rgba(12,8,8,0.9)', 3); if (on) U.plain(ctx, '✔ ELEGIDA', r.x + 48, r.y + 41, 10, '#9fffb0', 'left', true); });
      }
      // ---- Rejilla de retratos
      for (let i = 0; i < this.slots; i++) {
        const r = this.tile(i); if (r.r < 0 || r.r >= ROWS) continue; const c = i < n ? DB.Characters[DB.PLAYABLE[i]] : null, on = i === this.sel, up = DB.UI.ease(this.ekey + i, on ? 4 : 0);
        ctx.save(); rr(ctx, r.x, r.y - up, r.w, r.h, 8); ctx.clip(); const bg = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); bg.addColorStop(0, c ? 'rgba(38,42,58,0.96)' : 'rgba(20,22,30,0.7)'); bg.addColorStop(1, c ? 'rgba(14,16,24,0.98)' : 'rgba(12,13,18,0.7)'); ctx.fillStyle = bg; ctx.fillRect(r.x, r.y - up, r.w, r.h);
        if (c) { glow(ctx, r.x + r.w / 2, r.y + 36, on ? 62 : 38, c.color + (on ? 'cc' : '66')); const f = frameOf(c, t + i * 0.3), fr = DB.Assets.frame(f.set, f.n), s2 = Math.min(2.4, 62 / DB.Assets.uh(fr)); DB.drawFrame(ctx, f.set, f.n, r.x + r.w / 2, r.y + r.h - 5 - up, 1, { scale: s2 }); }
        else { U.text(ctx, '?', r.x + r.w / 2, r.y + 52, 38, 'rgba(255,255,255,0.14)', 'center', 'rgba(0,0,0,0.3)'); }
        ctx.restore(); ctx.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.12)'; ctx.lineWidth = on ? 2.5 : 1; rr(ctx, r.x, r.y - up, r.w, r.h, 8); ctx.stroke(); if (on) { ctx.fillStyle = '#ff8a1e'; ctx.fillRect(r.x + 8, r.y - up + r.h - 4, r.w - 16, 3); }
        { const pid = DB.PLAYABLE[i]; const tags = []; (g.p1Team || []).forEach((x, k) => { if (x === pid) tags.push(['P' + (k + 1), '#ff8a1e']); }); (g.oppTeam || []).forEach((x, k) => { if (x === pid) tags.push([g.p2 ? 'J2' : 'C' + (k + 1), '#ff4d5e']); });
          tags.forEach(([tx, tc], k) => { ctx.fillStyle = tc; rr(ctx, r.x + 4 + k * 26, r.y + 4 - up, 24, 15, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `bold 10px ${DB.UI.BODY}`; ctx.textAlign = 'center'; ctx.fillText(tx, r.x + 16 + k * 26, r.y + 15 - up); }); }
        if (c && Object.keys(c.forms).length > 1) { ctx.fillStyle = '#ffd27a'; ctx.font = `bold 11px ${DB.UI.BODY}`; ctx.textAlign = 'right'; ctx.fillText('★' + (Object.keys(c.forms).length - 1), r.x + r.w - 5, r.y + 14 - up); }
      }
      const totalRows = Math.ceil(this.slots / COLS); if (totalRows > ROWS) { const bh = ROWS * (TILE + GAP) - GAP, sx = GX + COLS * (TILE + GAP) + 12, tb = bh - 100, th = tb * ROWS / totalRows; ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(sx, GY + 50, 6, tb); ctx.fillStyle = '#ff8a1e'; ctx.fillRect(sx, GY + 50 + (tb - th) * this.scroll / (totalRows - ROWS), 6, th);
        for (const [r, d] of this.arrows()) { const on = d < 0 ? this.scroll > 0 : this.scroll < this.maxScroll(); U.slant(ctx, r.x, r.y, r.w, r.h, 5, 3); ctx.fillStyle = on ? 'rgba(255,138,30,0.9)' : 'rgba(60,56,60,0.6)'; ctx.fill(); U.ink(ctx, 2, on ? '#fff' : false);
          ctx.fillStyle = on ? '#0b0b10' : '#888'; ctx.beginPath(); const cx = r.x + r.w / 2, cy = r.y + r.h / 2; if (d < 0) { ctx.moveTo(cx - 9, cy + 5); ctx.lineTo(cx + 9, cy + 5); ctx.lineTo(cx, cy - 7); } else { ctx.moveTo(cx - 9, cy - 5); ctx.lineTo(cx + 9, cy - 5); ctx.lineTo(cx, cy + 7); } ctx.fill(); } }   // barra + flechas ▲ ▼
      // ---- Ficha (derecha): descripción, estadísticas, kit de técnicas y transformaciones
      U.panel(ctx, 690, 92, 250, 340, 0.8); const S2 = ch.stats;
      wrap(ctx, ch.desc, 706, 116, 222, 12, '#cfe0ff');
      [['VIDA', S2.maxHp / 300, '#ffd27a'], ['FUERZA', S2.strength / 1.5, '#ff6a3c'], ['VELOCIDAD', S2.speed / 300, '#7fe08a'], ['KI', S2.maxKi / 150, '#ffc46a']].forEach((b, i) => { U.plain(ctx, b[0], 706, 190 + i * 22, 11, '#fff', 'left', true); U.bar(ctx, 776, 182 + i * 22, 140, 9, Math.min(1, b[1]), b[2], b[2], '#222'); });
      ['U', 'I', 'O', 'ESPACIO'].forEach((k, i) => { const slot = ['skill', 'special', 'special2', 'ultimate'][i], o = ch.skills[slot], nm = DB.Skills[(Array.isArray(o) ? o : [o])[0]].name, kw = U.key(ctx, 706, 272 + i * 22, k, 19); U.plain(ctx, nm, 706 + kw + 8, 286 + i * 22, 12, '#fff', 'left', true); });
      { const PP = DB.Passives[ch.id], pa = PP && (PP[ch.defaultForm] || PP.base); if (pa) U.plain(ctx, 'PASIVA: ' + pa.name, 706, 374, 11, '#9fffb0', 'left', true); }
      const forms = Object.keys(ch.forms); if (g.mode === 'campaign' && DB.Campaigns[ch.id]) U.plain(ctx, DB.Campaigns[ch.id].title, 706, 430, 11, '#ff9a8a', 'left', true);
      U.plain(ctx, forms.length > 1 ? 'FORMAS (E):' : 'SIN TRANSFORMACIONES', 706, 396, 11, forms.length > 1 ? '#ffd27a' : '#aaa', 'left', true);
      if (forms.length > 1) { const chain = []; let fk = ch.defaultForm; const seen = {}; while (fk && !seen[fk]) { seen[fk] = 1; const F = ch.forms[fk]; let nx = F.next; if (ch.finalChoice && nx && ch.finalChoice.includes(nx)) nx = this.finalOf(ch); if (fk !== ch.defaultForm) chain.push(F.name.replace(ch.name + ' ', '')); fk = nx; }
        wrap(ctx, chain.join(' → '), 706, 412, 224, 11, '#ffd27a'); }
      U.button(ctx, 700, 440, 235, 58, '¡COMBATE!', true, null, t);
      if (this.vsOpts(g)) for (let i = 0; i < 4; i++) { const r = this.opt(i), [k, v] = this.optLabel(i);   // ajustes del combate
        ctx.save(); rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.fillStyle = 'rgba(18,14,16,0.88)'; ctx.fill();
        if (i === 2) { const G = DB.ARENAS[DB.Settings.vs.stage] || DB.ARENAS.tp, im = G.img && DB.Stage.img('assets/backgrounds/' + G.img + '.png'); if (im && im.width) { ctx.save(); ctx.clip(); ctx.globalAlpha = 0.5; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 0, im.height * 0.45, im.width, im.height * 0.25, r.x + 60, r.y, r.w - 60, r.h); ctx.restore(); } }   // el escenario elegido, de fondo en su ajuste
        rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.strokeStyle = 'rgba(255,138,30,0.75)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
        U.key(ctx, r.x + 6, r.y + 5, String(i + 1), 18); U.plain(ctx, k, r.x + 30, r.y + 18, 10, '#ffe08a', 'left', true); U.plain(ctx, v + '  ▸', r.x + r.w - 10, r.y + 19, 13, '#ffffff', 'right', true); }
      else hint(ctx, DB.Touch && DB.Touch.visible() ? 'Arrastra para ver más guerreros · toca para elegir y otra vez para confirmar' : '← → ↑ ↓ elegir · ENTER confirmar · ESC volver');
    }
  };

  // ------------------------------------------------------------------ SELECCIÓN DE ESCENARIO (antes del personaje; en Arcade/Historia el orden es fijo)
  const SCOLS = 5, SW = 150, SH = 84, SG = 10;
  DB.Scenes.stageselect = {
    enter(g) { this.list = [null].concat(DB.StageList); this.sel = Math.max(0, this.list.indexOf(g.stageId)); },
    rect(i) { return { x: 50 + (i % SCOLS) * (SW + 30), y: 104 + Math.floor(i / SCOLS) * (SH + 36), w: SW, h: SH }; },
    pick(g) { DB.Audio.play('transformBoom'); g.stageId = this.list[this.sel]; g.go('charselect'); },
    update(g) {
      const I = DB.Input, n = this.list.length, mv = d => { const s = this.sel + d; if (s >= 0 && s < n) { this.sel = s; DB.Audio.play('block'); } };
      if (I.wasPressed('left')) mv(-1); if (I.wasPressed('right')) mv(1); if (I.wasPressed('up')) mv(-SCOLS); if (I.wasPressed('down')) mv(SCOLS);
      const m = I.mouse; if (m.moved || m.clicked) for (let i = 0; i < n; i++) if (inRect(m, this.rect(i))) { this.sel = i; if (m.clicked) { this.pick(g); return; } }
      if (I.wasPressed('confirm')) this.pick(g); if (I.wasPressed('back')) g.go('bemodes');
    },
    draw(g, ctx) {
      const t = g.t, cur = this.list[this.sel]; U.background(ctx, t, cur ? DB.Stages[cur].bg.img.split('/').pop().replace('.jpg', '').replace('_bg', '_bg') : 'kame_bg');
      U.text(ctx, 'ELIGE EL ESCENARIO', W / 2, 66, 42, GOLD, 'center');
      this.list.forEach((id, i) => {
        const r = this.rect(i), on = i === this.sel, up = DB.UI.ease(this.ekey + i, on ? 6 : 0), st = id && DB.Stages[id], im = st && DB.Stage.img(st.bg.img);
        ctx.save(); rr(ctx, r.x, r.y - up, r.w, r.h, 8); ctx.clip();
        if (im) ctx.drawImage(im, 0, 0, im.width, im.height, r.x, r.y - up, r.w, r.h); else { ctx.fillStyle = '#1a2466'; ctx.fillRect(r.x, r.y - up, r.w, r.h); }
        if (!on) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(r.x, r.y - up, r.w, r.h); } ctx.restore();
        if (!id) U.text(ctx, '?', r.x + r.w / 2, r.y + 66, 60, GOLD, 'center');
        ctx.save(); if (on) { ctx.shadowColor = 'rgba(255,170,40,0.75)'; ctx.shadowBlur = 22; } ctx.strokeStyle = on ? '#ffd24a' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = on ? 3 : 1.5; rr(ctx, r.x, r.y - up, r.w, r.h, 8); ctx.stroke(); ctx.restore();
        U.plain(ctx, id ? st.name : 'ALEATORIO', r.x + r.w / 2, r.y + r.h + 17, 12, on ? '#ffd27a' : '#fff', 'center', true);
      });
      const st = cur && DB.Stages[cur]; U.panel(ctx, 40, 452, 880, 50); U.plain(ctx, st ? st.subtitle : 'Cada combate se juega en un escenario distinto elegido al azar.', 62, 483, 15, '#fff4e0', 'left');
      hint(ctx, '← → ↑ ↓ elegir · ENTER aceptar · ESC volver');
    }
  };
})();
