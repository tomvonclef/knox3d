"""Ground under every street: model against 2016 ground returns along road centerlines, for main and for the open pull request 172"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from scipy import ndimage as ndi
from shapely.geometry import LineString
p=np.load(f'{W}/model/points.npy',mmap_mode='r'); m=np.asarray(p['c'])==2; x,z,y=[np.asarray(p[k])[m] for k in 'xzy']; N=2048; ok=(abs(x)<1023.9)&(abs(z)<1023.9); x,z,y=x[ok],z[ok],y[ok]; k=(z+1024).astype(int)*N+(x+1024).astype(int)
n=np.bincount(k,minlength=N*N).reshape(N,N); s=np.bincount(k,y,N*N).reshape(N,N); g=np.where(n>0,s/np.maximum(n,1),np.nan)
out={}
for nm,d in(('main',W+'/model'),):
    C=json.load(open(d+'/city.json')); G=np.fromfile(d+'/model_ground.f32','<f4').reshape(1024,1024); G=ndi.map_coordinates(G,[(np.arange(N)+.5-1)[:,None].repeat(N,1)/2,(np.arange(N)+.5-1)[None].repeat(N,0)/2],order=1,mode='nearest'); S=[]; tot=0
    for i,r in enumerate(C['roads']):
        a=np.array(r[0]).reshape(-1,2)/10; q=LineString(a)
        if q.length<4 or (len(r)>4 and r[4]): continue
        P=np.array([q.interpolate(t).coords[0] for t in np.arange(0,q.length,2)]); P=P[np.maximum(abs(P[:,0]),abs(P[:,1]))<1015]
        for a_,b_ in P:
            I,J=int(a_+1024),int(b_+1024); w=g[J-1:J+2,I-1:I+2]
            if np.isfinite(w).sum()<2: continue
            tot+=1; e=G[J,I]-np.nanmedian(w); S.append((a_,b_,e,i,r[3] if len(r)>3 else ''))
    e=np.array([q[2] for q in S]); print(nm,'samples',tot,'median',round(float(np.median(e)),3),'median abs',round(float(np.median(abs(e))),3),'<.25',(abs(e)<.25).mean().round(4),'<.5',(abs(e)<.5).mean().round(4),'>1',(abs(e)>1).mean().round(4),'>2',(abs(e)>2).mean().round(4))
    f=np.zeros((N,N),bool); 
    for a_,b_,c_,i,w in S:
        if abs(c_)>1.2: f[int(b_+1024),int(a_+1024)]=1
    l,c=ndi.label(ndi.binary_dilation(f,iterations=5)); K={}
    for a_,b_,c_,i,w in S:
        if abs(c_)>1.2: K.setdefault(int(l[int(b_+1024),int(a_+1024)]),[]).append((a_,b_,c_,i,w))
    L=[]
    for v in K.values():
        a=np.array([[q[0],q[1],q[2]] for q in v]); j=abs(a[:,2]).argmax(); L.append(dict(x=round(float(a[j,0])),z=round(float(a[j,1])),n=len(v),peak=round(float(a[j,2]),1),roads=sorted({q[4] or f'#{q[3]}' for q in v})[:4]))
    L.sort(key=lambda q:-q['n']*abs(q['peak'])); out[nm]=dict(n=tot,median_abs=float(np.median(abs(e))),within25=float((abs(e)<.25).mean()),within50=float((abs(e)<.5).mean()),over1=float((abs(e)>1).mean()),places=L); print(len(L)); [print('  ',q) for q in L[:32]]
json.dump(out,open(f'{W}/out/roadground.json','w'),indent=1)
