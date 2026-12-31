"""Roofs drawn flat that the survey shows as a gable: across the short axis, height falls evenly from a ridge"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from sheet import *
import shapely
from shapely.geometry import Polygon,Point
C=json.load(open(W+'/model/city.json')); P=np.load(W+'/model/points.npy'); P=P[(P['c']==6)&(P['r']==1)]; hb=np.asarray(H('bare')); R=[]; n=0; pitched=0
hh={q['i']:q for q in json.load(open(W+'/out/heights.json'))}
for i,p in enumerate(C['parts']):
    q=Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0)
    if i not in hh or not 60<q.area<1500 or abs(hh[i]['err'])>3 or max(map(abs,q.bounds))>1015: continue
    m=q.minimum_rotated_rectangle; 
    if q.area/m.area<.8: continue
    c=np.array(m.exterior.coords)[:4]; a,b=c[1]-c[0],c[2]-c[1]; L,S=(a,b) if np.hypot(*a)>np.hypot(*b) else (b,a); hw=np.hypot(*S)/2; s=S/np.hypot(*S); o=np.array(m.centroid.coords[0]); bx=q.bounds
    w=P[(P['x']>bx[0])&(P['x']<bx[2])&(P['z']>bx[1])&(P['z']<bx[3])]; w=w[shapely.contains_xy(q.buffer(-.7),w['x'],w['z'])]
    if len(w)<80: continue
    v=abs((w['x']-o[0])*s[0]+(w['z']-o[1])*s[1]); y=w['y'].astype(float); k=abs(y-np.median(y))<4; v,y=v[k],y[k]; n+=1
    l=L/np.hypot(*L); u=((w['x']-o[0])*l[0]+(w['z']-o[1])*l[1])[k]; hl=np.hypot(*L)/2; bins=np.clip(((u/hl+1)*3).astype(int),0,5); A=np.c_[v*0+v,*[(bins==j).astype(float) for j in range(6)]]; A=A[:,[1,0,2,3,4,5,6]]; f,*_=np.linalg.lstsq(A,y,rcond=None); B0=np.delete(A,1,1); r0=np.std(y-B0@np.linalg.lstsq(B0,y,rcond=None)[0]); r1=np.std(y-A@f); drop=-f[1]*hw
    J=((w['z']+1024)*4).astype(int),((w['x']+1024)*4).astype(int); hm=hb[J]/100.; hm=hm[k]; g,*_=np.linalg.lstsq(A,hm,rcond=None); md=-g[1]*hw
    if drop>1 and r1<.66*r0:
        pitched+=1
        if md<.35*drop: R.append(dict(i=i,x=round(q.centroid.x),z=round(q.centroid.y),area=round(q.area),survey_drop=round(float(drop),1),model_drop=round(float(md),1)))
print(n,'simple outlines;',pitched,'gabled in the survey;',len(R),'of them drawn flat'); R.sort(key=lambda r:-r['area']*r['survey_drop']); [print(r) for r in R[:20]]; json.dump(dict(checked=n,gabled=pitched,flat=R),open(W+'/out/flatgables.json','w'),indent=1)
U=[Polygon([xz(*c[:2]) for c in f['geometry']['coordinates'][0]]).buffer(0) for f in json.load(open(W+'/dl/ms/ms_local.json'))['features']]
from shapely.geometry import shape
V=[]
for f in json.load(open(W+'/dl/usa_structures/usa.json'))['features']:
    s=shape(f['geometry']); s=max(s.geoms,key=lambda g:g.area) if s.geom_type.startswith('Multi') else s; V.append(Polygon([xz(*c[:2]) for c in s.exterior.coords]).buffer(0))
for a,b in((834,973),(752,912),(-956,-673),(-969,-702),(541,961),(490,977),(973,421),(235,-20),(42,-527)): print(a,b,'Microsoft',[round(q.area) for q in U if q.distance(Point(a,b))<4],'FEMA',[round(q.area) for q in V if q.distance(Point(a,b))<4])
