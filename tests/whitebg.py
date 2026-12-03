# Quita el fondo blanco (relleno desde los bordes, conserva blancos interiores como ojos) y numera los fotogramas 001..NNN por el número del nombre.
import sys, os, re, glob
import numpy as np, cv2
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for f in glob.glob(out + '/*.png'): os.remove(f)
fs = sorted(glob.glob(src + '/*.png'), key=lambda f: int(re.findall(r'(\d+)\.png$', f)[0]))
for i, f in enumerate(fs, 1):
    a = np.asarray(Image.open(f).convert('RGBA')).copy(); h, w = a.shape[:2]
    white = ((a[:, :, :3].astype(int) >= 238).all(2) | (a[:, :, 3] == 0)).astype(np.uint8)
    pad = np.pad(white, 1, constant_values=1); mask = np.zeros((h + 4, w + 4), np.uint8); ff = pad.copy()
    cv2.floodFill(ff, mask, (0, 0), 2); bg = ff[1:-1, 1:-1] == 2
    a[bg, 3] = 0; im = Image.fromarray(a); bb = im.getchannel('A').getbbox()
    if bb: im = im.crop(bb)
    im.save(f'{out}/{i:03d}.png'); print(i, os.path.basename(f), im.size, end=' | ' if i % 4 else '\n')
