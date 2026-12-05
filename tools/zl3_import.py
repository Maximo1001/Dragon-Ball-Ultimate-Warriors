"""Importa un luchador de «Z Legends 3» (paquete ZMoves del fangame de javier132006: assets/zl3/m/<id>.js + <id>_N.webp)
como set de sprites del juego y genera sus animaciones.

Uso: python3 tools/zl3_import.py <carpeta zl3/m> <id zl3> <set> <spec.json> [escala]
  spec.json: { "clave": ["Anim_ZL3", "modo", desde, hasta] ... }  (desde/hasta opcionales: trozo de la animación)
    modo: loop (bucle) · once (una vez; el último fotograma se queda lo que dure) · hold (se queda en el último) · first (solo el primero)
          · rev (al revés, una vez) · cat (varias animaciones seguidas: ["A+B+C", "hold"])
Escribe assets/sprites/<set>/NNN.png, sus entradas en spriteManifest.js (escala 3,1 = la de los demás luchadores de este estilo)
y las animaciones en js/data/zl3Anims.js (DB.ZL3_ANIMS[set][clave] = { frames, dur(ms), loop, hit }).
hit = fotograma "de golpe" (el más extendido hacia delante), para los ataques."""
import json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, cid, set_name, spec_path = sys.argv[1:5]; SC = float(sys.argv[5]) if len(sys.argv) > 5 else 3.1   # escala (para igualar la altura de un set nuestro)
s = open(os.path.join(src, cid + '.js')).read(); D, _ = json.JSONDecoder().raw_decode(s[s.index('{'):])
pages = [Image.open(os.path.join(src, f'{cid}_{p}.webp')).convert('RGBA') for p in range(D['p'])]
spec = json.load(open(spec_path))
out = os.path.join(ROOT, 'assets', 'sprites', set_name); os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if f.endswith('.png'): os.remove(os.path.join(out, f))
M = pm.load(); M[set_name] = {}; ids = {}; n = [0]

def frame_id(f):
    key = tuple(f[:7])
    if key in ids: return ids[key]
    n[0] += 1; num = n[0]; im = pages[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); fn = '%03d' % num; im.save(os.path.join(out, fn + '.png'))
    e = {'w': f[3], 'h': f[4], 'ax': float(f[5]), 'ay': float(f[6]), 'm': 'char', 's': SC}
    al = im.getchannel('A').load(); xs = [x for x in range(f[3]) for y in range(f[4]) if al[x, y] > 0]
    if xs:
        tx = max(xs); ys = [y for y in range(f[4]) if al[tx, y] > 0]; e['tx'] = tx; e['ty'] = round(sum(ys) / len(ys), 1)
    M[set_name][fn] = e; ids[key] = num; return num

anims = {}
for key, v in spec.items():
    names, mode = v[0].split('+'), v[1]; a0 = v[2] if len(v) > 2 else None; a1 = v[3] if len(v) > 3 else None
    fr, du = [], []
    for nm in names:
        a = D['a'][nm]; fps = a['fps'] or 12; L = a['f']
        if len(names) == 1 and (a0 is not None or a1 is not None): L = L[a0:a1]
        for f in L: fr.append(f); du.append(round(1000 * (f[7] if len(f) > 7 and f[7] else 1) / fps))
    if mode == 'first': fr, du = fr[:1], [9999]
    if mode == 'rev': fr, du = fr[::-1], du[::-1]
    nums = [frame_id(f) for f in fr]
    hit = max(range(len(fr)), key=lambda i: fr[i][3] - fr[i][5]) if fr else 0   # el más extendido hacia delante (ancho - anclaje)
    if mode in ('hold', 'first', 'cat'): du[-1] = 9999
    anims[key] = {'frames': nums, 'dur': du, 'loop': mode == 'loop', 'hit': min(hit, max(0, len(nums) - 2)) if mode == 'once' else hit}
pm.save(M)
p = os.path.join(ROOT, 'js', 'data', 'zl3Anims.js')
cur = {}
if os.path.exists(p):
    t = open(p).read(); m = re.search(r'DB\.ZL3_ANIMS = (\{.*\});', t, re.S); cur = json.loads(m.group(1)) if m else {}
cur[set_name] = anims
open(p, 'w').write('/* Animaciones de los luchadores importados de «Z Legends 3» (Geneildo Santos) desde el fangame de javier132006.\n   Generado por tools/zl3_import.py: no editar a mano. dur en ms; hit = fotograma de golpe. */\nDB.ZL3_ANIMS = ' + json.dumps(cur, separators=(',', ':')) + ';\n')
print(set_name, n[0], 'fotogramas', len(anims), 'animaciones')
