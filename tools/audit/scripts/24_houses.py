"""Size of the drawn small buildings against Microsoft's and FEMA's independent outlines, and overlaps between neighbors"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from shapely.geometry import Polygon,shape
from shapely.strtree import STRtree
from shapely.ops import transform
C=json.load(open(W+'/model/city.json')); P=[(i,Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0),p) for i,p in enumerate(C['parts'])]; P=[q for q in P if q[1].area>40]
L=lambda f:[transform(lambda a,b:tuple(np.array(xz(a,b))),shape(q['geometry'])).buffer(0) for q in json.load(open(W+f))['features']]
hb=np.asarray(H('bare')); T=STRtree([q for _,q,_ in P]); S={}
for nm,f in(('microsoft','/dl/ms/ms_local.json'),('usa_structures','/dl/usa_structures/usa.json')):
    r=[]
    for m in L(f):
        if not 60<m.area<350 or max(abs(m.centroid.x),abs(m.centroid.y))>1000: continue
        k=[P[j] for j in T.query(m) if P[j][1].intersection(m).area>.5*min(m.area,P[j][1].area)]
        if len(k)!=1 or k[0][1].intersection(m).area<.6*m.area: continue
        i,q,p=k[0]
        if q.area>2.4*m.area: continue
        r.append((q.area/m.area,i,round(q.centroid.x),round(q.centroid.y),round(q.area),round(m.area),bool(len(p)>6 and p[6])))
    a=np.array([q[0] for q in r]); S[nm]=dict(n=len(a),median=float(np.median(a)),p10=float(np.percentile(a,10)),p90=float(np.percentile(a,90)),over_1_4=float((a>1.4).mean())); print(nm,S[nm]); r.sort(key=lambda q:-q[0]); print(r[:14])
o=[]
for j,(i,q,p) in enumerate(P):
    for k in T.query(q):
        if k<=j: continue
        a=q.intersection(P[k][1]).area; h=min(q.area,P[k][1].area)
        if a>4 and a<.5*h and q.area<400 and P[k][1].area<400: o.append((round(a),i,P[k][0],round(q.centroid.x),round(q.centroid.y)))
print('small buildings running into each other',len(o),sorted(o,reverse=True)[:20])
json.dump(dict(sizes=S,overlaps=o),open(W+'/out/houses.json','w'))
