import numpy as np, sys
from PIL import Image
from scipy import ndimage as ndi
W=sys.argv[1]; g=np.load(W+'/grids.npz'); a=np.load(W+'/naip4096.npy')
dsm=g['dsm'][64:-64,64:-64]; dtm=g['dtm'][64:-64,64:-64]
img=a[:3].reshape(3,2048,2,2048,2).mean(axis=(2,4)); lum=img.mean(0)
s=ndi.gaussian_filter(dsm,.6)[::2,::2]; L=lum[::2,::2]
def shadow(s,az,el,step=1.0,cell=2.0,maxd=220):
    dx,dy=np.sin(np.radians(az)),np.cos(np.radians(az)); out=np.zeros(s.shape,np.float32)-99; t=np.tan(np.radians(el))
    for d in np.arange(2,maxd,3.0):
        ox,oy=dx*d/cell,-dy*d/cell
        sh=ndi.shift(s,(-oy,-ox),order=0,mode='nearest'); out=np.maximum(out,sh-d*t-s)
    return out
best=None
flat=(ndi.gaussian_filter(np.abs(s-dtm[::2,::2]),2)<1.0)
for az in range(120,240,12):
    for el in (30,38,46):
        m=shadow(s,az,el)>0.5; v=L[flat&~m].mean()-L[flat&m].mean()
        if best is None or v>best[0]: best=(v,az,el)
v,a0,e0=best
for az in range(a0-9,a0+10,3):
    for el in range(e0-6,e0+7,3):
        m=shadow(s,az,el)>0.5; v=L[flat&~m].mean()-L[flat&m].mean()
        if v>best[0]: best=(v,az,el)
print('sun fit',best)
hs=(ndi.sobel(dsm,0)+ndi.sobel(dsm,1)); h=np.clip((dsm-dtm)*3.2+40+hs*2,0,255).astype(np.uint8)
Image.fromarray(h).resize((1400,1400)).save(W+'/ndsm.png')
st=dsm[1024+640:1024+1000,1024-640:1024-230]; st=(st-st.min())/(st.max()-st.min())*255
Image.fromarray(st.astype(np.uint8)).resize((820,720)).save(W+'/stad.png')
