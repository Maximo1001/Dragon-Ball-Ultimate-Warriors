/* Configuración global y controles. Todo lo "ajustable" vive aquí. */
window.DB = window.DB || {};
DB.Config = {
  VIEW_W: 960, VIEW_H: 540,       // resolución lógica del canvas (VIEW_W crece en pantallas panorámicas: ver Game.resize)
  UI_W: 960, OX: 0,                // UI_W = ancho de diseño de los menús; OX = margen extra a cada lado en pantallas anchas
  SCALE: 3,                        // escalado ENTERO de sprites (pixel art, sin deformar)
  FIXED_DT: 1 / 60,                // paso fijo de lógica (independiente de la tasa de fotogramas)
  HORIZON: 330,                    // línea de horizonte del escenario
  FLOOR_TOP: 390, FLOOR_BOTTOM: 505, // banda jugable (profundidad)
  DEPTH_TOLERANCE: 22,             // diferencia de profundidad máxima para que un golpe conecte
  DEBUG_BOXES: false,              // tecla H: muestra hitboxes y hurtboxes
  CONTROLS: {                      // acción -> teclas (centralizado, modificable)
    // MANO IZQUIERDA: moverse y estados          MANO DERECHA: acciones
    up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
    dash: ['ShiftLeft', 'ShiftRight'], charge: ['KeyQ'], transform: ['KeyE'],
    attack: ['KeyJ'], jump: ['KeyK'], guard: ['KeyL'], heavy: ['KeyH'], grab: ['KeyG'], tag: ['KeyT'], fuse: ['KeyF'],
    skill: ['KeyU'], special: ['KeyI'], special2: ['KeyO'], ultimate: ['Space'],
    // Menús y sistema
    confirm: ['Enter', 'Space', 'KeyJ'], back: ['Escape', 'Backspace'], pause: ['Escape', 'KeyP'], mute: ['KeyM'], fullscreen: ['KeyF'], debug: ['F3']
  },
  // 2 JUGADORES en el mismo teclado: el jugador 2 usa las flechas y el teclado numérico (o, sin numérico, las teclas de al lado de las flechas).
  // Con mandos: si hay dos, uno para cada uno; si hay uno, es del jugador 2 (el 1 juega con el teclado).
  CONTROLS2: {
    up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'],
    attack: ['Numpad1', 'Comma'], jump: ['Numpad2', 'Period'], guard: ['Numpad3', 'Slash'], heavy: ['Numpad4', 'KeyM'], grab: ['Numpad5', 'KeyN'],
    dash: ['Numpad0', 'ShiftRight'], skill: ['Numpad7', 'Semicolon'], special: ['Numpad8', 'Quote'], special2: ['Numpad9', 'Backslash'], ultimate: ['NumpadEnter', 'Enter'],
    charge: ['NumpadAdd', 'BracketRight'], transform: ['NumpadSubtract', 'BracketLeft'], tag: [], fuse: []
  }
};
