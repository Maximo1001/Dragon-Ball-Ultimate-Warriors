#!/usr/bin/env python3
"""Iguala la ALTURA DE PIE de cada set de sprites (cada hoja viene de un artista distinto y a un tamaño distinto).
Para cada set: escala de dibujo 's' de todos sus fotogramas = altura_objetivo_en_pantalla / altura_del_fotograma_de_referencia (quieto).
Así un personaje mide lo mismo en todas sus formas y entre personajes se respetan las proporciones (Krillin bajo, Broly enorme...).
También limpia el ruido de compresión de las hojas JPG (--posterize)."""
import os, sys, json
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..')
# set: (fotograma de referencia quieto, altura objetivo en píxeles de pantalla lógica)
T = {
  'goku_base': (12, 150), 'goku_ssj1': (2, 150), 'goku_kaioken': (9, 150), 'goku_god': (14, 152), 'goku_blue': (43, 152), 'goku_ui': (8, 152),
  'vegeta': (9, 147), 'vegeta_blue': (12, 147), 'ue': (24, 147),
  'gblack': (31, 150), 'gblack_ssj': (6, 150), 'gblack_rose': (6, 150),
  'kidbuu': (8, 128), 'bills': (3, 150), 'turles': (1, 148), 'hit': (3, 162), 'kefla': (29, 148), 'buu_zam': (14, 172), 'beast': (21, 156),
  'gogeta': (115, 156), 'krillin': (1, 124), 'moro': (2, 168), 'bfreezer': (8, 140),
  'broly': (4, 178), 'broly_lssj': (9, 196), 'raditz': (3, 156), 'piccolo': (3, 160), 'bardock': (3, 150), 'bardock_ssj': (9, 150),
  'goku_ssj3': (1, 152), 'vegeta_god': (2, 146), 'broly_god': (14, 196), 'gblack_rui': (125, 150), 'piccolo_orange': (41, 150), 'cell1': (1, 160), 'cell2': (1, 166), 'cell3': (1, 160), 'a16': (1, 174), 'a17': (1, 148), 'a18': (1, 138),
  'vegito': (20, 154), 'vegito_ssj': (1, 154), 'vegito_ssj2': (10, 154), 'vegito_blue': (28, 154), 'vegito_ue': (7, 154), 'goku_ue': (22, 152), 'vblue_a': (13, 147), 'omega_sh': (16, 190), 'gssj4_d': (75, 152), 'vssj3_d': (22, 150), 'broly_ssj3': (24, 200),
}
POSTER = {}
# fotogramas de efecto muy grandes (nubes de transformación): factor extra sobre la escala del set
OVR = {'goku_ue': {6: 0.7, 7: 0.7, 8: 0.5, 9: 0.5, 10: 0.5, 11: 0.5, 12: 0.7, 13: 0.7}, 'bardock_ssj': {1: 0.6, 2: 0.6}, 'vegeta_god': {53: 0.4, 54: 0.4}}
def posterize(path, n):
    im = Image.open(path).convert('RGBA'); a = im.getchannel('A')
    q = im.convert('RGB').quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA'); q.putalpha(a.point(lambda v: 255 if v > 100 else 0)); q.save(path)
m = pm.load()
for st, (ref, tgt) in T.items():
    if st not in m: print('falta set', st); continue
    r = m[st].get(str(ref).zfill(3)); s = round(tgt / r['h'], 3)
    for k, e in m[st].items():
        e['s'] = round(s * OVR.get(st, {}).get(int(k), 1), 3) if k.isdigit() else s
        if st in POSTER and not e.get('_post'): posterize(f'{ROOT}/assets/sprites/{st}/{k}.png', POSTER[st]); e['_post'] = 1
    print(st, 'escala', s)
pm.save(m)
