# Hoja con el CAMINAR (e idle) de todas las formas jugables, para revisar de un vistazo.
import json, subprocess
from PIL import Image, ImageDraw, ImageFont
R='/home/claude/w/proj/dbgame'; subprocess.run(['node','/home/claude/w/scripts/dump_anims.js',R,'/tmp/anims.json'],check=True)
D=json.load(open('/tmp/anims.json')); M=D['manifest']; F=ImageFont.load_default(size=12); Z=0.42
rows=[]
for c,cd in D['chars'].items():
    for fo,f in cd['forms'].items():
        a=f['anims'].get('walk'); i=f['anims'].get('idle')
        if a and isinstance(a,dict): rows.append((c,fo,f,a,i))
CW=int(Z*3*62)+6; RH=int(Z*3*72)+20
img=Image.new('RGB',(170+CW*11,RH*len(rows)),(58,76,110)); d=ImageDraw.Draw(img)
for r,(c,fo,f,a,idl) in enumerate(rows):
    y0=r*RH; gy=y0+RH-12; d.line((0,gy,img.width,gy),fill=(0,160,0)); d.text((4,y0+4),f'{c}/{fo}',fill=(255,255,0),font=F); d.text((4,y0+20),f"fps {a.get('fps')} {a.get('frames')}",fill=(200,220,255),font=F)
    seq=[('i',n,idl.get('set',f['set'])) for n in (idl['frames'][:2] if idl else [])]+[('w',n,a.get('set',f['set'])) for n in a['frames'][:9]]
    for k,(t,n,st) in enumerate(seq):
        key=str(n).zfill(3); m=M.get(st,{}).get(key); cx=170+k*CW+CW//2
        if not m: d.text((cx-20,gy-30),f'X{n}',fill=(255,60,60),font=F); continue
        s=(m.get('s') or 3)*Z; im=Image.open(f'{R}/assets/sprites/{st}/{key}.png').convert('RGBA'); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
        img.paste(im,(int(cx-m['ax']*s),int(gy-m['ay']*s)),im)
        if t=='i': d.text((cx-4,y0+2),'I',fill=(255,150,150),font=F)
img.save('/home/claude/w/shots/walks.png'); print(len(rows), img.size)
