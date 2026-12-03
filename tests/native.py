# Reduce capturas ampliadas de pixel art a su resolución nativa (detecta el tamaño de bloque, entero o fraccionario).
from PIL import Image; import os, sys, numpy as np
def err(a,b,ox,oy):
  h,w=a.shape[:2]; ys=np.arange(oy+b//2,h,b); xs=np.arange(ox+b//2,w,b)
  s=a[ys][:,xs]; up=np.repeat(np.repeat(s,b,0),b,1); hh=min(h-oy,up.shape[0]); ww=min(w-ox,up.shape[1])
  return np.abs(a[oy:oy+hh,ox:ox+ww]-up[:hh,:ww]).mean(), s
def runs(a):
  r=[]
  for ax in (1,0):
    diff=(np.abs(np.diff(a,axis=ax)).sum(axis=2)>30); L=diff if ax==1 else diff.T
    for row in L[::2]:
      idx=np.where(row)[0]
      if len(idx)>1: r+=list(np.diff(idx))
  return np.array([x for x in r if 2<=x<80],float)
def native(im):
  im=im.convert('RGBA'); im=im.crop(im.getchannel('A').getbbox()); a=np.asarray(im).astype(float)
  for b in range(24,1,-1):
    best=None
    for ox in range(0,b,max(1,b//4)):
      for oy in range(0,b,max(1,b//4)):
        e,s=err(a,b,ox,oy)
        if best is None or e<best[0]: best=(e,s)
    if best[0]<0.35: return Image.fromarray(best[1].astype('uint8'),'RGBA'), b
  r=runs(a); bestp,bs=1,1e9
  for p in np.arange(2.5,14,0.05):
    q=r/p; sc=np.mean(np.abs(q-np.round(q))*(q>=0.5))+0.02*(np.round(q)<1).mean()
    if sc<bs-1e-3: bs,bestp=sc,p
  w,h=im.size; return im.resize((max(1,round(w/bestp)),max(1,round(h/bestp))),Image.NEAREST), round(float(bestp),2)
if __name__=='__main__':
  src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
  for f in os.listdir(out): os.remove(os.path.join(out,f))
  for i,f in enumerate(sorted(os.listdir(src)),1):
    s,b=native(Image.open(os.path.join(src,f))); bb=s.getchannel('A').getbbox(); s=s.crop(bb) if bb else s; s.save(f'{out}/{i:03d}.png'); print(i,b,s.size,end=' | ' if i%5 else '\n')
