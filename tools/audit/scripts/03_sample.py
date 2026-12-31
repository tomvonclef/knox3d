"""Draw the 42 in-depth locations before any comparison is looked at. usage: 03_sample.py <workdir>. Seed and rules are fixed here."""
import json,sys,math,numpy as np
from shapely.geometry import Polygon,LineString,Point
from pyproj import Transformer
W=sys.argv[1]; SEED=int(sys.argv[2]) if len(sys.argv)>2 else 20261230; R=np.random.default_rng(SEED)
C=json.load(open(f'{W}/model/city.json')); L=json.load(open(f'{W}/model/landmarks.json')); T=json.load(open(f'{W}/model/trees.json'))
to=Transformer.from_crs(26917,4326,always_xy=True)
g=np.fromfile(f'{W}/model/model_ground.f32','<f4').reshape(1024,1024)
IN=lambda x,z:abs(x)<1024 and abs(z)<1024
S=[]
def add(st,x,z,what):
    lon,lat=to.transform(236623+x,3983755-z); S.append(dict(id=f'S{len(S)+1:02d}',stratum=st,x=round(float(x),1),z=round(float(z),1),lat=round(lat,6),lon=round(lon,6),what=what))
skip=('sign','boards','marker','hydrant','globes','runabouts','cruisers','leaves','trees','outskirts','markings','signals','lawn','socks','street','paving','ground','details','ponds','water','wayfinding','_walk','crane','backdrop','riverfront_deck','rail_bridges')
lm=[l for l in L if not any(k in l['name'] for k in skip) and 200<(l['box'][3]-l['box'][0])*(l['box'][5]-l['box'][2])<60000 and IN((l['box'][0]+l['box'][3])/2,(l['box'][2]+l['box'][5])/2)]
boxes=[(l['box'][0],l['box'][2],l['box'][3],l['box'][5]) for l in lm]
ps=[]
for i,p in enumerate(C['parts']):
    r=np.array(p[0][0]).reshape(-1,2)/10 if p[0] else np.zeros((0,2))
    if len(r)<3: continue
    q=Polygon(r); q=q if q.is_valid else q.buffer(0)
    if q.area<40: continue
    c=q.centroid
    if IN(c.x,c.y) and not any(a<=c.x<=d and b<=c.y<=e for a,b,d,e in boxes): ps.append((i,c.x,c.y,q.area))
for k in R.choice(len(ps),8,replace=False): add('ordinary building',ps[k][1],ps[k][2],f'building part {ps[k][0]}, {ps[k][3]:.0f} m2')
for k in R.choice(len(lm),8,replace=False): b=lm[k]['box']; add('landmark',(b[0]+b[3])/2,(b[2]+b[5])/2,lm[k]['name'])
roads=[(i,LineString(np.array(r[0]).reshape(-1,2)/10),r) for i,r in enumerate(C['roads']) if len(r[0])>=4]
ln=np.array([q.length for _,q,_ in roads])
n=0
while n<6:
    k=R.choice(len(roads),p=ln/ln.sum()); q=roads[k][1].interpolate(R.random(),normalized=True)
    if IN(q.x,q.y): add('road or path',q.x,q.y,f'road {roads[k][0]} "{roads[k][2][3]}" class {roads[k][2][2]} width {roads[k][2][1]/10}'); n+=1
big=[]
for i,d in enumerate(C['decks']):
    a=np.array(d[0]).reshape(-1,3)/10; q=LineString(a[:,:2])
    if q.length>15: big.append((i,q,d))
n=0
while n<6:
    k=R.integers(len(big)); q=big[k][1].interpolate(.5,normalized=True)
    if IN(q.x,q.y): add('bridge or stair',q.x,q.y,f'deck {big[k][0]}, {q and big[k][1].length:.0f} m long'); n+=1
for k in R.choice(len(T),4,replace=False): add('tree',T[k]['x'],T[k]['z'],f"tree {T[k]['h']:.1f} m high, crown {T[k]['crown']:.1f} m")
for _ in range(4): add('terrain',*(R.random(2)*2000-1000),'uniform random point')
wet=g<.15; sh=wet&~(np.roll(wet,1,0)&np.roll(wet,-1,0)&np.roll(wet,1,1)&np.roll(wet,-1,1)); jj,ii=np.nonzero(sh[2:-2,2:-2])
for k in R.choice(len(jj),3,replace=False): add('shoreline',(ii[k]+2)*2+1-1024,(jj[k]+2)*2+1-1024,'random cell on the water edge')
n=0
while n<2:
    x,z=R.random(2)*2432-1216
    if max(abs(x),abs(z))>1030: add('outside the square',x,z,'ring 1024 to 1216 m'); n+=1
a=R.random()*2*math.pi; r=1300+R.random()*1700; add('outside the square',r*math.cos(a),r*math.sin(a),'far land 1.3 to 3 km')
json.dump(dict(seed=SEED,drawn='before any comparison was viewed',sample=S),open(f'{W}/sample.json','w'),indent=1)
print(len(S)); [print(s['id'],s['stratum'],s['x'],s['z'],s['what']) for s in S]
