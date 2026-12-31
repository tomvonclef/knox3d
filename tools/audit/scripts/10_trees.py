"""Trees: model crowns against NDVI in October 2025 and June-like leaf-on frames, and against the 2016 vegetation returns."""
import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
from scipy import ndimage as ndi
T=json.load(open(f'{W}/model/trees.json')); L=np.load(f'{W}/model/lidar1m.npz'); g=np.fromfile(f'{W}/model/model_ground.f32','<f4').reshape(1024,1024).repeat(2,0).repeat(2,1)
hb=np.asarray(H('bare'))[2::4,2::4]/100; ht=np.asarray(H('tree'))[2::4,2::4]/100; crown=(ht-hb)>1.5
c=np.arange(-1023.5,1024); X,Z=np.meshgrid(c,c)
nd={}
for y in('2025','2018'):
    b=naip_at(y,X,Z,(0,3)).astype('f4'); nd[y]=(b[...,1]-b[...,0])/np.maximum(b.sum(-1),1); b=naip_at(y,X,Z).mean(-1); nd[y+'v']=b
p=np.load(f'{W}/model/points.npy',mmap_mode='r'); m=(np.asarray(p['c'])==1)&(np.asarray(p['r'])==1); x,z,y=[np.asarray(p[k])[m] for k in 'xzy']; ok=(abs(x)<1024)&(abs(z)<1024); x,z,y=x[ok],z[ok],y[ok]
chm=np.full((2048,2048),-1.,'f4'); i,j=(x+1024).astype(int),(z+1024).astype(int); np.maximum.at(chm,(j,i),y-g[j,i]); 
bld=(hb-g)>2.2; multi=np.zeros_like(chm); m2=(np.asarray(p['c'])==1)&(np.asarray(p['n'])>1); a,b=np.asarray(p['x'])[m2],np.asarray(p['z'])[m2]; ok=(abs(a)<1024)&(abs(b)<1024); np.add.at(multi,((b[ok]+1024).astype(int),(a[ok]+1024).astype(int)),1)
veg16=(chm>3)&(ndi.uniform_filter(multi,3)>1)&~bld&(chm<45)
thr=.12
print('NDVI 2025 percentiles in model crowns',np.percentile(nd['2025'][crown&veg16],[5,25,50,75]),'elsewhere paved',np.percentile(nd['2025'][~crown&~veg16&~bld],[25,50,75]))
from skimage.filters import threshold_otsu
thr=float(threshold_otsu(nd['2025'][::3,::3])); print('threshold',thr)
thr=.05
green=nd['2025']>thr; far=np.maximum(abs(X),abs(Z))<1010
tex=ndi.generic_gradient_magnitude(ndi.gaussian_filter(nd['2025v'],.7),ndi.sobel); tex=ndi.uniform_filter(tex,7)
R={}
R['canopy_2016_m2']=int((veg16&far).sum()); R['still_green_2025']=round(float(green[veg16&far].mean()),3)
ref=veg16&green&far; R['reference_canopy_m2 (tall in 2016, green in 2025)']=int(ref.sum()); 
near=ndi.binary_dilation(crown,iterations=2)
R['reference_canopy_under_a_model_crown']=round(float(crown[ref].mean()),3); R['same_within_2m']=round(float(near[ref].mean()),3)
R['model_canopy_m2']=int((crown&far).sum()); R['model_canopy_on_green_2025']=round(float(ndi.binary_dilation(green,iterations=1)[crown&far].mean()),3)
# trees one by one
rows=[]
for t in T:
    x0,z0=t['x'],t['z']; 
    if max(abs(x0),abs(z0))>1010: continue
    r=max(1.5,t['crown']/2); d=(X[0]-x0)**2; e=(Z[:,0]-z0)**2; i0,i1=int(x0-r+1024),int(x0+r+1025); j0,j1=int(z0-r+1024),int(z0+r+1025); s=np.s_[max(j0,0):j1,max(i0,0):i1]; disc=(X[s]-x0)**2+(Z[s]-z0)**2<r*r
    if disc.sum()<3: continue
    ch=chm[s][disc]; hh=float(np.percentile(ch,95)); rows.append((x0,z0,t['h'],t['crown'],float(green[s][disc].mean()),hh,float((ch>2.5).mean()),float(bld[s][disc].mean()),float(nd['2025'][s][disc].mean())))
A=np.array(rows); R['trees']=len(A); big=A[:,2]>5
R['trees_with_under_20%_green_in_crown']=int((A[:,4]<.2).sum()); R['trees_over_5m_neither_green_2025_nor_tall_2016']=int(((A[:,4]<.2)&(A[:,6]<.2)&big).sum())
q=(A[:,6]>.6)&(A[:,4]>.5); dh=A[q,2]-A[q,5]; R['height_vs_2016_p95']=dict(n=int(q.sum()),median=round(float(np.median(dh)),2),median_abs=round(float(np.median(abs(dh))),2),within_2m=round(float((abs(dh)<2).mean()),3),within_4m=round(float((abs(dh)<4).mean()),3))
lab,n=ndi.label(ndi.binary_opening(ref&~near,iterations=2)); sz=ndi.sum(np.ones_like(lab),lab,range(1,n+1)); cm=ndi.center_of_mass(lab>0,lab,range(1,n+1)); o=np.argsort(-sz)[:40]; miss=[(round(cm[k][1]-1024),round(cm[k][0]-1024),int(sz[k])) for k in o]
R['largest_missing_canopy_patches']=miss; R['missing_patches_over_60m2']=int((sz>60).sum())
sus=[tuple(round(v,1) for v in a) for a in A[(A[:,4]<.2)&(A[:,6]<.2)&big]]; json.dump(dict(stats=R,suspect=sus),open(f'{W}/out/trees.json','w'),indent=1)
for k,v in R.items(): print(k,v)
with open(__file__.rsplit('/',2)[0]+'/baseline/unseen.json') as q: known=json.load(q)
print(len(sus),'not on the list in baseline/unseen.json:',[s for s in sus if all(np.hypot(s[0]-k['x'],s[1]-k['z'])>.2 for k in known)])
import gzip                                                                     # for test/treeCover.test.js: a bit for each square meter that was tall in 2016 or is green in 2025, 1 at the west end of each byte
with open(f'{W}/out/seen.gz','wb') as q: q.write(gzip.compress(np.packbits((chm>2.5)|green).tobytes(),9,mtime=0))
np.savez_compressed(f'{W}/model/veg.npz',veg16=veg16,green=green,crown=crown,bld=bld)
