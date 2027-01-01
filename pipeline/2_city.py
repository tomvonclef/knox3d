"""Fuse OSM + LiDAR + 2025 NAIP into the city's data. The photo is only measured here, never shipped.  python 2_city.py <workdir> <out data dir>"""
import sys, json, gzip, re, time, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from rasterio.features import rasterize, shapes
from rasterio.transform import from_origin
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, shape, box
from shapely.ops import unary_union
from shapely import affinity
from osm import Osm, LANDING
W, OUT = sys.argv[1], sys.argv[2]; T0 = time.time()
def log(*a): print(f'[{time.time()-T0:5.1f}s]', *a, flush=True)
F = json.load(open(f'{W}/frame.json')); H = 1024; N = 2048
O = Osm(f'{W}/osm.xml', F['cx'], F['cy'], F['crs'])
g = np.load(f'{W}/grids.npz'); c = slice(64, -64)
dtm, dsm, br, b6, mu, npt = (g[k][c, c].astype(np.float32) for k in ('dtm', 'dsm', 'bridge', 'b6', 'multi', 'n'))
dsm = np.where(npt == 0, ndi.median_filter(dsm, 5), dsm); dsm = np.maximum(ndi.median_filter(dsm, 3), dtm)
TR = from_origin(-H, -H, 1, -1)                      # row = z + H
TR = from_origin(-H, -H, 1, 1); TR = type(TR)(1, 0, -H, 0, 1, -H)
frame = box(-H, -H, H, H)
def rast(geoms, val=1, at=False, dtype='uint8', fill=0):
    L = [(q, val) if not isinstance(q, tuple) else q for q in geoms]; L = [(q, v) for q, v in L if not q.is_empty]
    return rasterize(L, (N, N), transform=TR, fill=fill, all_touched=at, dtype=dtype) if L else np.full((N, N), fill, dtype)
log('osm', len(O.ways))
TRACE = json.load(open((__file__.rsplit('/', 1)[0] if '/' in __file__ else '.') + '/traced.json'))     # what the map draws wrongly, put right by hand

