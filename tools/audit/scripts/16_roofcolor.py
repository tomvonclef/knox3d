"""Roof colour of every part against three aerials"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import shapely
from shapely.geometry import Polygon
C=json.load(open(f'{W}/model/city.json')); hb=np.asarray(H('bare')); A={'2025':(-.21,-.84),'2023':(.61,-.12),'2021':(-.52,-.5)}; hh={q['i']:q for q in json.load(open(f'{W}/out/heights.json'))}; R=[]; M=RGB('bare'); T=np.asarray(H('tree'))
for i,p in enumerate(C['parts']):
    q=Polygon(np.array(p[0][0]).reshape(-1,2)/10).buffer(0).buffer(-2)
    if q.area<60: continue
    a,b,c,d=q.bounds; X,Z=np.meshgrid(np.arange(a,c,.75),np.arange(b,d,.75)); k=shapely.contains_xy(q,X,Z)&(np.maximum(abs(X),abs(Z))<1023); X,Z=X[k],Z[k]
    if len(X)<60: continue
    J,I=((Z+1024)*4).astype(int),((X+1024)*4).astype(int); top=np.median(hb[J,I]); s=(abs(hb[J,I]-top)<600)&(T[J,I]<=hb[J,I]+30)
    if s.sum()<50 or i not in hh: continue
    X,Z,J,I=X[s],Z[s],J[s],I[s]; r=dict(i=i,x=round(q.centroid.x),z=round(q.centroid.y),area=round(q.area),err=hh[i]['err'],model=np.median(M[J,I],0).tolist())
    lean=0
    for y,o in A.items(): r[y]=np.median(naip_at(y,X+o[0],Z+o[1],(0,1,2,3)),0).tolist()
    R.append(r)
m=np.array([r['model'] for r in R]); lum=lambda a:a[...,:3]@np.array([.3,.59,.11]); print(len(R))
for y in A:
    n=np.array([r[y] for r in R]); print(y,'corr',np.corrcoef(lum(m),lum(n))[0,1])
    rk=lambda v:v.argsort().argsort()/len(v)
n=np.array([[r[y][:3] for y in A] for r in R]); L=lum(n); L=(L-np.median(L,0))/np.percentile(abs(L-np.median(L,0)),68,axis=0); lm=lum(m); lm=(lm-np.median(lm))/np.percentile(abs(lm-np.median(lm)),68)
lo,hi=L.min(1),L.max(1)
for r,a,b,c in zip(R,lo,hi,lm): r.update(naip_lo=round(float(a),2),naip_hi=round(float(b),2),model_l=round(float(c),2))
br=[r for r in R if r['naip_lo']>.6 and r['model_l']<-.4 and abs(r['err'])<3]; dk=[r for r in R if r['naip_hi']<-.5 and r['model_l']>.6 and abs(r['err'])<3]
print('white in all three aerials, dark in the model',len(br),sum(r['area'] for r in br)); print('dark in all three aerials, light in the model',len(dk),sum(r['area'] for r in dk))
for q in(br,dk): print([(r['i'],r['x'],r['z'],r['area']) for r in sorted(q,key=lambda r:-r['area'])[:25]])
al=[r for r in R if max(r['naip_lo'],-r['naip_hi'])>.5]; print('roofs clearly light or dark in all aerials',len(al),'model agrees in sign',np.mean([np.sign(r['model_l'])==np.sign(r['naip_lo']+r['naip_hi']) for r in al]))
json.dump(R,open(f'{W}/out/roofcolor.json','w'))

bad=[r for r in al if np.sign(r['model_l'])!=np.sign(r['naip_lo']+r['naip_hi'])]; json.dump(dict(judged=len(al),wrong=len(bad),parts=[(r['i'],r['x'],r['z']) for r in bad]),open(f'{W}/out/roofsign.json','w')); print('wrong',len(bad),'of',len(al))
