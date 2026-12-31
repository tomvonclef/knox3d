"""Ground near bridges. (a) every place where a street climbs or drops more than 28% over 8 m; (b) ground under decks against the survey's returns from below the deck"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import gzip; from scipy import ndimage as ndi; from shapely.geometry import LineString
g=np.fromfile(W+'/model/model_nodes.f32','<f4').reshape(513,513); C=json.load(open(W+'/model/city.json')); R=[]
for i,r in enumerate(C['roads']):
    if r[4] or r[2]>5: continue
    q=LineString(np.array(r[0]).reshape(-1,2)/10)
    if q.length<10: continue
    t=np.arange(0,q.length,1); P=np.array([q.interpolate(s).coords[0] for s in t]); h=ndi.map_coordinates(g,[(P[:,1]+1024)/4,(P[:,0]+1024)/4],order=1); k=np.max(np.abs(P),1)<1016
    if len(t)<10: continue
    d=abs(h[8:]-h[:-8])/8; d[~(k[8:]&k[:-8])]=0; s=np.flatnonzero(d>.28)
    for u in np.split(s,np.flatnonzero(np.diff(s)>8)+1) if len(s) else []:          # one street can have several: at least 8 m apart
        j=u[d[u].argmax()]; R.append(dict(slope=round(float(d[j]),2),road=i,name=r[3],x=round(P[j+4,0]),z=round(P[j+4,1])))
R.sort(key=lambda r:-r['slope']); p=np.load(W+'/model/points.npy',mmap_mode='r'); m=np.isin(p['c'],(2,17))&(abs(p['x'])<1020)&(abs(p['z'])<1020); x,y,z,c=[np.asarray(p[k])[m] for k in 'xyzc']; N=1020; K=(z+1020).astype(int)//2*N+(x+1020).astype(int)//2
hi=np.full(N*N,-99.); np.maximum.at(hi,K[c==17],y[c==17]); hi=ndi.maximum_filter(hi.reshape(N,N),3).ravel(); L=(c==2)&(hi[K]>-90)&(y<hi[K]-2.5); s=np.bincount(K[L],y[L],N*N); n=np.bincount(K[L],minlength=N*N); low=np.where(n>1,s/np.maximum(n,1),np.nan).reshape(N,N)
j,i=np.where(np.isfinite(low)&(low>.8)); e=ndi.map_coordinates(g,[(j*2-1019+1024)/4,(i*2-1019+1024)/4],order=1)-low[j,i]
o=dict(steep=R,steep_count=len(R),steep_streets=len({r['road'] for r in R}),under_deck_cells=len(e),under_deck_over2=round(float((abs(e)>2).mean()),4),under_deck_within1=round(float((abs(e)<1).mean()),3)); json.dump(o,open(W+'/out/ground.json','w'),indent=1); print({k:v for k,v in o.items() if k!='steep'}); [print(r) for r in R]
