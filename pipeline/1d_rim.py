"""The ground and bridges just outside the square, 1024 to 1216 m from its centre, from the same LiDAR: an 8 m grid (rim.dat) that joins the city's ground
to the coarse land beyond, and the heights 2_city.py needs to carry a bridge on past the edge.   python 1d_rim.py <workdir> <out data dir>"""
import sys, glob, gzip, json, numpy as np, laspy
from concurrent.futures import ProcessPoolExecutor             # stops with an error if the system ends a worker, where a Pool waits forever
from scipy import ndimage as ndi
W, OUT = sys.argv[1:3]; F = json.load(open(f'{W}/frame.json')); CX, CY = F['cx'], F['cy']; Y0 = 247.72
R, IN, PAD, C = 1216, 1000, 16, 4; N = 2*(R + PAD)//C
def tile(f):
    g = np.zeros((4, N*N))
    with laspy.open(f) as r:
        for p in r.chunk_iterator(3_000_000):
            x, z = np.asarray(p.x) - CX, CY - np.asarray(p.y); d = np.maximum(np.abs(x), np.abs(z)); c = np.asarray(p.classification); ok = (d > IN) & (d < R + PAD); k = ((z + R + PAD)//C*N + (x + R + PAD)//C).astype(int)
            for i, cl in ((0, 2), (2, 17)): m = ok & (c == cl); g[i] += np.bincount(k[m], np.asarray(p.z)[m], N*N); g[i + 1] += np.bincount(k[m], minlength=N*N)
    return g
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as P: s, n, bs, bn = sum(P.map(tile, sorted(glob.glob(f'{W}/laz/*.laz')))).reshape(4, N, N)
    deck = bn > 4; bad = (n < 1) | ndi.binary_dilation(deck)               # the LiDAR counts a bridge as ground too
    G = s/np.maximum(n, 1) - Y0; j, i = ndi.distance_transform_edt(bad, return_indices=True)[1]; G = G[j, i]
    for _ in range(80): G = np.where(bad, ndi.uniform_filter(G, 3), G)     # under a building or a bridge the ground runs straight across
    river = ndi.binary_opening(G < .55, iterations=2); G = np.where(river, -2.5, G)
    v = (np.arange(0, 2*R + 1, 8) + PAD)/C - .5; a, b = np.meshgrid(v, v, indexing='ij'); g = ndi.map_coordinates(ndi.gaussian_filter(G, .7), [a, b], order=1); e = np.abs(np.arange(-R, R + 1, 8)); e = np.maximum(e[:, None], e[None])
    # The LiDAR void extends beyond the last tile below Neyland Stadium.
    # Interpolation from shore otherwise leaves a ridge across open water.
    # Keep this part of the channel inside the October 2025 NAIP waterline.
    x, z = np.meshgrid(np.arange(-R, R + 1, 8), np.arange(-R, R + 1, 8))
    channel = (z >= 1136) & (x >= -256) & (x <= -64 - .6 * (z - 1136))
    g[channel] = -2.5
    d = gzip.compress(np.where(e < 1016, 0, np.clip((g + 20)*100, 0, 65535)).astype('<u2').tobytes(), 9); open(f'{OUT}/rim.dat', 'wb').write(d); np.savez_compressed(f'{W}/rim.npz', br=np.where(deck, bs/np.maximum(bn, 1) - Y0, np.nan).astype(np.float32), ground=G.astype(np.float32), at=R + PAD, cell=C)
    print(g.shape, 'bytes', len(d), 'heights', g[e >= 1016].min().round(1), g[e >= 1016].max().round(1), 'river cells', int(river.sum()), 'bridge cells', int(deck.sum()))
