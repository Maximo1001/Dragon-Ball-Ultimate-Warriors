import os, re, sys
os.chdir('/home/claude/w/proj/dbgame')
def edit(p, pairs, must=True):
    s = open(p, encoding='utf8').read()
    for old, new in pairs:
        if old not in s:
            if must: raise SystemExit(f'NO ENCONTRADO en {p}: {old[:90]!r}')
            continue
        s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf8').write(s)
# 1) quitar mapas nuevos
for n in ['atenas','bosque','ciudad','nuevayork','piramides','planetabills','planetahelado','planetavegeta','roma']:
    f = f'assets/backgrounds/{n}_bg.jpg'
    if os.path.exists(f): os.remove(f)
p = 'js/data/stages.js'; s = open(p, encoding='utf8').read(); s = s[:s.index("// ---- Mapas nuevos")].rstrip() + "\n\n/** Mapas elegibles (en el orden del selector). */\nDB.StageList = ['kame', 'wasteland', 'namek', 'tournament', 'poder'];\n"
s = s.replace("bg: { img: 'assets/backgrounds/torneo_bg.jpg', split: 0.74, parallax: 0.2 }", "bg: { img: 'assets/backgrounds/torneo_bg.jpg', fit: { k: 1.2, ox: -96, oy: -133, fill: '#9c7a4c' } }")
open(p, 'w', encoding='utf8').write(s)
p = 'js/data/campaigns.js'; s = open(p, encoding='utf8').read()
for o, n in [("'planetahelado'", "'namek'"), ("'nuevayork'", "'tournament'"), ("'bosque'", "'wasteland'"), ("'piramides'", "'wasteland'"), ("'planetavegeta'", "'wasteland'")]: s = s.replace(o, n)
open(p, 'w', encoding='utf8').write(s)
# 2) helper de altura estándar + retratos
edit('js/graphics/Animator.js', [("DB.drawFrame = function", "/** Altura de un fotograma en unidades estándar (x3). */\nDB.Assets.uh = f => f ? f.h * (f.s ? f.s / DB.Config.SCALE : 1) : 50;\nDB.drawFrame = function")])
for p in ['js/ui/Menus.js', 'js/ui/Story.js']:
    s = open(p, encoding='utf8').read(); s = s.replace("((fr0 && fr0.h) || 50)", "DB.Assets.uh(fr0)").replace("((fr && fr.h) || 50)", "DB.Assets.uh(fr)"); open(p, 'w', encoding='utf8').write(s)
# 3) mapa con encuadre (fit)
edit('js/world/Stage.js', [("    ctx.drawImage(im, 0, 0, im.width, im.height, 0, 0, C.VIEW_W, C.VIEW_H);\n    const g = ctx.createLinearGradient(0, C.HORIZON + 20",
  "    if (b.fit) { ctx.fillStyle = b.fit.fill; ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H); ctx.drawImage(im, 0, 0, im.width, im.height, b.fit.ox, b.fit.oy, C.VIEW_W * b.fit.k, C.VIEW_H * b.fit.k); }   // fit: amplía y desplaza el mapa para que su suelo caiga en la zona de combate\n    else ctx.drawImage(im, 0, 0, im.width, im.height, 0, 0, C.VIEW_W, C.VIEW_H);\n    const g = ctx.createLinearGradient(0, C.HORIZON + 20")])
# 4) proyectiles que atraviesan
edit('js/systems/Combat.js', [("      if (t.team === p.team || !t.alive) continue;\n      if (Math.abs(t.y - p.y) > C.DEPTH_TOLERANCE + 6) continue;", "      if (t.team === p.team || !t.alive) continue;\n      if (p.sk.pierce && p.hitIds && p.hitIds.has(t)) continue;   // atraviesa: golpea una vez a cada rival\n      if (Math.abs(t.y - p.y) > C.DEPTH_TOLERANCE + 6) continue;"),
  ("p.damage, r); p.on = false; this.world.effects.shockwave(t.x, t.y - 60, 70, '255,210,90'); if (p.sk.aoe) this.aoe(p.owner, p.x, p.sk.aoe); return;", "p.damage, r); this.world.effects.shockwave(t.x, t.y - 60, 70, '255,210,90'); if (p.sk.pierce) { (p.hitIds || (p.hitIds = new Set())).add(t); continue; } p.on = false; if (p.sk.aoe) this.aoe(p.owner, p.x, p.sk.aoe); return;")])
edit('js/entities/Projectile.js', [("  init(owner, sk) {", "  init(owner, sk) {\n    this.hitIds = null;")])
edit('js/data/skillsExtra.js', [("K.kienzan = Object.assign({}, K.kiBlast, { name: 'KIENZAN',", "K.kienzan = Object.assign({}, K.kiBlast, { name: 'KIENZAN', pierce: true,")])
# 5) teletransporte con estelas de partículas
edit('js/systems/Effects.js', [("this.rings = []; this.pops = [];", "this.rings = []; this.pops = []; this.streaks = [];"),
 ("  update(dt) {\n    this.t += dt;", """  /** Teletransporte: columnas de luz que suben y se desvanecen (color del aura). */
  teleport(x, y, color) { const c = color || '255,255,255'; for (let i = 0; i < 18; i++) this.streaks.push({ x: x + (Math.random() - 0.5) * 70, y: y + 6, h: 60 + Math.random() * 130, w: 2 + Math.random() * 4, life: 0.38 + Math.random() * 0.3, max: 0.6, vy: -120 - Math.random() * 220, c: i % 3 === 0 ? '255,255,255' : c }); this.rings.push({ x, y: y - 30, r: 8, max: 75, life: 0.4, max_life: 0.4, color: c, thick: 3 }); }
  update(dt) {
    this.t += dt; for (let i = this.streaks.length - 1; i >= 0; i--) { const q = this.streaks[i]; q.life -= dt; q.y += q.vy * dt; if (q.life <= 0) this.streaks.splice(i, 1); }"""),
 ("  draw(ctx, camX) {\n", "  draw(ctx, camX) {\n    if (this.streaks.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const q of this.streaks) { const a = Math.max(0, q.life / q.max), g = ctx.createLinearGradient(0, q.y - q.h, 0, q.y); g.addColorStop(0, `rgba(${q.c},0)`); g.addColorStop(1, `rgba(${q.c},${0.9 * a})`); ctx.fillStyle = g; ctx.fillRect(Math.round(q.x - camX), q.y - q.h, q.w, q.h); } ctx.restore(); }\n")])
