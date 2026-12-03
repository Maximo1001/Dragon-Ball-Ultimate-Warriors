#!/usr/bin/env python3
"""Utilidades para modificar js/data/spriteManifest.js SIN regenerar todos los sets (los originales ya no están en el proyecto).
  - set_aura(set, [frames]): ancla centro-abajo (para fotogramas de 2 personajes o con aura)
  - merge_set(name, entries): añade/reemplaza un set completo
Uso desde otros scripts:  from patch_manifest import load, save"""
import json, re, os
PATH = os.path.join(os.path.dirname(__file__), '..', 'js', 'data', 'spriteManifest.js')
def load():
    s = open(PATH, encoding='utf8').read(); i = s.index('DB.SPRITE_MANIFEST = ') + len('DB.SPRITE_MANIFEST = ')
    return json.loads(s[i:].rstrip().rstrip(';'))
def save(m):
    open(PATH, 'w', encoding='utf8').write('/* GENERADO por tools/process_sprites.py y tools/patch_manifest.py - no editar a mano */\nwindow.DB = window.DB || {};\nDB.SPRITE_MANIFEST = ' + json.dumps(m, separators=(',', ':')) + ';\n')
def set_aura(m, name, frames):
    for f in frames:
        e = m[name].get('%03d' % f)
        if e: e['m'] = 'aura'; e['ax'] = round(e['w'] / 2, 1); e['ay'] = e['h']
if __name__ == '__main__':
    m = load()
    set_aura(m, 'gblack', [66, 68, 69]); set_aura(m, 'gblack_ssj', [160, 161, 164, 165])
    save(m); print('ok')
