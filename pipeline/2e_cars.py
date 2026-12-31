"""Where the parked cars are, which way they point and what colour they are, read from the aerial photo, and the rows of stalls that fit them.
python 2e_cars.py <workdir> <out>     (after 2b_land.py)"""
import sys, gzip, json, time, colorsys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.signal import fftconvolve
from rasterio.features import rasterize
from affine import Affine
from pathlib import Path
from parking import correct_parking
from shapely.geometry import LineString, Polygon
W, OUT = sys.argv[1:3]; T0 = time.time(); H, N, M = 1024, 2048, 4096; TH = .13
def log(*a): print(f'[{time.time()-T0:5.1f}s]', *a, flush=True)
C = np.load(f'{W}/city.npz'); Q = np.load(f'{W}/land.npz'); J = json.loads(gzip.open(f'{OUT}/city.dat').read()); up = lambda a: a.repeat(2, 0).repeat(2, 1)
raw = np.load(f'{W}/naip4096.npy').astype(np.float32); ndvi = ndi.gaussian_filter((raw[3] - raw[0])/(raw[3] + raw[0] + 1), 1); im = raw[:3]; lum = im.mean(0); bld = up(C['bmask'] > 0); wet = up(C['river'] | C['pond']); lot, road = Q['lot'], Q['road']; ras_ = lambda f: rasterize([(LineString(np.array(r_[0]).reshape(-1, 2)/10).buffer(r_[1]/20 + 1), 1) for r_ in J['roads'] if f(r_)], (M, M), transform=Affine(.5, 0, -H, 0, .5, -H), dtype='uint8') > 0; big_ = ras_(lambda r_: r_[2] <= 2)
# moving traffic is left out: no cars on highways and primary roads, and only the strip along the curb elsewhere
road = road & ~ras_(lambda r_: r_[2] <= 1) & (ndi.distance_transform_edt(Q['road']) < 6.4); hard_ = ~(Q['soft'] | Q['foot'] | bld | wet | Q['road'] | (Q['kind'] > 0)); hard_ = ndi.distance_transform_edt(~(ndi.distance_transform_edt(hard_) > 7)) < 8; lot = (lot | hard_) & ~bld & ~wet & ~big_ & ~(rasterize([(Polygon(g[1]), g[0] in ('lawn', 'bed')) for g in json.load(open(Path(__file__).with_name('traced.json')))['ground']], (M, M), transform=Affine(.5, 0, -H, 0, .5, -H), dtype='uint8') > 0); deck = up(C['deckOn'])
dom = (lot | road) & ~bld & ~wet & ~deck; leaf = ndi.binary_dilation(ndi.binary_opening((ndvi > .12) & Q['canopy'], iterations=2), iterations=1)
# what stands out from the paving around it: lighter or colored, and darker, kept apart so that a white car and its shadow don't pass for one
big = ndi.percentile_filter(lum[::4, ::4], 50, 17); sh = ndi.zoom(ndi.gaussian_filter((ndi.percentile_filter(lum[::4, ::4], 70, 7) < 78).astype(np.float32), .7), 4, order=1) > .5; sh |= up(C['S'] > .45) & (ndi.zoom(ndi.percentile_filter(lum[::4, ::4], 60, 5), 4, order=1) < 112)     # deep shade
pave = (lot | Q['road']) & ~bld & ~wet & ~deck & ~leaf & ~sh; med = None                                              # the paving's own brightness, with cars, paint and shade voted out
for _ in range(5):
    w = pave*(1. if med is None else np.exp(-((lum - med)/24)**2)); med = ndi.gaussian_filter(lum*w, 15)/(ndi.gaussian_filter(w, 15) + 1e-3)
