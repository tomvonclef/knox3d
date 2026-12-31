"""Trial for package 3: a pitched roof whose ridge steps down a slope, fitted as two roofs. CITY is the city.npz that 2_city.py wrote. usage: CITY=<file> roofs.py"""
import sys,os,json,re,numpy as np; PI=__file__.rsplit('/',4)[0]+'/pipeline'; sys.path.insert(0,PI); from shapely.geometry import Polygon,LineString; from shapely.ops import split; from rasterio.features import rasterize; from affine import Affine
src=open(PI+'/roofs.py').read().replace("    if e > .72 * flat or e > .9: return None\n","    LAST[:] = [t, round(e,2), round(flat,2), round(rise,1)]\n    if e > .72 * flat or e > .9: return None\n"); L=[]; ns={'LAST':L}; exec(src,ns); fit=ns['fit']
C=np.load(os.environ['CITY']); h=C['dsm']-C['dtm']; J=json.load(open(os.environ['AUDIT_W']+'/model/city.json')); W=os.environ['AUDIT_W']
def grid(p): 
    x0,z0,x1,z1=[int(np.floor(v)) for v in p.bounds]; m=rasterize([p],out_shape=(z1-z0+2,x1-x0+2),transform=Affine(1,0,x0,0,1,z0)).astype(bool); return m,h[z0+1024:z0+1024+m.shape[0],x0+1024:x0+1024+m.shape[1]],x0,z0
def stepped(p):
    r=p.minimum_rotated_rectangle; c=np.array(r.exterior.coords)[:4]; e=[c[1]-c[0],c[2]-c[1]]; q=int(np.hypot(*e[1])>np.hypot(*e[0])); u=e[q]; o=c[0] if q==0 else c[1]; w=e[1-q]*(1 if q==0 else -1); Lh=np.hypot(*u); best=None
    for t in np.arange(5,Lh-5,1):
        a=o+u*t/Lh; cut=LineString([a-w*3,a+w*3]); g=[k for k in split(p,cut).geoms if k.area>45]
        if len(g)!=2: continue
        s=0;ok=[]
        for k in g:
            L.clear(); f=fit(k,*grid(k)); ok.append(bool(L) and L[3]>=1.1); s+=(L[1] if L else 3)*k.area/p.area
        if best is None or s<best[0]: best=(round(s,2),t,ok)
    return best
if __name__=='__main__':
    for q in json.load(open(W+'/out/flatgables.json'))['flat']:
        a=np.array((J['parts'][q['i']][0][0] if isinstance(J['parts'][q['i']][0][0],list) else J['parts'][q['i']][0])).reshape(-1,2)/10; p=Polygon(a).buffer(0); L.clear(); f=fit(p,*grid(p)); L0=list(L); print(q['i'],q['x'],q['z'],'one roof: type,err,flat,rise',L0,'accepted' if f else 'rejected','fill',round(p.area/p.minimum_rotated_rectangle.area,2),'| two ridges err,cut,ok',stepped(p))
    # split ridge tried on every flat small part and on every accepted one
    P=[(i,Polygon(np.array(q[0][0] if isinstance(q[0][0],list) else q[0]).reshape(-1,2)/10).buffer(0),q) for i,q in enumerate(J['parts'])]; n=0; G=[]
    fl=json.load(open(W+'/out/flatgables.json'))['flat']; fl={q['i'] for q in fl}
    for i,p,q in P:
        if not(80<p.area<700) or p.geom_type!='Polygon' or max(map(abs,p.bounds))>1000: continue
        L.clear(); f=fit(p,*grid(p)); a=L[1] if f else None; m,hh,_,_=grid(p); v=hh[m]
        if f is None and np.percentile(v,95)<25 and np.median(v)>2.5:
            flat=float(np.minimum(abs(v-np.median(v)),3).mean()); s=stepped(p); n+=1
            if s and all(s[2]) and s[0]<.5*flat and s[0]<.45: G.append((i,round(p.centroid.x),round(p.centroid.y),round(flat,2),s[0],i in fl))
    print(n,'flat small parts tried; two ridges accepted on',len(G),G)
