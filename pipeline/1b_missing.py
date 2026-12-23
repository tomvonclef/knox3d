"""Footprints of buildings OpenStreetMap lacks, traced from LiDAR at spots checked by eye on the 2025 photo.   python 1b_missing.py <workdir> <seeds.json> <missing.json>
seeds: [[x, z, kind, [x0, z0, x1, z1]], ...] in game metres (x east, z south), the box being as far as the building may reach. Needs city.npz and trees.npz of an earlier run of 2_city.py and 2a_trees.py."""
import sys, json, numpy as np
from scipy import ndimage as ndi
from rasterio.features import shapes
from affine import Affine
from shapely.geometry import shape, MultiPolygon
W, IN, OUT = sys.argv[1:4]; C = np.load(f'{W}/city.npz'); can = np.load(f'{W}/trees.npz')['can']; a = np.load(f'{W}/naip4096.npy', mmap_mode='r'); nd = C['dsm'] - C['dtm']; H = 1024
known = ndi.binary_dilation(C['bmask'] > 0, iterations=1) & ~(C['bmask'] == 0) if 'osmb' not in C else C['osmb'] > 0
lum = np.asarray(a[:3], np.float32).mean(0).reshape(2048, 2, 2048, 2).mean((1, 3)); mu = ndi.uniform_filter(nd, 3); rough = np.sqrt(np.maximum(ndi.uniform_filter(nd*nd, 3) - mu*mu, 0))
# a roof: raised, and either flat or bright, and not under leaves
roof = (nd > 2.2) & ~known & ~(C['deckOn'] > 0) & ((rough < 1.6) | (lum > 185)) & (~can | (lum > 185)) & (C['ndvi'] < .13); roof = ndi.binary_opening(ndi.binary_closing(roof, iterations=1), iterations=1) & ~known
out, used = [], np.zeros_like(roof); T = Affine(1, 0, -H, 0, 1, -H)
for x, z, kind, bb in json.load(open(IN)):
    s = tuple(slice(max(bb[e] + H, 0), min(bb[e+2] + H, 2048)) for e in (1, 0)); i, j = x + H - s[1].start, z + H - s[0].start; m = roof[s] & ~used[s]
    if kind == 'house': m = ndi.binary_opening(m, iterations=2)
    if kind == 'unit': m = ndi.binary_opening((lum[s] > 182) & (nd[s] > 2.2) & ~known[s] & ~used[s], iterations=1)     # each unit is its own white roof; the links between them stay low
    L, n = ndi.label(m)
    if not n: continue
    if kind == 'unit': m = L > 0
    else: d, (jj, ii) = ndi.distance_transform_edt(L == 0, return_indices=True); m = L == L[jj[j, i], ii[j, i]]
    used[s] |= ndi.binary_dilation(m); m = ndi.binary_fill_holes(np.pad(m, 2))
    # rows of townhouses touch at the corners: part them where the neck is thin
    core = m; q, c = ndi.label(core if core.any() else m); _, (jj, ii) = ndi.distance_transform_edt(q == 0, return_indices=True); own = np.where(m, q[jj, ii], 0)
    for u in range(1, c + 1):
        o = own == u
        if o.sum() < 34 or (kind == 'unit' and (np.pad(lum[s], 2)[o] > 175).mean() < .4): continue
        p = max((shape(g) for g, _ in shapes(o.astype('uint8'), o, transform=T * Affine.translation(s[1].start - 2, s[0].start - 2))), key=lambda g: g.area).buffer(.35, join_style=2); r = p.minimum_rotated_rectangle
        if kind == 'house': p = r.buffer(-.3, join_style=2) if 45 < r.area < 420 else p.buffer(-1).buffer(1).minimum_rotated_rectangle
        elif kind == 'unit': p = r if 34 < r.area < 230 else p.simplify(2)
        elif p.area / r.area > .72: p = r.buffer(-.25, join_style=2) if p.area / r.area < .86 else r
        else: p = p.buffer(1.5, join_style=2).buffer(-1.5, join_style=2).simplify(1.5)
        if isinstance(p, MultiPolygon): p = max(p.geoms, key=lambda g: g.area)
        out.append(dict(kind=kind, p=[[round(b, 1) for b in xy] for xy in list(p.exterior.coords)[:-1]]))
json.dump(out, open(OUT, 'w'), separators=(',', ':')); print(len(out), 'footprints', round(sum(shape(dict(type='Polygon', coordinates=[q['p'] + q['p'][:1]])).area for q in out)), 'm2')
