/* Entrada de usuario. isDown = mantenida, wasPressed = pulsada desde la última actualización lógica. */
DB.Input = (function () {
  const C = DB.Config.CONTROLS, C2 = DB.Config.CONTROLS2, down = new Set(), pressed = new Set();
  const known = new Set([].concat(...Object.values(C), ...Object.values(C2))), K2 = new Set([].concat(...Object.values(C2)));
  // MANDOS (Gamepad API, mapeo estándar): A golpe · X fuerte · B salto · Y técnica · LB guardia · RB dash · LT cargar Ki · RT especial (LT+RT definitivo)
  // · SELECT transformarse · START pausa · L3 agarre · R3 especial 2 · cruceta / stick izquierdo moverse. En los menús: A aceptar, B volver.
  const pads = [0, 1, 2, 3].map(() => ({ down: new Set(), pressed: new Set() }));
  function poll() {
    let gp = []; try { gp = (navigator.getGamepads && navigator.getGamepads()) || []; } catch (e) { gp = []; }
    let n = 0;
    for (let i = 0; i < 4; i++) { const g = gp[i], P = pads[i], now = new Set(); P.pressed.clear(); if (!g || !g.connected) { P.down = now; continue; } n++;
      const b = k => g.buttons[k] && (g.buttons[k].pressed || g.buttons[k].value > 0.5), ax = g.axes || [];
      if (b(14) || ax[0] < -0.5) now.add('left'); if (b(15) || ax[0] > 0.5) now.add('right'); if (b(12) || ax[1] < -0.5) now.add('up'); if (b(13) || ax[1] > 0.5) now.add('down');
      if (b(0)) { now.add('attack'); now.add('confirm'); } if (b(1)) { now.add('jump'); now.add('back'); } if (b(2)) now.add('heavy'); if (b(3)) now.add('skill');
      if (b(4)) now.add('guard'); if (b(5)) now.add('dash'); if (b(6)) now.add('charge'); if (b(7)) now.add(b(6) ? 'ultimate' : 'special');
      if (b(8)) now.add('transform'); if (b(9)) now.add('pause'); if (b(10)) now.add('grab'); if (b(11)) now.add('special2');
      for (const a of now) if (!P.down.has(a)) P.pressed.add(a); P.down = now; }
    api.pads = n;
  }
  // qué mandos lleva cada jugador
  const padsOf = who => { const n = api.pads || 0; if (!api.twoP) return who === 1 ? [0, 1, 2, 3] : []; return who === 1 ? (n >= 2 ? [0] : []) : (n >= 2 ? [1] : [0]); };
  const keysP1 = a => api.twoP ? C[a].filter(c => !K2.has(c)) : C[a];
  function press(code) { if (DB.Audio) DB.Audio.init(); if (!down.has(code)) pressed.add(code); down.add(code); }
  function release(code) { down.delete(code); }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', e => { if (known.has(e.code)) e.preventDefault(); if (!e.repeat) press(e.code); });
    window.addEventListener('keyup', e => release(e.code));
    window.addEventListener('blur', () => down.clear());
  }
  const mouse = { x: -1, y: -1, moved: false, clicked: false, down: false, sy: 0, dragDY: 0, dragged: false, released: false, wheel: 0, touch: false };   // down/dragDY/dragged/released: arrastrar para desplazar listas (móvil); wheel: rueda
  function bindMouse(canvas) {
    const pos = e => { const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * DB.Config.VIEW_W / r.width - DB.Config.OX; mouse.y = (e.clientY - r.top) * DB.Config.VIEW_H / r.height; };
    canvas.addEventListener('mousemove', e => { pos(e); mouse.moved = true; });
    canvas.addEventListener('mousedown', e => { if (DB.Audio) DB.Audio.init(); pos(e); mouse.clicked = true; mouse.down = true; mouse.sy = mouse.y; mouse.dragDY = 0; mouse.dragged = false; mouse.touch = false; });
    canvas.addEventListener('mousemove', e => { if (mouse.down) { mouse.dragDY = mouse.y - mouse.sy; if (Math.abs(mouse.dragDY) > 10) mouse.dragged = true; } });
    window.addEventListener('mouseup', () => { if (mouse.down) { mouse.down = false; mouse.released = true; } });
    canvas.addEventListener('wheel', e => { mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  }
  const api = {
    mouse, bindMouse, poll, pads: 0, twoP: false,
    isDown: a => keysP1(a).some(c => down.has(c)) || padsOf(1).some(i => pads[i].down.has(a)),
    wasPressed: a => keysP1(a).some(c => pressed.has(c)) || padsOf(1).some(i => pads[i].pressed.has(a)),
    p2: { isDown: a => (C2[a] || []).some(c => down.has(c)) || padsOf(2).some(i => pads[i].down.has(a)), wasPressed: a => (C2[a] || []).some(c => pressed.has(c)) || padsOf(2).some(i => pads[i].pressed.has(a)) },
    isKeyPressed: code => pressed.has(code),
    isKeyDown: code => down.has(code),
    padDown: a => Object.keys(pads).some(i => pads[i] && pads[i].down && pads[i].down.has(a)),   // tecla concreta (atajos del modo práctica)
    endFrame: () => { pressed.clear(); mouse.moved = false; mouse.clicked = false; mouse.released = false; mouse.wheel = 0; },
    press, release                                   // expuestos para pruebas automáticas
  };
  return api;
})();
