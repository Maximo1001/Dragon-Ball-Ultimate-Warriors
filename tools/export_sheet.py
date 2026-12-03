import sys, os, json, numpy as np
from PIL import Image
from slicer import slice_sheet
from collections import deque

def remove_bg(im, bg, tol):
    im = im.convert('RGBA'); a = np.asarray(im).astype(int)
    d = np.abs(a[:,:,:3] - np.array(bg)).max(axis=2) <= tol
    from scipy import ndimage as ndi
    lab, n = ndi.label(d)
    border = set(np.unique(np.concatenate([lab[0,:], lab[-1,:], lab[:,0], lab[:,-1]]))) - {0}
    kill = np.isin(lab, list(border))
    arr = np.asarray(im).copy(); arr[kill] = (0,0,0,0)
    return Image.fromarray(arr)

def export(path, bg, tol, outdir, exclude=(), merge=3, minw=6, minh=8):
    im, boxes = slice_sheet(path, bg, tol, merge, minw, minh, exclude)
    os.makedirs(outdir, exist_ok=True)
    for f in os.listdir(outdir): os.remove(os.path.join(outdir, f))
    meta = {}
    for i, (y1,x1,y2,x2) in enumerate(boxes, 1):
        c = remove_bg(im.crop((x1,y1,x2,y2)), bg, tol)
        bb = c.getchannel('A').getbbox()
        if not bb: continue
        c = c.crop(bb); c.save(f'{outdir}/{i:03d}.png'); meta[i] = (int(x1+bb[0]), int(y1+bb[1]), c.size[0], c.size[1])
    json.dump(meta, open(outdir + '/_meta.json', 'w'))
    return len(meta)

if __name__ == '__main__':
    path, bgs, outdir, tol = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
    ex = json.loads(sys.argv[5]) if len(sys.argv) > 5 else []
    print(export(path, tuple(int(v) for v in bgs.split(',')), tol, outdir, ex))
