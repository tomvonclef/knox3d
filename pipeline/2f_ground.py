"""Medians, planting beds, drives and paving that the learned map in 2b_land.py gets wrong, stamped over it from traced.json. Then every kerb, measured from the outline of the streets itself.
   python 2f_ground.py <workdir> <out>     (after 2b_land.py)
   Add --overlay N on the shipped files to stamp only the last N ground rows,
   retaining the exact decoded pixels elsewhere in the lossy land image. Patches
   already in land-overlay.webp stay, so N counts only the new rows."""
import sys, json, gzip, numpy as np, shapely; from PIL import Image; from scipy import ndimage as ndi; from rasterio.features import rasterize; from rasterio.transform import Affine; from shapely.geometry import LineString, Polygon; from shapely.ops import unary_union; from osm import Osm
W, OUT = sys.argv[1:3]; H = 1024; M = 4096; PAD = 40
from pathlib import Path
all_shapes = json.loads(Path(__file__).with_name('traced.json').read_text())['ground']
overlay = sys.argv[3:4] == ['--overlay']
if overlay:
    count = int(sys.argv[4])
    if not 1 <= count <= len(all_shapes): raise ValueError('Invalid ground shape count')
    touched = np.zeros((M, M), bool)
J = all_shapes[-count:] if overlay else all_shapes
# worn is bare earth in a lawn, which goes on underneath so that the two can blend
SOFT = ('lawn', 'bed', 'worn'); KIND = dict(walk=0, plaza=1, pavers=2, brick_walk=2, dirt=3, worn=3); L = np.array(Image.open(f'{OUT}/land.webp').convert('RGB')); L[..., 0] = np.array(Image.open(f'{OUT}/kerb.webp').convert('L')); K = np.array(Image.open(f'{OUT}/kind.webp')); groups = []
kept = np.zeros((M, M), bool)
if overlay and Path(f'{OUT}/land-overlay.webp').exists():
    sheet = np.array(Image.open(f'{OUT}/land-overlay.webp').convert('RGBA'))
    for a in range(0, sheet.shape[0] - 32, 33):
        for b in range(0, sheet.shape[1], 32):
            i, j, _, used = map(int, sheet[a, b])
            if not used: continue
            at_, px = np.s_[j*32:(j+1)*32, i*32:(i+1)*32], sheet[a+1:a+33, b:b+32]
            on = px[..., 3] > 0
            L[at_][on, 1:] = px[on][:, 1:3]; kept[at_] |= on
for g in J:                                             # polygons near one another share a window, so their edges are worked out together
    b = Polygon(g[1]).bounds
    for q in groups:
        if b[0] < q[0][2] + 24 and b[2] > q[0][0] - 24 and b[1] < q[0][3] + 24 and b[3] > q[0][1] - 24: q[1].append(g); q[0] = [min(q[0][0], b[0]), min(q[0][1], b[1]), max(q[0][2], b[2]), max(q[0][3], b[3])]; break
    else: groups.append([list(b), [g]])
