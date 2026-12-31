"""Trial for package 3: every traced house keeps its number, and its outline is refitted to the survey's building returns nearest to it. Microsoft's outlines only score the result."""
import sys,json,numpy as np; sys.path.insert(0,__file__.rsplit('/',2)[0]+'/scripts'); from lib import *; from scipy import ndimage as ndi; from shapely.geometry import Polygon,shape,box; from shapely.strtree import STRtree; from shapely import affinity
from rasterio.features import shapes; from affine import Affine; import shapely
J=json.load(open(W+'/model/city.json')); P=[Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0) for p in J['parts']]; un=json.load(open(W+'/out/unmapped.json'))['ids']
p=np.load(W+'/model/points.npy',mmap_mode='r'); m=(np.asarray(p['c'])==6)&(abs(np.asarray(p['x']))<1024)&(abs(np.asarray(p['z']))<1024); x,z=[np.asarray(p[k])[m] for k in 'xz']; N=4096; c6=np.zeros((N,N),bool); c6[((z+1024)*2).astype(int),((x+1024)*2).astype(int)]=1; print('class 6 points',m.sum())
c6=ndi.binary_opening(ndi.binary_closing(c6,iterations=2),iterations=2); lab,n=ndi.label(c6); polys=[(shape(g).buffer(0),v) for g,v in shapes(lab.astype('int32'),c6,transform=Affine(.5,0,-1024,0,.5,-1024))]; L=[q for q,_ in polys if q.area>25]; T=STRtree(L)
def square(q):
    """rectilinear outline in the building's own direction: rasterize along its axes, open, and take the union of strips"""
    r=q.minimum_rotated_rectangle; best=None
    for a in np.arange(0,90,2):
        b=affinity.rotate(q,-a,origin=(0,0)).bounds; s=(b[2]-b[0])*(b[3]-b[1])
        if best is None or s<best[0]: best=(s,a)
    a=best[1]; g=affinity.rotate(q,-a,origin=(0,0)); x0,z0,x1,z1=g.bounds
    if g.area/box(*g.bounds).area>.82: 
        # rectangle with the survey's area
        k=(g.area/box(*g.bounds).area)**.25; o=affinity.scale(box(*g.bounds),k,k)
    else:
        X=np.arange(x0,x1,1.); cells=[]
        zz=np.arange(z0,z1,1.); C=[box(u,v,u+1,v+1) for u in X for v in zz if g.intersection(box(u,v,u+1,v+1)).area>.5]; o=shapely.union_all(C).buffer(.8,join_style=2).buffer(-1.6,join_style=2).buffer(.8,join_style=2); o=max(o.geoms,key=lambda q:q.area) if o.geom_type=='MultiPolygon' else o; o=Polygon(o.exterior).simplify(.9) if not o.is_empty else g
    return affinity.rotate(o,a,origin=(0,0))
ms=[Polygon([xz(*c[:2]) for c in f['geometry']['coordinates'][0]]).buffer(0) for f in json.load(open(W+'/dl/ms/ms_local.json'))['features']]; U=[]
for f in json.load(open(W+'/dl/usa_structures/usa.json'))['features']:
    g=f['geometry']; R=g['rings'] if 'rings' in g else [r[0] for r in g['coordinates']] if g['type']=='MultiPolygon' else g['coordinates']; U.append(Polygon([xz(*c[:2]) for c in R[0]]).buffer(0))
from rasterio.features import rasterize
tr=Affine(.5,0,-1024,0,.5,-1024); ids=[i for i in un if 40<P[i].area<700]; other=rasterize([(P[i].buffer(.5),1) for i in range(len(P)) if i not in ids and P[i].area>1],out_shape=(N,N),transform=tr).astype(bool)
seed=rasterize([(P[i],k+1) for k,i in enumerate(ids)],out_shape=(N,N),transform=tr); d,(jj,ii)=ndi.distance_transform_edt(seed==0,return_indices=True); own=np.where(c6&~other&(d<8),seed[jj,ii],0); F={}
for k,i in enumerate(ids):
    x0,z0,x1,z1=P[i].buffer(6).bounds; J0,J1,I0,I1=[int(max(0,(v+1024)*2)) for v in(z0,z1,x0,x1)]; m=ndi.binary_opening(own[J0:J1,I0:I1]==k+1,iterations=2); l,n=ndi.label(m)
    if not n: continue
    a=np.bincount(l.ravel())[1:]/4; g=[max((shape(q).buffer(0) for q,v in shapes((l==t+1).astype('u1'),l==t+1,transform=Affine(.5,0,-1024+I0/2,0,.5,-1024+J0/2))),key=lambda q:q.area) for t in np.flatnonzero(a>max(20,.25*a.max()))]
    F[i]=[square(q) for q in g]
