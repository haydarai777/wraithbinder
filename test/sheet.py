import sys
from PIL import Image
out,*ns=sys.argv[1:]
ims=[Image.open(f'{n}.png').convert('RGB') for n in ns]
W=sum(i.width for i in ims)+10*(len(ims)-1); H=max(i.height for i in ims)
o=Image.new('RGB',(W,H),(60,60,60)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save(out+'.png')