# ---- water ---------------------------------------------------------------------------------------
riv_pt = (450 + H, 600 + H)                          # a point mid-river
lvl = float(np.median(dtm[riv_pt[1]-20:riv_pt[1]+20, riv_pt[0]-20:riv_pt[0]+20]))
low = ndi.binary_opening(np.abs(ndi.gaussian_filter(dtm, 1.5) - lvl) < 0.7, iterations=2); lab, _ = ndi.label(low)
river = lab == lab[riv_pt[1], riv_pt[0]]; river = ndi.binary_closing(ndi.binary_fill_holes(river), iterations=4)
# LiDAR returns off boats, docks and bridges leave humps in the water, so the shoreline comes from the photo's near-infrared band. Pavement is nearly as dark
# there as water is: ask for clear water, then let bridges, boats and docks join what they stand in
naip = np.load(f'{W}/naip4096.npy', mmap_mode='r'); blk4 = naip.astype(np.float32).reshape(naip.shape[0], N, 4096 // N, N, 4096 // N).mean((2, 4)); ndwi = (blk4[1] - blk4[3]) / (blk4[1] + blk4[3] + 1); wn = ndi.gaussian_filter(ndwi, 1)
disk = lambda r: np.hypot(*np.mgrid[-r:r+1, -r:r+1]) <= r + .3; far_from = lambda m, r: ndi.distance_transform_edt(~m) > r
und = rast([q for q in (LineString(O.line(nd)) for nd, t in O.ways.values() if t.get('bridge') not in (None, 'no') and ('highway' in t or 'railway' in t) and len(nd) > 1) for q in [q.buffer(14)] if q.area > 60*28]) > 0
seen = ndi.binary_opening((wn > .2) & ((dtm - lvl < 5.5) | (wn > .3) & und), disk(3)); lab, n = ndi.label(seen); k = np.bincount(lab.ravel()) > 1500; k[0] = False; seen = k[lab]
lab, _ = ndi.label(seen | und); seen &= lab == lab[riv_pt[1], riv_pt[0]]; core = ndi.binary_erosion(river, disk(6)) & (ndi.uniform_filter((wn > .1).astype(np.float32), 25) > .5); water_ = seen | core
grow = lambda m, r: ~far_from(m, r); shut = ~grow(~grow(water_, 17), 17)                                                         # closed over a bridge's width
water_ |= shut & und; land = ~water_; big = grow(~grow(~land, 8), 8.5) & land                                                     # land at least 16 m across; what's narrower is a boat, a dock or a pier
water_ |= land & ~big & grow(seen, 30) & shut; lab, _ = ndi.label(~water_); k = np.bincount(lab.ravel()) < 2500; k[0] = False; water_ |= k[lab]
water_ |= rast([Polygon(q) for q in ([(347, 441), (352, 429), (372, 421), (388, 433), (412, 425), (440, 412), (448, 440), (420, 475), (360, 475)], [(-14, 652), (10, 623), (60, 584), (104, 550), (125, 560), (100, 640), (30, 690)], [(608, 322), (640, 308), (655, 312), (655, 345), (605, 345)])]) > 0     # three rafts of moored boats, wide enough to pass for land
water_ |= rast([Polygon([(668, 264), (666, 242), (662, 230), (664, 212), (670, 207), (675, 210), (677, 218), (682, 224), (684, 234), (694, 248), (697, 264)])]) > 0     # First Creek's mouth, too dark in the photo between its trees and bridges: the survey's water returns
water_ &= ~(rast([LANDING]) > 0)     # the paved landing below the footbridge, which the map leaves out
river = ndi.gaussian_filter(water_.astype(np.float32), 1.5) > .5
Y = lvl                                              # y = 0 is the river
dtm -= Y; dsm -= Y; br -= Y
ponds = []
for p, t in O.polys(lambda t: t.get('natural') == 'water' or 'water' in t):
    if t.get('name') == 'Tennessee River' or t.get('water') == 'river': continue
    p = p.intersection(frame)
    if p.area < 60: continue
    m = rast([p]) > 0
    if (m & river).sum() > .3 * m.sum(): continue
    q = float(np.percentile(dtm[m], 20)); ponds.append((p, q, t.get('name', '')))
log('river lvl', lvl, 'river px', river.sum(), 'ponds', [(round(a.area), round(b, 1), n) for a, b, n in ponds])
pond_m = rast([p for p, _, _ in ponds]) > 0

# ---- roads and bridge decks ------------------------------------------------------------------------
WID = dict(motorway=15, trunk=14, primary=15, secondary=13, tertiary=11, residential=8.5, unclassified=8, living_street=8,
           motorway_link=7.5, trunk_link=7.5, primary_link=7, secondary_link=7, tertiary_link=7, service=4.6, busway=7, pedestrian=6, track=3)
CLS = dict(motorway=0, trunk=0, motorway_link=0, trunk_link=0, primary=1, primary_link=1, secondary=2, secondary_link=2, tertiary=3, tertiary_link=3,
           residential=4, unclassified=4, living_street=4, busway=4, service=5, pedestrian=6, track=5)
roads = []
for wid, (nd, t) in O.ways.items():
    hw = t.get('highway')
    if hw not in WID or wid in TRACE['skip_bridges'] or t.get('area') == 'yes' or len(nd) < 2 or t.get('tunnel') in ('yes', 'building_passage'): continue
    L0 = LineString(O.line(nd)); L = L0.intersection(frame.buffer(30))
    if L.is_empty: continue
    more = L0.intersection(frame.buffer(150)).difference(frame.buffer(30)) if t.get('bridge') not in (None, 'no') else None
    if hw == 'pedestrian' and L.length < 25: continue
    w = WID[hw]; ln = t.get('lanes', '')
    if ln.isdigit(): w = max(int(ln) * 3.45 + (1.2 if CLS[hw] == 0 else 2.2 if hw in ('tertiary', 'residential', 'secondary') else .6), 4)
    if t.get('width', '').replace('.', '').isdigit(): w = float(t['width'])
    for part in (L.geoms if hasattr(L, 'geoms') else [L]):
        roads.append(dict(l=part, more=more, w=w, c=CLS[hw], n=t.get('name', ''), b=t.get('bridge') not in (None, 'no'), one=t.get('oneway') == 'yes', ln=int(ln) if ln.isdigit() else 0, lay=int(re.sub(r'[^0-9-]', '', t.get('layer', '0')) or 0)))
for mem, t in O.rels: pass
walks = [LineString(O.line(nd)) for nd, t in O.ways.values() if t.get('highway') in ('footway', 'cycleway', 'path') and len(nd) > 1 and t.get('bridge') in (None, 'no')]
footbr = [dict(l=LineString(O.line(nd)), w=4.2, c=6, n=t.get('name', ''), b=True, one=False, ln=0, lay=1) for i, (nd, t) in O.ways.items() if i not in TRACE['skip_bridges'] and t.get('highway') in ('footway', 'cycleway') and t.get('bridge') == 'yes' and len(nd) > 1 and LineString(O.line(nd)).length > 18]
brz = np.where(np.isfinite(br), br, -99); brz = ndi.maximum_filter(brz, 3)
for r in footbr:                                     # closed to cars since 2024 and mapped as a footway, but it is still a full-width bridge
    if r['n'] == 'South Gay Street': r.update(w=11.5, c=3)
# The map often ends a bridge short of its abutment. Carry each one on along its street until the ground comes up to it, and 4 m into the bank
from shapely.ops import substring
at_ = lambda a, q: float(a[min(max(int(q.y+H), 0), N-1), min(max(int(q.x+H), 0), N-1)]); inn = lambda q: max(abs(q.x), abs(q.y)) < H - 8
bldm = ndi.distance_transform_edt(rast([p for p, t in O.polys(lambda t: t.get('building') not in (None, 'no'))]) == 0); held, tilt, nx, fake = [], [], 0, 0
for r in roads:                                      # a 'bridge' with nothing up there but its neighbour
    if r['b'] and r['l'].length < 60:
        q = [r['l'].interpolate(k/6, normalized=True) for k in range(1, 6)]
        if all(map(inn, q)) and np.median([at_(brz, a) - at_(dsm, a) for a in q if at_(brz, a) > -50] or [0]) > 3 and np.median([at_(dsm, a) - at_(dtm, a) for a in q]) < 1 or r['c'] < 6 and abs(np.subtract(*[at_(brz, a) if at_(brz, a) > -50 else at_(dsm, a) for a in (r['l'].interpolate(.5), r['l'].interpolate(r['l'].length - .5))])) > .2*r['l'].length: r['b'] = False; fake += 1
def onward(L, e):                                    # the way on from a bridge's end: the line starting there, whichever turns least
    c = np.array(L.interpolate(3).coords[0]) if L.project(e) < 1 else np.array(L.interpolate(L.length - 3).coords[0]); d = np.array(e.coords[0]) - c; d /= np.hypot(*d) + 1e-9; best = None
    for kind, pool in (('r', roads), ('w', walks)):
        for i, o in enumerate(pool):
            l = o['l'] if kind == 'r' else o
            if kind == 'r' and o['b'] or l.length < 2 or l.distance(e) > 1: continue
            for rev in (False, True):
                m = LineString(list(l.coords)[::-1]) if rev else l
                if Point(m.coords[0]).distance(e) > 1: continue
                f = np.array(m.interpolate(4).coords[0]) - np.array(e.coords[0]); f /= np.hypot(*f) + 1e-9; k = float(f @ d)
                if k > (.35 if kind == 'w' else .7) and (best is None or k > best[0]): best = (k, kind, i, rev, m)
    return d, best
allb = [r for r in roads if r['b']] + footbr
for r in allb:
    r['hold'] = [0, 0]
    for end in (0, 1):
        e = Point(r['l'].coords[0 if end == 0 else -1])
        if not inn(e) or any(o is not r and o['l'].distance(e) < max(1.5, o['w']/2 if o['c'] < 5 else 0) and abs(o['lay'] - r['lay']) < 1 for o in allb): continue
        q = r['l'].interpolate(4 if end == 0 else r['l'].length - 4); z0 = at_(brz, q) if at_(brz, q) > -50 else at_(dsm, q); got = [], None; path = [e.coords[0]]; far = None; cur = e; L_ = r['l']
        for _ in range(4):
            d, b = onward(L_, cur); m = b[4] if b else LineString([cur.coords[0], tuple(np.array(cur.coords[0]) + d*(12 if cur is e else .1))]); done = sum(np.hypot(*np.diff(np.array(path), axis=0).T)) if len(path) > 1 else 0
            for k in np.arange(0, m.length, 1.):
                if done + k > 32: break
                g = m.interpolate(k)
                if not inn(g): break
                zd = at_(dsm, g); zd = zd if abs(zd - z0) < 1.2 + .09*(done + k) else z0
                if at_(dtm, g) >= zd - .5: far = k; break
            if far is None and done + m.length > 32 or not b: 
                if far is not None: path += [tuple(np.array(cur.coords[0]) + d*(far + 4))]
                break
            if far is not None and far + 4 < m.length - .5:
                path += list(substring(m, 0, far + 4).coords)[1:]; rest = substring(m, far + 4, m.length); rest = LineString(list(rest.coords)[::-1]) if b[3] else rest
                if b[1] == 'r': roads[b[2]]['l'] = rest
                else: walks[b[2]] = rest
                break
            if m.length > 30: far = None; break
            path += list(m.coords)[1:]; gone = roads if b[1] == 'r' else walks; cur = Point(m.coords[-1]); L_ = m
            if b[1] == 'r': roads[b[2]] = dict(roads[b[2]], l=LineString([(9e4, 9e4), (9e4, 9e4 + .5)]))
            else: walks[b[2]] = LineString([(9e4, 9e4), (9e4, 9e4 + .5)])
            if far is not None: break
        if len(path) > 1: c = list(r['l'].coords); r['l'] = LineString(path[::-1] + c[1:] if end == 0 else c + path[1:]); nx += 1
        if far is not None:
            r['hold'][end] = 4; t = r['l'].interpolate(4 if end == 0 else r['l'].length - 4); u = r['l'].interpolate(0 if end == 0 else r['l'].length); v = np.array([u.x - t.x, u.y - t.y]); v /= np.hypot(*v) + 1e-9
            held.append((LineString([(t.x, t.y), tuple(np.array([t.x, t.y]) + v*18)]).buffer(r['w']/2 + 7, cap_style='flat'), at_(dtm, u)))
        elif r['c'] == 6 and at_(bldm, e) > 6: tilt.append((id(r), end))
for r in allb:                                           # a bridge that ends right on the square's edge has its abutment there
    for end in (0, 1):
        u = Point(r['l'].coords[0 if end == 0 else -1]); t = r['l'].interpolate(4 if end == 0 else r['l'].length - 4)
        if inn(u) or max(abs(u.x), abs(u.y)) > H + 5: continue
        v = np.array([u.x - t.x, u.y - t.y]); v /= np.hypot(*v) + 1e-9; r['hold'][end] = 4; held.append((LineString([(t.x, t.y), tuple(np.array([t.x, t.y]) + v*18)]).buffer(r['w']/2 + 7, cap_style='flat'), at_(dtm, u)))
roads = [r for r in roads if r['l'].coords[0][0] < 8e4]; walks = [w for w in walks if w.coords[0][0] < 8e4]
log('bridges', len(allb), 'carried on to their abutments', nx, 'held', len(held), 'sloped down', len(tilt), 'not bridges', fake)
# The flight took many bridges for solid ground, so the streets below climbed over humps as high as the deck. Under every bridge, relax the ground
# from what lies beside it, then carry each street straight through at its own level.
clear = lambda r: substring(r['l'], r['hold'][0], r['l'].length - r['hold'][1])
under_ = [LineString(O.line(nd)).buffer(5, cap_style='flat') for nd, t in O.ways.values() if (t.get('railway') or t.get('highway') in ('path', 'pedestrian') or t.get('highway') in ('footway', 'cycleway') and LineString(O.line(nd)).length <= 18) and t.get('bridge') not in (None, 'no') and len(nd) > 1] + [clear(r).buffer(5, cap_style='flat') for r in footbr] + [clear(r).buffer(r['w']/2 + 3.5, cap_style='flat') for r in roads if r['b']]
SLAB = []                                              # decks wider than a road: outline, the stretch with streets below, the solid rest, heights
for q in TRACE['slabs']:
    c_, s_ = np.cos(np.radians(q['deg'])), np.sin(np.radians(q['deg'])); xz = lambda P, q=q, c_=c_, s_=s_: Polygon([(q['at'][0] + u*c_ - v*s_, q['at'][1] + u*s_ + v*c_) for u, v in P]); a, b = q['clear']; box_ = lambda a, b: xz([(a, -99), (b, -99), (b, 99), (a, 99)])
    SLAB.append((xz(q['p']), xz(q['p']).intersection(box_(a, b)), xz(q['p']).buffer(6).intersection(box_(b, 999)), xz(q['hole']) if 'hole' in q else None, (q['at'], c_, s_, *zip(*q['y'])), xz(q['dig']) if 'dig' in q else None)); under_.append(SLAB[-1][1])
keep = np.zeros((N, N), bool)                          # abutments and the banks behind them
if SLAB: keep |= rast([q[2] for q in SLAB]) > 0
deck17 = ndi.binary_dilation(ndi.binary_closing(br > -50, iterations=2), iterations=3); lab, k = ndi.label(deck17, np.ones((3, 3))); hit = np.unique(lab[rast([clear(r) for r in roads + footbr if r['b']]) > 0]); deck17 = np.isin(lab, hit[hit > 0])          # the deck as the survey saw it, on bridges with abutments held below. A railway's approach would go with its deck
for q, z in held: m = rast([q]) > 0; keep |= m & (dtm > z - 1.2) & ~(deck17 & (dtm > z + 2.5))       # a deck far above the abutment belongs to another bridge
RIM = np.load(f'{W}/rim.npz')                             # on the square's last row there is nothing further out to run the ground to: take it from outside
rbm = ((rast(under_) > 0) | deck17) & ~keep; e_ = np.zeros((N, N), bool); e_[[0, -1]] = e_[:, [0, -1]] = True; jj, ii = np.where(e_ & ~keep & ndi.binary_dilation(rbm, iterations=9)); rg = ndi.map_coordinates(RIM['ground'], [(v + .5 - H + RIM['at'])/RIM['cell'] - .5 for v in (jj, ii)], order=1); hi = dtm[jj, ii] > rg + 1; dtm[jj[hi], ii[hi]] = rg[hi]
rbm[[0, -1]] = False; rbm[:, [0, -1]] = False; dtm0 = dtm
def shut(m): return ndi.binary_closing(np.pad(m[1:-1, 1:-1], 7, mode='edge'), iterations=2)[6:-6, 6:-6]      # as if the bridge ran on past the square: closed at the border, it would leave a rim as high as the deck
def relax(z, m):
    from scipy.sparse import csr_matrix; from scipy.sparse.linalg import spsolve
    idx = np.full(m.shape, -1); idx[m] = np.arange(m.sum()); jj, ii = np.where(m); n = len(jj); rows, cols, vals, rhs = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)], np.zeros(n)
    for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        k = idx[jj+dj, ii+di]; o = k >= 0; rows.append(np.flatnonzero(o)); cols.append(k[o]); vals.append(np.full(o.sum(), -1.)); rhs[~o] += z[jj+dj, ii+di][~o]
    out = z.copy(); out[m] = spsolve(csr_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), (n, n)), rhs); return out
