import sys
from PIL import Image
out=sys.argv[1]; cols=int(sys.argv[2]); crop=[int(v) for v in sys.argv[3].split(',')]; w=int(sys.argv[4]); names=sys.argv[5:]
ims=[Image.open(f'/home/claude/w/shots/{n}.png').crop(crop) for n in names]; k=w/ims[0].width; ims=[i.resize((w,int(i.height*k))) for i in ims]
rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(w*cols,ims[0].height*rows))
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*im.height))
S.save(out); print(S.size)
