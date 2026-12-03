import sys,glob,os,re,json
sys.path.insert(0,'/home/claude/w')
from PIL import Image
from export_sheet import remove_bg
src,out=sys.argv[1],sys.argv[2]; tol=int(sys.argv[3]) if len(sys.argv)>3 else 10
def nat(f): return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)',os.path.basename(f))]
fs=sorted(glob.glob(src+'/**/*.png',recursive=True),key=lambda f:(os.path.dirname(f),nat(f)))
os.makedirs(out,exist_ok=True)
for f in os.listdir(out): os.remove(out+'/'+f)
mp={}
for i,f in enumerate(fs,1):
    im=Image.open(f).convert('RGBA'); px=im.getpixel((0,0))
    if px[3]>200: im=remove_bg(im,px[:3],tol)
    bb=im.getchannel('A').getbbox()
    if not bb: continue
    im.crop(bb).save(f'{out}/{i:03d}.png'); mp[i]=os.path.basename(f)
json.dump(mp,open(out+'/_map.json','w')); print(out,len(mp))
