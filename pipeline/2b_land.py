"""What each patch of ground is made of: asphalt, sidewalk, lawn, plaza, ballast... from OSM, the photo's infrared band and LiDAR.
The aerial photo is only evidence here. No pixel of it ships.   python 2b_land.py <workdir> <out data dir>"""
import sys, json, gzip, time, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from affine import Affine
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from osm import Osm, LANDING, SUMMIT
W, OUT = sys.argv[1:3]; T0 = time.time(); H, N, M = 1024, 2048, 4096
def log(*a): print(f'[{time.time()-T0:5.1f}s]', *a, flush=True)
F = json.load(open(f'{W}/frame.json')); O = Osm(f'{W}/osm.xml', F['cx'], F['cy'], F['crs']); C = np.load(f'{W}/city.npz'); J = json.loads(gzip.open(f'{OUT}/city.dat').read()); frame = box(-H, -H, H, H)
def rast(g, n=M): s = 2*H/n; g = [q for q in g if not q.is_empty]; return rasterize([(q, 1) for q in g], (n, n), transform=Affine(s, 0, -H, 0, s, -H), dtype='uint8') > 0 if g else np.zeros((n, n), bool)
up = lambda a: a.repeat(2, 0).repeat(2, 1); g1 = lambda a, s: ndi.gaussian_filter(a.astype(np.float32), s)
def tidy(m, s, lo, hole):                               # round off pixel noise, drop specks and pinholes
    m = g1(m, s) > .5
    for v, a in ((True, lo), (False, hole)):
        L, n = ndi.label(m == v); k = np.bincount(L.ravel()) < a*4; k[0] = False; m = np.where(k[L], not v, m)
    return m
# a sidewalk or drive that loops round a block is a closed line, not a filled shape, unless the map says it is an area
looped = lambda t: 'highway' in t and t.get('area') != 'yes' and t.get('type') != 'multipolygon'
A = lambda pred: [p for p, t in O.polys(lambda t: 'building' not in t and not looped(t) and pred(t)) if p.intersects(frame)]
def lines(pred, wd): return [LineString(O.line(nd)).buffer(wd(t) if callable(wd) else wd, cap_style='flat' if not callable(wd) else 'round') for nd, t in O.ways.values() if len(nd) > 1 and pred(t)]
num = lambda v, d: float(v) if str(v).replace('.', '').isdigit() else d

# ---- the photo, with its shadows lifted
im = np.load(f'{W}/naip4096.npy').astype(np.float32); Sx = np.clip(g1(up(C['S']), 1), 0, 1); lum = im[:3].mean(0); k = Sx*np.clip((132 - g1(lum, 1.2))/46, 0, 1)
for c in range(3): im[c] *= 1 + (min(C['gain'][c], 2.7)*.96 - 1)*k
lum = im[:3].mean(0); raw = np.load(f'{W}/naip4096.npy').astype(np.float32); ndvi = g1((raw[3] - raw[0])/(raw[3] + raw[0] + 1), .8); gx = g1((im[1] - (im[0] + im[2])/2)/(lum + 1), .8); nir = raw[3]*(1 + k*.7); shade = Sx > .35; grassy = (gx - .05)/.035 + (ndvi + .01)/.09; red = (im[0] - im[2])/(lum + 1); nd = up(C['dsm'] - C['dtm']); log('photo')

# ---- hard edges first: buildings, streets, water
bld = up(C['bmask'] > 0); wet = up((C['river'] | C['pond'])); TR_ = np.load(f'{W}/trees.npz'); canopy = up(TR_['can'] > 0)
st = [r for r in J['roads'] if r[2] <= 4 and not r[4]]; ln = lambda r: LineString(np.array(r[0]).reshape(-1, 2)/10)
streets = unary_union([ln(r).buffer(r[1]/20) for r in st]).buffer(4.5).buffer(-4.5)      # the inside corners of a junction are rounded, as kerbs are
road = rast([streets]) & ~wet; isl = rast(A(lambda t: t.get('area:highway') == 'traffic_island')); road &= ~isl
serv = [ln(r).buffer(max(r[1]/20, 2.7)) for r in J['roads'] if r[2] == 5 and not r[4]]
park = A(lambda t: t.get('amenity') == 'parking' and t.get('parking', 'surface') in ('surface', 'street_side', 'lane')); lotm = rast(park + serv + A(lambda t: t.get('highway') == 'service' or t.get('area:highway') == 'service' or t.get('landuse') == 'industrial'))
foot = rast(lines(lambda t: t.get('highway') in ('footway', 'cycleway', 'path', 'steps') and t.get('bridge') in (None, 'no') and t.get('footway') != 'crossing' and t.get('surface', 'concrete') not in ('unpaved', 'gravel', 'dirt', 'ground', 'grass'), lambda t: num(t.get('width'), 2.6)/2))
ped = rast(A(lambda t: t.get('highway') in ('pedestrian', 'footway', 'living_street') or t.get('area:highway') == 'footway' or t.get('leisure') == 'outdoor_seating' or t.get('man_made') == 'pier') + [LANDING.buffer(1), SUMMIT])
green = rast(A(lambda t: t.get('landuse') in ('grass', 'flowerbed', 'cemetery', 'recreation_ground') or t.get('natural') in ('wood', 'shrubbery') or t.get('leisure') in ('garden', 'dog_park')))
bed = rast(A(lambda t: t.get('landuse') == 'flowerbed' or t.get('natural') == 'shrubbery')); log('vectors')

