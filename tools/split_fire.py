#!/usr/bin/env python3
"""Separa un fotograma compuesto 'personaje + rayo' (p. ej. Goku disparando el Kamehameha) en:
   - una POSE de disparo (el personaje solo, recortado a la izquierda de x0) -> se guarda como fotograma 'pose'
   - 3 piezas de RAYO (inicio / tubo repetible / cabeza) detectadas midiendo el grosor columna a columna
Así el rayo nace exactamente de las manos de la pose y conserva la proporción de la hoja.
Uso: split_fire.py set fotograma x0 pose base [--preview salida.png]"""
import os, sys, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..')
def split(m, st, fr, x0, pose, base):
    src = f'{ROOT}/assets/sprites/{st}/{fr:03d}.png'; im = Image.open(src).convert('RGBA'); w, h = im.size; s = m[st][f'{fr:03d}'].get('s')
    # ---- pose
    if pose:
        pc = im.crop((0, 0, x0, h)); bb = pc.getchannel('A').getbbox(); pc = pc.crop(bb); pw, ph = pc.size
        top = np.asarray(pc.getchannel('A'))[: max(1, int(ph * 0.35))] > 0; xs = np.where(top.any(axis=0))[0]; ax = float(xs.mean()) if len(xs) else pw / 2
        A = np.asarray(pc.getchannel('A')) > 0; tx = int(np.where(A.any(axis=0))[0].max()); ys = np.where(A[:, tx])[0]
        pc.save(f'{ROOT}/assets/sprites/{st}/{pose:03d}.png'); m[st][f'{pose:03d}'] = {'w': pw, 'h': ph, 'ax': round(ax, 1), 'ay': ph, 'm': 'char', 'tx': tx, 'ty': round(float(ys.mean()), 1), **({'s': s} if s else {})}
        oy = bb[1]
    # ---- rayo
    body = im.crop((x0, 0, w, h)); bw = bw0 = body.size[0]; A = np.asarray(body.getchannel('A')) > 40; hc = A.sum(axis=0)
    T = float(np.median(hc[int(bw * 0.3):int(bw * 0.7)])) or 1.0; lim = max(T * 1.3, T + 4); mid = bw // 2; L = mid
    while L > 0 and hc[L - 1] <= lim: L -= 1
    R = mid
    while R < bw - 1 and hc[R + 1] <= lim: R += 1
    if R - L < 24 or R - L > 0.85 * bw: L, R = int(bw * 0.3), int(bw * 0.62)
    if L < 20: L = min(44, max(L, int(bw * 0.12)))
    if bw - R < 20: R = bw - min(70, max(20, int(bw * 0.25)))
    cx = (L + R) // 2; col = A[:, cx]; ys = np.where(col)[0]; tc = (ys.min() + ys.max()) / 2 if len(ys) else h / 2
    for key, box in ((base, (0, 0, L, h)), (base + 1, (cx - 6, 0, cx + 6, h)), (base + 2, (R, 0, bw, h))):
        p = body.crop(box); p.save(f'{ROOT}/assets/sprites/{st}/{key}.png'); m[st][str(key)] = {'w': p.size[0], 'h': p.size[1], 'ax': p.size[0] / 2, 'ay': round(float(tc), 1), 'm': 'fx', **({'s': s} if s else {})}
    return dict(frame=fr, x0=x0, inicio=L, tubo=R - L, grosor=T, cabeza=bw - R)
def preview(m, jobs, out):
    rows = []
    for st, fr, x0, pose, base in jobs:
        P = lambda k: Image.open(f'{ROOT}/assets/sprites/{st}/{k}.png').convert('RGBA')
        a, t, hd = P(base), P(base + 1), P(base + 2); L = 600; c = Image.new('RGBA', (L + 200, max(a.height, hd.height, 80) + 10), (40, 50, 80, 255))
        cy = c.height // 2; x = 0
        if pose:
            pp = P(f'{pose:03d}'); c.paste(pp, (0, cy - pp.height // 2), pp); x = pp.width
        ay = m[st][str(base)]['ay']; c.paste(a, (x, int(cy - ay)), a); x += a.width
        while x < L: c.paste(t, (x, int(cy - ay)), t); x += t.width
        c.paste(hd, (x, int(cy - ay)), hd); rows.append(c)
    H = sum(r.height for r in rows); S = Image.new('RGBA', (max(r.width for r in rows), H)); y = 0
    for r in rows: S.paste(r, (0, y)); y += r.height
    S.save(out)
if __name__ == '__main__':
    m = pm.load(); jobs = json.loads(sys.argv[1]); res = [split(m, *j) for j in jobs]; pm.save(m)
    for r in res: print(r)
    if len(sys.argv) > 2: preview(m, jobs, sys.argv[2])
