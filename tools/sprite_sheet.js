/* Hoja de verificación: dibuja, para cada personaje y forma, el fotograma de cada animación con el ANCLAJE REAL del motor (línea verde = suelo).
   Uso: node tools/sprite_sheet.js [carpeta_salida] */
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
const { createCanvas, Image } = require(process.env.NODE_CANVAS || 'canvas');
global.window = global; global.Image = Image; global.performance = { now: () => 0 }; window.addEventListener = () => {}; global.requestAnimationFrame = () => {}; global.localStorage = undefined;
global.document = { createElement: () => createCanvas(10, 10) }; process.chdir(root);
const html = fs.readFileSync('index.html', 'utf8'); for (const s of [...html.matchAll(/src="([^"]+\.js)"/g)].map(m => m[1]).filter(s => !s.endsWith('main.js'))) (0, eval)(fs.readFileSync(s, 'utf8'));
const out = process.argv[2] || '/home/claude/sheets'; fs.mkdirSync(out, { recursive: true });
(async () => {
  await DB.Assets.load(DB.SPRITE_MANIFEST);
  const ORDER = ['idle', 'walk', 'dash', 'jump', 'fall', 'jumpAttack', 'runAttack', 'attack1', 'attack2', 'attack3', 'attack4', 'hurt', 'down', 'guard', 'charge', 'blast'];
  for (const id of DB.PLAYABLE) for (const fid of Object.keys(DB.Characters[id].forms)) {
    const f = DB.Characters[id].forms[fid], names = ORDER.filter(n => f.anims[n]), cw = 118, ch = 190, cols = 8, rows = Math.ceil(names.length / cols);
    const cv = createCanvas(cols * cw, rows * ch), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#6f8fb8'; ctx.fillRect(0, 0, cv.width, cv.height);
    names.forEach((n, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, d = f.anims[n], fr = d.frames[Math.min(d.frames.length - 1, n.startsWith('attack') || n === 'hurt' ? 1 : 0)];
      ctx.strokeStyle = '#0f0'; ctx.beginPath(); ctx.moveTo(x, y + ch - 24); ctx.lineTo(x + cw, y + ch - 24); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw, ch); ctx.clip(); DB.drawFrame(ctx, d.set || f.spriteSet, fr, x + cw / 2, y + ch - 24, 1, { scale: 2 }); ctx.restore();
      ctx.fillStyle = '#ff0'; ctx.font = 'bold 12px Arial'; ctx.fillText(`${n} [${fr}]`, x + 4, y + 14); });
    fs.writeFileSync(`${out}/${id}_${fid}.png`, cv.toBuffer('image/png'));
  }
  console.log('hojas generadas en', out);
})();