t=STRtree(ms)
def score(q):
    k=[ms[j] for j in t.query(q) if ms[j].intersection(q).area>.5*min(ms[j].area,q.area)]
    return None if len(k)!=1 else (k[0].intersection(q).area/k[0].union(q).area,q.area/k[0].area)
S0=[score(P[i]) for i in F]; S1=[score(q) for i in F for q in F[i]]
for n,S in(('traced',S0),('refitted',S1)): a=np.array([v for v in S if v]); print(n,'outlines',len(S),'matched',len(a),'median IoU',np.median(a[:,0]).round(2),'IoU>.7',(a[:,0]>.7).mean().round(2),'size ratio',np.median(a[:,1]).round(2),'over 1.3',(a[:,1]>1.3).mean().round(2),'under .7',(a[:,1]<.7).mean().round(2))
b=[(S0[k],max([(score(q) or (0,0)) for q in F[i]]+[(0,0)])) for k,i in enumerate(F)]; b=np.array([(x[0],y[0]) for x,y in b if x and y[0]]); print('same houses',len(b),'traced',np.median(b[:,0]).round(2),'refit',np.median(b[:,1]).round(2),'worse by >.1',(b[:,1]<b[:,0]-.1).sum())
solo=[i for i in F if (lambda k:len(k)==1 and sum(ms[k[0]].intersection(P[u]).area>.3*P[u].area for u in ids)==1)([j for j in t.query(P[i]) if ms[j].intersection(P[i]).area>.5*min(ms[j].area,P[i].area)])]
for n,G in(('detached traced',[P[i] for i in solo]),('detached refit',[max(F[i],key=lambda q:q.area) for i in solo if F[i]])): a=np.array([v for v in map(score,G) if v]); print(n,len(a),'median IoU',np.median(a[:,0]).round(2),'IoU>.7',(a[:,0]>.7).mean().round(2),'size',np.median(a[:,1]).round(2),'over 1.3',(a[:,1]>1.3).mean().round(2),'under .7',(a[:,1]<.7).mean().round(2))
w=[i for i in F if 1105<=i<=1160]; r=[P[i].area/max(1,sum(q.area for q in F[i])) for i in w if F[i]]; print('parts 1105-1160 traced/refit area',np.median(r).round(2)); print('no survey building left',[i for i in ids if i not in F],'split in two or more',[i for i in F if len(F[i])>1])
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; json.dump({i:[list(map(list,q.exterior.coords)) for q in F[i]] for i in F},open(W+'/out/housefit.json','w'))
f,ax=plt.subplots(3,4,figsize=(20,15)); w=[i for i in F if i>=1100]; w.sort(key=lambda q:P[q].centroid.x)
for A_,i in zip(ax.flat,w[::max(1,len(w)//12)][:12]):
    c=P[i].centroid; h=26; A_.imshow(crop('2025',c.x,c.y,h,300),extent=[c.x-h,c.x+h,c.y+h,c.y-h]); A_.set_title(f'{i} {c.x:.0f},{c.y:.0f}')
    for j,q in enumerate(P):
        if q.distance(c)<40 and q.geom_type=='Polygon': A_.plot(*q.exterior.xy,'r',lw=1.2)
        if j in F and q.distance(c)<40: [A_.plot(*v.exterior.xy,'lime',lw=2.2) for v in F[j]]
    A_.set_xlim(c.x-h,c.x+h); A_.set_ylim(c.y+h,c.y-h)
plt.tight_layout(); plt.savefig(W+'/out/housefit.png',dpi=50)
