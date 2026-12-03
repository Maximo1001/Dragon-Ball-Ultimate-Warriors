# Hoja para comprobar anclajes: por forma, reposo + carga + transformación dibujados con el ancla real sobre la misma línea vertical.
import json, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
R='/home/claude/w/proj/dbgame'; subprocess.run(['node','/home/claude/w/scripts/dump_anims.js',R,'/tmp/anims.json'],check=True)
D=json.load(open('/tmp/anims.json')); M=D['manifest']; F=ImageFont.load_default(size=11); Z=0.33
rows=[]; only=sys.argv[2:] 
for c,cd in D['chars'].items():
    if only and c not in only: continue
    for fo,f in cd['forms'].items():
        seq=[]
        for k in ['idle','charge','transform','transformIn','powerup']:
            a=f['anims'].get(k)
            if a and isinstance(a,dict): seq+= [(k[:3],n,a.get('set',f['set'])) for n in a['frames'][:10]]
        rows.append((c,fo,seq))
CW=int(Z*3*90); RH=int(Z*3*110)+16
img=Image.new('RGB',(130+CW*18,RH*len(rows)),(58,76,110)); d=ImageDraw.Draw(img)
for r,(c,fo,seq) in enumerate(rows):
    y0=r*RH; gy=y0+RH-8; d.text((4,y0+4),f'{c}/{fo}',fill=(255,255,0),font=F)
    for i,(t,n,st) in enumerate(seq[:18]):
        key=str(n).zfill(3); m=M.get(st,{}).get(key); cx=130+i*CW+CW//2
        d.line((cx,y0,cx,gy),fill=(255,80,80)); d.text((cx-CW//2+2,y0+2),f'{t}{n}',fill=(220,220,255),font=F)
        if not m: continue
        s=(m.get('s') or 3)*Z; im=Image.open(f'{R}/assets/sprites/{st}/{key}.png').convert('RGBA'); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
        img.paste(im,(int(cx-m['ax']*s),int(gy-m['ay']*s)),im)
    d.line((0,gy,img.width,gy),fill=(0,200,0))
img.save(sys.argv[1]); print(img.size)