lo = relax(dtm.astype(float), rbm)
for _ in range(2):                                                       # decks are wider than their mapped lanes: take in the shoulders and barriers at the same level
    d_, (nj, ni) = ndi.distance_transform_edt(~rbm, return_indices=True); rbm |= (d_ < 6) & (np.abs(dtm0 - dtm0[nj, ni]) < 1.1) & (lo[nj, ni] < dtm0[nj, ni] - 1.5); rbm = shut(rbm) & ~keep; rbm[[0, -1]] = False; rbm[:, [0, -1]] = False; lo = relax(dtm0.astype(float), rbm)
dtm = np.where(rbm & (lo < dtm - .3), lo, dtm)
for r in roads:
    if r['b'] or r['c'] > 5: continue
    L_ = r['l']; n = max(4, int(L_.length/2)); q = [L_.interpolate(k/n, normalized=True) for k in range(n+1)]; ij = [(min(max(int(a.y+H), 0), N-1), min(max(int(a.x+H), 0), N-1)) for a in q]; z = np.array([dtm0[k] for k in ij]); un = np.array([rbm[k] for k in ij])
    if un.all() or not un.any(): continue
    ok = np.flatnonzero(~un); t = np.arange(n+1); a = ok[np.clip(np.searchsorted(ok, t, 'right') - 1, 0, None)]; b = ok[np.clip(np.searchsorted(ok, t), None, len(ok) - 1)]
    z2 = np.interp(t, ok, z[~un]); span = un & (a < t) & (b > t) & (np.abs(z[a] - z[b]) < 5)      # only where the street comes out the other side at about the same level
    jj, ii = np.where((rast([L_.buffer(r['w']/2 + 2.2, cap_style='flat')]) > 0) & rbm)
    if not len(jj): continue
    k = np.argmin((ii[:, None] + .5 - H - np.array([a.x for a in q])[None])**2 + (jj[:, None] + .5 - H - np.array([a.y for a in q])[None])**2, 1); g = span[k] & (z2[k] < dtm0[jj, ii] + .5); dtm[jj[g], ii[g]] = z2[k][g]
