import os, sys
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.load_default(size=13); R='/home/claude/w/proj/dbgame/assets/sprites/'
st, out, cols, cell = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); lo=int(sys.argv[5]) if len(sys.argv)>5 else 0; hi=int(sys.argv[6]) if len(sys.argv)>6 else 899
fs=sorted([f for f in os.listdir(R+st) if f[:3].isdigit() and lo<=int(f[:3])<=hi]); rows=(len(fs)+cols-1)//cols
S=Image.new('RGB',(cols*cell, rows*(cell+14)),(70,100,140)); dr=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(R+st+'/'+f).convert('RGBA'); w,h=im.size; k=min((cell-4)/w,(cell-4)/h,2.0); im=im.resize((max(1,int(w*k)),max(1,int(h*k))),Image.NEAREST)
    x=(i%cols)*cell; y=(i//cols)*(cell+14); S.paste(im,(x+(cell-im.size[0])//2,y+14+(cell-im.size[1])//2),im); dr.rectangle((x,y,x+26,y+13),fill=(0,0,0)); dr.text((x+2,y),str(int(f[:3])),fill=(255,255,0),font=F)
S.save(out); print(out,S.size)
