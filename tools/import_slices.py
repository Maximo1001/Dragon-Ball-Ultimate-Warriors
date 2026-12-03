#!/usr/bin/env python3
"""Importa un set de fotogramas ya troceados (carpeta con NNN.png, ver tools/export_sheet.py) al manifiesto SIN tocar los demás sets.
  python3 tools/import_slices.py <carpeta_slices> <nombre_set> --aura 91,92 --fx 24,25 [--beam 137:901:100 ...]
 Anclajes idénticos a process_sprites.py: 'char' (pies abajo, cabeza centrada), 'aura' (centro-abajo), 'fx' (centro).
 --beam frame:clave_base:ancho_extremo  parte un haz 'mancuerna' en inicio(clave_base) / cuerpo(+1) / cabeza(+2)."""
import sys, os, shutil, argparse
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..')
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('name'); ap.add_argument('--aura', default=''); ap.add_argument('--fx', default=''); ap.add_argument('--beam', action='append', default=[]); ap.add_argument('--draw1', action='store_true'); ap.add_argument('--beamx', action='append', default=[]); ap.add_argument('--scale', type=float, default=1.0); ap.add_argument('--fxscale', type=float, default=None); ap.add_argument('--s', action='append', default=[])   # --s frame:escala (anula la escala de un fotograma)
a = ap.parse_args(); over = {int(x.split(':')[0]): float(x.split(':')[1]) for x in a.s}; aura = {int(x) for x in a.aura.split(',') if x}; fx = {int(x) for x in a.fx.split(',') if x}
dst = os.path.join(ROOT, 'assets', 'sprites', a.name); shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst)
m = pm.load(); m[a.name] = {}
for f in sorted(os.listdir(a.src)):
    if not f.endswith('.png'): continue
    n = int(f[:3]); im = Image.open(os.path.join(a.src, f)).convert('RGBA')
    k = over.get(n, (a.fxscale if (a.fxscale is not None and n in fx) else a.scale))   # sprites de alta resolución: se reducen para igualar el tamaño del resto del juego
    if k != 1.0: im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    w, h = im.size
    if n in fx: mode, ax, ay = 'fx', w / 2, h / 2
    elif n in aura: mode, ax, ay = 'aura', w / 2, h
    else:
        mode, ay = 'char', h; top = im.crop((0, 0, w, max(1, int(h * 0.35)))).getchannel('A'); tp = top.load()
        xs = [x for y in range(top.size[1]) for x in range(w) if tp[x, y] > 0]; ax = sum(xs) / len(xs) if xs else w / 2
    e = {'w': w, 'h': h, 'ax': round(ax, 1), 'ay': round(ay, 1), 'm': mode}
    if a.draw1: e['s'] = 1   # alta resolución: se dibuja a 1x (no x3)
    if mode != 'fx':
        al = im.getchannel('A').load(); tx = max(x for x in range(w) for y in range(h) if al[x, y] > 0); ys = [y for y in range(h) if al[tx, y] > 0]; e['tx'] = tx; e['ty'] = round(sum(ys) / len(ys), 1)
    im.save(os.path.join(dst, f'{n:03d}.png')); m[a.name][f'{n:03d}'] = e
for spec in a.beam:
    fr, base, ends = spec.split(':'); fr = int(fr); base = int(base); ends = int(ends); im = Image.open(os.path.join(dst, f'{fr:03d}.png')).convert('RGBA'); w, h = im.size; mid = w // 2
    for key, box in ((base, (0, 0, ends, h)), (base + 1, (mid - 8, 0, mid + 8, h)), (base + 2, (w - ends, 0, w, h))):
        p = im.crop(box); p.save(os.path.join(dst, f'{key}.png')); m[a.name][str(key)] = {'w': p.size[0], 'h': p.size[1], 'ax': p.size[0] / 2, 'ay': p.size[1] / 2, 'm': 'fx'}
for spec in a.beamx:   # --beamx frame:clave:x0:ancho_inicio:ancho_cabeza  -> recorta al personaje (x < x0) y parte el haz en inicio / cuerpo / cabeza
    fr, base, x0, sw, hw = spec.split(':'); fr = int(fr); base = int(base); x0 = int(x0); sw = int(sw); hw = int(hw)
    im = Image.open(os.path.join(dst, f'{fr:03d}.png')).convert('RGBA'); w, h = im.size; body = im.crop((x0, 0, w, h)); bw = body.size[0]
    mid = max(sw, (bw - hw + sw) // 2); tile = body.crop((mid - 6, 0, mid + 6, h)); tb = tile.getchannel('A').getbbox(); tc = (tb[1] + tb[3]) / 2 if tb else h / 2   # eje del haz = centro del cuerpo (tubo)
    for key, box in ((base, (0, 0, sw, h)), (base + 1, (mid - 6, 0, mid + 6, h)), (base + 2, (bw - hw, 0, bw, h))):   # las 3 piezas conservan la altura completa: quedan alineadas sobre el eje del tubo
        p = body.crop(box); p.save(os.path.join(dst, f'{key}.png')); m[a.name][str(key)] = {'w': p.size[0], 'h': p.size[1], 'ax': p.size[0] / 2, 'ay': round(tc, 1), 'm': 'fx', **({'s': 1} if a.draw1 else {})}
pm.save(m); print(a.name, len(m[a.name]), 'fotogramas')
