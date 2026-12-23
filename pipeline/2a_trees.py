"""Every tree crown: where it stands, how tall and how wide. A classifier learns tree from grass on the 2025 photo's four bands, with 2016 LiDAR as teacher,
so trees planted or grown since the flight appear and felled ones go.   python 2a_trees.py <workdir> <out data dir>  (after 2_city.py, before 2b_land.py)"""
import sys, gzip, time, numpy as np
from scipy import ndimage as ndi
from sklearn.ensemble import HistGradientBoostingClassifier
W, OUT = sys.argv[1:3]; N, H = 2048, 1024; t0 = time.time(); log = lambda *a: print(f'[{time.time()-t0:5.1f}s]', *a, flush=True)
C = np.load(f'{W}/city.npz'); im = np.load(f'{W}/naip4096.npy').astype(np.float32); nd = C['dsm'] - C['dtm']; dtm = C['dtm']; g = ndi.gaussian_filter
# ---- what each metre looks like, near and a little around
R, G, B, I = im; lum = (R + G + B)/3; dn = lambda m: m.reshape(N, 2, N, 2).mean((1, 3)); F = []
for s in (.8, 2.4, 6): r, gr, b, i = [dn(g(m, s)) for m in im]; l = (r + gr + b)/3; F += [l, i, (i - r)/(i + r + 1), (gr - (r + b)/2)/(l + 1), (r - b)/(l + 1)]
for s in (1.5, 4): m = g(lum, s); F += [dn(np.sqrt(np.maximum(g(lum*lum, s) - m*m, 0))), dn(np.sqrt(np.maximum(g(I*I, s) - g(I, s)**2, 0)))]
F.append(dn(ndi.gaussian_laplace(lum, 3))); F.append(dn(ndi.minimum_filter(g(lum, 1), 13))); X = np.stack(F, -1).reshape(-1, len(F)); del F
ndvi = X[:, 7].reshape(N, N); bld = C['bmask'] > 0; deck = C['deckOn'] > 0; wet = (C['river'] | C['pond']) > 0; hard = ndi.binary_dilation(bld, iterations=2) | ndi.binary_dilation(deck, iterations=5) | wet | ndi.binary_dilation(C['stad'], iterations=6)
tall = ndi.uniform_filter((nd > 3).astype(np.float32), 5); lm = X[:, 0].reshape(N, N)
# a crown is rough from above and a roof is flat; nothing leafy is as bright as a membrane roof or as blue as a deep shadow
mu = ndi.uniform_filter(nd, 5); rough = np.sqrt(np.maximum(ndi.uniform_filter(nd*nd, 5) - mu*mu, 0)); bright = ndi.uniform_filter(lm, 3) > 168; warm = X[:, 9].reshape(N, N)
tree = (tall > .85) & ~hard & ~bright & ((ndvi > .1) | ((ndvi > .02) & (rough > .9) & (warm > -.12))); low = (ndi.maximum_filter(nd, 5) < 1) & ~hard; roof = (tall > .85) & (rough < .5) & (ndvi < .06)
rs = np.random.default_rng(1); pick = lambda m, n: rs.choice(np.flatnonzero(m), min(n, int(m.sum())), replace=False); a, b, c = pick(tree, 55000), pick(low & (ndvi > .06), 55000), pick((low & (ndvi <= .06)) | roof | (bld & (ndvi < .1)), 50000)
idx = np.r_[a, b, c]; y = np.r_[np.ones(len(a)), np.zeros(len(b) + len(c))]; te = (idx // N // 128 + idx % N // 128) % 4 == 0      # checked on blocks it never saw
fit = lambda k: HistGradientBoostingClassifier(max_iter=110, learning_rate=.14, max_leaf_nodes=31).fit(X[idx[k]], y[k])
clf = fit(~te); q = clf.predict(X[idx[te]]); log('held-out agreement with the 2016 flight', round(float((q == y[te]).mean()), 3))
# grass in 2016 that looks like a tree now has grown one since: leave it out of the lesson and learn again
p0 = clf.predict_proba(X[idx])[:, 1]; clf = fit(~((y == 0) & (p0 > .4)) & ~((y == 1) & (p0 < .12)))
P = np.zeros(N*N, np.float32); vg = np.flatnonzero(((ndvi > -.04) & ~wet & ~deck).ravel()); P[vg] = clf.predict_proba(X[vg])[:, 1]; P = g(P.reshape(N, N), .8)
near = ndi.uniform_filter((nd > 2.5).astype(np.float32), 5); can = ((P > .5) | ((P > .25) & (near > .5) & (rough > .7))) & ~bright & (ndvi > -.01) & ~bld & ~wet & ~deck & ~(ndi.binary_dilation(C['stad'], iterations=3))
can = ndi.binary_opening(can, iterations=1); L, n = ndi.label(can); a = np.bincount(L.ravel()); can &= (a >= 5)[L]; log('canopy m2: lidar-only', int((C['can'] > 0).sum()), 'now', int(can.sum()))
# ---- crowns: tops where the canopy is thick or high; each patch of canopy goes to its nearest top
hgt = np.where(can & (near > .4), ndi.maximum_filter(np.minimum(nd, 34), 3), 0); ed = ndi.distance_transform_edt(can); grown = hgt < 2.5
sc = g(np.where(grown, ed*1.6, hgt*.5 + ed*.9), 1.3)*can; pk = (sc == ndi.maximum_filter(sc, footprint=np.hypot(*np.mgrid[-3:4, -3:4]) < 3.3)) & (sc > .75); J, K = np.where(pk); o = np.argsort(-sc[J, K]); J, K = J[o], K[o]
hh = np.where(grown[J, K], 0, g(hgt, 1)[J, K]*1.05); taken = np.zeros((N, N), bool); T = []
for j, i, h in zip(J, K, hh):
    r = int(np.clip(.15*h if h else ed[j, i]*.7, 2, 4))
    if taken[max(j-r, 0):j+r+1, max(i-r, 0):i+r+1].any(): continue
    taken[j, i] = True; T.append((j, i, h))
T = np.array(T); mk = np.zeros((N, N), int); mk[T[:, 0].astype(int), T[:, 1].astype(int)] = np.arange(len(T)) + 1; d, (jj, ii) = ndi.distance_transform_edt(mk == 0, return_indices=True); own = np.where(can & (d < 9), mk[jj, ii], 0)
ar = np.bincount(own.ravel(), minlength=len(T)+1)[1:]; cen = np.array(ndi.center_of_mass(np.ones_like(own), own, np.arange(len(T)) + 1)); rad = np.sqrt(ar/np.pi)*1.12; ok = ar >= 5; h = T[:, 2]
h = np.where(h > 0, h, np.clip(rad*2.5 + 1.5, 4, 13)); rad = np.clip(rad, 1.3, np.maximum(2.2, h*.62)); rad = np.minimum(rad, 8.5)
# ---- trunks stand beside the street, not in it
road = C['roadm'] > 0; dr, (rj, ri) = ndi.distance_transform_edt(road | bld | wet, return_indices=True); inv, (fj, fi) = ndi.distance_transform_edt(~(~road & ~bld & ~wet), return_indices=True); col = np.stack([dn(g(m, 2)) for m in im[:3]], -1); rows = []
for k in np.flatnonzero(ok):
    j, i = np.clip(np.round(cen[k] if own[tuple(np.clip(np.round(cen[k]).astype(int), 0, N-1))] == k+1 else T[k, :2]).astype(int), 0, N-1)
    if inv[j, i] > 0:
        if inv[j, i] > 7: continue
        j, i = fj[j, i], fi[j, i]
    rows.append((i - H + .5 + rs.uniform(-.4, .4), j - H + .5 + rs.uniform(-.4, .4), dtm[j, i], min(h[k], 34), rad[k], *col[int(T[k, 0]), int(T[k, 1])]))
A = np.array(rows, np.float32); A = A[(np.abs(A[:, 0]) < 1023) & (np.abs(A[:, 1]) < 1023)]; log('trees', len(A), 'height', np.percentile(A[:, 3], [10, 50, 90]).round(1), 'crown radius', np.percentile(A[:, 4], [10, 50, 90]).round(1))
b = b''.join([np.round(A[:, 0]*10).astype('<i2').tobytes(), np.round(A[:, 1]*10).astype('<i2').tobytes(), np.round(A[:, 2]*100 + 2000).astype('<u2').tobytes(), np.round(A[:, 3]*7).astype('u1').tobytes(), np.round(A[:, 4]*20).clip(0, 255).astype('u1').tobytes(), A[:, 5:].clip(0, 255).astype('u1').tobytes()])
open(f'{OUT}/trees.dat', 'wb').write(gzip.compress(b, 9, mtime=0)); np.savez(f'{W}/trees.npz', A=A, can=can)
