#!/usr/bin/env python3
"""
Procesa los sprites originales (PNG con fondo opaco) y genera:
  - assets/sprites/<set>/<NNN>.png   (transparencia real, recortado al contenido)
  - js/data/spriteManifest.js        (tamaño y punto de anclaje de cada fotograma)

Transparencia: flood-fill SOLO desde los píxeles del borde que coinciden con el color de fondo.
Así el blanco/morado interior (ojos, pelo blanco, auras claras) no se borra.

Anclaje (ax, ay), en píxeles del sprite recortado:
  char : pies abajo (ay = alto), ax = centroide horizontal de la cabeza (tercio superior)
  aura : pies abajo, ax = centro del recorte (Goku/Saibaman dentro de un aura)
  fx   : centro del recorte (proyectiles, haces, estelas)
Uso: python3 process_sprites.py <carpeta_uploads> <carpeta_proyecto>
"""
import sys, re, json, glob, os
from collections import deque
from PIL import Image

SRC, DST = sys.argv[1], sys.argv[2]

SETS = {  # set -> (patrón de archivo, regex del número, color de fondo)
    'goku_base': ('Goku_*.png',     r'Goku_(\d+)\.png',     (255,255,255)),
    'goku_ssj1': ('super_saiyan_goku_sheet_by_lukasahl1-d6lz6iy_*.png', r'_(\d+)\.png', (255,255,255)),
    'saibaman':  ('Saibaman_*.png', r'Saibaman_(\d+)\.png', (104,60,104)),
    'kidbuu':    ('Kid-Buu_*.png',  r'Kid-Buu_(\d+)\.png',  (255,255,255)),
    'vegeta':      ('vegeta_base/Vegeta_*.png', r'Vegeta_(\d+)\.png', (69,123,157)),
    'vegeta_blue': ('vegeta_blue/Vegeta Blue Full Power*.png', r'Power(\d+)\.png', (143,149,226)),
    'bills':       ('bills/Bills_*.png', r'Bills_(\d+)\.png', (255,255,255)),
    'gblack':      ('gblack/GB_*.png',  r'GB_(\d+)\.png',  (255,255,255)),     # los originales eran GIF: se normalizan a PNG antes
    'gblack_ssj':  ('gblack_ssj/GBS_*.png', r'GBS_(\d+)\.png', (243,244,248)),
    'gblack_rose': ('gblack_rose/GBR_*.png', r'GBR_(\d+)\.png', (255,255,255)),
    'turles':      ('turles/TU_*.png',  r'TU_(\d+)\.png',  (238,242,242)),
}
AURA = {'goku_base':[56,57,58,3,5,6,7,8,17], 'goku_ssj1':[7,8,9], 'saibaman':[30,31,32,45,46,7,8],
        'kidbuu':[48,49,50,31,67,83,84,85,86,87,88,89,3,4,5,14,15,16]}   # personaje/estela con forma de cuerpo: ancla centro-abajo
FX   = {'goku_base':[51,52,53,61,62,63,67,73,88],
        'goku_ssj1':[36,37,38,42,43,44,53,54,55],
        'saibaman': [28,29,36],
        'kidbuu':   [94,95,97,99,108,112]}

def remove_bg(im, bg, tol=8):
    im = im.convert('RGBA'); w,h = im.size; px = im.load()
    def is_bg(x,y):
        r,g,b,_ = px[x,y]
        return max(abs(r-bg[0]),abs(g-bg[1]),abs(b-bg[2])) <= tol
    seen = [[False]*w for _ in range(h)]; q = deque()
    for x in range(w):
        for y in (0,h-1):
            if is_bg(x,y) and not seen[y][x]: seen[y][x]=True; q.append((x,y))
    for y in range(h):
        for x in (0,w-1):
            if is_bg(x,y) and not seen[y][x]: seen[y][x]=True; q.append((x,y))
    while q:
        x,y = q.popleft(); px[x,y] = (0,0,0,0)
        for nx,ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0<=nx<w and 0<=ny<h and not seen[ny][nx] and is_bg(nx,ny):
                seen[ny][nx]=True; q.append((nx,ny))
    return im

# Anclaje de los sets nuevos (aura = cuerpo/estela con ancla centro-abajo; fx = efecto con ancla central)
AURA.update({'vegeta':[3,4,5], 'vegeta_blue':[3,4,5,6,7,8,9,21,22,59,60,61,76,77,78,81,82,83,84,85,87,88,89,90,91,92,97,98,99,100],
             'bills':[20,21,22,23,28,29,73,75,77]})
FX.update({'vegeta':[46,53,54,62,63,65,67,70,71,74,83,84], 'vegeta_blue':[63,64,66,69,70,71,86], 'bills':[92,93,104,105,118,119,120,127,137,140,141]})
AURA.update({'gblack':[11,12,17,18,25,26,27,28,29,62,63,64], 'gblack_ssj':[29,30,31,32,98,99,100,104,110,118,119,120], 'gblack_rose':[10,11,12,13,14,15,30,31,32,82,83],
             'turles':[7,8,9,10,11,12,51,52,53]})
