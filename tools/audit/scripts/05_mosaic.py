"""Join the captures into 0.25 m arrays (row 0 = z -1024) and check alignment. usage: 05_mosaic.py <workdir>"""
import sys,numpy as np
from PIL import Image
W=sys.argv[1]
for k in('bare','tree'):
    h=np.lib.format.open_memmap(f'{W}/model/h_{k}.npy','w+','<i2',(8192,8192)); c=np.lib.format.open_memmap(f'{W}/model/rgb_{k}.npy','w+','u1',(8192,8192,3))
    for j in range(8):
        for i in range(8):
            s=np.s_[j*1024:j*1024+1024,i*1024:i*1024+1024]
            h[s]=np.fromfile(f'{W}/ortho/{i}_{j}_{k}.i16','<i2').reshape(1024,1024); c[s]=np.asarray(Image.open(f'{W}/ortho/{i}_{j}_{k}.png').convert('RGB'))
    h.flush(); c.flush(); print(k,h.min(),h.max(),(h==-32768).sum())