med = np.where(sh, 62, np.maximum(med, 95)); chro = np.abs(im - lum - (ndi.uniform_filter(im, (1, 61, 61)) - ndi.uniform_filter(lum, 61))).max(0)
nrm = med*.55 + 30; free = dom & ~leaf; dl = np.where(free, np.clip((np.maximum(lum - med - 12, 0) + np.maximum(chro - 14, 0)*1.3)/np.where(sh, nrm, np.maximum((250 - med)*.8, 40)), 0, .8), .1); dd = np.where(free & ~sh, np.clip((med - lum - 14)/nrm, 0, .8), .1)
# stalls, curbs and cars in one place all share a direction, or lie square to it
gx, gz = ndi.sobel(lum, 1), ndi.sobel(lum, 0); mg = np.hypot(gx, gz)*dom*~bld; a4 = np.exp(4j*np.arctan2(gz, gx))*np.minimum(mg, 160); s4 = ndi.gaussian_filter(a4.real, 22) + 1j*ndi.gaussian_filter(a4.imag, 22); ori = np.angle(s4)/4            # -45..45 degrees
K = 18; best = np.full((M, M), -9, np.float32); bang = np.zeros((M, M), np.float32); y, x = np.mgrid[-8:9, -8:9]/2
for k in range(K):
    t = k*np.pi/K; u, v = x*np.cos(t) + y*np.sin(t), -x*np.sin(t) + y*np.cos(t); s = lambda a, b, w=.25: 1/(1 + np.exp((np.abs(a) - b)/w*2))
    box_ = s(u, 2.3)*s(v, .85); side = s(u, 2.0)*s(np.abs(v) - 1.4, .22); end = s(v, .8)*s(np.abs(u) - 2.95, .3); ker = box_/box_.sum() - .66*side/side.sum() - .3*end/end.sum(); r = np.maximum(fftconvolve(dl, ker, mode='same'), fftconvolve(dd, ker, mode='same')*.92)
    off = np.abs((t - ori + np.pi/4) % (np.pi/2) - np.pi/4); r = r - np.clip(off - .1, 0, 1)*.5; m = r > best; best[m] = r[m]; bang[m] = t
log('matched'); best[~dom] = -9; peak = (best == ndi.maximum_filter(best, 3)) & (best > .08); zz, xx = np.nonzero(peak); o = np.argsort(-best[zz, xx]); zz, xx = zz[o], xx[o]
q = np.round((bang[zz, xx] - ori[zz, xx])/(np.pi/2)); A = ori[zz, xx] + q*np.pi/2; X, Z = xx/2 + .25 - H, zz/2 + .25 - H; B = best[zz, xx]
# tailgate tents: orange canopies three meters across and more, on campus and in the lots within a walk of the stadium.
# Farther out, orange has meant containers and machines. FALSE_TENTS in parking.py lists the wrong ones seen so far
om = (im[0] - im[2] > 62) & (im[0] > 185) & (im[1] > 90) & free & ~big_; Lb, n = ndi.label(ndi.binary_closing(om, iterations=1)); ar = np.bincount(Lb.ravel())/4; tents = []
for i, sl in enumerate(ndi.find_objects(Lb), 1):
    if not 5 < ar[i] < 90: continue
    m = Lb[sl] == i; a, b = np.nonzero(m); w = max((b.max()-b.min()+1)/2, (a.max()-a.min()+1)/2); k = max(1, round(ar[i]/11)); fl = m.mean()
    if w > 16 or fl < .3: continue
    pts = np.stack([b, a], 1)/2.; c_ = pts[np.linspace(0, len(pts)-1, k).astype(int)]
    for _ in range(8): j = np.argmin(((pts[:, None] - c_[None])**2).sum(-1), 1); c_ = np.array([pts[j == q_].mean(0) if (j == q_).any() else c_[q_] for q_ in range(k)])
    for c in c_:
        x0, z0 = c[0] + sl[1].start/2 - H, c[1] + sl[0].start/2 - H
        if np.hypot(x0 + 431, z0 - 843) < 1300: tents.append((x0, z0, float(ori[int((z0+H)*2), int((x0+H)*2)])))
