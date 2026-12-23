# Straightens the aerial photo. It was taken from one side, so everything tall leans east by its height times k: measured from roof edges, k grows
# from .09 at the west edge to .26 at the east. Reads naip_raw.npy (the photo as delivered) and city.npz (heights, from a first run of 2_city.py),
# writes naip4096.npy with every roof and crown over its own footprint, and the ground that a building hid filled from beside it.
# usage: 1c_lean.py <workdir>
import sys, numpy as np; from scipy import ndimage as ndi
W = sys.argv[1]; c = np.load(f'{W}/city.npz'); raw = np.load(f'{W}/naip_raw.npy', mmap_mode='r'); N = 2048
dsm, dtm, b, G, roof = (c[k].astype(np.float32) for k in ('dsm', 'dtm', 'bmask', 'G', 'roofH')); ground = ndi.minimum_filter(dtm, 3)
h = np.clip(dsm - dtm, 0, 95); h = np.where((b > 0) & (np.abs(roof - G - h) > 4) & (h < 3), np.clip(roof - G, 0, 95), h); h = np.where(c['deckOn'], np.clip(c['deckH'] - dtm, 0, 40), h); h = ndi.median_filter(h, 3)
jj, ii = np.mgrid[0:N, 0:N].astype(np.float32); X = ii + .5 - 1024
kx = lambda x: .178 + .000108 * x
KZ = -.02
# what stands in front: walk up the line of sight and see whether something taller cuts it
ux, uz = ii + kx(X) * h, jj + KZ * h; hid = np.zeros((N, N), bool)
for t in np.arange(2, 94, 1.5):
    live = (h + 1.5 < t) & ~hid; J, I = np.where(live); px = np.rint(ux[J, I] - kx(X[J, I]) * t).astype(int); pz = np.rint(uz[J, I] - KZ * t).astype(int); ok = (px >= 0) & (px < N) & (pz >= 0) & (pz < N)
    hit = np.zeros(len(J), bool); hit[ok] = h[pz[ok], px[ok]] > t; hid[J[hit], I[hit]] = True
hid = ndi.binary_opening(hid) | (ndi.uniform_filter(hid.astype(np.float32), 3) > .6)
z4, x4 = np.mgrid[0:2*N, 0:2*N].astype(np.float32); h4 = np.kron(h, np.ones((2, 2), np.float32)); xs = np.kron(X, np.ones((2, 2), np.float32)); sx, sz = x4 + 2 * kx(xs) * h4, z4 + 2 * KZ * h4
out = np.stack([ndi.map_coordinates(np.asarray(raw[k]).astype(np.float32), [sz, sx], order=1, mode='nearest') for k in range(4)])
# hidden ground takes the nearest seen ground of the same sort: road for road, the rest for the rest
road = c['roadm'] > 0
o1 = out.reshape(4, N, 2, N, 2).mean((2, 4))
for m in (road, ~road):
    src = m & (h < 2.5) & ~hid; j2, i2 = ndi.distance_transform_edt(~src, return_distances=False, return_indices=True); fill = m & hid; F = np.kron(fill, np.ones((2, 2))) > 0; w = src.astype(np.float32)
    for k in range(4): v = ndi.gaussian_filter(np.where(src, o1[k], 0), 2) / (ndi.gaussian_filter(w, 2) + 1e-4); v = np.where(src, v, v[j2, i2]); v = ndi.gaussian_filter(v, 1); out[k][F] = np.kron(v, np.ones((2, 2), np.float32))[F]
np.save(f'{W}/naip4096.npy', np.clip(out, 0, 255).astype(raw.dtype)); np.save(f'{W}/hidden.npy', hid); print('hidden ground', round(hid.mean() * 100, 2), '%')
