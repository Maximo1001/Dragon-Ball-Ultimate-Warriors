// Vuelca personajes/formas/animaciones y el manifiesto a JSON (para la herramienta de revisión en Python)
global.window = global; global.DB = {}; const fs = require('fs'), R = process.argv[2];
for (const f of ['js/core/Config.js', 'js/data/characters.js', 'js/data/skills.js', 'js/data/skillsExtra.js', 'js/data/spriteManifest.js']) (0, eval)(fs.readFileSync(R + '/' + f, 'utf8'));
const out = { chars: {}, manifest: DB.SPRITE_MANIFEST, skills: {} };
for (const id of Object.keys(DB.Characters)) { const c = DB.Characters[id]; out.chars[id] = { name: c.name, forms: {} };
  for (const fid in c.forms) { const f = c.forms[fid]; out.chars[id].forms[fid] = { set: f.spriteSet, anims: f.anims, skills: f.skills || c.skills }; } }
for (const k in DB.Skills) { const s = DB.Skills[k]; out.skills[k] = { type: s.type, name: s.name, sprite: s.sprite || null, scale: s.scale || null, orb: !!s.orb }; }
fs.writeFileSync(process.argv[3], JSON.stringify(out));
