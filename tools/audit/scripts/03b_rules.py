"""Draw 40 places where the fixed rules apply but that no finding names, so that a check tests the rule and not the known spot. usage: 03b_rules.py <seed>. Run after 30_unmapped.py"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import csv; from shapely.geometry import LineString,Polygon; from shapely.strtree import STRtree
seed=int(sys.argv[1]); R=np.random.default_rng([seed,2]); C=json.load(open(W+'/model/city.json')); S=[]
known=[(float(r['x']),float(r['z'])) for r in csv.DictReader(open(__file__.rsplit('/',2)[0]+'/baseline/findings.csv'))]
far=lambda x,z: max(abs(x),abs(z))<1005 and all(np.hypot(x-a,z-b)>40 for a,b in known)
def draw(kind,L,n):
    L=[q for q in L if far(q[0],q[1])]
    for k in R.choice(len(L),min(n,len(L)),replace=False): S.append(dict(id=f'R{len(S)+1:02d}',stratum=kind,x=round(float(L[k][0]),1),z=round(float(L[k][1]),1),what=f'{kind}: {L[k][2]}'))
D=[(i,LineString(np.array(d[0]).reshape(-1,3)[:,:2]/10),d) for i,d in enumerate(C['decks']) if d[2]!=6]; D=[q for q in D if q[1].length>20]; t=STRtree([q[1] for q in D]); X=[]
for i,r in enumerate(C['roads']):
    if r[4] or r[2]>5: continue
    q=LineString(np.array(r[0]).reshape(-1,2)/10)
    for j in t.query(q,predicate='intersects'):
        c=q.intersection(D[j][1]).centroid; X.append((c.x,c.y,f'{r[3] or "road "+str(i)} under deck {D[j][0]}'))
draw('street under a bridge',X,8); draw('bridge deck',[(q[1].interpolate(.5,normalized=True).x,q[1].interpolate(.5,normalized=True).y,f'{q[2][3] or "deck"} {q[0]}') for q in D],7)
P=[Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0) for p in C['parts']]; draw('traced house',[(P[i].centroid.x,P[i].centroid.y,f'part {i}') for i in json.load(open(W+'/out/unmapped.json'))['ids'] if 40<P[i].area<700],8)
v=np.load(W+'/model/veg.npz'); from scipy import ndimage as ndi
ref=v['veg16']&v['green']; j,i=np.nonzero((ndi.uniform_filter(ref.astype('f4'),25)>.6)&ref); k=R.choice(len(j),400,replace=False); draw('woods',[(i[a]-1023.5,j[a]-1023.5,'mostly canopy within 12 m') for a in k],8)
T=[t for t in json.load(open(W+'/model/trees.json')) if t['h']>18]; draw('tall tree',[(t['x'],t['z'],f"{t['h']:.0f} m high") for t in T],5)
H_={q['i']:q for q in json.load(open(W+'/out/roofcolor.json'))}; draw('roof color',[(q['x'],q['z'],f'part {i}') for i,q in H_.items() if q['area']>400],4)
json.dump(dict(seed=seed,sample=S),open(W+'/rules.json','w'),indent=1); print(len(S)); [print(s['id'],s['x'],s['z'],s['what']) for s in S]
