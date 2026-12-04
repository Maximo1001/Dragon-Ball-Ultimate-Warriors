#!/usr/bin/env python3
"""Parte un fotograma de rayo completo (una sola imagen) en INICIO + CUERPO (columna repetible) + CABEZA para usarlo como rayo de sprites
fuera del 1 VS 1. Uso: beam_split.py set fotograma base  ->  crea base, base+1, base+2 (modo fx, mismo eje vertical)."""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..'); M = pm.load()
st, n, base = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
src = Image.open(f'{ROOT}/assets/sprites/{st}/{n:03d}.png').convert('RGBA'); W, H = src.size; a = np.asarray(src)[:, :, 3]
cols = (a > 40).sum(axis=0); mid = W // 2
# cuerpo: la columna más "estable" en el tercio central
best = min(range(W // 3, 2 * W // 3 - 8), key=lambda x: np.abs(np.diff(np.asarray(src)[:, x:x + 8, :3].astype(int), axis=1)).sum())
parts = [(0, int(W * 0.28)), (best, best + 8), (int(W * 0.72), W)]
e0 = M[st][f'{n:03d}']
for i, (x0, x1) in enumerate(parts):
    im = src.crop((x0, 0, x1, H)); im.save(f'{ROOT}/assets/sprites/{st}/{base + i:03d}.png')
    e = dict(e0); e.update({'w': x1 - x0, 'h': H, 'ax': round((x1 - x0) / 2, 1), 'ay': round(H / 2, 1), 'm': 'fx'}); e.pop('tx', None); e.pop('ty', None); M[st][f'{base + i:03d}'] = e
pm.save(M); print(st, n, '->', base, base + 1, base + 2, parts)
