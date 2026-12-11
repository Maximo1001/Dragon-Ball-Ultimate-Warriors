"""Iguala el tamaño de los fotogramas de un set cuyos dibujos vienen a escalas distintas (en algunas poses el personaje «se hacía pequeño»
o enorme). Para cada fotograma de personaje estima su escala respecto al de referencia (el de estar quieto) de dos formas:
  - buscando la cabeza del fotograma de referencia a varias escalas (plantilla, también en espejo),
  - por la superficie dibujada (raíz del cociente de píxeles opacos).
Si las dos coinciden (o la plantilla es muy fiable) corrige la escala de ese fotograma; las dudosas se dejan o se fijan a mano (MANUAL).
Escribe js/data/frameScale.js (DB.FRAME_SCALE, que se aplica al manifiesto al cargar).

Uso: python3 tools/fit_frame_scale.py"""
import cv2, numpy as np, json, re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SETS = {'piccolo_orange': '041', 'gblack_rui': '125', 'goku_ue': '022'}   # set → fotograma de referencia (quieto)
MANUAL = {'piccolo_orange': {'012': 1.4}, 'goku_ue': {'007': 1.25, '012': 1.429, '013': 1.429}}   # set → {fotograma: factor} (se impone a lo estimado; los que la estimación no pudo fijar)
M = json.loads(re.search(r'DB\.SPRITE_MANIFEST = (\{.*?\});\n', open(os.path.join(ROOT, 'js/data/spriteManifest.js')).read(), re.S).group(1))

def load(st, k):
    a = cv2.imread(os.path.join(ROOT, f'assets/sprites/{st}/{k}.png'), cv2.IMREAD_UNCHANGED)
    if a.shape[2] == 3: a = np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])
    al = a[:, :, 3:] > 100; return np.where(al, a[:, :, :3], 0).astype(np.uint8), int(al.sum())

def fit(st, ref):
    R, A0 = load(st, ref); T = R[:max(8, int(R.shape[0] * 0.33))]; ys, xs = np.nonzero(T.sum(2)); T = T[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    out = {}
    for k, e in sorted(M[st].items()):
        if e.get('m') != 'char' or k == ref: continue
        I, A = load(st, k); best = (-1, 1)
        for sc in np.arange(0.4, 2.01, 0.025):
            t = cv2.resize(T, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_NEAREST)
            if t.shape[0] > I.shape[0] or t.shape[1] > I.shape[1] or t.shape[0] < 6: continue
            for tt in (t, t[:, ::-1]):
                v = cv2.matchTemplate(I, tt, cv2.TM_CCOEFF_NORMED).max()
                if v > best[0]: best = (v, sc)
        v, tpl = best; ar = (A / A0) ** 0.5
        est = (tpl + ar) / 2 if abs(tpl - ar) < 0.15 and v >= 0.5 else None   # (si no coinciden, no se toca: se revisa a mano)
        if est and abs(est - 1) >= 0.08: out[k] = round(1 / est, 3)
    out.update(MANUAL.get(st, {})); return out

if __name__ == '__main__':
    res = {st: fit(st, ref) for st, ref in SETS.items()}
    for st, d in res.items(): print(st, len(d), d)
    open(os.path.join(ROOT, 'js/data/frameScale.js'), 'w').write(
        '/* GENERADO por tools/fit_frame_scale.py: corrige la escala de fotogramas que en su set venían dibujados más grandes o más pequeños */\n'
        'window.DB = window.DB || {};\nDB.FRAME_SCALE = ' + json.dumps(res, separators=(',', ':')) + ';\n'
        'for (const [st, fr] of Object.entries(DB.FRAME_SCALE)) for (const [k, f] of Object.entries(fr)) { const e = DB.SPRITE_MANIFEST[st] && DB.SPRITE_MANIFEST[st][k]; if (e) e.s = +((e.s || 3) * f).toFixed(4); }\n')
