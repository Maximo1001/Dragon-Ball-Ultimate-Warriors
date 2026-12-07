"""Añade animaciones de «Z Legends 3» a un set YA importado, sin borrar lo que tiene (continúa la numeración de fotogramas).
Uso: python3 tools/zl3_add.py <carpeta zl3/m> <id zl3> <set> '<json {clave: [Anim, modo, desde, hasta]}>'
La escala se toma del fotograma 001 del set (la misma con la que se importó)."""
import json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, cid, set_name, spec = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])
s = open(os.path.join(src, cid + '.js')).read(); D, _ = json.JSONDecoder().raw_decode(s[s.index('{'):])
pages = [Image.open(os.path.join(src, f'{cid}_{p}.webp')).convert('RGBA') for p in range(D['p'])]
M = pm.load(); S = M[set_name]; SC = S['001']['s']; n = [max(int(k) for k in S)]; out = os.path.join(ROOT, 'assets', 'sprites', set_name)
p = os.path.join(ROOT, 'js', 'data', 'zl3Anims.js'); t = open(p).read(); cur = json.loads(re.search(r'DB\.ZL3_ANIMS = (\{.*\});', t, re.S).group(1))
def fid(f):
    n[0] += 1; im = pages[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); fn = '%03d' % n[0]; im.save(os.path.join(out, fn + '.png'))
    S[fn] = {'w': f[3], 'h': f[4], 'ax': float(f[5]), 'ay': float(f[6]), 'm': 'char', 's': SC}; return n[0]
added = []
for key, v in spec.items():
    names = [x for x in v[0].split('|') if x in D['a']]
    if not names: continue
    a = D['a'][names[0]]; fps = a['fps'] or 12; L = a['f'][v[2] if len(v) > 2 else None: v[3] if len(v) > 3 else None]
    if not L: continue
    nums = [fid(f) for f in L]; du = [round(1000 * (f[7] if len(f) > 7 and f[7] else 1) / fps) for f in L]
    if v[1] in ('hold', 'first'): du[-1] = 9999
    cur[set_name][key] = {'frames': nums, 'dur': du, 'loop': v[1] == 'loop', 'hit': 0}; added.append(key)
pm.save(M)
open(p, 'w').write(t[:t.index('DB.ZL3_ANIMS = ')] + 'DB.ZL3_ANIMS = ' + json.dumps(cur, separators=(',', ':')) + ';\n')
print(set_name, 'añadidas:', added)
