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
  const mouse = { x: -1, y: -1, moved: false, clicked: false, down: false, sy: 0, dragDY: 0, dragged: false, released: false, wheel: 0, touch: false };   // down/dragDY/dragged/released: arrastrar para desplazar listas (móvil); wheel: rueda
  function bindMouse(canvas) {
    const pos = e => { const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * DB.Config.VIEW_W / r.width - DB.Config.OX; mouse.y = (e.clientY - r.top) * DB.Config.VIEW_H / r.height; };
    canvas.addEventListener('mousemove', e => { pos(e); mouse.moved = true; });
    canvas.addEventListener('mousedown', e => { pos(e); mouse.clicked = true; mouse.down = true; mouse.sy = mouse.y; mouse.dragDY = 0; mouse.dragged = false; mouse.touch = false; });
    canvas.addEventListener('mousemove', e => { if (mouse.down) { mouse.dragDY = mouse.y - mouse.sy; if (Math.abs(mouse.dragDY) > 10) mouse.dragged = true; } });
    window.addEventListener('mouseup', () => { if (mouse.down) { mouse.down = false; mouse.released = true; } });
    canvas.addEventListener('wheel', e => { mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  }
  return {
    mouse, bindMouse,
    isDown: a => C[a].some(c => down.has(c)),
    wasPressed: a => C[a].some(c => pressed.has(c)),
    isKeyPressed: code => pressed.has(code),   // tecla concreta (atajos del modo práctica)
    endFrame: () => { pressed.clear(); mouse.moved = false; mouse.clicked = false; mouse.released = false; mouse.wheel = 0; },
    press, release                                   // expuestos para pruebas automáticas
  };
})();
