"""One row per place: 2025 aerial, the model from above, the 2016 survey and the model as shaded heights. usage: 61_spot_sheets.py <spots|rules|findings>
Judge each row, then the oblique view of the same place, before opening the earlier verdict."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import csv; from PIL import ImageDraw
k=sys.argv[1]; H_=30; px=300
if k!='findings': I=[(s['id'],s['x'],s['z'],s['what']) for s in json.load(open(W+('/sample.json' if k=='spots' else '/rules.json')))['sample']]
else: I=[(r['id'],float(r['x']),float(r['z']),r['title']) for r in csv.DictReader(open(__file__.rsplit('/',2)[0]+'/baseline/findings.csv'))]
for n in range(0,len(I),6):
    o=Image.new('RGB',(px*4+15,6*(px+22)),'white'); d=ImageDraw.Draw(o)
    for r,(i,x,z,t) in enumerate(I[n:n+6]):
        y=r*(px+22); d.text((4,y+4),f'{i}  {x:.0f}, {z:.0f}  {t}'[:150],fill='black')
        if max(abs(x),abs(z))>1120: d.text((4,y+40),'outside the captured area: use the oblique view',fill='black'); continue
        g=[lambda:crop('2025',x,z,H_,px),lambda:mcrop('tree',x,z,H_,px),lambda:lidar_img(x,z,H_,px),lambda:model_h_img(x,z,H_,px)]
        for c,f in enumerate(g):
            try: o.paste(f(),(c*(px+5),y+20))
            except Exception as e: d.text((c*(px+5)+4,y+40),str(e)[:40],fill='red')
    o.save(f'{W}/out/{k}_{n//6}.png')
print(len(I),'places,',(len(I)+5)//6,'sheets in',W+'/out')
