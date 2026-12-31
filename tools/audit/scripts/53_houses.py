"""Detached houses that OpenStreetMap lacks: drawn outline against Microsoft's, where one outline meets one house. Run after 30_unmapped.py"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from shapely.geometry import Polygon; from shapely.strtree import STRtree
C=json.load(open(W+'/model/city.json')); P=[Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0) for p in C['parts']]; ids=[i for i in json.load(open(W+'/out/unmapped.json'))['ids'] if 40<P[i].area<700]
ms=[Polygon([xz(*c[:2]) for c in f['geometry']['coordinates'][0]]).buffer(0) for f in json.load(open(W+'/dl/ms/ms_local.json'))['features']]; t=STRtree(ms); R=[]
for i in ids:
    k=[j for j in t.query(P[i]) if ms[j].intersection(P[i]).area>.5*min(ms[j].area,P[i].area)]
    if len(k)==1 and sum(ms[k[0]].intersection(P[u]).area>.3*P[u].area for u in ids)==1: m=ms[k[0]]; R.append((i,m.intersection(P[i]).area/m.union(P[i]).area,P[i].area/m.area))
a=np.array(R); o=dict(n=len(a),iou=round(float(np.median(a[:,1])),2),iou_over_07=round(float((a[:,1]>.7).mean()),2),size=round(float(np.median(a[:,2])),2),over_13=round(float((a[:,2]>1.3).mean()),2),worst=[(int(q[0]),round(q[1],2),round(q[2],2)) for q in sorted(R,key=lambda q:q[1])[:15]]); json.dump(o,open(W+'/out/houses_detached.json','w')); print(o)
