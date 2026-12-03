#!/usr/bin/env python3
"""Corrige el ANCLAJE de los fotogramas en los que el personaje va acompañado de efectos (aura, cargas de Ki, transformaciones, estelas...).
Problema: en esos fotogramas el ancla se calculaba sobre la imagen entera (centro del aura, borde inferior del suelo brillante...),
así que al cargar Ki o transformarse el personaje "saltaba" de sitio, como si se teletransportara.
Solución: se busca al propio personaje dentro del fotograma (comparación de plantillas con OpenCV contra sus fotogramas limpios
del mismo set) y el ancla se coloca en SUS pies y SU cabeza.
Uso: python3 tools/fix_anchors.py [set ...]   (sin argumentos: todos los sets usados por animaciones de personajes)"""
import os, sys, json, subprocess
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__)); import patch_manifest as pm
ROOT = os.path.join(os.path.dirname(__file__), '..')
NODE = r"""global.window=global;global.DB={};const fs=require('fs'),R=process.argv[1];
for(const f of ['js/core/Config.js','js/data/characters.js','js/data/skills.js','js/data/skillsExtra.js']) (0,eval)(fs.readFileSync(R+'/'+f,'utf8'));
const out={};for(const id in DB.Characters){const c=DB.Characters[id];for(const fid in c.forms){const f=c.forms[fid];for(const k in f.anims){const a=f.anims[k];if(!a||!a.frames)continue;const st=a.set||f.spriteSet;(out[st]=out[st]||{anims:{},idle:null});out[st].anims[k]=(out[st].anims[k]||[]).concat(a.frames);if(k==='idle'&&!a.set&&!out[st].idle)out[st].idle=a.frames[0];}}}
console.log(JSON.stringify(out));"""
uses = json.loads(subprocess.check_output(['node', '-e', NODE, ROOT]).decode())
M = pm.load(); only = set(sys.argv[1:])
def load(st, k):
    im = cv2.imread(f'{ROOT}/assets/sprites/{st}/{k}.png', cv2.IMREAD_UNCHANGED)
    if im is None: return None
    if im.ndim == 2 or im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA) if im.ndim == 3 else cv2.cvtColor(im, cv2.COLOR_GRAY2BGRA)
    return im
fixed = 0
for st, u in uses.items():
    if only and st not in only: continue
    man = M.get(st); idle = u.get('idle')
    if not man or idle is None: continue
    ref = man.get(str(idle).zfill(3))
    if not ref: continue
    rw, rh = ref['w'], ref['h']
    used = sorted({n for fr in u['anims'].values() for n in fr})
    # plantillas: fotogramas "limpios" del personaje (tamaño parecido al de reposo, modo char)
    cands = [k for k, e in man.items() if k.isdigit() and e.get('m') == 'char' and e['w'] <= rw * 1.45 and 0.8 * rh <= e['h'] <= 1.2 * rh]
    tpls = {k: load(st, k) for k in cands}
    for n in used:
        k = str(n).zfill(3); e = man.get(k)
        if not e or e.get('m') == 'fx': continue
        big = e.get('m') == 'aura' or e['w'] > rw * 1.4 or e['h'] > rh * 1.25
        if not big or k in cands: continue
        img = load(st, k)
        if img is None: continue
        H, W = img.shape[:2]; tgt = img[:, :, :3].astype(np.float32).copy(); tgt[img[:, :, 3] < 128] = (255, 0, 255)   # zonas vacías: color imposible
        best = None
        for ck, t in tpls.items():
            if t is None: continue
            h, w = t.shape[:2]
            if h > H or w > W: continue
            mask = (t[:, :, 3] >= 128).astype(np.float32); cnt = mask.sum()
            if cnt < 40: continue
            m3 = cv2.merge([mask, mask, mask]); res = cv2.matchTemplate(tgt, t[:, :, :3].astype(np.float32), cv2.TM_SQDIFF, mask=m3)
            _, _, mn, _ = cv2.minMaxLoc(res); y, x = mn[1], mn[0]; sc = float(res[y, x]) / (cnt * 3)
            if best is None or sc < best[0]: best = (sc, x, y, ck)
        if not best: continue
        sc, x, y, ck = best; c = man[ck]
        if sc > 2500:   # demasiado distinto (el personaje está tapado o en otra pose): se deja como estaba
            print(f'  {st}/{k}: sin coincidencia fiable ({sc:.0f})'); continue
        e['ax'] = round(x + c['ax'], 1); e['ay'] = round(y + c['ay'], 1); e['anch'] = ck; fixed += 1
pm.save(M); print('anclajes corregidos:', fixed)
