"""Bridge decks: drawn width, side offset and height against 2016 returns (class 17), and width against the National Bridge Inventory."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from shapely.geometry import LineString
C=json.load(open(f'{W}/model/city.json')); hb=np.asarray(H('bare')).astype('f4')/100; ht=np.asarray(H('tree'))
p=np.load(f'{W}/model/points.npy',mmap_mode='r'); m=np.isin(np.asarray(p['c']),(17,)); x,z,y=[np.asarray(p[k])[m] for k in 'xzy']; N=4880
k=((z+1220)*2).astype(int)*N+((x+1220)*2).astype(int); s=np.bincount(k,y,N*N); n=np.bincount(k,minlength=N*N); from scipy import ndimage as ndi
n3=ndi.uniform_filter(n.reshape(N,N).astype('f4'),3); s3=ndi.uniform_filter(s.reshape(N,N).astype('f4'),3); br=np.where(n3>.05,s3/np.maximum(n3,1e-6),np.nan)
hm=lambda X,Z:hb[np.clip(((Z+1024)*4).astype(int),0,8191),np.clip(((X+1024)*4).astype(int),0,8191)]
hl=lambda X,Z:br[((Z+1220)*2).astype(int),((X+1220)*2).astype(int)]
off=np.arange(-25,25.01,.25); mid=len(off)//2
def extent(v,y0,tol):
    ok=np.isfinite(v)&(abs(v-y0)<tol); 
    if not ok[mid-4:mid+5].any(): return None
    c=mid if ok[mid] else mid-4+int(np.flatnonzero(ok[mid-4:mid+5])[0]); a=b=c
    while a>0 and ok[max(a-3,0):a].any(): a-=1
    while b<len(ok)-1 and ok[b+1:b+4].any(): b+=1
    return off[a],off[b]
R=[]
for i,d in enumerate(C['decks']):
    a=np.array(d[0]).reshape(-1,3)/10; q=LineString(a[:,:2]); 
    if d[2]==6 or q.length<20: continue
    rows=[]
    for t in np.arange(5,q.length-5,5):
        A=np.array(q.interpolate(t-1).coords[0]);B=np.array(q.interpolate(t+1).coords[0]); u=(B-A)/np.hypot(*(B-A)); c=(A+B)/2
        if max(abs(c))>1000: continue
        X=c[0]-u[1]*off; Z=c[1]+u[0]*off; mv=hm(X,Z); lv=hl(X,Z); s0=np.r_[0,np.cumsum(np.hypot(*np.diff(a[:,:2],axis=0).T))]; yc=np.interp(t,s0,a[:,2]); y0=hm(c[:1],c[1:])[0]
        if abs(y0-yc)>1.3: continue     # another bridge overhead
        me=extent(mv,y0,1.4); lc=lv[mid-4:mid+5]; le=extent(lv,np.nanmedian(lc),1.4) if np.isfinite(lc).any() and abs(np.nanmedian(lc)-y0)<2.5 else None
        if me and le: rows.append((me[1]-me[0],le[1]-le[0],(me[0]+me[1])/2-(le[0]+le[1])/2,y0-np.nanmedian(lc)))
    if len(rows)<3: continue
    r=np.array(rows); e=q.interpolate(.5,normalized=True); R.append(dict(deck=i,name=d[3],cls=d[2],x=round(e.x),z=round(e.y),length=round(q.length),data_w=d[1]/10,sections=len(r),model_w=round(float(np.median(r[:,0])),1),lidar_w=round(float(np.median(r[:,1])),1),offset=round(float(np.median(r[:,2])),2),absoff=round(float(np.median(abs(r[:,2]))),2),dy=round(float(np.median(r[:,3])),2),dymax=round(float(np.percentile(abs(r[:,3]),95)),2)))
json.dump(R,open(f'{W}/out/decks.json','w'),indent=1)
for r in R: print(r)
w=np.array([r['model_w']/r['lidar_w'] for r in R]); print(len(R),'median ratio',np.median(w),'median |dy|',np.median([abs(r['dy']) for r in R]),'median offset',np.median([r['absoff'] for r in R]))
one=[r for r in R if abs(r['data_w']-5.6)<.1]; print('single lane ramps',len(one),'model',np.median([r['model_w'] for r in one]),'lidar',np.median([r['lidar_w'] for r in one]))
