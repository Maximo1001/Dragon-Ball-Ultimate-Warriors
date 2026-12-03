# Hoja de revisión: cada animación de una forma en una fila, con sus fotogramas tal como los dibuja el motor (ancla y escala reales) sobre la línea de suelo.
import json, sys, subprocess
from PIL import Image, ImageDraw, ImageFont
R='/home/claude/w/proj/dbgame'; subprocess.run(['node','/home/claude/w/scripts/dump_anims.js',R,'/tmp/anims.json'],check=True)
D=json.load(open('/tmp/anims.json')); M=D['manifest']; F=ImageFont.load_default(size=13)
char, form = sys.argv[1], sys.argv[2]; out=sys.argv[3]; Z=float(sys.argv[4]) if len(sys.argv)>4 else 0.5
names=sys.argv[5].split(',') if len(sys.argv)>5 else None
f=D['chars'][char]['forms'][form]; anims=f['anims']; keys=names or [k for k in anims if isinstance(anims[k],dict) and 'frames' in anims[k]]
CW=int(Z*3*62)+8; rowh=int(Z*3*72)+26
maxf=max(len(anims[k]['frames']) for k in keys)
img=Image.new('RGB',(150+CW*min(maxf,12), rowh*len(keys)),(58,76,110)); d=ImageDraw.Draw(img)
for r,k in enumerate(keys):
    a=anims[k]; st=a.get('set',f['set']); y0=r*rowh; gy=y0+rowh-18
    d.line((0,gy,img.width,gy),fill=(0,200,0)); d.text((4,y0+4),k,fill=(255,255,0),font=F); d.text((4,y0+20),st,fill=(200,220,255),font=F)
    for i,n in enumerate(a['frames'][:12]):
        key=str(n).zfill(3); m=M.get(st,{}).get(key)
        cx=150+i*CW+CW//2
        if not m: d.text((cx-20,gy-30),f'FALTA {n}',fill=(255,60,60),font=F); continue
        s=(m.get('s') or 3)*Z; im=Image.open(f'{R}/assets/sprites/{st}/{key}.png').convert('RGBA')
        im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
        x=int(cx-m['ax']*s); y=int(gy-m['ay']*s); img.paste(im,(x,y),im); d.text((cx-CW//2+3,y0+4),str(n),fill=(255,255,255),font=F)
img.save(out); print(out,img.size)
