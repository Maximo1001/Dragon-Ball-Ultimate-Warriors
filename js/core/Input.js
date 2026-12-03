/* Entrada de usuario. isDown = mantenida, wasPressed = pulsada desde la última actualización lógica. */
DB.Input = (function () {
  const C = DB.Config.CONTROLS, down = new Set(), pressed = new Set();
  const known = new Set([].concat(...Object.values(C)));
  function press(code) { if (DB.Audio) DB.Audio.init(); if (!down.has(code)) pressed.add(code); down.add(code); }
  function release(code) { down.delete(code); }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', e => { if (known.has(e.code)) e.preventDefault(); if (!e.repeat) press(e.code); });
    window.addEventListener('keyup', e => release(e.code));
    window.addEventListener('blur', () => down.clear());
  }
  const mouse = { x: -1, y: -1, moved: false, clicked: false };
  function bindMouse(canvas) {
    const pos = e => { const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * DB.Config.VIEW_W / r.width - DB.Config.OX; mouse.y = (e.clientY - r.top) * DB.Config.VIEW_H / r.height; };
    canvas.addEventListener('mousemove', e => { pos(e); mouse.moved = true; });
    canvas.addEventListener('mousedown', e => { pos(e); mouse.clicked = true; });
  }
  return {
    mouse, bindMouse,
    isDown: a => C[a].some(c => down.has(c)),
    wasPressed: a => C[a].some(c => pressed.has(c)),
    isKeyPressed: code => pressed.has(code),   // tecla concreta (atajos del modo práctica)
    endFrame: () => { pressed.clear(); mouse.moved = false; mouse.clicked = false; },
    press, release                                   // expuestos para pruebas automáticas
  };
})();
