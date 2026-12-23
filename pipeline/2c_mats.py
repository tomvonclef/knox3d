"""Pack the scanned ground materials (CC0, from Patch's library) into two strips: colour with its average divided out, so the shader sets the tone, and normals.
python 2c_mats.py <folder of *_baseColor.jpg / *_normal.jpg> <out data dir>"""
import sys, os, numpy as np
from PIL import Image
I, OUT = sys.argv[1:3]; N = 512
L = ['aerialAsphalt01', 'asphalt02', 'asphalt04', 'floorBricks02', 'grass004', 'leafyGrass', 'forestLeaves02', 'gravelStones', 'gravelFloor', 'greyRoof01', 'rockyGravel']    # order = layer number in src/land.js
lin = lambda a: np.where(a <= .04045, a/12.92, ((a + .055)/1.055)**2.4); enc = lambda a: np.where(a <= .0031308, a*12.92, 1.055*np.clip(a, 0, 1)**(1/2.4) - .055)
def small(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255; return a
C, M = [], []
for n in L:
    a = lin(small(f'{I}/{n}_baseColor.jpg')); k = a.shape[0]//N; a = a.reshape(N, k, N, k, 3).mean((1, 3)); C.append(enc(np.clip(a/a.mean((0, 1))*.22, 0, 1)))
    b = small(f'{I}/{n}_normal.jpg')*2 - 1; b = b.reshape(N, k, N, k, 3).mean((1, 3)); l = a.mean(-1); M.append(np.stack([b[..., 0]*.5 + .5, b[..., 1]*.5 + .5, np.clip(l/l.mean()*.4, 0, 1)], -1))
for n, a in (('mat_c', C), ('mat_n', M)):
    Image.fromarray((np.concatenate(a)*255).round().astype('u1')).save(f'{OUT}/{n}.webp', quality=78, method=5); print(n, os.path.getsize(f'{OUT}/{n}.webp'))
