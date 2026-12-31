import numpy as np, json
from pyproj import Transformer
from PIL import Image
import os; W=os.environ.get('AUDIT_W') or __file__.rsplit('/',2)[0]; REPO=os.environ.get('AUDIT_REPO','')
RES={'2025':.3,'2023':.6,'2021':.6,'2018':.6,'2016':.6}
to_ll=Transformer.from_crs(26917,4326,always_xy=True); to_xy=Transformer.from_crs(4326,26917,always_xy=True)
def ll(x,z): lo,la=to_ll.transform(236623+x,3983755-z); return la,lo
def xz(lon,lat): e,n=to_xy.transform(lon,lat); return np.asarray(e)-236623,3983755-np.asarray(n)
def H(k='bare'): return np.load(f'{W}/model/h_{k}.npy',mmap_mode='r')
def RGB(k='tree'): return np.load(f'{W}/model/rgb_{k}.npy',mmap_mode='r')
def naip(y): return np.load(f'{W}/dl/naip/{y}.npy',mmap_mode='r')
def naip_at(y,x,z,bands=(0,1,2)):
    from scipy.ndimage import map_coordinates
    a=naip(y); r=RES[y]; u=(np.asarray(x)+1152)/r-.5; v=(np.asarray(z)+1152)/r-.5
    return np.stack([map_coordinates(a[b],[v,u],order=1) for b in bands],-1)
def crop(y,cx,cz,half,px=640):
    a=naip(y); r=RES[y]; f=lambda t:int(round((t+1152)/r)); i0,i1,j0,j1=f(cx-half),f(cx+half),f(cz-half),f(cz+half)
    n=a.shape[1]; o=np.zeros((j1-j0,i1-i0,3),'u1'); J0,J1,I0,I1=max(j0,0),min(j1,n),max(i0,0),min(i1,n)
    if J1>J0 and I1>I0: o[J0-j0:J1-j0,I0-i0:I1-i0]=np.moveaxis(a[:3,J0:J1,I0:I1],0,-1)
    return Image.fromarray(o).resize((px,px),Image.LANCZOS)
def mcrop(k,cx,cz,half,px=640):
    a=RGB(k); f=lambda t:int(round((t+1024)*4)); i0,i1,j0,j1=f(cx-half),f(cx+half),f(cz-half),f(cz+half)
    o=np.zeros((j1-j0,i1-i0,3),'u1'); J0,J1,I0,I1=max(j0,0),min(j1,8192),max(i0,0),min(i1,8192)
    if J1>J0 and I1>I0: o[J0-j0:J1-j0,I0-i0:I1-i0]=a[J0:J1,I0:I1]
    return Image.fromarray(o).resize((px,px),Image.LANCZOS)
def lidar_img(cx,cz,half,px=640,lo=None,hi=None,what='top'):
    """2016 returns as shaded height at 0.5 m"""
    import functools
    p=_pts(); m=(abs(p['x']-cx)<half)&(abs(p['z']-cz)<half)&(p['r']==1); q=p[m]; n=int(half*2/.5); k=((q['z']-cz+half)*2).astype(int).clip(0,n-1)*n+((q['x']-cx+half)*2).astype(int).clip(0,n-1)
    h=np.full(n*n,-99.,'f4'); np.maximum.at(h,k,q['y']); h=h.reshape(n,n); from scipy import ndimage as ndi
    bad=h<-90; i=ndi.distance_transform_edt(bad,return_distances=False,return_indices=True); h=h[tuple(i)]; return shade(h,.5,px,lo,hi)
def model_h_img(cx,cz,half,px=640,k='bare',lo=None,hi=None):
    a=H(k); f=lambda t:int(round((t+1024)*4)); i0,i1,j0,j1=f(cx-half),f(cx+half),f(cz-half),f(cz+half); o=np.full((j1-j0,i1-i0),0,'f4'); J0,J1,I0,I1=max(j0,0),min(j1,8192),max(i0,0),min(i1,8192); 
    if J1>J0 and I1>I0: o[J0-j0:J1-j0,I0-i0:I1-i0]=np.asarray(a[J0:J1,I0:I1])/100
    return shade(o[::2,::2],.5,px,lo,hi)
def shade(h,res,px,lo,hi):
    import matplotlib; cm=matplotlib.colormaps['viridis']; lo=np.percentile(h,2) if lo is None else lo; hi=np.percentile(h,98) if hi is None else hi
    c=cm(np.clip((h-lo)/max(hi-lo,.1),0,1))[...,:3]; gy,gx=np.gradient(h,res); s=np.clip(.75-.35*(gx+gy)/np.sqrt(1+gx**2+gy**2),.25,1.1)
    return Image.fromarray(np.uint8(np.clip(c*s[...,None],0,1)*255)).resize((px,px),Image.NEAREST)
PARAPET=.4
def slab(half=1100):
    """The bridge decks as the survey saw them, parapets included: the height of the class 17 returns on 0.25 m cells from -half to half, and NaN off the decks.
    The returns are 0.7 m apart, so closing the gaps takes a circle of 1.5 m, rolled round the outside. It is the same at every angle, and bridges a gap of
    3 m between two decks. The last returns lie about .3 m inside the edge, which the circle gives back. The survey files the returns from the parapets under
    another class, so .4 m is added for each: without it, 24 bridges came out .8 m narrower than in the National Bridge Inventory."""
    from scipy import ndimage as ndi
    p=np.load(f'{W}/model/points.npy',mmap_mode='r'); m=np.asarray(p['c'])==17; x,z,y=[np.asarray(p[k])[m]+(half if k!='y' else 0) for k in 'xzy']; m=(x>0)&(z>0)&(x<2*half)&(z<2*half); x,z,y=x[m],z[m],y[m]
    N=8*half; k=(z*4).astype(int)*N+(x*4).astype(int); n=np.bincount(k,minlength=N*N).reshape(N,N).astype('f4'); s=np.bincount(k,y,N*N).reshape(N,N).astype('f4'); o=np.full((N,N),np.nan,'f4'); B,E=880,16
    for j in range(0,N,B):
        for i in range(0,N,B):          # in blocks with a margin, to save memory
            q=np.s_[max(j-E,0):j+B+E,max(i-E,0):i+B+E]; a=n[q]
            if not a.any(): continue
            d,near=ndi.distance_transform_edt(a==0,return_indices=True); on=ndi.distance_transform_edt(np.pad(d<=6,1,constant_values=True))[1:-1,1:-1]>4*(1.5-.3-PARAPET); h=ndi.uniform_filter(s[q],7)/np.maximum(ndi.uniform_filter(a,7),1e-6); h=np.where(on,h[tuple(near)],np.nan)
            J,I=j-q[0].start,i-q[1].start; b=h[J:J+B,I:I+B]; o[j:j+b.shape[0],i:i+b.shape[1]]=b
    return o
_P=None
def _pts():
    global _P
    if _P is None: _P=np.load(f'{W}/model/points.npy')
    return _P
