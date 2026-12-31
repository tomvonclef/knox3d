"""Per building part: drawn roof against the 2016 returns inside it. PIPELINE CHECK. Parts whose site changed after 2016 are listed, not hidden."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from scipy.spatial import cKDTree
from shapely.geometry import Polygon
import shapely
p=np.load(f'{W}/model/points.npy',mmap_mode='r'); c=np.asarray(p['c']); m=np.isin(c,(1,6))&(np.asarray(p['r'])==1); x,z,y,cc=[np.asarray(p[k])[m] for k in 'xzyc']
g=np.fromfile(f'{W}/model/model_ground.f32','<f4').reshape(1024,1024); C=json.load(open(f'{W}/model/city.json')); hb=H('bare')
order=np.argsort(((z+1220)//8).astype(int)*400+((x+1220)//8).astype(int)); x,z,y,cc=x[order],z[order],y[order],cc[order]; key=((z+1220)//8).astype(int)*400+((x+1220)//8).astype(int)
P=[]
for i,pt in enumerate(C['parts']):
    if not pt[0] or len(pt[0][0])<6: continue
    q=Polygon(np.array(pt[0][0]).reshape(-1,2)/10,[np.array(h).reshape(-1,2)/10 for h in pt[0][1:] if len(h)>=6]); q=q if q.is_valid else q.buffer(0); e=q.buffer(-1.5)
    if e.area<25 or max(map(abs,q.bounds))>1020: continue
    a,b,c2,d=e.bounds; I=[]
    for r in range(int((b+1220)//8),int((d+1220)//8)+1): lo,hi=np.searchsorted(key,[r*400+int((a+1220)//8),r*400+int((c2+1220)//8)+1]); I.append(np.arange(lo,hi))
    I=np.concatenate(I); I=I[shapely.contains_xy(e,x[I],z[I])]
    if len(I)<25: continue
    ground=float(np.median(g[((z[I]+1024)/2).astype(int),((x[I]+1024)/2).astype(int)])); I=I[y[I]>ground+2] if (y[I]>ground+2).mean()>.5 else I
    mh=np.asarray(hb[((z[I]+1024)*4).astype(int),((x[I]+1024)*4).astype(int)])/100; d=mh-y[I]
    P.append(dict(i=i,x=round(q.centroid.x,1),z=round(q.centroid.y,1),area=round(q.area),n=len(I),b6=round(float((cc[I]==6).mean()),2),base=pt[1]/10,top=pt[2]/10,rise=(pt[6] or 0)/10 if isinstance(pt[6],(int,float)) else 0,lidar_med=round(float(np.median(y[I])),2),lidar_p95=round(float(np.percentile(y[I],95)),2),model_med=round(float(np.median(mh)),2),err=round(float(np.median(d)),2),mad=round(float(np.median(abs(d))),2),bad2=round(float((abs(d)>2).mean()),2),height=round(float(np.median(y[I]))-ground,1)))
json.dump(P,open(f'{W}/out/heights.json','w'))
e=np.array([q['err'] for q in P]); md=np.array([q['mad'] for q in P]); t=np.array([q['top']-q['lidar_med'] for q in P]); w=np.array([q['area'] for q in P]); flat=np.array([q['mad'] for q in P])
print(len(P),'parts; median err',np.median(e),'median |err|',np.median(abs(e)),{k:round(float((abs(e)<k).mean()),3) for k in(.25,.5,1,1.3,2,3,5)}); print('mad',{k:round(float((md<k).mean()),3) for k in(.25,.5,1,2,3)})
print('wall top minus survey median',np.median(t),{k:round(float((abs(t)<k).mean()),3) for k in(.25,.5,1,2,3)})
print('err histogram',np.histogram(e,[-60,-5,-3,-2,-1.5,-.9,-.5,-.25,.25,.5,.9,1.5,2,3,5,60]))
for q in sorted(P,key=lambda q:-abs(q['err']))[:45]: print({k:q[k] for k in('i','x','z','area','b6','height','lidar_med','lidar_p95','model_med','top','err','mad')})