FX.update({'gblack':[70,71,72,92,105,113,114], 'gblack_ssj':[25,27,65,66,69,70,87,91,92,93,101,102,103,128,129,130,131,132,138,139,140,141,151,156,157,158,162,163,166],
           'gblack_rose':[92,99,100,103,104,118], 'turles':[42,43,44,58,64,67]})
manifest = {}
for name,(pat,rx,bg) in SETS.items():
    os.makedirs(f'{DST}/assets/sprites/{name}', exist_ok=True); manifest[name] = {}
    for f in sorted(glob.glob(os.path.join(SRC,pat))):
        n = int(re.search(rx, os.path.basename(f)).group(1))
        im = remove_bg(Image.open(f), bg); bb = im.getchannel('A').getbbox()
        if not bb: print('VACÍO', f); continue
        im = im.crop(bb); w,h = im.size
        if n in FX.get(name, []):      mode, ax, ay = 'fx', w/2, h/2
        elif n in AURA.get(name, []):  mode, ax, ay = 'aura', w/2, h
        else:
            mode, ay = 'char', h
            top = im.crop((0,0,w,max(1,int(h*0.35)))).getchannel('A'); tp = top.load()
            xs = [x for y in range(top.size[1]) for x in range(w) if tp[x,y] > 0]
            ax = sum(xs)/len(xs) if xs else w/2
        tip = None
        if mode != 'fx':
            a = im.getchannel('A').load(); tx = max(x for x in range(w) for y in range(h) if a[x,y] > 0)
            ys = [y for y in range(h) if a[tx,y] > 0]; tip = (tx, sum(ys)/len(ys))
        key = f'{n:03d}'; im.save(f'{DST}/assets/sprites/{name}/{key}.png')
        manifest[name][key] = {'w':w,'h':h,'ax':round(ax,1),'ay':round(ay,1),'m':mode}
        if tip: manifest[name][key]['tx'] = tip[0]; manifest[name][key]['ty'] = round(tip[1],1)   # extremo delantero (mano/pie)
# Piezas DERIVADAS del haz de Kamehameha de Goku base (sprite 67): inicio / cuerpo repetible / cabeza.
# 901 = inicio (chispas), 902 = cuerpo (16 px uniformes), 903 = cabeza. Se dibujan encadenadas en el motor.
b67 = Image.open(f'{DST}/assets/sprites/goku_base/067.png'); W67, H67 = b67.size
for key, box in (('901',(0,0,26,H67)), ('902',(30,0,46,H67)), ('903',(115,0,W67,H67))):
    piece = b67.crop(box); piece.save(f'{DST}/assets/sprites/goku_base/{key}.png')
    manifest['goku_base'][key] = {'w':piece.size[0],'h':piece.size[1],'ax':piece.size[0]/2,'ay':piece.size[1]/2,'m':'fx'}
def split_beam(setname, src, keys, tile_w=16):
    im = Image.open(f'{DST}/assets/sprites/{setname}/{src}.png').convert('RGBA'); w, h = im.size; px = im.load()
    cols = [tuple(px[x,y] for y in range(h)) for x in range(w)]; best = (0,0); st = 0
    for x in range(1, w+1):
        if x == w or cols[x] != cols[st]:
            if x-st > best[1]-best[0]: best = (st, x)
            st = x
    print(setname, src, 'cuerpo uniforme', best)
    for key, box in zip(keys, ((0,0,best[0],h), (best[0],0,best[0]+tile_w,h), (best[1],0,w,h))):
        piece = im.crop(box); piece.save(f'{DST}/assets/sprites/{setname}/{key}.png')
        manifest[setname][key] = {'w':piece.size[0],'h':piece.size[1],'ax':piece.size[0]/2,'ay':piece.size[1]/2,'m':'fx'}
split_beam('kidbuu', '099', ('901','902','903'))   # rayo grande de Buu: inicio / cuerpo / cabeza
split_beam('vegeta', '046', ('901','902','903'))        # Galick Gun de Vegeta
split_beam('vegeta_blue', '086', ('901','902','903'), tile_w=8)   # Final Flash de Vegeta Blue
split_beam('turles', '058', ('901','902','903'))               # Calamity Blaster de Turles
os.makedirs(f'{DST}/js/data', exist_ok=True)
with open(f'{DST}/js/data/spriteManifest.js','w') as fh:
    fh.write('/* GENERADO por tools/process_sprites.py - no editar a mano */\n'
             'window.DB = window.DB || {};\nDB.SPRITE_MANIFEST = ' + json.dumps(manifest, separators=(',',':')) + ';\n')
print({k:len(v) for k,v in manifest.items()})
