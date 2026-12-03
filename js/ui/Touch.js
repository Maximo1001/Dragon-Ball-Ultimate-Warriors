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
  // Anillo interior (d 92): golpe fuerte, agarre, esquiva, bloqueo y salto. Anillo exterior (d 160): las 4 técnicas. Separación mínima entre botones ≥ 7 px.
  layout: [
    { id: 'attack', code: 'KeyJ', r: 40, label: 'J' },
    { id: 'heavy', code: 'KeyH', r: 23, label: 'H', a: 158, d: 92 }, { id: 'grab', code: 'KeyG', r: 23, label: 'G', a: 193, d: 92 },
    { id: 'dash', code: 'ShiftLeft', r: 23, label: '»', a: 228, d: 92 }, { id: 'guard', code: 'KeyL', r: 23, label: 'L', a: 263, d: 92 },
    { id: 'jump', code: 'KeyK', r: 23, label: 'K', a: 298, d: 92 },
    { id: 'skill', code: 'KeyU', r: 25, label: 'U', slot: 'skill', a: 188, d: 162 }, { id: 'special', code: 'KeyI', r: 25, label: 'I', slot: 'special', a: 214, d: 162 },
    { id: 'special2', code: 'KeyO', r: 25, label: 'O', slot: 'special2', a: 240, d: 162 }, { id: 'ultimate', code: 'Space', r: 28, label: '★', slot: 'ultimate', a: 268, d: 162 },
    { id: 'charge', code: 'KeyQ', r: 24, label: 'Ki', side: 'L', x: 40, y: 168 }, { id: 'transform', code: 'KeyE', r: 24, label: '⚡', side: 'L', x: 98, y: 168 },
    { id: 'pause', code: 'Escape', r: 15, label: 'II', side: 'C', y: 522 }
  ],
  buttons: [],
  /** Recalcula las posiciones según el ancho lógico actual (pantallas panorámicas, móviles...). */
  place() {
    const W = DB.Config.VIEW_W, cx = W - 100, cy = 442; if (this._pw === W) return; this._pw = W;
    this.buttons = this.layout.map(b => { const o = Object.assign({}, b);
      if (b.side === 'L') { o.x = b.x; o.y = b.y; } else if (b.side === 'C') { o.x = W / 2; o.y = b.y; }
      else if (b.a != null) { const r = b.a * Math.PI / 180; o.x = Math.round(cx + Math.cos(r) * b.d); o.y = Math.round(cy + Math.sin(r) * b.d); }
      else { o.x = cx + (b.dx || 0); o.y = cy + (b.dy || 0); }
      return o; });
  },
  init(canvas) {
    this.canvas = canvas;
    const opt = { passive: false };
    canvas.addEventListener('touchstart', e => { e.preventDefault(); this.setActive(); for (const t of e.changedTouches) this.start(t.identifier, ...this.pos(t)); }, opt);
    canvas.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) this.move(t.identifier, ...this.pos(t)); }, opt);
    const end = e => { e.preventDefault(); for (const t of e.changedTouches) this.end(t.identifier); };
    canvas.addEventListener('touchend', end, opt); canvas.addEventListener('touchcancel', end, opt);
  },
  pos(t) { const r = this.canvas.getBoundingClientRect(); return [(t.clientX - r.left) * this.W / r.width, (t.clientY - r.top) * this.H / r.height]; },
  setActive() { if (DB.Settings.touchMode !== 2) this.active = true; },
  visible() { return DB.Settings.touchMode === 1 || (DB.Settings.touchMode === 0 && this.active); },
  inGame() { return DB.Game && DB.Game.state === 'playing'; },
  hit(x, y) { this.place(); let best = null, bd = 1e9; for (const b of this.buttons) { const d = Math.hypot(x - b.x, y - b.y); if (d <= b.r + 6 && d < bd) { bd = d; best = b; } } return best; },
  start(id, x, y) {
    const m = DB.Input.mouse; m.x = x - DB.Config.OX; m.y = y; m.moved = true; m.clicked = true;              // en los menús: un toque = un clic
    if (!this.inGame() || !this.visible()) return;
    const b = this.hit(x, y);
    if (b) { this.held[id] = b; this.press(b.code); }
    else if (x < this.W * 0.5 && !this.stick) this.stick = { id, cx: x, cy: y, dx: 0, dy: 0 };   // joystick flotante: nace donde apoyas el dedo
  },
  move(id, x, y) {
    const m = DB.Input.mouse; m.x = x - DB.Config.OX; m.y = y; m.moved = true;
    if (this.stick && this.stick.id === id) {
      const s = this.stick, dx = x - s.cx, dy = y - s.cy, d = Math.hypot(dx, dy), max = 62, k = d > max ? max / d : 1; s.dx = dx * k; s.dy = dy * k;
      this.setKey('KeyD', s.dx > 18); this.setKey('KeyA', s.dx < -18); this.setKey('KeyS', s.dy > 18); this.setKey('KeyW', s.dy < -18);
    }
  },
  end(id) {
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
    if (this.stick) { const s = this.stick; ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(s.cx, s.cy, 56, 0, 6.283); ctx.fill(); ring(s.cx, s.cy, 56, 2, 'rgba(255,255,255,0.35)'); ctx.fillStyle = 'rgba(255,210,60,0.6)'; ctx.beginPath(); ctx.arc(s.cx + s.dx, s.cy + s.dy, 22, 0, 6.283); ctx.fill(); ring(s.cx + s.dx, s.cy + s.dy, 22, 2, 'rgba(255,255,255,0.7)'); }
    else { ctx.globalAlpha = 0.5; ring(92, 440, 46, 2, 'rgba(255,255,255,0.22)'); ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(92, 440); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(26, -6); ctx.lineTo(26, 6); ctx.fill(); ctx.restore(); } ctx.globalAlpha = 1; }
    for (const b of this.buttons) {
      let cost = 0, ok = true;
      if (b.slot) { const sk = p.skillFor(b.slot); cost = sk ? sk.cost : 0; ok = !!sk && p.skillAvailable(sk) && p.ki >= cost; }
      if (b.id === 'transform') ok = !!p.form.next || p.canRevert;
      const down = this.pressed.has(b.code), col = { attack: ['#ff9a4a', '#c0281a'], jump: ['#7ac0ff', '#1a4ad0'], guard: ['#8fe89a', '#1a7a3a'], heavy: ['#ff8a8a', '#a01830'], grab: ['#ffd88a', '#9a5a10'], dash: ['#8fefff', '#1a7aa0'], ultimate: ['#ffe680', '#e07a10'], charge: ['#d2b0ff', '#5a2ab0'], transform: ['#ffb0dc', '#b02a7a'], pause: ['#cfd6ff', '#30386a'] }[b.id] || ['#a8bcff', '#2a3a9a'], r = b.r * (down ? 0.92 : 1);
      ctx.globalAlpha = ok ? (down ? 0.95 : 0.62) : 0.28;
      const g = ctx.createRadialGradient(b.x - r * 0.3, b.y - r * 0.4, r * 0.1, b.x, b.y, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 6.283); ctx.fill(); ring(b.x, b.y, r, down ? 2.5 : 1.5, 'rgba(255,255,255,0.85)');
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(b.x, b.y - r * 0.48, r * 0.58, r * 0.24, 0, 0, 6.283); ctx.fill();
      if (cost) { const k = Math.min(1, p.ki / cost); ctx.strokeStyle = k >= 1 ? 'rgba(110,220,255,0.95)' : 'rgba(110,220,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b.x, b.y, r + 4, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke(); }
      if (b.id === 'ultimate' && ok) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ring(b.x, b.y, r + 7 + Math.sin(performance.now() / 160) * 1.5, 2, 'rgba(255,230,120,0.7)'); ctx.restore(); }
      const lab = b.id === 'jump' && world.arena && (p.flying || p.state === 'jump') ? (p.flying ? '▼' : '✈') : b.label;
      ctx.globalAlpha = ok ? 0.95 : 0.4; DB.UI.text(ctx, lab, b.x, b.y + r * 0.34, r * (lab.length > 1 ? 0.72 : 0.92), '#ffffff', 'center', 'rgba(0,0,30,0.9)', 3);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
};
