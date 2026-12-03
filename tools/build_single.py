#!/usr/bin/env python3
"""Genera UN SOLO archivo HTML jugable (CSS + JS + sprites y fondos incrustados en base64) para publicarlo como página (artifact) o abrirlo sin servidor.
   Uso: python3 tools/build_single.py salida.html      El juego normal (index.html + carpetas) NO cambia."""
import re, os, sys, base64, json, io
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..'); out = sys.argv[1] if len(sys.argv) > 1 else 'juego.html'
html = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
css = open(os.path.join(ROOT, 'css', 'style.css'), encoding='utf8').read()
# tipografías incrustadas (funcionan sin conexión)
css = re.sub(r"url\('\.\./(assets/fonts/[^']+)'\)", lambda m: "url('data:font/woff2;base64," + base64.b64encode(open(os.path.join(ROOT, m.group(1)), 'rb').read()).decode() + "')", css)
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>' + css + '</style>')
def small_png(path):
    """PNG sin pérdida más pequeño: si el sprite usa <=255 colores se guarda con paleta (+transparencia); si no, se deja igual."""
    im = Image.open(path).convert('RGBA'); cols = im.getcolors(maxcolors=256)
    if cols is None: return open(path, 'rb').read()
    pal = im.convert('RGB').quantize(colors=255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE) if len(cols) > 255 else None
    out = io.BytesIO(); a = im.getchannel('A')
    q = Image.new('P', im.size); uniq = {}; data = []; palette = []
    px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            c = px[x, y]; c = (0, 0, 0, 0) if c[3] == 0 else c
            if c not in uniq: uniq[c] = len(uniq); palette.append(c)
            data.append(uniq[c])
    q.putdata(data); q.putpalette([v for c in palette for v in c[:3]]); q.save(out, 'PNG', optimize=True, transparency=bytes(c[3] for c in palette))
    return out.getvalue()
emb = {}
for d in sorted(os.listdir(os.path.join(ROOT, 'assets', 'sprites'))):
    for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'sprites', d))):
        if f.endswith('.png'): emb[f'{d}/{f[:-4]}'] = 'data:image/png;base64,' + base64.b64encode(small_png(os.path.join(ROOT, 'assets', 'sprites', d, f))).decode()
bg = {}
for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'backgrounds'))):   # fondos: 1024x576 a calidad 78 (la pantalla del juego es 960x540)
    im = Image.open(os.path.join(ROOT, 'assets', 'backgrounds', f)).convert('RGB').resize((1024, 576), Image.LANCZOS); o = io.BytesIO(); im.save(o, 'JPEG', quality=78, optimize=True); bg['assets/backgrounds/' + f] = 'data:image/jpeg;base64,' + base64.b64encode(o.getvalue()).decode()
blob = '<script>window.DB=window.DB||{};DB.EMBEDDED=' + json.dumps(emb, separators=(',', ':')) + ';DB.EMBEDDED_BG=' + json.dumps(bg, separators=(',', ':')) + ';</script>'
def inline(m):
    src = m.group(1); code = open(os.path.join(ROOT, src), encoding='utf8').read().replace('</script', '<\\/script')
    return '<script>' + code + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
html = html.replace('<body>', '<body>' + blob, 1)   # los datos incrustados van antes de cualquier script del juego
open(out, 'w', encoding='utf8').write(html); print(out, round(os.path.getsize(out) / 1e6, 2), 'MB', len(emb), 'sprites', len(bg), 'fondos')