def sdf(m, px, mx, s): return np.clip(ndi.gaussian_filter(np.where(m, ndi.distance_transform_edt(m) - .5, .5 - ndi.distance_transform_edt(~m)).astype(np.float32)*px, s)*127/mx + 128, 0, 255) if m.any() and not m.all() else np.full(m.shape, 255. if m.all() else 0.)
Q = 4                                                    # a path is two or three texels wide, so shapes are drawn four times finer and their edges measured there
def fine(m, d, inn): return np.where(inn, *(ndi.uniform_filter(ndi.gaussian_filter(np.where(m, ndi.distance_transform_edt(m) - .5, .5 - ndi.distance_transform_edt(~m)).astype(np.float32)*.5/Q, s), Q)[Q//2::Q, Q//2::Q]*127/3 + 128 for s in (1, d*Q))).clip(0, 255) if m.any() and not m.all() else np.full(inn.shape, 255. if m.all() else 0.)
up = lambda m: m.repeat(Q, 0).repeat(Q, 1)
for b, gs in groups:
    x0, z0, x1, z1 = (int((v + H)//4)*8 for v in b); x0 -= PAD; z0 -= PAD; x1 += PAD + 8; z1 += PAD + 8; w = np.s_[z0:z1, x0:x1]; h = np.s_[z0//2:z1//2, x0//2:x1//2]
    road, lot, soft = (L[w][..., i] > 128 for i in range(3)); kd = K[h][..., 1]; kind = np.where(K[h][..., 0] > 128, kd % 16, 0).repeat(2, 0).repeat(2, 1); pale = ((kd % 16) == 10).repeat(2, 0).repeat(2, 1); sk = (kd // 16).repeat(2, 0).repeat(2, 1); done = np.zeros(road.shape, bool); big = [up(m) for m in (road, lot, soft)]; at = lambda q, k: rasterize([(Polygon(q), 1)], [n*k for n in road.shape], transform=Affine(.5/k, 0, x0/2 - H, 0, .5/k, z0/2 - H), dtype='uint8') > 0
    for what, p in gs:
        m, M_ = at(p, 1), at(p, Q); m &= ~road if what not in ('kerb', *SOFT) else m; done |= m
        if what == 'kerb': road &= ~m; big[0] &= ~M_
        big[1] = np.where(M_, what == 'lot', big[1]); big[2] = np.where(M_, what in SOFT, big[2])
        lot = np.where(m, what == 'lot', lot); soft = np.where(m, what in SOFT, soft); kind = np.where(m, KIND.get(what, 0), kind); sk = np.where(m & (what in SOFT), 1 if what == 'bed' else 0, sk)
    near = ndi.distance_transform_edt(~done) < 14          # outside this the file keeps what it had
    if overlay: touched[w] |= near
    inn = ndi.distance_transform_edt(done) > 1.5; big[1] &= ~big[0]                                        # within a shape its own edges count, beyond it the learned map's, smoothed
    for i, (m, s) in enumerate(zip(big, (.9, 1, 1))): L[w][..., i] = np.where(near, fine(m, s, inn), L[w][..., i])
    # The broad plaza filter removes the Fort's meter-wide brick paths.
    # Use a shorter falloff next to these outlines only.
    mask = (kind > 0) & (kind != 10)
    X = sdf(mask, .5, 6, 2.4)
    narrow = [at(p, 1) for what, p in gs if what == 'brick_walk']
    if narrow:
        edge = ndi.binary_dilation(np.logical_or.reduce(narrow), iterations=5)
        X[edge] = sdf(mask, .5, 6, .44)[edge]
    f = lambda a: a.reshape(a.shape[0]//2, 2, -1, 2).mean((1, 3)); n2 = f(near) > .5; K[h][..., 0] = np.where(n2, np.rint(f(X)), K[h][..., 0])
    spread = lambda ids, m, r: np.where((d := ndi.distance_transform_edt(~m, return_indices=True))[0] < r, ids[d[1][0], d[1][1]], 0) if m.any() else ids*0
    k2, r2, s2 = kind[::2, ::2], road[::2, ::2], soft[::2, ::2]; kk = np.where(r2, np.where(pale[::2, ::2], 10, 0), spread(k2, k2 > 0, 9)); K[h][..., 1] = np.where(n2, kk + 16*spread(sk[::2, ::2], s2, 7), kd)
# ---- curbs. Worked out from pixels they come out wavy, so measure from each texel to the line itself
F = json.load(open(f'{W}/frame.json')); O = Osm(f'{W}/osm.xml', F['cx'], F['cy'], F['crs']); C = json.loads(gzip.open(f'{OUT}/city.dat').read())
street = unary_union([LineString(np.array(r[0]).reshape(-1, 2)/10).buffer(r[1]/20, quad_segs=16) for r in C['roads'] if r[2] <= 4 and not r[4]]).buffer(4.5, quad_segs=16).buffer(-4.5, quad_segs=16)      # as in 2b_land.py: the inside corners of a junction are rounded
street = street.difference(unary_union([p for p, t in O.polys(lambda t: t.get('area:highway') == 'traffic_island')] + [Polygon(p) for k, p in all_shapes if k == 'kerb'])); shapely.prepare(street)
R = L[..., 0].astype(np.float32); j, i = np.nonzero(ndi.binary_dilation((R > 2) & (R < 253), iterations=2))
if overlay:
    sel = touched[j, i]
    i, j = i[sel], j[sel]
x, z = (i + .5)/2 - H, (j + .5)/2 - H
ring = [np.array(r.coords) for g in shapely.get_parts(street) for r in (g.exterior, *g.interiors)]; _, d = shapely.STRtree(shapely.linestrings(np.concatenate([np.stack([q[:-1], q[1:]], 1) for q in ring]))).query_nearest(shapely.points(x, z), return_distance=True, all_matches=False)
d = np.where(shapely.contains_xy(street, x, z), d, -d); ok = np.abs(np.clip(d, -3, 3) - (R[j, i] - 128)*3/127) < .7     # where water or something else cuts a street short, the pixels know better
R[j[ok], i[ok]] = np.clip(d[ok]*127/3 + 128, 0, 255)
where = touched if overlay else True
R[where & (R < 4)] = 0; R[where & (R > 251)] = 255
Image.fromarray(np.rint(R).astype('u1')).save(f'{OUT}/kerb.webp', lossless=True, quality=80, method=5); L[..., 0] = L[..., 1]; print('kerbs', len(j), 'texels, kept', int((~ok).sum()))
# A small lossless tile sheet avoids requantizing all 4096 x 4096 texels
# on an incremental update. The opaque first pixel of each header row
# gives the destination tile column and row. Unchanged pixels stay clear.
tile = 32
if overlay:
    old = np.asarray(Image.open(f'{OUT}/land.webp').convert('RGB'))
    changed = (touched | kept) & (L[..., 1:] != old[..., 1:]).any(axis=2)
    rows, cols = np.nonzero(changed.reshape(M//tile, tile, M//tile, tile).any(axis=(1, 3)))
if overlay and len(rows):
    stride = 16
    pixels = np.zeros((((len(rows)+stride-1)//stride)*(tile+1), stride*tile, 4), 'uint8')
    for n, (j, i) in enumerate(zip(rows, cols)):
        a, b = (n//stride)*(tile+1), n%stride*tile
        src = np.s_[j*tile:(j+1)*tile, i*tile:(i+1)*tile]
        dst = pixels[a+1:a+1+tile, b:b+tile]
        pixels[a, b] = [i, j, 0, 255]
        dst[..., :3] = L[src]
        dst[..., 3] = 255 * changed[src]
    patch = Image.fromarray(pixels)
else:
    if not overlay: Image.fromarray(L).save(f'{OUT}/land.webp', quality=93, method=4)
    patch = Image.new('RGBA', (1, 1))
patch.save(f'{OUT}/land-overlay.webp', lossless=True, quality=80)
Image.fromarray(K).save(f'{OUT}/kind.webp', lossless=True, quality=70, method=5); print('stamped', len(J), 'shapes in', len(groups), 'places')
