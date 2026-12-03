import numpy as np, sys, json, os
from PIL import Image
from scipy import ndimage as ndi

def slice_sheet(path, bg, tol=10, merge=3, minw=6, minh=8, exclude=()):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
    d = np.abs(a - np.array(bg)).max(axis=2)
    mask = d > tol
    for (x1,y1,x2,y2) in exclude: mask[y1:y2, x1:x2] = False
    # cerrar huecos pequeños para unir fragmentos de un mismo sprite
    st = np.ones((2*merge+1, 2*merge+1), bool)
    lab, n = ndi.label(ndi.binary_dilation(mask, structure=st))
    objs = ndi.find_objects(lab)
    out = []
    for i, sl in enumerate(objs):
        ys, xs = sl; 
        m = mask[sl] & (lab[sl] == i+1)
        if m.sum() < 25: continue
        # bbox real del contenido
        yy, xx = np.where(m); y1, y2, x1, x2 = yy.min(), yy.max()+1, xx.min(), xx.max()+1
        w, h = x2-x1, y2-y1
        if w < minw or h < minh: continue
        out.append((ys.start+y1, xs.start+x1, ys.start+y2, xs.start+x2))
    # orden lectura: por filas (centro y agrupado) y luego x
    out.sort(key=lambda b: ((b[0]+b[2])//2 // 40, b[1]))
    return im, out

if __name__ == '__main__':
    path, bgs, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    bg = tuple(int(v) for v in bgs.split(','))
    im, boxes = slice_sheet(path, bg, tol=int(sys.argv[4]) if len(sys.argv)>4 else 10)
    print(len(boxes))
