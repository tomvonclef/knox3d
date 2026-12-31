"""Canopy: share of the reference canopy (tall in 2016, green in 2025) under a drawn crown, and the bare patches left. Grass is green too, so the ground in
baseline/cleared.png, which was cleared after the survey, is left out. "counted" has the same numbers with it. Run after 10_trees.py"""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from scipy import ndimage as ndi
gone=np.array(Image.open(__file__.rsplit('/',2)[0]+'/baseline/cleared.png'))>0
v=np.load(W+'/model/veg.npz'); N=2048; ref=v['veg16']&v['green']; wood=ndi.uniform_filter(ref.astype('f4'),25)>.7; m=np.zeros((N,N),bool); T=json.load(open(W+'/model/trees.json'))
for t in T:
    r=t['crown']/2; x,z=t['x'],t['z']; i0,i1=int(max(0,x+1024-r)),int(min(N,x+1025+r)); j0,j1=int(max(0,z+1024-r)),int(min(N,z+1025+r))
    if i1>i0 and j1>j0: J,I=np.mgrid[j0:j1,i0:i1]; m[j0:j1,i0:i1]|=(I-1023.5-x)**2+(J-1023.5-z)**2<=r*r
def score(ref):
    l,k=ndi.label(ndi.binary_opening(ref&~m,iterations=2)); s=ndi.sum(l>0,l,range(1,k+1)); c=ndi.center_of_mass(l>0,l,range(1,k+1)); q=np.argsort(-s)[:20]
    return dict(covered=round(float((m&ref).sum()/ref.sum()),3),covered_woods=round(float((m&ref&wood).sum()/(ref&wood).sum()),3),bare_over_60=int((s>60).sum()),outside_reference=round(float((m&~ref).sum()/m.sum()),3),largest=[(round(c[a][1]-1024),round(c[a][0]-1024),int(s[a])) for a in q])
o=dict(trees=len(T),**score(ref&~gone),cleared_m2=int((ref&gone).sum()),counted=score(ref)); json.dump(o,open(W+'/out/canopy.json','w')); print(o)
