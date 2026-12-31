import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from PIL import ImageDraw,ImageFont
F=ImageFont.load_default(13)
def pair(cx,cz,half,px,label,views=('2025','tree'),poly=None):
    im=Image.new('RGB',(px*len(views)+2,px+16),(255,255,255)); d=ImageDraw.Draw(im); d.text((2,0),label,fill=(0,0,0),font=F)
    for k,v in enumerate(views):
        t=mcrop(v,cx,cz,half,px) if v in('tree','bare') else lidar_img(cx,cz,half,px) if v=='lidar' else model_h_img(cx,cz,half,px) if v=='mh' else crop(v,cx,cz,half,px); e=ImageDraw.Draw(t)
        for q in (poly or []): e.line([((x-cx+half)/half*px/2,(z-cz+half)/half*px/2) for x,z in q],fill=(255,40,40),width=1)
        im.paste(t,(k*px,16))
    return im
def sheet(items,out,cols,**k):
    P=[pair(*i[:2],i[2],k.get('px',200),i[3],k.get('views',('2025','tree')),i[4] if len(i)>4 else None) for i in items]; w,h=P[0].size; r=-(-len(P)//cols); S=Image.new('RGB',((w+6)*cols,(h+6)*r),(255,255,255))
    for n,p in enumerate(P): S.paste(p,((n%cols)*(w+6),(n//cols)*(h+6)))
    S.save(out); print(out,S.size)