log('tents', len(tents)); tk = np.zeros((M, M), bool)
for x0, z0, _ in tents: tk[int((z0+H)*2)-3:int((z0+H)*2)+4, int((x0+H)*2)-3:int((x0+H)*2)+4] = True
ok = ~tk[zz, xx]; X, Z, A, B = X[ok], Z[ok], A[ok], B[ok]
def near(G, i, R=8.):
    for a in range(-1, 2):
        for b in range(-1, 2): yield from G.get((int(X[i]//R) + a, int(Z[i]//R) + b), ())
def rel(i, j): dx, dz = X[i]-X[j], Z[i]-Z[j]; return dx*np.cos(A[j]) + dz*np.sin(A[j]), -dx*np.sin(A[j]) + dz*np.cos(A[j]), abs(np.sin(A[i]-A[j])) < .3
def pick(score, th):
    keep, G = [], {}
    for i in np.argsort(-score):
        if score[i] < th: break
        bad = False
        for j in near(G, i):
            u, v, same = rel(i, j)
            if (abs(u) < 4.6 and abs(v) < 2.05) if same else (abs(u) < 3.5 and abs(v) < 3.5): bad = True; break
        if not bad: keep.append(i); G.setdefault((int(X[i]//8), int(Z[i]//8)), []).append(i)
    return keep, G
# cars stand in rows: side by side in a lot, nose to tail along a curb. What fits a row counts for more, a loner has to be clear
sc = B.copy()
for th in (.17, .15):
    keep, G = pick(sc, th); sup = np.zeros(len(X))
    for i in range(len(X)):
        for j in near(G, i):
            if j == i: continue
            u, v, same = rel(i, j)
            if same and (abs(u) < .9 and 2.2 < abs(v) < 3.3 or abs(v) < .6 and 4.9 < abs(u) < 7.2): sup[i] += 1
    sc = B + .035*np.minimum(sup, 3)*(B > .125) - .03
keep, G = pick(sc, .15); P = np.stack([X, Z, A, sc], 1)[keep]; onsoft = ndi.uniform_filter(Q['soft'].astype(np.float32), 7); P = P[onsoft[((P[:, 1]+H)*2).astype(int).clip(0, M-1), ((P[:, 0]+H)*2).astype(int).clip(0, M-1)] < .6]
# a car stands in a lot, on a street or in a wide open yard. Elsewhere it is a strip of white sidewalk, a railing or a planter
near_ = lambda m, r: ndi.distance_transform_edt(~m) < r*2; yard = ~(Q['soft'] | bld | wet | Q['road'] | (Q['kind'] > 0) | Q['foot']); yard = near_(ndi.distance_transform_edt(yard) > 16, 8.5); lab_, _ = ndi.label(yard); yard = (np.bincount(lab_.ravel()) > 12000)[lab_] & yard
ok_ = near_(lot | Q['lotm'], 2) | near_(Q['road'], .6) | yard; P = P[ok_[((P[:, 1]+H)*2).astype(int).clip(0, M-1), ((P[:, 0]+H)*2).astype(int).clip(0, M-1)]]; inlot = lot[((P[:, 1]+H)*2).astype(int).clip(0, M-1), ((P[:, 0]+H)*2).astype(int).clip(0, M-1)]; log('cars', len(P), 'in lots', inlot.sum())
# color: the middle of what lies under each car, with the haze taken off
cols = []; w = (sh & (lot | Q['road']) & ~bld & ~wet & ~leaf).astype(np.float32); W_ = ndi.gaussian_filter(w, 14) + 1e-3; ref = np.stack([ndi.gaussian_filter(im[c]*w, 14)/W_ for c in range(3)]); ref = np.where(W_ > .06, ref, np.array([48, 60, 78])[:, None, None])     # shade is blue: judge a car there against the paving beside it. Dark paint mirrors the sky from above, so some blue comes off that too
for x0, z0, a, _ in P:
    u, v = np.meshgrid(np.linspace(-1.7, 1.7, 8), np.linspace(-.5, .5, 3)); a_, b_ = ((z0 + u*np.sin(a) + v*np.cos(a) + H)*2).astype(int).clip(0, M-1), ((x0 + u*np.cos(a) - v*np.sin(a) + H)*2).astype(int).clip(0, M-1); c = im[:, a_, b_].reshape(3, -1); l = c.mean(0); c = c[:, np.argsort(l)[len(l)//3:]].mean(1); j_, i_ = int((z0+H)*2), int((x0+H)*2); dim = sh[max(j_-3, 0):j_+4, max(i_-3, 0):i_+4].mean() > .5; c = c*np.minimum(128/ref[:, min(j_, M-1), min(i_, M-1)], 3.4) if dim else c; m = c.mean()
    q_ = c - m - np.array([3, 0, -4])*(m < 150 and not dim) - np.array([-10, -1, 11])*np.clip((165 - m)/70, 0, 1); st = (q_.max() - q_.min())/(1.7 if dim else 1); c = m + q_*(1.6 if st > 34 else .22 + .9*max(st - 16, 0)/18)*(.6 if dim else 1); cols.append(np.clip((c - 52)*1.25 + 12, 9, 246).round().astype(int).tolist())
# next to no car is lime or teal: that is grass or glare bleeding into a white or silver one
for i, c in enumerate(cols):
    h_, s_, v_ = colorsys.rgb_to_hsv(*(np.array(c, float)/255))
    if .11 < h_ < .53 and s_ > .08 and not (h_ < .17 and s_ > .6): cols[i] = [round(v*255) for v in colorsys.hsv_to_rgb(h_, s_*.2, v_*.97)]
# rows of stalls through the cars of a lot, at an even pitch, run on while the lot goes on and nothing is in the way
used = np.zeros((M, M), bool); ix = np.nonzero(inlot)[0]; par = {i: i for i in ix}; X, Z, A = P[:, 0], P[:, 1], P[:, 2]; G = {}
def root(i):
    while par[i] != i: i = par[i]
    return i
for i in ix: G.setdefault((int(X[i]//8), int(Z[i]//8)), []).append(i)
for i in ix:
    for j in near(G, i):
        u, v, same = rel(i, j)
        if same and abs(u) < 1.3 and abs(v) < 8.4: par[root(i)] = root(j)
gr = {}
for i in ix: gr.setdefault(root(i), []).append(i)
free = (lot & ~bld & ~Q['wet']); rows = []
def cells(cx, cz, a, h=1.0): u, v = np.meshgrid(np.linspace(-2.3, 2.3, 6), np.linspace(-h, h, 3)); return ((cz + u*np.sin(a) + v*np.cos(a) + H)*2).astype(int).clip(0, M-1), ((cx + u*np.cos(a) - v*np.sin(a) + H)*2).astype(int).clip(0, M-1)
for g in sorted(gr.values(), key=len, reverse=True):
    if len(g) < 3: continue
    a = A[g[0]]; a = a + np.median([(A[i] - a + np.pi/2) % np.pi - np.pi/2 for i in g]); u, v = X[g]*np.cos(a) + Z[g]*np.sin(a), -X[g]*np.sin(a) + Z[g]*np.cos(a); u0 = np.median(u); pt = 2.7; f = np.angle(np.exp(2j*np.pi*v/pt).mean())/(2*np.pi)*pt; k0, k1 = round((v.min() - f)/pt), round((v.max() - f)/pt); at = lambda k: (u0*np.cos(a) - (f + k*pt)*np.sin(a), u0*np.sin(a) + (f + k*pt)*np.cos(a)); good = lambda k: free[cells(*at(k), a)].mean() > .85 and not used[cells(*at(k), a)].any()
    for _ in range(30):
        if not good(k0 - 1): break
        k0 -= 1
    for _ in range(30):
        if not good(k1 + 1): break
        k1 += 1
    run = []
    for k in range(k0, k1 + 2):
        if k <= k1 and good(k): run.append(k); continue
        if len(run) > 1: x0, z0 = at((run[0] + run[-1])/2); rows.append([round(x0*10), round(z0*10), round(np.degrees(a), 1), len(run)]); [used.__setitem__(cells(*at(q_), a, 1.3), True) for q_ in run]
        run = []
log('rows', len(rows), 'stalls', sum(r_[3] for r_ in rows)); np.save(f'{W}/cars_raw.npy', P)
# At L&N the edge of the glass veranda is outside the footprint in the aerial
# survey. Slide that one car away from the glass after fitting the row.
P[np.all(np.rint(P[:, :2]*10) == [-3482, -1732], axis=1), :2] = [-349.3, -172.8]
o = dict(cars=[v for (x0, z0, a, _), c in zip(P, cols) for v in (round(x0*10), round(z0*10), round(np.degrees(a)) % 360, *c)], rows=[v for r_ in rows for v in r_], tents=[round(v, 2) for t in tents for v in t])
correct_parking(o)
b = gzip.compress(json.dumps(o, separators=(',', ':')).encode(), 9); open(f'{OUT}/cars.dat', 'wb').write(b); log('cars.dat', len(b))
