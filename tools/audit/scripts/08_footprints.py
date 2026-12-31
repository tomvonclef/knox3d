"""Buildings: model against current OSM, FEMA/ORNL USA Structures and Microsoft footprints."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import xml.etree.ElementTree as ET, datetime
from shapely.geometry import Polygon,shape,box,Point
from shapely.ops import unary_union,transform
from shapely.strtree import STRtree
from collections import Counter
sq=box(-1015,-1015,1015,1015)
fix=lambda q:q if q.is_valid else q.buffer(0)
proj=lambda g:fix(transform(lambda a,b:xz(a,b),g))
C=json.load(open(f'{W}/model/city.json')); parts=[]
for i,pt in enumerate(C['parts']):
    if not pt[0] or len(pt[0][0])<6: continue
    q=fix(Polygon(np.array(pt[0][0]).reshape(-1,2)/10,[np.array(h).reshape(-1,2)/10 for h in pt[0][1:] if len(h)>=6])); 
    if q.area>1: parts.append((i,q,pt[1]/10,pt[2]/10,pt[3][0]))
Mu=unary_union([q for _,q,*_ in parts])
R=ET.parse(f'{W}/meta/osm_now.xml').getroot(); nd={n.get('id'):(float(n.get('lon')),float(n.get('lat'))) for n in R.iter('node')}
tg=lambda e:{t.get('k'):t.get('v') for t in e.findall('tag')}; ways={w.get('id'):w for w in R.iter('way')}
pts=lambda w:[nd[a.get('ref')] for a in w.findall('nd') if a.get('ref') in nd]
osm=[]
for w in ways.values():
    t=tg(w)
    if t.get('building','no')!='no' and len(pts(w))>3: osm.append(('w'+w.get('id'),t,w.get('timestamp'),w.get('version'),proj(Polygon(pts(w)))))
for r in R.iter('relation'):
    t=tg(r)
    if t.get('building','no')!='no' and t.get('type')=='multipolygon':
        from shapely.ops import polygonize,linemerge
        from shapely.geometry import LineString
        L=[LineString(pts(ways[m.get('ref')])) for m in r.findall('member') if m.get('role')=='outer' and m.get('ref') in ways and len(pts(ways[m.get('ref')]))>1]
        g=list(polygonize(unary_union(L))) if L else []
        if g: osm.append(('r'+r.get('id'),t,r.get('timestamp'),r.get('version'),proj(unary_union(g))))
usa=[(f['properties']['BUILD_ID'],f['properties'],proj(shape(f['geometry']))) for f in json.load(open(f'{W}/dl/usa_structures/usa.json'))['features']]
ms=[(k,f['properties'],proj(shape(f['geometry']))) for k,f in enumerate(json.load(open(f'{W}/dl/ms/ms_local.json'))['features'])]
hb=np.asarray(H('bare')).astype('f4')/100; g=np.fromfile(f'{W}/model/model_ground.f32','<f4').reshape(1024,1024)
def model_height(q):
    c=q.representative_point(); a,b,c2,d=q.bounds; i=[int((v+1024)*4) for v in(a,c2)]; j=[int((v+1024)*4) for v in(b,d)]
    s=hb[max(j[0],0):j[1],max(i[0],0):i[1]]; return float(np.median(hb[int((c.y+1024)*4),int((c.x+1024)*4)]-g[int((c.y+1024)/2),int((c.x+1024)/2)]))
out={}
def compare(name,L):
    miss=[];iou=[];off=[];every=[];tree=STRtree([q for _,q,*_ in parts])
    tot=0
    for id,pr,q in L:
        if q.is_empty or not sq.contains(q.centroid) or q.area<40: continue
        tot+=1; cov=q.intersection(Mu).area/q.area
        if cov<.3: miss.append((id,round(q.centroid.x),round(q.centroid.y),round(q.area),round(cov,2),round(model_height(q),1),pr)); every.append(0); continue
        ks=tree.query(q); mq=unary_union([parts[k][1] for k in ks if parts[k][1].intersection(q).area>.5*parts[k][1].area or parts[k][1].intersection(q).area>.5*q.area])
        if mq.is_empty: every.append(0); continue
        u=mq.intersection(q).area/mq.union(q).area; iou.append(u); every.append(u)
        if u>.75: off.append((mq.centroid.x-q.centroid.x,mq.centroid.y-q.centroid.y))
    o=np.array(off); s=dict(reference_buildings=tot,missing_in_model=len(miss),median_iou=round(float(np.median(iou)),3),share_iou_over_70=round(float(np.mean(np.array(iou)>.7)),3),compared=len(iou),all_over_70=round(float(np.mean(np.array(every)>.7)),3),matched_for_offset=len(o),median_dx=round(float(np.median(o[:,0])),2),median_dz=round(float(np.median(o[:,1])),2),median_centre_distance=round(float(np.median(np.hypot(*(o-np.median(o,0)).T))),2),p90_centre_distance=round(float(np.percentile(np.hypot(*(o-np.median(o,0)).T),90)),2))
    out[name]=dict(stats=s,missing=miss); print(name,s)
    return miss
m1=compare('osm_now',[(a,{'t':t,'ts':ts,'v':v},q) for a,t,ts,v,q in osm])
m2=compare('usa_structures',[(a,{'occ':t['PRIM_OCC'],'img':t['IMAGE_DATE'],'addr':t['PROP_ADDR']},q) for a,t,q in usa])
m3=compare('microsoft',[(a,t,q) for a,t,q in ms])
for nm,m in(('OSM',m1),('USA',m2)):
    for r in sorted(m,key=lambda r:-r[3]): print(nm,r[:6],str(r[6])[:170])
# model parts that no reference building supports
refs={'osm':unary_union([q for *_,q in osm]),'usa':unary_union([q for *_,q in usa]),'ms':unary_union([q for *_,q in ms])}
extra=[]
for i,q,b,t,st in parts:
    if q.area<40 or not sq.contains(q.centroid): continue
    cov={k:round(q.intersection(v).area/q.area,2) for k,v in refs.items()}
    if max(cov.values())<.3: extra.append((i,round(q.centroid.x),round(q.centroid.y),round(q.area),round(t-b,1),st,cov))
print('model parts supported by none',len(extra),'of',sum(q.area>=40 and sq.contains(q.centroid) for _,q,*_ in parts)); [print(' ',e) for e in extra]
out['extra']=extra; json.dump(out,open(f'{W}/out/footprints.json','w'),default=str)
new=[(a,t.get('name'),t.get('building'),ts,v,round(q.centroid.x),round(q.centroid.y)) for a,t,ts,v,q in osm if ts>'2026-06' and sq.contains(q.centroid)]
print('OSM buildings edited since 2026-06',len(new)); [print('  ',r) for r in sorted(new,key=lambda r:r[3])[-40:]]
