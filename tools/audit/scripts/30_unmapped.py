"""Buildings that OpenStreetMap lacks: outline quality against Microsoft's independent outlines, compared with mapped buildings"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import xml.etree.ElementTree as ET
from shapely.geometry import Polygon
from shapely.strtree import STRtree
from shapely.ops import unary_union
r=ET.parse(W+'/meta/osm_now.xml').getroot(); N={n.get('id'):xz(float(n.get('lon')),float(n.get('lat'))) for n in r.iter('node')}; B=[]
for w in r.iter('way'):
    if any(k.get('k') in('building','man_made','building:part') for k in w.findall('tag')):
        p=[N[n.get('ref')] for n in w.findall('nd') if n.get('ref') in N]
        if len(p)>3: B.append(Polygon(p).buffer(0))
for rel in r.iter('relation'):
    if any(k.get('k')=='building' for k in rel.findall('tag')):
        for m in rel.findall('member'):
            w=[x for x in r.iter('way') if x.get('id')==m.get('ref')]
            if w: p=[N[n.get('ref')] for n in w[0].findall('nd') if n.get('ref') in N]; B+= [Polygon(p).buffer(0)] if len(p)>3 else []
O=unary_union(B); ms=[Polygon([xz(*c[:2]) for c in f['geometry']['coordinates'][0]]).buffer(0) for f in json.load(open(W+'/dl/ms/ms_local.json'))['features']]; t=STRtree(ms); C=json.load(open(W+'/model/city.json')); R=[]
P=[Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0) for p in C['parts']]
un=[i for i,q in enumerate(P) if q.area>40 and max(abs(q.centroid.x),abs(q.centroid.y))<1000 and q.intersection(O).area<.15*q.area]
for i,q in enumerate(P):
    if q.area<60 or max(abs(q.centroid.x),abs(q.centroid.y))>1000: continue
    k=[ms[j] for j in t.query(q) if ms[j].intersection(q).area>.5*min(ms[j].area,q.area)]
    if len(k)!=1 or k[0].area>1.4*q.area*(1 if i in un else 1) and i not in un: continue
    m=k[0]; R.append((i,i in un,m.intersection(q).area/m.union(q).area,q.area/m.area))
a=np.array(R,float); o={}
for nm,s in(('mapped',a[a[:,1]==0]),('unmapped',a[a[:,1]==1])): o[nm]=dict(n=len(s),iou=float(np.median(s[:,2])),iou_over_07=float((s[:,2]>.7).mean()),ratio=float(np.median(s[:,3])),over13=float((s[:,3]>1.3).mean())); print(nm,o[nm])
print(len(un),un); print([(int(q[0]),round(P[int(q[0])].centroid.x),round(P[int(q[0])].centroid.y),round(q[3],2),round(q[2],2)) for q in sorted(R,key=lambda q:q[2]) if q[1]][:25]); json.dump(dict(stats=o,ids=un),open(W+'/out/unmapped.json','w'))
