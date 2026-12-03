#!/usr/bin/env python3
"""Genera UNA sola página HTML para vista previa (artefacto de Claude, navegador sin servidor):
inlina CSS y JS y embebe los sprites como data-URI. El repositorio sigue usando archivos externos (este paquete es solo un derivado).
Uso: python3 tools/build_preview.py <carpeta_proyecto> <salida.html>"""
import re, sys, base64, glob, os, json
root, out = sys.argv[1], sys.argv[2]
html = open(f'{root}/index.html', encoding='utf8').read()
scripts = [s for s in re.findall(r'src="([^"]+\.js)"', html)]
emb = {}
for f in sorted(glob.glob(f'{root}/assets/sprites/*/*.png')):
    set_, num = os.path.basename(os.path.dirname(f)), os.path.basename(f)[:-4]
    emb[f'{set_}/{num}'] = 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
js = 'window.DB = window.DB || {};\nDB.EMBEDDED = ' + json.dumps(emb, separators=(',', ':')) + ';\n'
for s in scripts: js += f'\n/* ===== {s} ===== */\n' + open(f'{root}/{s}', encoding='utf8').read()
css = """
:root { --bg:#0b0618; box-sizing:border-box; padding-top:env(safe-area-inset-top,0px); padding-bottom:env(safe-area-inset-bottom,0px); }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#0b0618; } }
:root[data-theme="dark"] { --bg:#0b0618; }
html, body { margin:0; height:100%; background:var(--bg); overflow:hidden; }
body { display:flex; align-items:center; justify-content:center; }
#game { width:min(100vw, calc(100vh * 16 / 9)); height:auto; aspect-ratio:16/9; image-rendering:pixelated; image-rendering:crisp-edges; background:#000; outline:none; touch-action:none; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
#rotate { display:none; position:fixed; inset:0; z-index:10; background:#0b0618; color:#ffd23c; font:900 26px Impact,"Arial Black",sans-serif; text-align:center; align-items:center; justify-content:center; }
#rotate small { font:14px Arial; color:#9fd0ff; }
@media (orientation: portrait) and (pointer: coarse) { #rotate { display:flex; } }
"""
page = ('<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><title>Dragon Ball: Ultimate Warriors — Prueba</title>\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"><style>' + css + '</style></head>\n'
        '<body><canvas id="game"></canvas><div id="rotate"><div>↻<br>Gira el dispositivo<br><small>El juego se juega en horizontal</small></div></div>\n<script>\n' + js.replace('</script>', '<\\/script>') + '\n</script></body></html>\n')
open(out, 'w', encoding='utf8').write(page); print(out, round(len(page) / 1024), 'KB')