dtm = dtm.astype(np.float32); hump = np.where(dtm0 - dtm > .3, dtm0 - dtm, 0); log('ground lowered under bridges, m2', int((hump > 0).sum()), 'most', round(float(hump.max()), 1))
# a bridge that leaves the square runs on to its far end, at the height 1d_rim.py found there: cut off, it would stop in the air
def beyond(p):
    j, i = int((p.y + RIM['at'])//RIM['cell']), int((p.x + RIM['at'])//RIM['cell']); a = RIM['br'][max(j-1, 0):j+2, max(i-1, 0):i+2]; a = a[np.isfinite(a)]
    return float(np.median(a)) if a.size else np.nan
def whole(r):
    c = list(r['l'].coords); m = r.get('more')
    for g in getattr(m, 'geoms', [m]) if m is not None and not m.is_empty else []:
        g = list(g.coords)
        if Point(g[0]).distance(Point(c[-1])) < .1: c += g[1:]
        elif Point(g[-1]).distance(Point(c[0])) < .1: c = g[:-1] + c
    return LineString(c)
decks = []
for r in roads + footbr:
    if not r['b']: continue
    r.setdefault('hold', [0, 0]); L = whole(r); n = max(int(L.length / 6), 2); P = [L.interpolate(k / n, normalized=True) for k in range(n + 1)]; zs = []
    for p in P:
        i, j = int(p.x + H), int(p.y + H); s = (slice(max(j-3, 0), j+4), slice(max(i-3, 0), i+4))
        if not (3 < i < N-4 and 3 < j < N-4): zs.append(beyond(p)); continue
        a = brz[s]; a = a[a > -50]; b = dsm[s]
        zs.append(float(np.median(a)) if a.size > 6 else float(np.percentile(b, 40)))
    zs = np.array(zs); ok = np.isfinite(zs)
    if ok.sum() < 2: continue
    zs = np.interp(np.arange(len(zs)), np.where(ok)[0], zs[ok]); 
    if len(zs) > 4: zs = ndi.gaussian_filter1d(ndi.median_filter(zs, 5, mode='nearest'), 1.5, mode='nearest')
    s_ = np.linspace(0, L.length, n+1)
    for end in (0, 1):                                   # meet the ground at the abutment; a footbridge that finds none slopes down to its bank
        e, w_ = P[0 if end == 0 else -1], s_ if end == 0 else L.length - s_
        if r['hold'][end]: zs = zs + (at_(dtm0, e) + .03 - zs[0 if end == 0 else -1])*np.clip(1 - w_/14, 0, 1)
        elif (id(r), end) in tilt: zs = zs + (at_(dtm, e) + .15 - zs[0 if end == 0 else -1])*np.clip(1 - w_/(L.length*.8), 0, 1)
    for q in TRACE['deck_heights']:                       # read off the raw LiDAR where the roof beside a deck threw its height out
        if min(P[0].distance(Point(q['at'])), P[-1].distance(Point(q['at']))) < 3: zs = np.interp(s_, *zip(*q['y']))
    decks.append(dict(p=P, z=zs, w=r['w'] + (3.5 if r['c'] in (1, 2, 3) else 1), c=r['c'], n=r['n']))
log('roads', len(roads), 'decks', len(decks))
deckH = np.full((N, N), -99, np.float32); navdeck = np.zeros((N, N), bool)
for d in decks:
    for k in range(len(d['p']) - 1):
        a, b = d['p'][k], d['p'][k+1]; q = LineString([a, b]).buffer(d['w'] / 2, cap_style='flat').buffer(.4)
        x0, z0, x1, z1 = q.bounds; i0, j0, i1, j1 = int(max(x0+H, 0)), int(max(z0+H, 0)), int(min(x1+H+2, N)), int(min(z1+H+2, N))
        if i1 <= i0 or j1 <= j0: continue
        m = rasterize([(q, 1)], (j1-j0, i1-i0), transform=type(TR)(1, 0, i0-H, 0, 1, j0-H), dtype='uint8') > 0
        jj, ii = np.mgrid[j0:j1, i0:i1]; dx, dz = b.x-a.x, b.y-a.y; L2 = dx*dx+dz*dz + 1e-6
        t = np.clip(((ii+.5-H-a.x)*dx + (jj+.5-H-a.y)*dz)/L2, 0, 1); h = d['z'][k]*(1-t) + d['z'][k+1]*t
        s = deckH[j0:j1, i0:i1]; s[m] = np.maximum(s[m], h[m])
        if d['c'] >= 1 and d['w'] > 6: navdeck[j0:j1, i0:i1] |= m             # crowds keep to the street below a footbridge
for q in TRACE['fill']:
    c_, s_ = np.cos(np.radians(q['deg'])), np.sin(np.radians(q['deg'])); jj, ii = np.nonzero(rast([Polygon([(q['at'][0] + u*c_ - v*s_, q['at'][1] + u*s_ + v*c_) for u, v in q['p']])])); dtm[jj, ii] = np.interp((ii + .5 - H - q['at'][0])*c_ + (jj + .5 - H - q['at'][1])*s_, *zip(*q['y']))
for p, _, _, hole, (at0, c_, s_, us, ys), dig in SLAB:
    if dig: jj, ii = np.nonzero(rast([dig])); dtm[jj, ii] = np.minimum(dtm[jj, ii], np.interp((ii + .5 - H - at0[0])*c_ + (jj + .5 - H - at0[1])*s_, us, ys) - .12)
    jj, ii = np.nonzero(rast([p], at=True)); h = np.interp((ii + .5 - H - at0[0])*c_ + (jj + .5 - H - at0[1])*s_, us, ys); deckH[jj, ii] = np.maximum(deckH[jj, ii], h); navdeck[jj, ii] = True
    if hole: navdeck &= rast([hole]) == 0
deckOn = deckH > dtm + 1.2; navdeck &= deckOn

# ---- buildings --------------------------------------------------------------------------------------
B = []
stad = None
for p, t in O.polys(lambda t: t.get('building') not in (None, 'no') or t.get('leisure') == 'stadium' or t.get('building:part')):
    if not p.intersects(frame) or p.area < 14: continue
    nm = t.get('name', '')
    if nm == 'Neyland Stadium': stad = Polygon((max(p.geoms, key=lambda q: q.area) if isinstance(p, MultiPolygon) else p).exterior); continue
    if nm == 'Sunsphere': sphere = p.centroid; continue
    if t.get('building:part') and not t.get('building'): continue
    fit = [unary_union([Polygon(a['p']).buffer(.05, join_style=2) for a in r['wings'] if a.get('st', r['st'])[0] != 8]) for r in TRACE['parts'] if r.get('fit') and p.contains(Point(r['at']))]      # `fit`: its traced wings are the outline
    B.append(((fit + [Polygon(r['p']) for r in TRACE['outlines'] if p.contains(Point(r['at']))] + [p])[0], t))      # some stand metres away from where the map puts them
here = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
osmb = rast([p for p, _ in B]) > 0
B = [(p, {**t, 'n': i}) for i, (p, t) in enumerate(B)]; first_ = len(B); n_ = 0    # `n` seeds a building's look: dropping one building must not repaint the others
for i, q in enumerate(json.load(open(here + '/missing.json'))):      # houses, wings and sheds the map lacks (1b_missing.py)
    p = Polygon(q['p']).buffer(0); n = first_ + q.get('n', i); B += [None] * (n - max(n_, first_ - 1) - 1); n_ = n      # a gap in the numbers is a place left free
    if q['kind'] == 'free': B += [None] * 2      # what stood here had two parts
    elif p.area > 30: B.append((p, {'building': q['kind'], 'n': n}))
# the flats off Hall of Fame Drive: blocks and the gabled stairs between them, measured on the LiDAR in the buildings' own axes. Drawn by src/hillflats.js
flat_ = unary_union([Polygon(q['p']) for q in TRACE['flats']]); F_ = [(Polygon(q['p']), {'building': 'flats', 'n': 0, 'y': q['y'], 'ridge': q.get('ridge')}) for q in TRACE['flats']]
B = [b if b and b[0].intersection(flat_).area < .4 * b[0].area else F_.pop(0) for b in B] + F_        # each takes the place of a building it replaces: a building's number is its place in the list
log('buildings', len(B), 'sunsphere', sphere.x, sphere.y, 'stadium', stad.centroid.x, stad.centroid.y, stad.area)
if True:                                               # drop buildings nested in the stadium
    B = [(p, t) for p, t in B if p.intersection(stad).area < .4 * p.area]
img = np.load(f'{W}/naip4096.npy'); im1 = img.reshape(4, N, 2, N, 2).mean(axis=(2, 4)).astype(np.float32)
STY = json.load(open(here + '/styles.json')); parts = []; named = []; late = []
bmask = np.zeros((N, N), np.uint8); roofH = np.full((N, N), -99, np.float32)
def rings(q, tol):
    q = q.simplify(tol).buffer(0); out = []
    for a in (q.geoms if isinstance(q, MultiPolygon) else [q]):
        if a.area < 8: continue
        a = a if a.exterior.is_ccw else Polygon(list(a.exterior.coords)[::-1], [list(h.coords) for h in a.interiors])
        out.append([[round(v*10) for xy in list(r.coords)[:-1] for v in xy] for r in [a.exterior] + [h for h in a.interiors if Polygon(h).area > 12]])
    return out
def shade(full):                                         # replay the photo's sun over a surface: 1 in shadow, 0 in sun
    az, el = np.radians(165), np.radians(49); sh = np.full((N, N), -99, np.float32)
    for d in np.arange(1, 105, 1.5):
        di, dj = int(round(np.sin(az)*d)), int(round(-np.cos(az)*d))   # toward the sun: +x east, +z south
        a = np.full((N, N), -99, np.float32); a[max(-dj,0):N-max(dj,0), max(-di,0):N-max(di,0)] = full[max(dj,0):N+min(dj,0), max(di,0):N+min(di,0)]
        np.maximum(sh, a - d*np.tan(el), out=sh)
    return ndi.gaussian_filter(np.clip((sh - np.maximum(dsm, dtm) + .3) / 1.4, 0, 1).astype(np.float32), .8)
S = shade(dsm)
def colour(s, sel):                                      # a roof's colour, from its sunlit part where it has one
    lit = sel & (S[s] < .15); lit = lit if lit.sum() > max(12, .12*sel.sum()) else None; return [int(np.median(im1[k][s][lit if lit is not None else sel]) * (1 if lit is not None else (1.9, 1.75, 1.55)[k]*.8)) for k in range(3)]
from roofs import fit as fit_roof
def add(q, y0, y1, st, seed, roof, tol=.35, gable=0, F=None):
    if st[0] == 8: y0 = y1 - .6                         # a roof on posts starts at its eaves: people walk under it
    for r in rings(q, tol): parts.append([r, round(y0*10), round(y1*10), st, seed, roof, round(gable*10)] + ([F] if F else []))
shapes_ = {}; HAND = [(-360, -198, 40), (-245, -318, 72)]     # roofs modelled by hand in civic.js: the L&N Station, the old City Hall
def pitched(p, sel, hh, x0, z0, s):                      # [type, ridge angle, skirt width, colour of the slope] and the fitted roof
    F = None if any(np.hypot(p.centroid.x - a, p.centroid.y - b) < r_ for a, b, r_ in HAND) else fit_roof(p, sel, hh, x0, z0)
    if not F: return None
    t_, eave, rise, an, w, pred = F; edge = sel & (ndi.distance_transform_edt(np.pad(sel, 1))[1:-1, 1:-1] < w) if t_ == 4 else sel; edge = edge if edge.sum() > 8 else sel; lit = edge & (S[s] < .2); lit = lit if lit.sum() > 8 else edge
    mid = sel & ~edge & (S[s] < .2); shapes_[t_] = shapes_.get(t_, 0) + 1; return [t_, round(an), round(w*10), *[int(np.median(im1[k][s][lit])) for k in range(3)]], eave, rise, pred, [int(np.median(im1[k][s][mid])) for k in range(3)] if mid.sum() > 8 else None
# Buildings younger than the 2016 flight: read their height off the shadow in the photo. Checked against 81 buildings the LiDAR knows: median ratio .99, half within 30%.
from shapely import contains_xy
AZ, EL = np.radians(165), np.radians(49); _l = ndi.gaussian_filter(np.asarray(naip[:3], np.float32).mean(0), 1); darkp = _l < 126; ALLB = rast([p for p, _ in B]) > 0
def shadow_h(p):
    u = np.array([-np.sin(AZ), np.cos(AZ)]); L = []; d = np.arange(1.5, 60, .5)
    for t in np.arange(0, p.exterior.length, 2):
        q = np.array(p.exterior.interpolate(t).coords[0])
        if contains_xy(p, *(q + u*2)) or not contains_xy(p, *(q - u*3)): continue
        i = ((q + np.outer(d, u) + H)*2).astype(int)
        if (i < 0).any() or (i >= 4096).any(): continue
        k = darkp[i[:, 1], i[:, 0]]; s0 = np.flatnonzero(k[:12])
        if not len(s0): continue
        k[:s0[0]] = True; e = next((w for w in np.flatnonzero(~k) if (~k[w:w+5]).all()), len(d)-1); o = np.flatnonzero(ALLB[i[2:, 1]//2, i[2:, 0]//2])
        if len(o) and o[0] + 2 < e: continue            # it falls on another building
        L.append(d[e])
    h = float(np.percentile(L, 60)*np.tan(EL)) if len(L) >= 7 else 0
    return h if 3 < h < 38 else 0
new = 0
for p, t in B:
    # October 2025 Depot Avenue lot. Skip the proposed structure after assigning seeds.
    if t.get('name') == 'Platform at Central and Depot' and p.contains(Point(95, -920)): continue
    x0, z0, x1, z1 = p.bounds; i0, j0, i1, j1 = int(max(x0+H-3, 0)), int(max(z0+H-3, 0)), int(min(x1+H+4, N)), int(min(z1+H+4, N))
    if i1-i0 < 3 or j1-j0 < 3: continue
    tr = type(TR)(1, 0, i0-H, 0, 1, j0-H); sh = (j1-j0, i1-i0); s = (slice(j0, j1), slice(i0, i1))
    m = rasterize([(p, 1)], sh, transform=tr, dtype='uint8') > 0
    if m.sum() < 8: continue
    mi = ndi.binary_erosion(m, iterations=1); mi = mi if mi.sum() > 8 else m
    ring = ndi.binary_dilation(m, iterations=3) & ~m; ring = ring if ring.any() else m; base = float(np.percentile(dtm[s][ring], 12)); low = float(np.percentile(dtm[s][ring], 3)); top = dsm[s]; hh = top - base; v = hh[mi]
    nm = t.get('name', ''); lv = t.get('building:levels', ''); lv = float(lv) if lv.replace('.', '').isdigit() else 0
    want = float(t['height'].split()[0]) if re.match(r'^[\d.]+', t.get('height', '')) else lv*3.5
    med = float(np.percentile(v, 55)); seed = (t['n'] * 7919) % 997; first = len(parts)
    kind = t.get('building')
    rc = colour(s, mi)
    # style
    st = None
    for k, val in STY['names'].items():
        if k.lower() in nm.lower() and nm: st = val; break
    house = kind in ('house', 'residential', 'detached', 'semidetached_house', 'terrace', 'garage', 'shed', 'hut') or (kind in ('yes', 'apartments', 'university') and p.area < 330 and p.centroid.x < -330 and 3 < med < 11)
    downtown = -330 < p.centroid.x < 560 and -900 < p.centroid.y < 330
    wet_ = float(river[s][m].mean()); circ = 4*np.pi*p.area/p.length**2
    if kind == 'storage_tank' or t.get('man_made') in ('storage_tank', 'silo') or circ > .93 and len(p.exterior.coords) > 8 and med > 9 and kind == 'yes' and p.centroid.x > 900: st, house = [9, '#d8d9d4'], False      # steel tanks
    elif kind in ('roof', 'pavilion', 'tarp', 'boathouse', 'carport') and med < 14: st, house = [8, '#b9bcb8'], False                                                        # a roof on posts
    elif wet_ > .5 and not nm: st = [4, ['#dcd9cf', '#c9ced0', '#cfc6b2'][seed % 3]]                                                                             # floating sheds are timber or metal
    if st is None:
        if kind == 'parking' or 'garage' in nm.lower(): st = STY['kinds']['parking']
        elif house: st = STY['kinds']['house'][seed % len(STY['kinds']['house'])]
        elif kind in ('industrial', 'warehouse', 'roof') or (p.area > 1800 and med < 11 and not downtown): st = STY['kinds']['industrial'][seed % 3]
        elif kind in ('church', 'cathedral', 'chapel') or 'church' in nm.lower(): st = STY['kinds']['church']
        elif med > 34: st = STY['kinds']['tower'][seed % len(STY['kinds']['tower'])]
        elif kind in ('university', 'dormitory', 'college', 'school') or p.centroid.x < -330: st = STY['kinds']['campus'][seed % len(STY['kinds']['campus'])]
        else: st = STY['kinds']['downtown'][seed % len(STY['kinds']['downtown'])]
        cl = t.get('building:colour', '')
        if re.match(r'^#[0-9a-fA-F]{6}$', cl): st = [st[0], cl]
    gone = float((dsm[s][mi] - dtm[s][mi] < 1.5).mean())
    if kind == 'flats':                                 # one seed: blocks that touch are one building
        link = t['ridge'] is not None; add(p, min(low, base) - 1.5, t['y'], [10, '#7d5245'], 1973, rc, .05, 1.25 * link, [1, t['ridge'], 0, *rc] if link else None); lvls = [(t['y'] + .6 * link - base, m)]
    elif med < 2.6 or (gone > .3 and want > 1.6*med) or nm in STY.get('newer', {}):   # built after the 2016 LiDAR flight
        new += 1; h = STY.get('newer', {}).get(nm) or want or shadow_h(p) or (6 if p.area < 200 else 11 + seed % 8); add(p, min(low, base)-1.5, base+h, st, seed, rc); lvls = [(h, m)]
    else:
        # split the roof into real height levels
        srt = np.sort(v); hist, ed = np.histogram(v, bins=np.arange(0, v.max()+3, 1.0)); hs = ndi.gaussian_filter1d(hist.astype(float), 1.0)
        pk = [k for k in range(1, len(hs)-1) if hs[k] >= hs[k-1] and hs[k] > hs[k+1] and hist[max(k-1,0):k+2].sum() > max(.10*v.size, 22) and ed[k] > 2.5]
        lv2 = []
        for k in pk:
            if not lv2 or ed[k]+.5 - lv2[-1] > 3.0: lv2.append(ed[k]+.5)
            elif hs[k] > hs[int(lv2[-1])]: lv2[-1] = ed[k]+.5
        if not lv2 or house: lv2 = [med]
        gab = 0
        if house or (p.area < 700 and not downtown and np.percentile(v, 92) - np.percentile(v, 30) > 1.6):
            eave = max(float(np.percentile(v, 22)), 2.8); gab = float(np.clip(np.percentile(v, 97) - eave, 1.2, 6)); lv2 = [eave]
        lvls = []; Q = pitched(p, m, hh, i0-H, j0-H, s) if kind != 'parking' and med < 45 and not re.search('garage|sunsphere', nm.lower()) and (st or [0])[0] != 9 else None
        if Q: gab, lv2 = Q[2], [Q[1]]; rc = Q[4] or Q[0][3:]
        for li, h in enumerate(lv2[:5]):
            sel = m if li == 0 else ndi.binary_opening(m & (hh > (lv2[li-1] + h)/2), iterations=1)
            if li == 0: near = v[np.abs(v-h) < 1.6]; add(p, min(low, base)-1.5, base+h, st, seed, rc, .35, gab, Q and Q[0]); lvls.append((h, m)); continue
            for q, _ in shapes(sel.astype('uint8'), sel, transform=tr):
                q = shape(q)
                if q.area < 26: continue
                r = q.minimum_rotated_rectangle
                q2 = r if q.area / r.area > .74 else q.buffer(1.2).buffer(-1.2).simplify(1.6)
                q2 = q2.intersection(p.buffer(.1))
                if q2.area < 20: continue
                r2 = colour(s, sel)
                Q2 = pitched(q2, sel, hh, i0-H, j0-H, s)
                if Q2 and Q2[1] > lv2[li-1] + 1: add(q2, base + lv2[li-1] - .5, base+Q2[1], st, seed, Q2[4] or Q2[0][3:], .5, Q2[2], Q2[0]); lvls.append((Q2[3], sel)); continue
                add(q2, base + lv2[li-1] - .5, base+h, st, seed, r2, .5); lvls.append((h, sel))
        if not gab or Q:                               # wings and penthouses the levels above missed
            got = np.full(sh, lvls[0][0], np.float32)
            if Q: got = Q[3].copy()
            for h, sel in lvls[1:]: got[sel] = np.maximum(got, h)[sel]
            left, nl = ndi.label(ndi.binary_opening(m & (hh - got > 3.5), iterations=2))
            for k in range(1, nl+1):
                sel = left == k; h = float(np.median(hh[sel])); y = float(np.median(got[sel]))
                if sel.sum() < 40 or h > 170: continue
                q = max((shape(g) for g, _ in shapes(sel.astype('uint8'), sel, transform=tr)), key=lambda g: g.area).buffer(1, join_style=2); r = q.minimum_rotated_rectangle
                q2 = (r if q.area / r.area > .7 else q.buffer(1.2).buffer(-1.2).simplify(1.6)).intersection(p.buffer(.1))
                if q2.area < 30: continue
                Q2 = pitched(q2, sel, hh, i0-H, j0-H, s); y = min(y, h - 2)
                if Q2 and Q2[1] > y + 1: add(q2, base + y - .5, base+Q2[1], st, seed, Q2[4] or Q2[0][3:], .5, Q2[2], Q2[0]); lvls.append((Q2[3], sel)); continue
                add(q2, base + y - .5, base+h, st, seed, colour(s, sel), .5); lvls.append((h, sel))
        if Q: lvls[0] = (Q[3], m)
    for r in TRACE['parts']:                             # wings traced by hand in place of the levels found above
        if not p.contains(Point(r['at'])): continue
        del parts[first:]; lvls = []
        for i, q in enumerate(r['wings']):
            if i == r.get('keep'): late += [None]; keep_ = len(parts)     # pieces past the number the building had go to the end of the list, so that no other building is renumbered
            q2 = Polygon(q['p']); add(q2, q['b'] + 1.5 if 'b' in q else min(low, base) - 1.5, q['y'], q.get('st', r['st']), seed, q['roof'], .05, q.get('gab', 0), q.get('form')); lvls.append((q['y'] + q.get('gab', 0)*.6 - base, rasterize([(q2, 1)], sh, transform=tr, dtype='uint8') > 0))
        if late and late[-1] is None: late[-1:] = parts[keep_:]; del parts[keep_:]
    bmask[s] |= m.astype('uint8')
    for h, sel in lvls: a = roofH[s]; a[sel] = np.maximum(a, base+h)[sel]
    if nm: named.append([nm, round(p.centroid.x), round(p.centroid.y), int(max(float(np.max(h)) for h, _ in lvls)+.5), round(p.area)])
parts += late
# Restore upper-story recesses lost when a height level became a rectangle.
for edit in TRACE['upper_outlines']:
    at = Point(edit['at'])
    matches = [part for part in parts if abs(part[1]/10 - edit['base']) < .5
               and Polygon(np.reshape(part[0][0], (-1, 2)) / 10).contains(at)]
    if len(matches) != 1: raise ValueError(f"Expected one upper outline for {edit['name']}, found {len(matches)}")
    matches[0][0] = [[round(v*10) for point in edit['p'] for v in point]]
# An upper piece starts at the middle height of the roof below it. Where that roof steps down under its edge the foot would hang in the air: bring it down to the lowest roof, or the ground, just inside the edge.
from shapely.strtree import STRtree
GP = [Polygon(np.reshape(q[0][0], (-1, 2)) / 10, [np.reshape(r, (-1, 2)) / 10 for r in q[0][1:]]).buffer(0) for q in parts]; TREE = STRtree(GP); seated = 0; FEET = {w['b'] for r in TRACE['parts'] for w in r['wings'] if 'b' in w}
for i, q in enumerate(parts):
    if q[3][0] in (8, 9, 10) or round(q[1]/10 - 1.5, 1) in FEET: continue
    foot = q[1]/10 - 1.5; e = max(getattr(GP[i], 'geoms', [GP[i]]), key=lambda g: g.area).buffer(-.45); e = max(getattr(e, 'geoms', [e]), key=lambda g: g.area).exterior; low_ = []       # city.js draws walls 1.5 m deeper than this
    for d in np.arange(0, e.length, 1.5):
        o = e.interpolate(d); t = float(dtm[min(max(int(round(o.y + H)), 0), N-1), min(max(int(round(o.x + H)), 0), N-1)])
        for j in TREE.query(o):
            if j != i and parts[j][2] < q[2] and GP[j].contains(o): t = max(t, parts[j][2]/10)
        low_.append(t)
    if sum(foot > t + .3 for t in low_) >= max(3, .05*len(low_)): q[1] = round((sorted(low_)[2] - .3 + 1.5)*10); seated += 1       # a corner a step or two long may stay
log('upper pieces brought down to the roof below', seated)
log('pitched roofs: gable, cross gable, hip, skirt', shapes_); log('parts', len(parts), 'post-LiDAR buildings', new, 'verts', sum(len(r)//2 for q in parts for r in q[0]))
for a in sorted(named, key=lambda a: -a[3])[:16]: print('  ', a)

# Garage roofs with ramps, traced in traced.json along the downtown grid: [e0, e1, s0, s1, height at s0 (or e0), at s1 (or e1)]. A part that has some carries its deck in pieces, each a flat or sloping plane y = a + b*x + c*z.
for g in TRACE['ramps']:
    at_ = lambda e, s: (g['at'][0] + .9125*e + .409*s, g['at'][1] - .409*e + .9125*s); i = min((k for k in range(len(parts)) if parts[k][2] > 200 and GP[k].distance(Point(g['at'])) < 1 and GP[k].area > 500), key=lambda k: -parts[k][2]); rest = GP[i]; out = []
    for e0, e1, s0, s1, ya, yb, *al in g['ramps']:
        q2 = Polygon([at_(e0, s0), at_(e1, s0), at_(e1, s1), at_(e0, s1)]).intersection(GP[i]); rest = rest.difference(q2.buffer(.02, join_style=2)); k = (yb - ya) / ((e1 - e0) if al else (s1 - s0)); b, c = (k*.9125, -k*.409) if al else (k*.409, k*.9125); X, Z = at_(e0, s0); a = ya - b*X - c*Z
        out += [[r, round(a, 3), round(b, 5), round(c, 5)] for r in [rings(q2, .1)]]; m = rast([q2]) > 0; jj, ii = np.nonzero(m); roofH[m] = a + b*(ii - H + .5) + c*(jj - H + .5)
    parts[i][:] = (parts[i] + [None])[:8] + [[[rings(q2, .1), parts[i][2]/10, 0, 0] for q2 in getattr(rest, 'geoms', [rest]) if q2.area > 3] + out]

from state_street import corrections
stage = corrections(parts, rast, bmask, roofH)

# ---- shadow removal: replay the photo's sun over the LiDAR surface -------------------------------------
S = shade(np.maximum(dsm, np.where(bmask > 0, roofH, -99)))
lum = im1[:3].mean(0); pav = (bmask == 0) & (dsm - dtm < 1) & ~river
gain = [float(np.median(im1[k][pav & (S < .05)]) / np.median(im1[k][pav & (S > .95)])) for k in range(3)]
log('shadow gain', gain)

# ---- masks ------------------------------------------------------------------------------------------------
gr = [r for r in roads if r['c'] <= 5]; roadp = unary_union([r['l'].buffer(r['w']/2, cap_style='round') for r in gr])
roadm = rast([roadp]); walkm = rast([l.buffer(1.4) for l in walks])
ndvi = (im1[3]-im1[0]) / (im1[3]+im1[0]+1); nd = dsm - dtm
veg = np.clip((ndvi - .02)/.2, 0, 1) * (roadm == 0) * (bmask == 0)
ao = ndi.gaussian_filter(np.maximum(np.where(bmask > 0, np.minimum(roofH - dtm, 30), 0), 0), 5)
AO = np.clip(1 - ao/26, .35, 1); AO = np.where(deckOn, .5, AO)
msk = np.stack([ndi.gaussian_filter(roadm.astype(np.float32), .7), AO, ndi.gaussian_filter(veg.astype(np.float32), .8)], -1)

# football field frame from OSM pitch
fld = [p for p, t in O.polys(lambda t: t.get('leisure') == 'pitch') if p.intersects(stad)]
fr = max(fld, key=lambda p: p.area).minimum_rotated_rectangle if fld else None
fc = np.array(fr.exterior.coords)[:4]; e0, e1 = fc[1]-fc[0], fc[2]-fc[1]; ctr = fc.mean(0)
longv = e0 if np.hypot(*e0) > np.hypot(*e1) else e1; fa = float(np.arctan2(longv[1], longv[0]))
fy = float(np.median(dsm[rast([fr]) > 0]))
# ---- terrain ------------------------------------------------------------------------------------------------
G = ndi.gaussian_filter(dtm, 1.2); G = np.where(ndi.gaussian_filter(river.astype(np.float32), 2) > .5, np.minimum(G, -5), G)
for p, q, _ in ponds: m = ndi.binary_erosion(rast([p]) > 0, iterations=1); G = np.where(m, q-1.8, G)
G = np.where(ndi.binary_erosion(rast([stad]) > 0, iterations=7), np.minimum(G, fy - 1.5), G)       # the stands are modelled: no hillside inside them
# Inside a building the ground is never seen, but its 4 m mesh reaches out through the walls: carry the level at the foot of the nearest wall inward
for p, _, _, _, (at0, c_, s_, us, ys), _ in SLAB: jj, ii = np.nonzero(rast([p])); G[jj, ii] = np.minimum(G[jj, ii], np.interp((ii + .5 - H - at0[0])*c_ + (jj + .5 - H - at0[1])*s_, us, ys) - .12)      # under the paving, not through it
inb = ndi.binary_dilation(bmask > 0, iterations=1) & ~(rast([stad]) > 0); _, (jj, ii) = ndi.distance_transform_edt(inb, return_indices=True); G = np.where(inb, G[jj, ii], G)
# the landing's steps go down to the water where the LiDAR has a bank: keep the ground under them (frame and level as in src/civic.js)
XX, ZZ = np.meshgrid(np.arange(N) + .5 - H, np.arange(N) + .5 - H); lu, lv = (XX - 313.3)*np.cos(.4353) - (ZZ - 438.5)*np.sin(.4353), (XX - 313.3)*np.sin(.4353) + (ZZ - 438.5)*np.cos(.4353)
stp = (abs(lu) < 15) & (lv > 18.6) & (lv < 32); G = np.where(stp, np.minimum(G, 2.3 - (lv - 19.5).clip(0)*.95), G)
gg = np.pad(G, 1, mode='edge'); idx = np.arange(0, 2049, 4)
def smp(a, xs, zs): return ndi.map_coordinates(a, np.meshgrid(zs - .5, xs - .5, indexing='ij'), order=1, mode='nearest')
g4 = smp(np.where(inb, G, ndi.gaussian_filter(G, 1.0)), idx.astype(float), idx.astype(float)); u16 = lambda a: np.clip((a+20)*100, 0, 65535).astype('<u2')
def dat(name, *arrs):
    b = gzip.compress(b''.join(x.tobytes() for x in arrs), 9); open(f'{OUT}/{name}', 'wb').write(b); log(name, len(b))
stadH = np.where(rast([stad]) > 0, dsm, -99)
walkS = np.where(navdeck, deckH, G)
surf = np.maximum(np.maximum(G, np.where(deckOn, deckH, -99)), np.maximum(np.where(bmask > 0, roofH, -99), stadH))
for r in TRACE['roofs']: k = rast([Polygon(r['p'])], at=True) > 0; surf[k] = np.maximum(surf[k], r['y'])
surf[stage] = np.maximum(surf[stage], 61.3)
surf2 = surf.reshape(1024, 2, 1024, 2).max(axis=(1, 3)); 
from survey_roofs import correct, kao_walk
from landmark_sections import correct_sections, section_walk
from roof_tiers import correct_tiers, tier_walk
from aerial_roofs import aerial_walk, coliseum_decks, correct_aerial_roofs, drop_old_aisles
correct(parts, surf2)
correct_sections(parts, surf2, g4)
correct_tiers(parts, surf2, g4)
before_aerial = list(parts)
correct_aerial_roofs(parts, surf2, g4)
coliseum_decks(surf2)
u = u16(surf2); dat('surf.dat', np.diff(u.astype('<i4'), axis=1, prepend=0).astype('<i2'))
dat('ground.dat', np.diff(u16(g4).astype('<i4'), axis=1, prepend=0).astype('<i2'))
# ---- nav grid, 4 m ---------------------------------------------------------------------------------------------
blk = lambda a: a.reshape(512, 4, 512, 4).mean(axis=(1, 3))
solid = np.maximum(bmask, (rast([stad]) > 0).astype('uint8')) * ~navdeck; water = (river | pond_m) & ~navdeck
fs, fw = blk(solid.astype(np.float32)), blk(water.astype(np.float32)); nh = blk(walkS.astype(np.float32)); nh = np.where(blk(navdeck.astype(np.float32)) > .4, blk(np.where(navdeck, deckH, 0).astype(np.float32))/np.maximum(blk(navdeck.astype(np.float32)), .01), nh)
fr_, wo = blk(((roadm > 0) | navdeck).astype(np.float32)), blk((nd > 4).astype(np.float32)*(bmask == 0)*(~navdeck))
cost = np.where(fr_ > .5, 10, np.where(blk(veg.astype(np.float32)) > .5, 17, 13)); cost = np.where(wo > .5, 22, cost); cost = np.where((fs > .42) | (fw > .3), 0, cost)
# Passage under the clock at the Baker courthouse. Open a connected
# chain of paving cells along the 5.64 m arch in src/baker.js. Keep the
# roof in surf and the measured ground in the walk height grid.
for x, z in [(246, 74), (250, 74), (250, 78), (250, 82), (254, 82),
             (254, 86), (254, 90), (258, 90), (258, 94)]:
    cost[(z + 1024) // 4, (x + 1024) // 4] = 13
# Market Square's east wall follows the shopfronts behind the awnings.
# These three cell centers are clear of both walls and patio railings.
for x, z, value in [(122, -250, 22), (126, -242, 22), (130, -234, 17)]:
    cost[(z + 1024) // 4, (x + 1024) // 4] = value
# The outline of James White’s Fort encloses an open courtyard.
# Use the same paving cost as the east gate approach. Cabin walls
# and stockade panels are separate walk barriers in src/fort.js.
for z, first, last in [(-14, 738, 742), (-10, 734, 742), (-6, 734, 746),
                       (-2, 738, 754), (2, 738, 750), (6, 742, 754),
                       (10, 746, 754), (14, 750, 758), (18, 750, 754)]:
    for x in range(first, last + 1, 4):
        cost[(z + 1024) // 4, (x + 1024) // 4] = 13
kao_walk(cost)
section_walk(cost)
tier_walk(cost)
aerial_walk(cost, before_aerial, parts)
dat('nav.dat', cost.astype('u1'), u16(nh))
# ---- trees -------------------------------------------------------------------------------------------------------
can = nd * (bmask == 0) * (rast([q.buffer(1.2) for q, _ in B]) == 0) * (~deckOn) * (~river) * (rast([stad.buffer(3)]) == 0) * (roadm*(nd < 7) == 0)
can = np.where((ndvi > .04) & (ndi.uniform_filter((nd > 2.5).astype(np.float32), 5) > .45), can, 0)   # what the LiDAR alone calls canopy; 2a_trees.py finds the trees
# ---- stadium bowl straight from LiDAR ------------------------------------------------------------------------------
x0, z0, x1, z1 = [int(v) for v in stad.buffer(6).bounds]; x0 -= x0 % 2; z0 -= z0 % 2; w2, h2 = (x1-x0)//2+1, (z1-z0)//2+1
sm = rast([stad.buffer(1.5)]) > 0; sd = np.where(sm, ndi.median_filter(dsm, 5), ndi.minimum_filter(dtm, 5) - 1); 
sb = np.zeros((h2, w2), np.float32); ss = np.zeros((h2, w2), 'u1')
for a in range(h2):
    for b in range(w2): sb[a, b] = sd[z0+H+a*2, x0+H+b*2]; ss[a, b] = sm[z0+H+a*2, x0+H+b*2]
dat('stadium.dat', u16(sb), ss)
fy = float(np.median(dtm[int(ctr[1])+H-15:int(ctr[1])+H+15, int(ctr[0])+H-15:int(ctr[0])+H+15]))
# ---- json ------------------------------------------------------------------------------------------------------------
def pl(L, tol=.4): return [round(v*10) for xy in L.simplify(tol).coords for v in xy]
cross = []
for i, t in O.ntags.items():
    if t.get('highway') in ('crossing', 'traffic_signals'):
        x, z = O.nodes[i]
        if abs(x) < H-5 and abs(z) < H-5 and not any(abs(x - a) + abs(z - b) < 1 for a, b in TRACE['skip_cross']): cross.append([round(x*10), round(z*10), 1 if t['highway'] == 'crossing' else 2])
sq = []                                                  # car parks for the city to rule into stalls; one whose beds are traced by hand has none to rule
for p, t in O.polys(lambda t: t.get('amenity') == 'parking' and t.get('parking', 'surface') == 'surface'):
    p = p.intersection(frame)
    if p.area > 250 and not any(g[0] == 'bed' and p.contains(Polygon(g[1]).centroid) for g in TRACE['ground']): sq += [r[0] for r in rings(p, 1)]
J = dict(size=2048, sphere=[round(sphere.x, 1), round(sphere.y, 1)], parts=parts, roads=[[pl(r['l']), round(r['w']*10), r['c'], r['n'], int(r['b']), int(r['one']), r['ln']] for r in roads if r['c'] <= 6],
    decks=[[[round(v*10) for p, z in zip(d['p'], d['z']) for v in (p.x, p.y, z)], round(d['w']*10), d['c'], d['n']] for d in decks],
    ponds=[[rings(p, .5), round(q, 2)] for p, q, _ in ponds], cross=cross, lots=sq, stadium=dict(x=x0, z=z0, w=w2, h=h2, cx=round(float(ctr[0]), 1), cz=round(float(ctr[1]), 1), a=round(fa, 4), y=round(fy, 2)), named=named, core=[-400, -650, 1024])
drop_old_aisles(J)
open(f'{OUT}/city.dat', 'wb').write(gzip.compress(json.dumps(J, separators=(',', ':')).encode(), 9)); json.dump(named, open(f'{W}/named.json', 'w'))
import os; log('done', {f: os.path.getsize(f'{OUT}/{f}') for f in sorted(os.listdir(OUT))})
# everything 2b_land.py needs to work out what each patch of ground is
np.savez(f'{W}/city.npz', hump=hump.astype(np.float32), osmb=osmb, cost=cost, S=S, gain=np.array(gain), roofH=roofH, bmask=bmask, roadm=roadm, walkm=walkm, deckOn=deckOn, deckH=deckH, river=river, pond=pond_m, dtm=dtm, dsm=dsm, G=G.astype(np.float32), ndvi=ndvi, AO=AO, can=can, stad=rast([stad]) > 0)
