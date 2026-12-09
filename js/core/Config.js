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
  }
};