edit('js/world/World.js', [("    this.effects.shockwave(owner.x, owner.y - 40, 60, '255,255,255');\n    if (sk.move === 'front')", "    const tc = (owner.form.aura && owner.form.aura.color) || '255,255,255'; this.effects.teleport(owner.x, owner.y, tc);\n    if (sk.move === 'front')"),
 ("    this.constrain(owner); this.effects.shockwave(owner.x, owner.y - 40, 60, '255,255,255');", "    this.constrain(owner); this.effects.teleport(owner.x, owner.y, tc);"),
 ("e.encounter = enc || null; this.fighters.push(e); return e; }", "e.encounter = enc || null; const ci = e.character.intro; if (ci && e.character.forms[ci.to]) e.setForm(ci.to);   // quien tiene animación inicial sale ya transformado\n    this.fighters.push(e); return e; }")])
edit('js/entities/Fighter.js', [("alpha = t < 0.22 ? Math.max(0.05, 1 - t / 0.22) : Math.min(1, 0.05 + (t - 0.22) / 0.2); }", "alpha = t < 0.12 ? 1 - t / 0.12 : t < 0.22 ? 0 : Math.min(1, (t - 0.22) / 0.16); }")])
# 6) personajes: God sin doble Goku, Black Freezer más fuerte y su caminar
edit('js/data/characters.js', [
 ("transform: A([3, 4, 5, 8, 9, 10, 11, 138, 139, 14], { set: 'goku_god', dur: [200, 200, 200, 220, 220, 260, 260, 300, 300, 450] })", "transform: A([3, 4, 5, 8, 9, 10, 11, 139, 14], { set: 'goku_god', dur: [200, 200, 200, 220, 220, 260, 260, 400, 450] })"),
 ("walk: A([12, 13], { fps: 5, loop: true }), dash: hold([17])", "walk: A([10, 11, 12, 13], { fps: 7, loop: true }), dash: hold([17])"),
 ("stats: { maxHp: 245, maxKi: 135, speed: 245, strength: 1.3, defense: 1.2, kiRegen: 1.6, hurtW: 42, hurtH: 148 }, jump: 640, dash: DASH,\n      attacks: mk([[12, 90, 90, 0.25], [14, 92, 105, 0.28], [26, 118, 420, 0.58, true]]),\n      airAttack: { damage: 16, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },\n      runAttack: { anim: 'runAttack', speed: 540, duration: 0.36, rehit: 9, damage: 17,",
  "stats: { maxHp: 300, maxKi: 150, speed: 255, strength: 1.5, defense: 1.4, kiRegen: 1.8, hurtW: 42, hurtH: 148 }, jump: 640, dash: DASH,   // en el lore es de los más poderosos\n      attacks: mk([[14, 92, 95, 0.25], [17, 95, 112, 0.28], [30, 122, 440, 0.58, true]]),\n      airAttack: { damage: 18, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },\n      runAttack: { anim: 'runAttack', speed: 540, duration: 0.36, rehit: 9, damage: 19,")])
# 7) nitidez, pantalla completa
edit('js/core/Game.js', [("    const ctx = this.ctx, C = DB.Config; ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, C.VIEW_W, C.VIEW_H);", """    const ctx = this.ctx, C = DB.Config;
    // resolución interna adaptada a la pantalla real: se dibuja en coordenadas lógicas pero a más píxeles (nítido en monitores grandes y móviles)
    const cw = this.canvas.clientWidth || C.VIEW_W, Q = Math.max(1, Math.min(3, Math.round(cw * (window.devicePixelRatio || 1) / C.VIEW_W * 2) / 2));
    if (this.canvas.width !== Math.round(C.VIEW_W * Q) || this.canvas.height !== Math.round(C.VIEW_H * Q)) { this.canvas.width = Math.round(C.VIEW_W * Q); this.canvas.height = Math.round(C.VIEW_H * Q); }
    ctx.setTransform(Q, 0, 0, Q, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, C.VIEW_W, C.VIEW_H);"""),
 ("  update(dt) {", "  /** Pantalla completa (tecla F o botón del menú). */\n  toggleFullscreen() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* no permitido en este contexto */ } },\n  update(dt) {\n    if (DB.Input.wasPressed('fullscreen')) this.toggleFullscreen();")])
edit('js/core/Config.js', [("mute: ['KeyM'],", "mute: ['KeyM'], fullscreen: ['KeyF'],")])
print('reaplicado OK')
