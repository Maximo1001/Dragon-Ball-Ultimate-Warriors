#!/usr/bin/env python3
"""Importa una carpeta de fotogramas sueltos como un set, CONSERVANDO el número original de cada archivo (Broly_57.png -> 057).
Quita el fondo opaco (relleno desde los bordes con el color de la esquina) y calcula anclajes como el resto del motor.
Uso: import_folder.py <carpeta> <set>"""
import os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..')
def clean(im):
    im = im.convert('RGBA'); a = np.asarray(im).copy()
    if a[0, 0, 3] > 200:   # fondo opaco: se elimina la región conectada al borde con el color de la esquina
        bg = a[0, 0, :3].astype(int); d = np.abs(a[:, :, :3].astype(int) - bg).max(axis=2) <= 10; lab, _ = ndi.label(d)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}; a[np.isin(lab, list(border))] = (0, 0, 0, 0)
    return Image.fromarray(a)
src, name = sys.argv[1], sys.argv[2]; dst = f'{ROOT}/assets/sprites/{name}'; os.makedirs(dst, exist_ok=True)
for f in os.listdir(dst): os.remove(f'{dst}/{f}')
m = pm.load(); m[name] = {}
for f in sorted(os.listdir(src)):
    if not f.lower().endswith(('.png', '.gif', '.jpg')): continue
    g = re.findall(r'(\d+)', f)
    if not g: continue
    n = int(g[-1]); im = clean(Image.open(os.path.join(src, f))); bb = im.getchannel('A').getbbox()
    if not bb: continue
    im = im.crop(bb); w, h = im.size; A = np.asarray(im.getchannel('A')) > 0
    top = A[: max(1, int(h * 0.35))]; xs = np.where(top.any(axis=0))[0]; ax = float(xs.mean()) if len(xs) else w / 2
    tx = int(np.where(A.any(axis=0))[0].max()); ys = np.where(A[:, tx])[0]
    im.save(f'{dst}/{n:03d}.png'); m[name][f'{n:03d}'] = {'w': w, 'h': h, 'ax': round(ax, 1), 'ay': h, 'm': 'char', 'tx': tx, 'ty': round(float(ys.mean()), 1)}
pm.save(m); print(name, len(m[name]), 'fotogramas')
