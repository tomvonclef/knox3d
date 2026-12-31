"""Trees whose height came from an overhead wire: the modeled height stands far above nearly all 2016 crown returns"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from sheet import *
p=np.load(W+'/model/points.npy'); p=p[(np.isin(p['c'],(1,3,4,5)))&(p['r']==1)]; k=((p['z']+1220)//10).astype(int)*250+((p['x']+1220)//10).astype(int); o=np.argsort(k); p=p[o]; k=k[o]; st=np.searchsorted(k,np.arange(250*250+1)); R=[]
for t in json.load(open(W+'/model/trees.json')):
    if t['h']<9: continue
    r=max(2.5,t['crown']/2); q=[]
    for j in range(int((t['z']-r+1220)//10),int((t['z']+r+1220)//10)+1):
        for i in range(int((t['x']-r+1220)//10),int((t['x']+r+1220)//10)+1): a=j*250+i; q.append(p[st[a]:st[a+1]])
    q=np.concatenate(q); q=q[(q['x']-t['x'])**2+(q['z']-t['z'])**2<r*r]; h=q['y']-t['y']; h=h[h>2]
    if len(h)<25: continue
    c=np.sort(h); body=np.percentile(h,85); gap=np.diff(c); j=gap[int(.5*len(c)):]; jump=float(j.max()) if len(j) else 0; at=float(c[int(.5*len(c))+j.argmax()]); above=(h>at+.1).mean()
    R.append(dict(id=t.get('id',t.get('i')),x=round(t['x']),z=round(t['z']),h=round(t['h'],1),body=round(float(body),1),jump=round(jump,1),crown_top=round(at,1),above=round(float(above),3),n=len(h)))
B=[r for r in R if r['jump']>3 and r['h']>r['crown_top']+3.5]; B.sort(key=lambda r:r['crown_top']-r['h']); print(len(R),'tall trees checked',len(B),'stand on a wire'); [print(r) for r in B[:30]]; print([r for r in R if abs(r['x']-329)<4 and abs(r['z']-349)<4])
json.dump(dict(checked=len(R),wire=B),open(W+'/out/wiretrees.json','w'),indent=1)
