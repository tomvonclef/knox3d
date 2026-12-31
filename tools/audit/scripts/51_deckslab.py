"""Road decks: footprint agreement with the class 17 slab. Fits each road deck to the class 17 slab at its own height, splitting shared slabs halfway between neighbors. Prints footprint agreement before and after."""
import json,sys,numpy as np; from scipy import ndimage as ndi; from shapely.geometry import LineString,Polygon; from shapely.ops import unary_union; import shapely
from rasterio.features import rasterize; from affine import Affine
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]); from lib import W; C=json.load(open(W+'/model/city.json')); BAR=1.2
p=np.load(W+'/model/points.npy',mmap_mode='r'); m=(np.asarray(p['c'])==17)&(abs(np.asarray(p['x']))<1095)&(abs(np.asarray(p['z']))<1095); x,z,y=[np.asarray(p[k])[m] for k in 'xzy']; N=4400; k=((z+1100)*2).astype(int)*N+((x+1100)*2).astype(int); n=ndi.uniform_filter(np.bincount(k,minlength=N*N).reshape(N,N).astype('f4'),3); s=ndi.uniform_filter(np.bincount(k,y,N*N).reshape(N,N).astype('f4'),3); br=np.where(n>.05,s/np.maximum(n,1e-6),np.nan)
D=[]
for i,d in enumerate(C['decks']):
    a=np.array(d[0]).reshape(-1,3)/10; q=LineString(a[:,:2]); D.append(dict(i=i,q=q,a=a,w=d[1]/10,c=d[2],n=d[3],s=np.r_[0,np.cumsum(np.hypot(*np.diff(a[:,:2],axis=0).T))]))
road=[d for d in D if d['c']!=6 and d['q'].length>=20]; off=np.arange(-24,24.01,.25); mid=len(off)//2
def z_at(d,P): return np.interp(shapely.line_locate_point(d['q'],shapely.points(P)),d['s'],d['a'][:,2])
new=0
for d in road:
    T=np.arange(2.5,d['q'].length-1,5); E=[]
    near=[e for e in road if e is not d and e['q'].distance(d['q'])<40]
    for t in T:
        A,B=[np.array(d['q'].interpolate(v).coords[0]) for v in(t-1,t+1)]; u=(B-A)/np.hypot(*(B-A)); c=(A+B)/2; P=np.c_[c[0]-u[1]*off,c[1]+u[0]*off]
        if abs(c).max()>1020: E.append((np.nan,np.nan)); continue
        y0=np.interp(t,d['s'],d['a'][:,2]); v=br[((P[:,1]+1100)*2).astype(int),((P[:,0]+1100)*2).astype(int)]; ok=np.isfinite(v)&(abs(v-y0)<1.6)
        for e in near:
            pt=shapely.points(P); de=shapely.distance(e['q'],pt)-e['w']/2; same=abs(z_at(e,P)-y0)<1.6; ok&=~(same&(de<abs(off)-d['w']/2))
        if not ok[mid-6:mid+7].any(): E.append((np.nan,np.nan)); continue
        c0=mid-6+int(np.argmin(np.where(ok[mid-6:mid+7],abs(np.arange(-6,7)),99))); a=b=c0
        while a>0 and ok[max(a-4,0):a].any(): a-=1
        while b<len(off)-1 and ok[b+1:b+5].any(): b+=1
        E.append((off[a],off[b]))
    E=np.array(E).reshape(-1,2); g=np.isfinite(E[:,0])
    if g.sum()<3: d['fit']=None; continue
    F=np.stack([np.interp(T,T[g],ndi.median_filter(E[g,j],5,mode='nearest')) for j in(0,1)],1); wide=F[:,1]-F[:,0]
    if np.median(wide)<4: d['fit']=None; continue
    d['fit']=(T,F); new+=1
def shape(d,fit):
    if fit and d.get('fit'):
        T,F=d['fit']; L=[];R=[]
        for t,(a,b) in zip(T,F): 
            A,B=[np.array(d['q'].interpolate(v).coords[0]) for v in(t-1,t+1)]; u=(B-A)/np.hypot(*(B-A)); c=(A+B)/2; q=np.array([-u[1],u[0]]); L.append(c+q*a); R.append(c+q*b)
        return Polygon(L+R[::-1]).buffer(0)
    return d['q'].buffer(d['w']/2+BAR,cap_style='flat')
r=lambda G: rasterize([g for g in G if not g.is_empty],out_shape=(4000,4000),transform=Affine(.5,0,-1000,0,.5,-1000)).astype(bool)
ref=ndi.binary_closing(np.isfinite(br[200:4200,200:4200]),iterations=3); foot=r([d['q'].buffer(d['w']/2+2) for d in D if d not in road]); far=r([d['q'].buffer(30,cap_style='flat') for d in road]); ref&=far&~foot
w=[(d['w']+2*BAR,float(np.median(d['fit'][1][:,1]-d['fit'][1][:,0]))) for d in road if d.get('fit')]
# What is drawn, not what city.dat says, since some bridges get their own shape while the city loads. A cell counts as deck where the drawing stands within 1.6 m of the nearest surveyed deck and 1.5 m above the ground.
h=np.asarray(np.load(W+'/model/h_bare.npy',mmap_mode='r'))[::2,::2][48:-48,48:-48].astype('f4')/100; b=br[200:4200,200:4200]; t=ndi.distance_transform_edt(~np.isfinite(b),return_indices=True)[1]; bf=b[tuple(t)]
g=np.fromfile(W+'/model/model_nodes.f32','<f4').reshape(513,513); J,I=np.mgrid[0:4000,0:4000]; g=ndi.map_coordinates(g,[(J/2+24.25)/4,(I/2+24.25)/4],order=1); up=bf>g+1.5; ref&=up; near=r([d['q'].buffer(d['w']/2+5,cap_style='flat') for d in road])&~foot
a=(abs(h-bf)<1.6)&up&near
o=dict(iou=round(float((a&ref).sum()/(a|ref).sum()),3),missing_m2=int((ref&~a).sum()/4),over_air_m2=int((a&~ref).sum()/4),within_1m_data=round(float(np.mean([abs(p-q)<=1 for p,q in w])),2),decks=len(w)); json.dump(o,open(W+'/out/deckslab.json','w')); print(o)
if 'fit' in sys.argv:       # what one width and one sideways shift per deck could reach, eased in over the ends by the executing package
    def one(d):
        F=d['fit'][1]; l,h=np.median(F,axis=0); q=d['q'].parallel_offset(abs((l+h)/2),'left' if (l+h)<0 else 'right') if abs(l+h)>.2 else d['q']; return q.buffer((h-l)/2,cap_style='flat')
    f1=r([one(d) if d.get('fit') else shape(d,0) for d in road])&up&~foot; f2=r([shape(d,1) for d in road])&up&~foot
    for n,b_ in(('one width and shift',f1),('width varies',f2)): print(n,round(float((b_&ref).sum()/(b_|ref).sum()),3),'missing',int((ref&~b_).sum()/4),'over air',int((b_&~ref).sum()/4))
    for d in road:
        if d.get('fit'): l,h=np.median(d['fit'][1],axis=0); print(d['i'],d['n'],round(d['w']+2*BAR,1),'->',round(h-l,1),'shift',round((l+h)/2,1))
