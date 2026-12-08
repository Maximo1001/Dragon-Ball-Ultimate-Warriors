#!/usr/bin/env python3
"""Genera UN SOLO archivo HTML jugable (CSS + JS + sprites y fondos incrustados en base64) para publicarlo como página (artifact) o abrirlo sin servidor.
   Uso: python3 tools/build_single.py salida.html      El juego normal (index.html + carpetas) NO cambia."""
import re, os, sys, base64, json, io, hashlib
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..'); out = sys.argv[1] if len(sys.argv) > 1 else 'juego.html'
SRC = 'dev.html' if os.path.exists(os.path.join(ROOT, 'dev.html')) else 'index.html'   # en el repositorio la versión de desarrollo es dev.html (index.html es el juego ya construido)
html = open(os.path.join(ROOT, SRC), encoding='utf8').read()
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
# ATLAS: cada set de sprites se empaqueta en hojas de hasta 2048x2048 (relleno de 2 px). Muchas menos descargas/decodificaciones que miles de PNG sueltos.
args = sys.argv[2:]; atlas_dir = args[args.index('--atlas-dir') + 1] if '--atlas-dir' in args else None
if atlas_dir: os.makedirs(atlas_dir, exist_ok=True)
atlas = {}; npages = 0
def pack(set_name, files):
    global npages
    ims = [(f[:-4], Image.open(os.path.join(ROOT, 'assets', 'sprites', set_name, f)).convert('RGBA')) for f in files]
    ims.sort(key=lambda t: -t[1].height); pages = []; MAX = 2048; P = 2
    cur = None
    for num, im in ims:
        w, h = im.size
        if cur is None or (cur['x'] + w + P > MAX and cur['y'] + cur['rowh'] + h + P > MAX) or (cur['x'] + w + P <= MAX and cur['y'] + h + P > MAX):
            cur = {'x': 0, 'y': 0, 'rowh': 0, 'items': [], 'W': 0, 'H': 0}; pages.append(cur)
        if cur['x'] + w + P > MAX: cur['x'] = 0; cur['y'] += cur['rowh'] + P; cur['rowh'] = 0
        cur['items'].append((num, im, cur['x'], cur['y'])); cur['W'] = max(cur['W'], cur['x'] + w); cur['H'] = max(cur['H'], cur['y'] + h)
        cur['x'] += w + P; cur['rowh'] = max(cur['rowh'], h)
    out = []
    for i, pg in enumerate(pages):
        sheet = Image.new('RGBA', (pg['W'], pg['H']), (0, 0, 0, 0)); f = {}
        for num, im, x, y in pg['items']: sheet.paste(im, (x, y)); f[num] = [x, y]
        tmp = io.BytesIO(); sheet.save(tmp, 'PNG', optimize=True); data = tmp.getvalue()
        try:   # hoja con paleta de 256 colores (con transparencia): ~3 veces más ligera; los sprites pixel art apenas cambian
            q = io.BytesIO(); sheet.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(q, 'PNG', optimize=True)
            if len(q.getvalue()) < len(data): data = q.getvalue()
        except Exception: pass
        cols = sheet.getcolors(maxcolors=256)
        if cols is not None:   # pocas tintas: hoja con paleta (más ligera, sin pérdida)
            q = io.BytesIO(); sheet.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(q, 'PNG', optimize=True)
        name = f'{set_name}_{i}.png'; npages += 1
        if atlas_dir: open(os.path.join(atlas_dir, name), 'wb').write(data); src = 'atlas/' + name + '?v=' + hashlib.md5(data).hexdigest()[:8]
        else: src = 'data:image/png;base64,' + base64.b64encode(data).decode()
        out.append({'src': src, 'f': f})
    return out
for d in sorted(os.listdir(os.path.join(ROOT, 'assets', 'sprites'))):
    fs = [f for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'sprites', d))) if f.endswith('.png')]
    if fs: atlas[d] = pack(d, fs)
emb = {}
bg = {}
for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'backgrounds'))):   # fondos: 1024x576 a calidad 78 (la pantalla del juego es 960x540)
    if f.startswith('px_'): bg['assets/backgrounds/' + f] = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(ROOT, 'assets', 'backgrounds', f), 'rb').read()).decode(); continue   # pixel art (escenarios 1 VS 1): tal cual, sin reescalar
    im = Image.open(os.path.join(ROOT, 'assets', 'backgrounds', f)).convert('RGB').resize((1024, 576), Image.LANCZOS); o = io.BytesIO(); im.save(o, 'JPEG', quality=78, optimize=True); bg['assets/backgrounds/' + f] = 'data:image/jpeg;base64,' + base64.b64encode(o.getvalue()).decode()
snd = {}
vd = os.path.join(ROOT, 'assets', 'voice')
if os.path.isdir(vd):
    for f in sorted(os.listdir(vd)):   # voces (clips cortos .m4a)
        if f.endswith('.m4a'): snd[f[:-4]] = 'data:audio/mp4;base64,' + base64.b64encode(open(os.path.join(vd, f), 'rb').read()).decode()
blob = '<script>window.DB=window.DB||{};DB.ATLAS=' + json.dumps(atlas, separators=(',', ':')) + ';DB.EMBEDDED_BG=' + json.dumps(bg, separators=(',', ':')) + ';DB.EMBEDDED_SND=' + json.dumps(snd, separators=(',', ':')) + ';</script>'
def inline(m):
    src = m.group(1); code = open(os.path.join(ROOT, src), encoding='utf8').read().replace('</script', '<\\/script')
    return '<script>' + code + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
html = html.replace('<body>', '<body>' + blob, 1)   # los datos incrustados van antes de cualquier script del juego
open(out, 'w', encoding='utf8').write(html); print(out, round(os.path.getsize(out) / 1e6, 2), 'MB', npages, 'hojas de sprites', len(bg), 'fondos')
