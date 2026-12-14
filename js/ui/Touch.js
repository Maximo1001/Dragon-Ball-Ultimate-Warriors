/* Controles táctiles para móvil: joystick flotante a la izquierda y botones a la derecha. Se activan solos al primer toque
   (o siempre / nunca desde Configuración). Traducen los toques a las MISMAS teclas virtuales que usa el teclado, así que el juego no distingue.
   En los menús, un toque equivale a un clic de ratón. */
DB.Touch = {
  active: false, stick: null, held: {}, pressed: new Set(), get W() { return DB.Config.VIEW_W; }, H: DB.Config.VIEW_H,
  // Botones en coordenadas lógicas (960x540). slot = habilidad de la ranura; el texto se rellena con la técnica elegida.
  // Disposición ergonómica para dos pulgares: IZQUIERDA = joystick flotante (toda la mitad izquierda) + Ki/Forma arriba.
  // DERECHA = ATAQUE grande abajo, y las 4 técnicas en ARCO sobre él; salto, bloqueo y esquiva a su alrededor.
  // Disposición COMPACTA y anclada a las esquinas (se adapta al ancho real de la pantalla). Los botones se colocan en ARCO alrededor del ATAQUE:
  // a = ángulo (grados) y d = distancia al centro del botón de ataque. side 'L' = columna izquierda (Ki / forma).
  // Anillo interior (d 110): golpe fuerte, agarre, esquiva, bloqueo y salto. Anillo exterior (d 188): las 4 técnicas. Separación mínima entre botones ≥ 7 px.
  layout: [   // tamaños pensados para el pulgar en un móvil apaisado (radio lógico ≥ 30 ≈ 44 px reales o más)
    { id: 'attack', code: 'KeyJ', r: 48, label: 'J' },
    { id: 'heavy', code: 'KeyH', r: 30, label: 'H', a: 150, d: 110 }, { id: 'grab', code: 'KeyG', r: 30, label: 'G', a: 186, d: 110 },
    { id: 'dash', code: 'ShiftLeft', r: 30, label: '»', a: 222, d: 110 }, { id: 'guard', code: 'KeyL', r: 30, label: 'L', a: 258, d: 110 },
    { id: 'jump', code: 'KeyK', r: 30, label: 'K', a: 294, d: 110 },
    { id: 'skill', code: 'KeyU', r: 32, label: 'U', slot: 'skill', a: 186, d: 188 }, { id: 'special', code: 'KeyI', r: 32, label: 'I', slot: 'special', a: 212, d: 188 },
    { id: 'special2', code: 'KeyO', r: 32, label: 'O', slot: 'special2', a: 238, d: 188 }, { id: 'ultimate', code: 'Space', r: 35, label: '★', slot: 'ultimate', a: 266, d: 188 },
    { id: 'charge', code: 'KeyQ', r: 32, label: 'Ki', side: 'L', x: 46, y: 176 }, { id: 'transform', code: 'KeyE', r: 32, label: '⚡', side: 'L', x: 120, y: 176 }, { id: 'tag', code: 'KeyT', r: 26, label: '⇄', side: 'L', x: 83, y: 246, teamOnly: true }, { id: 'fuse', code: 'KeyF', r: 26, label: 'F', side: 'L', x: 150, y: 246, teamOnly: true },
    { id: 'pause', code: 'Escape', r: 20, label: 'II', side: 'C', y: 516 }
  ],
  buttons: [],
  /** Recalcula las posiciones según el ancho lógico actual (pantallas panorámicas, móviles...). */
  place() {
    const W = DB.Config.VIEW_W, cx = W - 96, cy = 438; if (this._pw === W) return; this._pw = W;
    this.buttons = this.layout.map(b => { const o = Object.assign({}, b);
      if (b.side === 'L') { o.x = b.x; o.y = b.y; } else if (b.side === 'C') { o.x = W / 2; o.y = b.y; }
      else if (b.a != null) { const r = b.a * Math.PI / 180; o.x = Math.round(cx + Math.cos(r) * b.d); o.y = Math.round(cy + Math.sin(r) * b.d); }
      else { o.x = cx + (b.dx || 0); o.y = cy + (b.dy || 0); }
      return o; });
  },
  init(canvas) {
    this.canvas = canvas;
    const opt = { passive: false };
    canvas.addEventListener('touchstart', e => { e.preventDefault(); if (DB.Audio) DB.Audio.init(); this.setActive(); for (const t of e.changedTouches) this.start(t.identifier, ...this.pos(t)); }, opt);
    canvas.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) this.move(t.identifier, ...this.pos(t)); }, opt);
    const end = e => { e.preventDefault(); for (const t of e.changedTouches) this.end(t.identifier); };
    canvas.addEventListener('touchend', end, opt); canvas.addEventListener('touchcancel', end, opt);
  },
  pos(t) { const r = this.canvas.getBoundingClientRect(); return [(t.clientX - r.left) * this.W / r.width, (t.clientY - r.top) * this.H / r.height]; },
  setActive() { if (DB.Settings.touchMode !== 2) this.active = true; },
  visible() { return DB.Settings.touchMode === 1 || (DB.Settings.touchMode === 0 && this.active); },
  inGame() { return DB.Game && DB.Game.state === 'playing'; },
  hit(x, y) { this.place(); let best = null, bd = 1e9; const tm = DB.Game && DB.Game.world && DB.Game.world.teams; for (const b of this.buttons) { if (b.teamOnly && !tm) continue; const d = Math.hypot(x - b.x, y - b.y); if (d <= b.r + 6 && d < bd) { bd = d; best = b; } } return best; },
  /** Botón VOLVER / SALTAR en los menús (en el móvil no hay tecla Esc). Coordenadas de pantalla completa. */
  backRect() { return { x: 10, y: 10, w: 118, h: 40 }; },
  backShown() { const st = DB.Game && DB.Game.state; return this.active && DB.Settings.touchMode !== 2 && !!st && !['loading', 'title', 'playing', 'results', 'paused', 'stagecard', 'stageclear'].includes(st) && !(st === 'tour' && DB.Game.series && (DB.Game.series.champ || DB.Game.series.out)); },
  backLabel() { const st = DB.Game.state; return st === 'dialogue' || st === 'intro' ? 'SALTAR ⏭' : '◀ VOLVER'; },
  drawBack(ctx) { if (!this.backShown()) return; const r = this.backRect(), U = DB.UI; ctx.save(); ctx.translate(-DB.Config.OX, 0);
    U.slant(ctx, r.x, r.y, r.w, r.h, 8, 3); ctx.fillStyle = 'rgba(14,13,18,0.88)'; ctx.fill(); U.ink(ctx, 2.5, '#ffffff'); ctx.font = `18px "Bangers", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd27a'; ctx.fillText(this.backLabel(), r.x + r.w / 2, r.y + 27); ctx.restore(); },
  start(id, x, y) {
    if (this.backShown()) { const r = this.backRect(); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { const code = DB.Game.state === 'intro' ? 'Enter' : 'Escape'; DB.Input.press(code); setTimeout(() => DB.Input.release(code), 90); DB.Audio.play('block'); return; } }   // VOLVER: equivale a Esc
    const m = DB.Input.mouse; m.x = x - DB.Config.OX; m.y = y; m.moved = true; m.clicked = true; m.down = true; m.sy = y; m.dragDY = 0; m.dragged = false; m.touch = true;   // en los menús: un toque = un clic (y arrastrar desplaza las listas)
    if (!this.inGame() || !this.visible()) return;
    const b = this.hit(x, y);
    if (b) { this.held[id] = b; this.press(b.code); }
    else if (x < this.W * 0.5 && !this.stick) this.stick = { id, cx: x, cy: y, dx: 0, dy: 0 };   // joystick flotante: nace donde apoyas el dedo
  },
  move(id, x, y) {
    const m = DB.Input.mouse; m.x = x - DB.Config.OX; m.y = y; m.moved = true; if (m.down) { m.dragDY = y - m.sy; if (Math.abs(m.dragDY) > 12) m.dragged = true; }
    if (this.stick && this.stick.id === id) {
      const s = this.stick, dx = x - s.cx, dy = y - s.cy, d = Math.hypot(dx, dy), max = 70, k = d > max ? max / d : 1; s.dx = dx * k; s.dy = dy * k;
      this.setKey('KeyD', s.dx > 18); this.setKey('KeyA', s.dx < -18); this.setKey('KeyS', s.dy > 18); this.setKey('KeyW', s.dy < -18);
    }
  },
  end(id) {
    { const m = DB.Input.mouse; if (m.down) { m.down = false; m.released = true; } }
    if (this.stick && this.stick.id === id) { this.stick = null; for (const c of ['KeyA', 'KeyD', 'KeyW', 'KeyS']) this.setKey(c, false); }
    const b = this.held[id]; if (b) { this.release(b.code); delete this.held[id]; }
  },
  press(code) { if (!this.pressed.has(code)) { this.pressed.add(code); DB.Input.press(code); } },
  release(code) { if (this.pressed.has(code)) { this.pressed.delete(code); DB.Input.release(code); } },
  setKey(code, on) { on ? this.press(code) : this.release(code); },
  /** Dibuja los controles: discretos (semitransparentes), sin rótulos que tapen la acción; el anillo indica el Ki disponible para cada técnica. */
  draw(ctx, world) {
    if (!this.inGame() || !this.visible() || !world) return; this.place(); const p = world.player; ctx.save(); ctx.translate(-DB.Config.OX, 0);
    const ring = (x, y, r, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke(); };
    if (this.stick) { const s = this.stick; ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(s.cx, s.cy, 66, 0, 6.283); ctx.fill(); ring(s.cx, s.cy, 66, 2, 'rgba(255,255,255,0.35)'); ctx.fillStyle = 'rgba(140,200,255,0.65)'; ctx.beginPath(); ctx.arc(s.cx + s.dx, s.cy + s.dy, 28, 0, 6.283); ctx.fill(); ring(s.cx + s.dx, s.cy + s.dy, 28, 2, 'rgba(255,255,255,0.7)'); }
    else { ctx.globalAlpha = 0.5; ring(100, 436, 56, 2, 'rgba(255,255,255,0.22)'); ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(100, 436); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(42, 0); ctx.lineTo(33, -7); ctx.lineTo(33, 7); ctx.fill(); ctx.restore(); } ctx.globalAlpha = 1; }
    for (const b of this.buttons) { if (b.teamOnly && !world.teams) continue;
      let cost = 0, ok = true, sk = null;
      if (b.slot) { sk = p.skillFor(b.slot); cost = sk ? Math.round(sk.cost * (p.sparkT > 0 ? 0.5 : 1)) : 0; ok = !!sk && p.skillAvailable(sk) && p.ki >= cost; }
      if (b.id === 'transform') ok = !!p.form.next || p.canRevert; if (b.id === 'tag') { const T = world.teams; ok = T.pi + 1 < T.p.length && !(T.tagCd0 > 0) && !T.fz0; } if (b.id === 'fuse') ok = !!world.fusionOf(0);
      const down = this.pressed.has(b.code), r = b.r * (down ? 0.93 : 1), col = { attack: '255,255,255', heavy: '255,90,110', grab: '255,200,90', dash: '120,220,255', guard: '110,170,255', jump: '170,210,255', charge: '120,230,255', transform: '255,215,80', ultimate: '255,215,80', pause: '200,200,210' }[b.id] || '120,200,255';
      ctx.globalAlpha = ok ? 1 : 0.4;
      const g = ctx.createRadialGradient(b.x - r * 0.3, b.y - r * 0.4, r * 0.1, b.x, b.y, r); g.addColorStop(0, down ? `rgba(${col},0.55)` : 'rgba(255,255,255,0.16)'); g.addColorStop(1, down ? `rgba(${col},0.25)` : 'rgba(8,12,22,0.55)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.283); ctx.fill(); ring(b.x, b.y, r - 1, down ? 2.5 : 1.6, `rgba(${col},${down ? 1 : 0.75})`);
      if (cost) { const k = Math.min(1, p.ki / cost); ctx.strokeStyle = k >= 1 ? 'rgba(120,225,255,0.95)' : 'rgba(120,225,255,0.4)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(b.x, b.y, r + 4, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke(); }
      if ((b.id === 'ultimate' && ok) || (b.id === 'charge' && p.sparkT > 0)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ring(b.x, b.y, r + 8 + Math.sin(performance.now() / 160) * 1.5, 2, 'rgba(255,225,110,0.75)'); ctx.restore(); }
      const icon = b.id === 'jump' && world.arena && (p.flying || p.state === 'jump') ? (p.flying ? 'land' : 'fly') : b.slot ? this.skillIcon(sk) : b.id;
      ctx.save(); ctx.translate(b.x, b.y - (b.slot ? r * 0.12 : 0)); this.icon(ctx, icon, r * (b.slot ? 0.42 : 0.5)); ctx.restore();
      if (b.slot && sk) { const nm = (sk.name || '').split(' ')[0].slice(0, 9); ctx.font = `700 ${Math.max(8, Math.round(r * 0.3))}px ${DB.UI.FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(nm, b.x, b.y + r * 0.62); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },
  /** Icono de la técnica de una ranura según su tipo. */
  skillIcon(sk) { if (!sk) return 'orb'; if (sk.type === 'beam') return 'beam'; if (sk.type === 'genki') return 'sphere'; if (sk.type === 'nova' || sk.aoe && sk.type !== 'projectile') return 'burst'; if (sk.type === 'teleport' || sk.blink) return 'vanish'; if (sk.type === 'melee' || sk.type === 'rush' || sk.type === 'dash') return 'slash'; return 'orb'; },
  /** Iconos vectoriales blancos (centrados en 0,0, tamaño s). */
  icon(ctx, id, s) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, s * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const P = (pts, fill) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)); if (fill) { ctx.closePath(); ctx.fill(); } else ctx.stroke(); };
    const fist = () => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-0.7 * s, -0.55 * s, 1.3 * s, 1.1 * s, 0.25 * s); else ctx.rect(-0.7 * s, -0.55 * s, 1.3 * s, 1.1 * s); ctx.fill(); ctx.strokeStyle = 'rgba(10,14,24,0.8)'; ctx.lineWidth = Math.max(1.5, s * 0.1); for (const y of [-0.18, 0.18]) P([[-0.45, y], [0.45, y]]); P([[-0.1, -0.55], [-0.1, 0.55]]); ctx.strokeStyle = '#ffffff'; };
    switch (id) {
      case 'attack': fist(); break;
      case 'heavy': ctx.save(); ctx.scale(0.8, 0.8); ctx.translate(-0.2 * s, 0); fist(); ctx.restore(); ctx.lineWidth = Math.max(2, s * 0.13); for (const a of [-0.6, 0, 0.6]) P([[0.55 + Math.cos(a) * 0.25, Math.sin(a) * 0.25], [0.55 + Math.cos(a) * 0.7, Math.sin(a) * 0.7]]); break;
      case 'tag': P([[-0.6, -0.25], [0.6, -0.25]]); P([[0.35, -0.5], [0.6, -0.25], [0.35, 0]]); P([[0.6, 0.3], [-0.6, 0.3]]); P([[-0.35, 0.05], [-0.6, 0.3], [-0.35, 0.55]]); break;   // CAMBIO de guerrero (equipos)
      case 'fuse': ctx.beginPath(); ctx.arc(-0.28 * s, 0, 0.38 * s, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.arc(0.28 * s, 0, 0.38 * s, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.16 * s, 0, 6.283); ctx.fill(); break;   // FUSIÓN
      case 'grab': ctx.beginPath(); ctx.arc(0, 0.25 * s, 0.42 * s, 0, 6.283); ctx.fill(); for (const x of [-0.36, -0.12, 0.12, 0.36]) P([[x, 0], [x * 1.1, -0.7]]); P([[-0.4, 0.2], [-0.8, -0.2]]); break;
      case 'dash': for (const x of [-0.45, 0.1]) P([[x, -0.55], [x + 0.4, 0], [x, 0.55]]); break;
      case 'guard': P([[0, -0.75], [0.6, -0.5], [0.55, 0.15], [0, 0.75], [-0.55, 0.15], [-0.6, -0.5]], true); break;
      case 'jump': case 'fly': P([[-0.5, 0.15], [0, -0.45], [0.5, 0.15]]); P([[0, -0.45], [0, 0.65]]); if (id === 'fly') { P([[-0.75, 0.55], [-0.35, 0.35]]); P([[0.75, 0.55], [0.35, 0.35]]); } break;
      case 'land': P([[-0.5, -0.15], [0, 0.45], [0.5, -0.15]]); P([[0, 0.45], [0, -0.65]]); break;
      case 'charge': P([[0, -0.8], [0.45, -0.05], [0.25, 0.55], [-0.25, 0.55], [-0.45, -0.05]], true); ctx.fillStyle = 'rgba(10,14,24,0.6)'; P([[0, -0.2], [0.18, 0.15], [0, 0.42], [-0.18, 0.15]], true); break;
      case 'transform': P([[0.15, -0.85], [-0.45, 0.1], [-0.02, 0.1], [-0.2, 0.85], [0.45, -0.15], [0.03, -0.15]], true); break;
      case 'pause': ctx.fillRect(-0.4 * s, -0.5 * s, 0.28 * s, s); ctx.fillRect(0.12 * s, -0.5 * s, 0.28 * s, s); break;
      case 'orb': { const g = ctx.createRadialGradient(-0.15 * s, -0.15 * s, 0, 0, 0, 0.6 * s); g.addColorStop(0, '#ffffff'); g.addColorStop(1, 'rgba(120,220,255,0.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 0.5 * s, 0, 6.283); ctx.fill(); ctx.globalAlpha *= 0.6; P([[-0.6, 0.3], [-1, 0.5]]); P([[-0.6, -0.1], [-1.05, -0.1]]); ctx.globalAlpha = 1; break; }
      case 'beam': ctx.beginPath(); ctx.arc(-0.55 * s, 0, 0.32 * s, 0, 6.283); ctx.fill(); ctx.fillRect(-0.55 * s, -0.18 * s, 1.35 * s, 0.36 * s); ctx.beginPath(); ctx.arc(0.8 * s, 0, 0.28 * s, 0, 6.283); ctx.fill(); break;
      case 'sphere': ctx.beginPath(); ctx.arc(0, -0.15 * s, 0.6 * s, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(10,14,24,0.6)'; ctx.beginPath(); ctx.arc(-0.15 * s, -0.3 * s, 0.18 * s, 0, 6.283); ctx.fill(); break;
      case 'burst': for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P([[Math.cos(a) * 0.3, Math.sin(a) * 0.3], [Math.cos(a) * 0.8, Math.sin(a) * 0.8]]); } ctx.beginPath(); ctx.arc(0, 0, 0.22 * s, 0, 6.283); ctx.fill(); break;
      case 'vanish': for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.35 + i * 0.3; ctx.beginPath(); ctx.arc((i - 1) * 0.35 * s, 0, 0.3 * s, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; break;
      case 'slash': ctx.beginPath(); ctx.arc(-0.3 * s, 0.4 * s, 0.9 * s, -1.3, -0.1); ctx.stroke(); P([[0.35, -0.55], [0.6, -0.15]]); break;
      default: ctx.beginPath(); ctx.arc(0, 0, 0.4 * s, 0, 6.283); ctx.fill();
    }
  }
};