# ---- soft or hard. Tree crowns hide the ground, so there the open ground around them votes
free = ~(bld | road | wet); seen = free & ~canopy & ~shade
# October grass is as pale and dry as old asphalt, so no single threshold parts them: learn it from the ground OpenStreetMap already names
sd = lambda a, n: np.sqrt(np.maximum(ndi.uniform_filter(a*a, n) - ndi.uniform_filter(a, n)**2, 0)); lr = raw[:3].mean(0); gxr = (raw[1] - (raw[0] + raw[2])/2)/(lr + 1)
X = [g1(raw[c]/(lr + 1), 1) for c in (0, 2, 3)] + [g1(lr, 1), g1(lr, 6), ndvi, g1(ndvi, 6), g1(gxr, 1), g1(gxr, 6), g1(gxr, 24), sd(lr, 5), sd(lr, 21), sd(raw[3], 21), ndi.gaussian_filter(up(np.hypot(*np.gradient(C['dtm']))), 4), Sx, up(np.clip(C['dsm'] - C['dtm'], 0, 3))]; X = np.stack([x.astype(np.float32) for x in X], -1)
grass = rast(A(lambda t: t.get('landuse') in ('grass', 'cemetery', 'village_green', 'meadow') or t.get('leisure') in ('park', 'garden', 'dog_park') or t.get('natural') in ('grassland', 'scrub')) + [p for p in A(lambda t: t.get('leisure') == 'pitch' and not any(t.get('sport', '').startswith(q) for q in ('tennis', 'basketball', 'pickleball', 'volleyball')))])
pave = rast(park + [q for q in A(lambda t: t.get('highway') in ('pedestrian', 'service') or t.get('area:highway') or t.get('amenity') == 'fountain')]) | foot | ndi.binary_erosion(road, iterations=3) | ped; y1, y0 = grass & ~pave & ~bld & ~wet & ~canopy & (lr > 45), pave & ~grass & ~bld & ~wet & ~canopy & ~up(C['deckOn'])
rng = np.random.default_rng(3); pick = lambda m, n: rng.choice(np.flatnonzero(m), min(n, int(m.sum())), replace=False); i1, i0 = pick(y1, 90000), pick(y0, 90000); ii = np.r_[i1, i0]; yy = np.r_[np.ones(len(i1)), np.zeros(len(i0))]; XX = X.reshape(-1, X.shape[-1]); te = ((ii // M) // 256 + (ii % M) // 256) % 4 == 0
from sklearn.ensemble import HistGradientBoostingClassifier as HGB
learn = lambda k: HGB(max_iter=120, learning_rate=.12, max_leaf_nodes=31, min_samples_leaf=60, l2_regularization=1., random_state=3).fit(XX[ii[k]], yy[k])
log('grass or paving: held-out blocks agree with the map', round(float((learn(~te).predict(XX[ii[te]]) == yy[te]).mean()), 3)); clf = learn(yy == yy); pp = clf.predict_proba(XX[ii])[:, 1]; clf = learn(~((yy == 1) & (pp < .15)) & ~((yy == 0) & (pp > .85)))            # cars on verges, paths over lawns: drop what the map gets wrong, learn again
q_ = np.flatnonzero(free & ~canopy); ps = np.zeros(M*M, np.float32); ps[q_] = clf.predict_proba(XX[q_])[:, 1]; ps = ps.reshape(M, M); del X, XX
wgt = (free & ~canopy).astype(np.float32); psm = g1(ps*wgt, 2.2)/(g1(wgt, 2.2) + 1e-3); 
# round small houses, ground that trees or deep shade hide is far more often a yard than paving: ask for less proof there
lb_, _ = ndi.label(bld); ar_ = np.bincount(lb_.ravel())/4; ar_[0] = 1e9; house = (ar_ > 45) & (ar_ < 420); yard = (ndi.distance_transform_edt(~house[lb_]) < 32) & (ndi.distance_transform_edt(~((ar_ >= 900) & (ar_ < 1e8))[lb_]) > 16); log('yards', round(yard.mean(), 3))
soft0 = np.where(green, psm > .22, psm > np.where(yard & shade, .28, .5)) | bed; np.save(f'{W}/psoft.npy', psm.astype(np.float16)); log('learned')
v1, v0 = g1(seen & soft0 & ~lotm, 9), g1(seen & (~soft0 | lotm), 9); guess = v1 > v0*np.where(yard, .25, .8); dense = g1(canopy, 14) > .62
soft = np.where(canopy, green | guess | dense, soft0) & free & ~ped & ~(lotm & ~(soft0 & ~canopy)); soft &= ~(foot & ~bed)
gr_ = ndi.gaussian_filter(C['ground'] if 'ground' in C else C['dtm'], 1.2); steep = up(np.hypot(*np.gradient(gr_)) > .36) & free & ~wet; soft |= steep & ~foot & ~ped      # nobody paves a bank as steep as that
soft = tidy(soft, 2.4, 14, 60) & free & ~(foot & ~bed) & ~ped & ~(lotm & ~steep)
log('soft', round(soft.mean(), 3))

# ---- asphalt or concrete, calibrated where OSM already names the surface
# (infrared tells them apart: asphalt stays dark in it, whatever its color)
med = ndi.zoom(ndi.median_filter(nir[::2, ::2], 9), 2, order=1); hard = free & ~soft & ~canopy & ~shade & (nd < 1.5)
a0 = med[hard & rast(A(lambda t: t.get('surface') == 'asphalt' or t.get('amenity') == 'parking'))]; c0 = med[hard & rast(A(lambda t: t.get('surface') == 'concrete' and t.get('amenity') != 'parking'))]
cut = (np.median(a0) + np.median(c0))/2; log('asphalt', np.percentile(a0, [10, 50, 90]).round(), 'concrete', np.percentile(c0, [10, 50, 90]).round(), 'cut', cut)
dark = np.where(canopy | shade, g1(hard & (med < cut), 10) > g1(hard & (med >= cut), 10), med < cut)
conc = rast(A(lambda t: t.get('surface') == 'concrete')); lot = lotm | dark & free & ~soft & ~foot & ~ped & ~conc; lot = tidy(lot & ~bld & ~wet, 1.6, 90, 40)
plain = free & ~soft & ~lot & ~foot & ~ped & ~conc; 
soft &= ~bld & ~road

# ---- special ground
sp = lambda *v: lambda t: any(t.get('sport', '').startswith(q) for q in v)
rail = rast(lines(lambda t: t.get('railway') in ('rail', 'disused', 'abandoned') and t.get('bridge') in (None, 'no') and t.get('tunnel') in (None, 'no'), 2.5)) & ~road
pav = rast(A(lambda t: t.get('surface') in ('paving_stones', 'sett', 'bricks', 'brick')) + lines(lambda t: t.get('surface') in ('paving_stones', 'sett', 'bricks') and 'highway' in t, lambda t: num(t.get('width'), 3.2)/2)) | rast([p for p in A(lambda t: t.get('highway') == 'pedestrian') if p.distance(Point(80, -322)) < 14 and p.area < 9000] + [SUMMIT, Point(312.5, 441).buffer(17).difference(Point(312.5, 441).buffer(7)).intersection(LANDING.buffer(-2))]) & ped
work = rast(A(lambda t: t.get('landuse') in ('construction', 'brownfield'))) | rast(lines(lambda t: 'highway' in t and t.get('surface') in ('unpaved', 'dirt', 'ground', 'gravel', 'fine_gravel'), 1.7))
dirt = tidy(free & ~soft & ~foot & ~ped & ~canopy & (g1(red, 3) > np.where(work, .1, .2)) & (grassy < .5) & ~shade, 3, 60, 40) & free
court = rast(A(lambda t: sp('tennis', 'basketball', 'pickleball', 'volleyball')(t) and t.get('leisure') == 'pitch')); sand = rast(A(lambda t: t.get('surface') == 'sand' or t.get('natural') == 'sand')); play = rast(A(lambda t: t.get('leisure') == 'playground')); pool = rast(A(lambda t: t.get('leisure') == 'swimming_pool'))
turf = rast(A(lambda t: t.get('leisure') == 'pitch' and not sp('tennis', 'basketball', 'pickleball', 'volleyball')(t) and t.get('leisure') != 'stadium')) & ~sand; soft = (soft | turf) & ~bld & ~(court | sand | pool | play)
rap = ndi.binary_dilation(up(C['river']), iterations=9) & ~rast([LANDING.buffer(5)]) & ~wet & ~ped & ~foot & ~road & ~bld; soft &= ~rap; lot &= ~rap
kind = np.zeros((M, M), 'u1')
for i, m in enumerate((ped & ~pav, pav, dirt, rail, court, sand, play, pool, rap), 1): kind[m & ~bld] = i   # 1 plaza 2 pavers 3 dirt 4 ballast 5 court 6 sand 7 playground 8 pool 9 riprap 11 pond
kind[up(C['pond'] > 0)] = 11
soft &= ~rail; lot &= ~(rail | dirt | court | pool); spec = kind > 0
sk = np.zeros((M, M), 'u1'); park_ = rast(A(lambda t: t.get('leisure') in ('park', 'common', 'garden') or t.get('landuse') in ('grass', 'recreation_ground', 'cemetery', 'religious') or t.get('amenity') == 'university')); sk[~park_ & (g1(grassy, 6) < 1.4)] = 3; sk[dense & canopy] = 2; sk[bed] = 1; sk[turf] = 4    # 0 lawn 1 bed 2 wood floor 3 rough 4 turf
log('special', {n: int((kind == i).sum()/4) for i, n in enumerate('plaza pavers dirt ballast court sand play pool riprap'.split(), 1)}, 'lot', round(lot.mean(), 3), 'soft', round(soft.mean(), 3))
# trees that stand in paving get a pit
tx, tz = ((TR_['A'][:, 0] + H)*2).astype(int), ((TR_['A'][:, 1] + H)*2).astype(int); pits = np.zeros((M, M), bool); ok = (tx > 4) & (tx < M-4) & (tz > 4) & (tz < M-4); ok[ok] &= ~soft[tz[ok], tx[ok]] & ~road[tz[ok], tx[ok]]
for x, z in zip(tx[ok], tz[ok]): pits[z-2:z+2, x-2:x+2] = True
sk[pits & ~soft] = 1; soft |= pits & ~road & ~bld; log('tree pits', int(ok.sum()))
# railway bridges: the track's line with its height from the LiDAR, every 6 m
from shapely.geometry import LineString
rb = []
for nd_, t in O.ways.values():
    if t.get('railway') != 'rail' or t.get('bridge') in (None, 'no'): continue
    l = LineString([O.nodes[k] for k in nd_]); n = max(2, int(l.length/6)); q = [l.interpolate(i/n, normalized=True) for i in range(n+1)]; y = []
    if any(abs(a.x) > 1010 or abs(a.y) > 1010 for a in q): continue
    for a in q: j, i = int(a.y + H), int(a.x + H); y.append(float(np.median(C['dsm'][max(j-1, 0):j+2, max(i-1, 0):i+2])))
    y = np.array(y); y = ndi.gaussian_filter1d(ndi.median_filter(y, 25, mode='nearest'), 2, mode='nearest'); rb.append([[round(a.x*10), round(a.y*10), round(float(h)*10)] for a, h in zip(q, y)])
log('rail bridges', [(len(b), b[0], b[-1]) for b in rb])

# ---- signed distances: a sharp edge at any zoom from a small texture
def sdf(a):
    m, px, mx, s = a; d = np.where(m, ndi.distance_transform_edt(m) - .5, .5 - ndi.distance_transform_edt(~m)).astype(np.float32)*px
    return np.clip(ndi.gaussian_filter(d, s)*127/mx + 128, 0, 255).astype('u1')
def near(ids, m, r):                                    # carry each id past its own edge, so the lookup never reads a neighbour
    d, (j, i) = ndi.distance_transform_edt(~m, return_indices=True); return np.where(d < r, ids[j, i], 0)
# Threads, not processes: on macOS a new process runs this whole script again before it starts work
with ThreadPoolExecutor(4) as P: R, L, G, X = P.map(sdf, [(road, .5, 3, .9), (lot & ~road, .5, 3, 1), (soft, .5, 3, 1), (spec, .5, 6, 2.4)])
X = np.rint(X.reshape(N, 2, N, 2).mean((1, 3), dtype=np.float32)).astype('u1')     # worked out at half a metre: at one, a slanting edge comes out wavy
Image.fromarray(np.stack([L, L, G], -1)).save(f'{OUT}/land.webp', quality=93, method=4); Image.fromarray(R).save(f'{OUT}/kerb.webp', lossless=True, quality=80, method=5); log('land.webp')     # 2f_ground.py draws the kerbs again, exactly
# joints and brick follow the nearest street
P2, an = [], []
for r in J['roads']:
    if r[2] > 5: continue
    q = np.array(r[0]).reshape(-1, 2)/10
    for a, b in zip(q[:-1], q[1:]):
        d = b - a; n = int(np.hypot(*d)/6) + 1; P2 += [a + d*(i + .5)/n for i in range(n)]; an += [np.arctan2(d[1], d[0]) % np.pi]*n
c = np.arange(-H + 4, H, 8.); _, i = cKDTree(np.array(P2)).query(np.stack(np.meshgrid(c, c), -1).reshape(-1, 2)); ang = (np.array(an)[i].reshape(256, 256)/np.pi*250).astype('u1').repeat(8, 0).repeat(8, 1)
a = np.rint(ang.astype(np.float32)/250*12).astype(int)[::8, ::8] % 12; a = np.stack([g1(a == i, 1.6) for i in range(12)]).argmax(0); A0 = {i: np.median(np.array(an)[np.rint(np.array(an)/np.pi*12).astype(int) % 12 == i]) for i in range(12) if (np.rint(np.array(an)/np.pi*12).astype(int) % 12 == i).any()}     # a few whole-district angles, so slabs line up
ang = (np.vectorize(lambda i: A0.get(i, i*np.pi/12) % np.pi)(a)/np.pi*250).round().astype('u1').repeat(8, 0).repeat(8, 1)
pale = [];  # highways and some streets are concrete: the photo says which
for q in st:
    xy = np.array(q[0]).reshape(-1, 2)/10; t = np.concatenate([xy[i] + (xy[i+1] - xy[i])*np.linspace(0, 1, 12)[:, None] for i in range(len(xy) - 1)]); ij = ((t + H)*2).astype(int); ij = ij[(ij > 0).all(1) & (ij < M).all(1)]; ij = ij[(~canopy & ~shade)[ij[:, 1], ij[:, 0]]]
    if len(ij) > 5 and np.median(med[ij[:, 1], ij[:, 0]]) > cut + 4: pale.append(ln(q).buffer(q[1]/20 + 3))
pale = rast(pale) & road; log('concrete road', round(pale.sum()/road.sum(), 2))
K = near(kind[::2, ::2], spec[::2, ::2], 9); K = np.where(road[::2, ::2], np.where(pale[::2, ::2], 10, 0), K)
K = K + 16*near(sk[::2, ::2], soft[::2, ::2], 7).astype('u1'); Image.fromarray(np.stack([X, K.astype('u1'), ang], -1)).save(f'{OUT}/kind.webp', lossless=True, quality=70, method=5)
lush = np.clip(g1(np.where(soft & ~canopy & ~shade, np.clip(grassy, 0, 6), 0), 14)/(g1(soft & ~canopy & ~shade, 14) + .02)/5., 0, 1); leaf = np.clip(g1(canopy & (nd > 3), 9)*1.5, 0, 1)
h4 = lambda a: a.reshape(1024, a.shape[0]//1024, 1024, -1).mean((1, 3)); Image.fromarray((np.stack([h4(C['AO']), h4(leaf), h4(lush)], -1)*255).astype('u1')).save(f'{OUT}/shade.webp', quality=88); log('shade')
# ---- the minimap, drawn like a printed street map
pal = np.full((M, M, 3), (232, 223, 200), np.float32)
for m, col in ((lot, (214, 203, 180)), (soft, (176, 190, 140)), (spec & np.isin(kind, (1, 2)), (238, 214, 178)), (spec & np.isin(kind, (3, 6)), (212, 184, 148)), (spec & np.isin(kind, (4, 9)), (186, 176, 160)), (canopy & ~bld, (150, 170, 116)), (road, (255, 252, 243)), (up(C['deckOn']), (255, 250, 236)), (wet, (126, 170, 178)), (bld, (150, 136, 120)), (up(C['stad']), (240, 150, 80))): pal[m] = col
e = ndi.binary_dilation(bld, iterations=2) & ~bld; pal[e] *= .8; Image.fromarray(pal.reshape(1024, 4, 1024, 4, 3).mean((1, 3)).astype('u1')).save(f'{OUT}/mini.webp', quality=88)
np.savez(f'{W}/land.npz', road=road, lot=lot, soft=soft, canopy=canopy, kind=kind, sk=sk, bld=bld, wet=wet, foot=foot, relit=np.clip(im[:3], 0, 255).astype('u1'), lotm=lotm); Image.fromarray(pal.astype('u1')).save(f'{W}/landprev.png')
# ---- things to build: tracks, boats, pools, courts, piers
def cut_line(nd): g = LineString(O.line(nd)).intersection(frame); return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'LineString' and q.length > 6]
q10 = lambda g: [round(v*10) for p in g.simplify(.12).coords for v in p[:2]]
rails = [[q10(g), int(t.get('railway') != 'rail'), int(t.get('service') in ('yard', 'siding', 'spur'))] for nd, t in O.ways.values() if t.get('railway') in ('rail', 'abandoned', 'disused') and t.get('bridge') in (None, 'no') and t.get('tunnel') in (None, 'no') and len(nd) > 1 for g in cut_line(nd)]
ring = lambda p: q10(p.exterior)[:-2]
riv = up(C['river']); white = tidy(riv & (lum > 168) & ~bld & ~up(C['deckOn']) & (np.abs(im[0] - im[2]) < 40), .6, 5, 4); Lb, nb = ndi.label(white); boats = []
for i, sl in enumerate(ndi.find_objects(Lb), 1):
    z, x = np.nonzero(Lb[sl] == i); a = len(x)/4
    if not 7 < a < 260: continue
    x = (x + sl[1].start + .5)/2 - H; z = (z + sl[0].start + .5)/2 - H; c = np.array([x.mean(), z.mean()]); w, v = np.linalg.eigh(np.cov(np.stack([x, z]))); l, b = np.sqrt(w[1]*12), np.sqrt(w[0]*12)
    if l/b > 1.5 and 4 < l < 34 and b < 9 and a/(l*b) > .6: boats.append([round(c[0]*10), round(c[1]*10), round(float(np.arctan2(v[1, 1], v[0, 1]))*100), round(l*10), round(b*10)])
piers = [ring(p) for p in A(lambda t: t.get('man_made') == 'pier') if p.area > 8] + [ring(LineString(O.line(nd)).buffer(1.1, cap_style='flat')) for nd, t in O.ways.values() if t.get('man_made') == 'pier' and nd[0] != nd[-1] and LineString(O.line(nd)).intersects(frame)]
pt = lambda f: [[round(O.nodes[i][0]*10), round(O.nodes[i][1]*10)] for i, t in O.ntags.items() if f(t) and abs(O.nodes[i][0]) < H and abs(O.nodes[i][1]) < H]
E_ = dict(rails=rails, railbridges=rb, boats=boats, piers=piers, pools=[ring(p) for p in A(lambda t: t.get('leisure') == 'swimming_pool')], courts=[[ring(p), t.get('sport', '')] for p, t in O.polys(lambda t: t.get('leisure') == 'pitch' and sp('tennis', 'basketball', 'pickleball', 'volleyball')(t)) if p.intersects(frame)], play=[ring(p) for p in A(lambda t: t.get('leisure') == 'playground')], fountains=[ring(p) for p in A(lambda t: t.get('amenity') == 'fountain')], tanks=[ring(p) for p in A(lambda t: t.get('man_made') == 'storage_tank')], manholes=pt(lambda t: t.get('man_made') == 'manhole'), tables=pt(lambda t: t.get('leisure') == 'picnic_table'), diamonds=[ring(p) for p in A(lambda t: t.get('sport') == 'baseball')])
open(f'{OUT}/extra.dat', 'wb').write(gzip.compress(json.dumps(E_, separators=(',', ':')).encode(), 9)); log('built things', {k: len(v) for k, v in E_.items()})
import os; log('done', {f: os.path.getsize(f'{OUT}/{f}') for f in ('land.webp', 'kind.webp', 'shade.webp', 'mini.webp', 'extra.dat')})
