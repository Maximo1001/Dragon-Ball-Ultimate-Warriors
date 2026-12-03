/* Punto de entrada. El canvas debe tener el foco para recibir el teclado (importante dentro de una vista previa/iframe). */
window.addEventListener('load', () => {
  const canvas = document.getElementById('game'); canvas.setAttribute('tabindex', '0'); canvas.focus();
  canvas.addEventListener('pointerdown', () => { canvas.focus(); window.focus(); DB.Audio.init(); });
  DB.Touch.init(canvas); DB.Game.init(canvas);
});
