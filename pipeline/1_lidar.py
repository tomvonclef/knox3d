"""Rasterise USGS 3DEP LiDAR (6 COPC tiles) to 1 m grids over the play area.

Out: dtm (bare ground), dsm (highest non-noise return), bridge deck, building-class share.
Usage: python 1_lidar.py <workdir with laz/ and frame.json>
"""
import sys, glob, json, numpy as np, laspy
from concurrent.futures import ProcessPoolExecutor             # stops with an error if the system ends a worker, where a Pool waits forever
from scipy import ndimage as ndi

W = sys.argv[1]
F = json.load(open(f'{W}/frame.json')); CX, CY, H = F['cx'], F['cy'], F['H']
N = 2 * H + 128           # 64 m apron so edges interpolate cleanly
X0, Y1 = CX - H - 64, CY + H + 64

def tile(f):
    g = {k: np.full(N * N, -np.inf, np.float32) for k in ('dsm', 'br')}
    gs = np.zeros(N * N, np.float64); gn = np.zeros(N * N, np.int32)
    b6 = np.zeros(N * N, np.int32); nn = np.zeros(N * N, np.int32); multi = np.zeros(N * N, np.int32)
    with laspy.open(f) as r:
        for p in r.chunk_iterator(3_000_000):
            x, y, z = np.asarray(p.x), np.asarray(p.y), np.asarray(p.z, np.float32)
            c = np.asarray(p.classification)
            i = np.floor(x - X0).astype(np.int64); j = np.floor(Y1 - y).astype(np.int64)
            ok = (i >= 0) & (i < N) & (j >= 0) & (j < N) & (c != 7) & (c != 18) & (z > 230) & (z < 480)
            i, j, z, c = i[ok], j[ok], z[ok], c[ok]; k = j * N + i
            nr = np.asarray(p.number_of_returns)[ok]
            np.maximum.at(g['dsm'], k, z)
            m = c == 17; np.maximum.at(g['br'], k[m], z[m])
            m = c == 2; gs += np.bincount(k[m], z[m], N * N); gn += np.bincount(k[m], minlength=N * N).astype(np.int32)
            b6 += np.bincount(k[c == 6], minlength=N * N).astype(np.int32)
            nn += np.bincount(k, minlength=N * N).astype(np.int32)
            multi += np.bincount(k[nr > 1], minlength=N * N).astype(np.int32)
    return g['dsm'], g['br'], gs, gn, b6, nn, multi

if __name__ == '__main__':
    with ProcessPoolExecutor(4) as P: R = list(P.map(tile, sorted(glob.glob(f'{W}/laz/*.laz'))))
    dsm = np.max([r[0] for r in R], 0).reshape(N, N); br = np.max([r[1] for r in R], 0).reshape(N, N)
    gs = sum(r[2] for r in R).reshape(N, N); gn = sum(r[3] for r in R).reshape(N, N)
    b6 = sum(r[4] for r in R).reshape(N, N); nn = sum(r[5] for r in R).reshape(N, N); mu = sum(r[6] for r in R).reshape(N, N)
    def fill(a, bad):
        idx = ndi.distance_transform_edt(bad, return_distances=False, return_indices=True); return a[tuple(idx)]
    dtm = np.where(gn > 0, gs / np.maximum(gn, 1), 0).astype(np.float32)
    # A few returns, echoes, lie below the river. Alone, they dig a pit in a street as wide as the blur below.
    stray = (gn > 0) & (dtm < 247.72 - 2); gn = np.where(stray, 0, gn); print('ground cells below the river', int(stray.sum()))
    # inverse-distance-ish fill: nearest, then blur only the filled cells
    f = fill(dtm, gn == 0); 
    for s in (12, 6, 3): f = np.where(gn > 0, dtm, ndi.gaussian_filter(f, s))
    dtm = f; dsm = np.where(np.isfinite(dsm), dsm, dtm)
    np.savez_compressed(f'{W}/grids.npz', dtm=dtm.astype(np.float32), dsm=dsm, bridge=br, b6=b6, n=nn, multi=mu)
    print('pts', nn.sum(), 'dens', nn.mean(), 'dtm', dtm.min(), dtm.max(), 'dsm max', dsm.max(), 'ground cover', (gn > 0).mean())
