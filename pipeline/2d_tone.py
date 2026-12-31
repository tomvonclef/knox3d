# How light or dark each stretch of paving is, and which way it leans in color, against the average for its kind. Fresh asphalt is near black, old
# asphalt pale gray, and one car park changes from one to the other along a straight edge. The photo is cut into flat regions and only each region's
# median is kept: cars, lines, shadows and trees are left out, so nothing of the picture itself remains.
# usage: 2d_tone.py <workdir> <out>
import sys, time, numpy as np; from concurrent.futures import ThreadPoolExecutor; from PIL import Image; from scipy import ndimage as ndi; from skimage.segmentation import felzenszwalb
W, OUT = sys.argv[1:3]; t0 = time.time(); L = np.load(f'{W}/land.npz'); C = np.load(f'{W}/city.npz'); N = 2048
im = L['relit'].reshape(3, N, 2, N, 2).astype(np.float32).mean((2, 4)); half = lambda a: a.reshape(N, 2, N, 2).mean((1, 3)) > .5
road, lot, soft, can, bld, wet, foot = (half(L[k]) for k in ('road', 'lot', 'soft', 'canopy', 'bld', 'wet', 'foot')); kind = L['kind'][::2, ::2]; deck = C['deckOn']; hid = np.load(f'{W}/hidden.npy')
hard = ~(soft | bld | wet) & (kind < 3); lum = im.mean(0); S = ndi.gaussian_filter(C['S'].astype(np.float32), 1.5) > .12
bad = can | S | hid | ~hard | (ndi.binary_dilation(deck, iterations=9) & ~deck)
def fill(v, bad):                                       # median of the good pixels nearby, coarse to fine
    j, i = ndi.distance_transform_edt(bad, return_distances=False, return_indices=True); return v[..., j, i]
m1 = ndi.median_filter(fill(lum, bad), 13); car = np.abs(lum - m1) > 20; bad2 = bad | ndi.binary_dilation(car, iterations=1)
cls = np.where(deck, 4, np.where(road, 1, np.where(lot, 2, np.where(kind > 0, 5, 3)))) * hard
out = np.ones((3, N, N), np.float32)
def tone(q):
    m = cls == q; g = m & ~bad2; v = fill(im, ~g); v = np.stack([ndi.median_filter(a, 9) for a in v]); ref = np.median(im[:, g], 1)
    seg = felzenszwalb(np.where(m, v, 0).transpose(1, 2, 0) / 255, scale=60, sigma=.6, min_size=150) + 1; seg = np.where(m, seg, 0); n = seg.max() + 1; idx = np.arange(n); o = np.argsort(seg[g], kind='stable'); lab = seg[g][o]; st = np.searchsorted(lab, idx); en = np.searchsorted(lab, idx, 'right')
    med = np.array([np.median(im[:, g][:, o[a:b]], 1) if b - a > 25 else ref for a, b in zip(st, en)]); r = (np.maximum(med, 8) / ref) ** 2.2; r = 1 + (r - 1) * np.clip((en - st) / 150, 0, 1)[:, None]; v = r[seg[m]].T.astype(np.float32); print(q, 'median', ref.round(), 'regions', int((en - st > 25).sum()), 'spread', np.percentile(r.mean(1)[en - st > 200], [5, 25, 50, 75, 95]).round(2), round(time.time() - t0, 1)); return q, v
with ThreadPoolExecutor(4) as P:                         # threads, not processes: on macOS a new process runs this whole script again
    for q, v in P.map(tone, (3, 2, 1, 4, 5)): out[:, cls == q] = v
g = out.mean(0); out = g + (out - g) * .8; out = fill(np.clip(out, .3, 1.9), cls == 0)
Image.fromarray(np.rint(out / 2 * 255).astype('u1').transpose(1, 2, 0)).save(f'{OUT}/tone.webp', quality=82, method=5); Image.fromarray(np.where(cls > 0, np.clip(out * 110, 0, 255), 30).astype('u1').transpose(1, 2, 0)).save(f'{W}/tone.png')
import os; print('tone.webp', os.path.getsize(f'{OUT}/tone.webp'), round(time.time() - t0, 1))
