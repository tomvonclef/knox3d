"""Every 2016 return against the drawn surface. PIPELINE CHECK: same source the model came from."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from scipy import ndimage as ndi
p=np.load(f'{W}/model/points.npy',mmap_mode='r'); x,z,y,c,r,n=[np.asarray(p[k]) for k in('x','z','y','c','r','n')]
ok=(abs(x)<1022)&(abs(z)<1022); x,z,y,c,r,n=[a[ok] for a in(x,z,y,c,r,n)]
h=np.asarray(H('bare')).astype('f4')/100
i=((x+1024)*4).astype(int); j=((z+1024)*4).astype(int)
best=np.full(len(x),1e9,'f4'); d0=h[j,i]-y
for dj in(-2,0,2):
    for di in(-2,0,2):
        d=h[np.clip(j+dj,0,8191),np.clip(i+di,0,8191)]-y; m=abs(d)<abs(best); best[m]=d[m]
R={}
def st(name,m):
    d=d0[m]; b=abs(best[m]); R[name]=dict(n=int(m.sum()),median=round(float(np.median(d)),3),mad=round(float(np.median(abs(d))),3),within_half_m_position_tolerance={f'<{t}':round(float((b<t).mean()),4) for t in(.25,.5,1,2)}); print(name,R[name])
gr=c==2; st('ground (class 2)',gr); st('buildings (class 6)',c==6); st('bridge decks (class 17)',c==17); st('water (class 9)',c==9)
json.dump(R,open(f'{W}/out/lidar.json','w'),indent=1)
# maps of disagreement on a 1 m grid: signed median-ish (mean) for ground and building
N=2048
def grid(m,v): k=(z[m]+1024).astype(int)*N+(x[m]+1024).astype(int); s=np.bincount(k,v[m],N*N); q=np.bincount(k,minlength=N*N); return np.where(q>0,s/np.maximum(q,1),np.nan).reshape(N,N).astype('f4')
np.savez_compressed(f'{W}/model/lidar1m.npz',ground=grid(gr,y),build=grid(c==6,y),bridge=grid(c==17,y),dg=grid(gr,best),db=grid(c==6,best),dbr=grid(c==17,best),water=grid(c==9,y),
 veg=grid((c==1)&(n>1)&(r<n),y), top=grid(np.isin(c,(1,2,6,17))&(r==1),y))
