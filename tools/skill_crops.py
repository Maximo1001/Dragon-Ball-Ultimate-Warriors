#!/usr/bin/env python3
"""Recortes de piezas de técnicas que venían mal cortadas en las hojas (rayos con el personaje dentro, cuerpos con arcos repetidos...).
Crea fotogramas nuevos (96x) en el mismo set, con ancla de efecto. Se puede volver a ejecutar sin problema."""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..'); M = pm.load()
def P(st, n): return f'{ROOT}/assets/sprites/{st}/{n:03d}.png'
def save(st, n, im, like):
    im.save(P(st, n)); e = dict(M[st][f'{like:03d}']); w, h = im.size
    # el eje vertical del haz se conserva (ay del original) para que las piezas sigan alineadas
    e.update({'w': w, 'h': h, 'ax': round(w / 2, 1), 'm': 'fx'}); e.pop('anch', None); M[st][f'{n:03d}'] = e
def quiet_tile(src, w=12):
    """Columna del cuerpo del haz con menos 'ruido' (rayos amarillos, arcos): la que más se parece a sus vecinas."""
    a = np.asarray(src.convert('RGBA')).astype(int); H, W = a.shape[:2]; best = None
    for x in range(W // 4, W - W // 4 - w):
        blk = a[:, x:x + w]; yel = ((blk[:, :, 0] > 200) & (blk[:, :, 1] > 180) & (blk[:, :, 2] < 120) & (blk[:, :, 3] > 0)).sum()
        var = np.abs(np.diff(blk[:, :, :3], axis=1)).sum() / 1000
        sc = yel * 10 + var
        if best is None or sc < best[0]: best = (sc, x)
    return src.crop((best[1], 0, best[1] + w, H))
# Vegetto SSJ: el haz traía arcos amarillos del aura dentro del cuerpo -> inicio sin arcos, cuerpo limpio y cabeza
s901 = Image.open(P('vegito_ssj', 901)).convert('RGBA'); s903 = Image.open(P('vegito_ssj', 903)).convert('RGBA')
save('vegito_ssj', 961, s901.crop((0, 0, 140, s901.height)), 901); save('vegito_ssj', 962, quiet_tile(s901.crop((0, 0, 145, s901.height))), 902)
save('vegito_ssj', 963, s903.crop((55, 0, s903.width, s903.height)), 903)
# Vegetto Ultra Ego: cuerpo del Kamehameha Final Ego sin los rayos amarillos repetidos
full = Image.open('/home/claude/w/slice/vue/100.png').convert('RGBA') if os.path.exists('/home/claude/w/slice/vue/100.png') else None
s904 = Image.open(P('vegito_ue', 904)).convert('RGBA'); save('vegito_ue', 965, s904.crop((s904.width - 16, 0, s904.width, s904.height)), 905)   # cuerpo = borde derecho del inicio (mismo tubo, sin rayos)
# Moro: la onda arcana empezaba con una columna blanca enorme
m901 = Image.open(P('moro', 901)).convert('RGBA'); save('moro', 961, m901.crop((46, 0, m901.width, m901.height)), 901)
pm.save(M); print('ok')
