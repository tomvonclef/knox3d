"""Fill the woods. 2a_trees.py plants one tree for each crown top it finds, no wider than 8.5 m in radius, and leaves merged canopy bare.

Edits trees.dat in place. The first BASE trees keep their place and number, because the city's random looks follow the numbers:
  1. a tree as tall as the wire above it gets the height of its own crown.
  2. a detection with nothing tall in 2016 and nothing green in 2025 gets height 0, which src/trees.js skips. So does one whose height is
     the roof of a building that is gone: a new lawn under it looked like a crown. So do the ones under "false" in false_trees.json, each judged
     by eye. The rows under "standing" have a tree or shrub, and those under "unsure" may have: they stay
  3. where the canopy mask is still bare, new trees go at the end of the file, but not where trees have been felled since the survey
New trees stay out of the places that 2m_tree_places.mjs lists: whatever someone planted, moved or cleared by hand. Run it again as often as you like. It writes the file once, at the end.
Run it after 2b_land.py, and 2k_covers.mjs and tools/gis.mjs after it.
Usage: python 2m_tree_fill.py <pipeline work folder> <finished work folder of tools/audit/run.sh>
"""
import sys, os, json, gzip, subprocess, tempfile, numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
WORK, AUDIT = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{HERE}/../tools/audit/scripts'); from overhead import crown_under, gap, wire
FILE = f'{HERE}/../public/data/trees.dat'; N = 2048; BASE = 4131
SIZES = (9.5, 8, 6.5, 5, 4, 3)                            # crown radii to try. Small ones cost many trees for little cover, so 3 m only goes where nothing else reaches
b = gzip.open(FILE).read(); n = len(b)//11; take = lambda t, o, k=1: np.frombuffer(b, t, n*k, o*n).reshape(n, k).squeeze()[:BASE].copy()
x, z, y, h, r, c = take('<i2', 0), take('<i2', 2), take('<u2', 4), take('u1', 6), take('u1', 7), take('u1', 8, 3)
pack = lambda *A: gzip.compress(b''.join(a.tobytes() for a in A), 9, mtime=0)
def places(*A):                                           # what the scene draws with these trees
    with tempfile.NamedTemporaryFile(suffix='.dat') as f:
        f.write(pack(*A)); f.flush(); return json.loads(subprocess.run(['node', f'{HERE}/2m_tree_places.mjs', f.name], capture_output=True, check=True, text=True).stdout)
P = places(x, z, y, h, r, c)
C = np.load(f'{WORK}/city.npz'); can = np.load(f'{WORK}/trees.npz')['can']; dtm = C['dtm']; up = C['dsm'] - dtm
own = {(round(a, 1), round(b_, 1)) for a, b_, _ in P['drawn']} - {(round(a, 1), round(b_, 1)) for a, b_, _ in P['hand']}      # drawn just as the survey has them
def tree(tx, tz):
    d = np.hypot(x/10 - tx, z/10 - tz); i = int(d.argmin()); return i if d[i] < .8 and (round(x[i]/10, 1), round(z[i]/10, 1)) in own else None

# ---- 1. wires, 2. false detections, and two trees by hand
lowered = hidden = 0
for t in json.load(open(f'{AUDIT}/out/wiretrees.json'))['wire']:
    i = int(np.hypot(x/10 - t['x'], z/10 - t['z']).argmin())
    if not h[i] or np.hypot(x[i]/10 - t['x'], z[i]/10 - t['z']) > .1: continue
    if t['roof']: h[i] = 0; hidden += 1
    else: H = max(t['crown_top'], 4); lowered += H < h[i]/7; h[i] = round(min(h[i]/7, H)*7)
for tx, tz, *_ in json.load(open(f'{AUDIT}/out/trees.json'))['suspect']:
    if (i := tree(tx, tz)) is not None: h[i] = 0; hidden += 1
for tx, tz in [(630.8, -894.5)]:                            # felled: open lawn in the 2025 aerial, which the test above takes for a crown because grass is green too
    if (i := tree(tx, tz)) is not None: h[i] = 0; hidden += 1
# One crown 24 m across and 20 m high stands west of this detection, in the survey and in the 2025 aerial.
BROAD = (4985, -1550, 20.5, 12); i = int(np.hypot(x - 5103, z + 1547).argmin())
if np.hypot(x[i] - 5103, z[i] + 1547) < 2: x[i], z[i] = BROAD[:2]; y[i] = round(float(dtm[-155 + 1024, 498 + 1024])*100 + 2000); h[i] = round(BROAD[2]*7); r[i] = BROAD[3]*20
# Judged by eye. The false ones count as standing until the woods are full, or a new tree could take their place. A fourth number is the height that a tree
# had, so a row moved to another group brings its tree back.
EYE = json.load(open(f'{HERE}/false_trees.json')); FALSE = [q[0] for q in EYE['false']]
for i, tx, tz, *H in EYE['false'] + EYE['standing'] + EYE['unsure']:
    assert (x[i], z[i]) == (round(tx*10), round(tz*10)), f'tree {i} has moved'
    if H: h[i] = H[0]
print('lowered', lowered, 'hidden', hidden, 'and by eye', len(FALSE)); P = places(x, z, y, h, r, c)

# ---- where the woods have been felled since the survey of 2016
# The canopy mask only asks for green in 2025, and grass, brush and kudzu are green too. In the later aerials cleared ground is even over a wide area:
# bare earth in April 2023, mown in both April 2021 and April 2023, or sunlit lawn in October 2025. The ground under one leafless crown can look
# bare as well, so a patch must be large. Any smallest size from 150 to 1000 m2 gave the same trees.
def aerial(y, r):                                                               # brightness, its evenness, green and red on 1 m cells
    a = np.load(f'{AUDIT}/dl/naip/{y}.npy').astype('f4'); v = a[:3].mean(0); m = ndi.uniform_filter(v, 5); even = np.sqrt(np.maximum(ndi.uniform_filter(v*v, 5) - m*m, 0))/np.maximum(m, 1)
    k = (np.arange(N) + 128.5)/r - .5; at = np.meshgrid(k, k, indexing='ij'); return [ndi.map_coordinates(ndi.uniform_filter(q, round(1/r)), at, order=1) for q in (v, even, (a[3] - a[0])/np.maximum(a[3] + a[0], 1), (a[0] - a[2])/np.maximum(v, 1))]
def patches(m, R, size):
    o = ndi.binary_opening(m, np.hypot(*np.mgrid[-R:R+1, -R:R+1]) <= R + .2); L, k = ndi.label(o); s = np.bincount(L.ravel()); s[0] = 0; return (s >= size)[L]
v25, e25, g25, _ = aerial(2025, .3); v23, e23, g23, r23 = aerial(2023, .6); _, e21, g21, _ = aerial(2021, .6)
felled = patches((v23 > 118) & (r23 > .28) & (g23 < .15) & (e23 < .07), 3, 400) | patches((e23 < .07) & (g23 > .15) & (e21 < .07) & (g21 > .12), 2, 100) | patches((v25 > 80) & (g25 > -.05) & (e25 < .05), 2, 60)
# What the eye sees in the same aerials and this rule doesn't: ground cleared and grown over again, or partly in the shade. x, z, radius
for a, b_, R in [(-272.5, -267.5, 8), (-277.5, 481.5, 6), (-513.5, -494.5, 5), (-581.5, 547.5, 5), (-717.5, 471.5, 5), (-770.5, -1008.5, 6), (-875.5, -694.5, 7), (-948.5, -797, 9),
                 (715.5, -897.5, 7), (726, 12.5, 7.5), (728, 990, 8), (759.5, 987.5, 8), (762, 1001, 6), (821.5, -530.5, 5), (822.5, -542.5, 7), (834, -530, 9), (951.5, 972.5, 8), (1004.5, 898.5, 8)]:
    J, I = np.ogrid[-1023.5:1024, -1023.5:1024]; felled |= (I - a)**2 + (J - b_)**2 <= R*R
strips = ImageDraw.Draw(S := Image.new('1', (N, N)))
for L in ([(915, -598), (930, -607), (960, -618), (985, -628), (985, -608), (966, -599), (952, -588), (947, -577), (950, -570), (962, -566), (958, -556), (950, -548), (942, -547), (933, -549), (933, -563), (922, -568), (920, -584)],
          [(866, -530), (886, -541), (904, -547), (906, -557), (915, -561), (933, -563), (933, -549), (942, -547), (930, -541), (905, -531), (890, -524), (878, -518), (866, -518)],
          [(653, -409), (657, -412.5), (666, -413.5), (672, -415.5), (678, -418), (688, -421.5), (700, -428), (711.5, -432.5), (723, -439.5), (734.5, -445.5), (746, -452), (758, -460), (763, -461.5), (767, -465.5), (771.5, -467.5), (779, -470.5), (790.5, -477), (803.5, -482.5), (816, -491.5), (822.5, -496.5), (832, -501.5), (842, -506.5), (847, -509.5), (851, -513.5), (858.5, -517), (866, -521), (870, -512), (854, -505), (843, -498.5), (835, -491.5), (816, -481.5), (790.5, -466.5), (766.5, -453), (746, -442), (723, -429.5), (711.5, -423), (700, -417.5), (688, -414), (675, -409), (660, -403), (653, -402)]): strips.polygon([(a + 1024, b_ + 1024) for a, b_ in L], fill=1)
felled |= np.array(S)                                                           # all cleared before April 2023, along both sides of a new fence. The third is 6 to 12 m wide, too narrow for the rule
print('felled, of the canopy', int((felled & can).sum()), 'm2'); can &= ~felled

# ---- where a trunk may stand, and what a crown must leave free
def discs(L, more=0):
    m = np.zeros((N, N), bool)
    for q in L:
        R = (q[2] if len(q) > 2 else 0) + more; i0, i1, j0, j1 = [int(np.clip(v, 0, N)) for v in (q[0] + 1024 - R, q[0] + 1026 + R, q[1] + 1024 - R, q[1] + 1026 + R)]
        J, I = np.mgrid[j0:j1, i0:i1]; m[j0:j1, i0:i1] |= (I - 1023.5 - q[0])**2 + (J - 1023.5 - q[1])**2 <= R*R
    return m
drawn = np.load(f'{AUDIT}/model/h_bare.npy', mmap_mode='r').reshape(N, 4, N, 4).max((1, 3))/100. - ndi.zoom(np.fromfile(f'{AUDIT}/model/model_ground.f32', '<f4').reshape(1024, 1024), 2, order=1)     # everything built, without trees and cars
hard = (C['roadm'] > 0) | (C['bmask'] > 0) | (C['river'] > 0) | (C['pond'] > 0) | (C['deckOn'] > 0) | (dtm < .3) | ~np.load(f'{WORK}/land.npz')['soft'].reshape(N, 2, N, 2).all((1, 3))     # grass or bare earth only
def cells(L): m = np.zeros((N//2, N//2), bool); q = np.array(L); m[(q[:, 1] + 1024)//2, (q[:, 0] + 1024)//2] = True; return m.repeat(2, 0).repeat(2, 1)
site = cells(P['cells'])
for l in json.load(open(f'{AUDIT}/model/landmarks.json')):                      # painting and lettering that a crown would hide
    x0, _, z0, x1, _, z1 = l['box']
    if any(k in l['name'] for k in ('mural', 'sign', 'paint', 'logo', 'letter', 'boards')) and max(x1 - x0, z1 - z0) < 60: site[max(int(z0) + 1018, 0):max(int(z1) + 1031, 0), max(int(x0) + 1018, 0):max(int(x1) + 1031, 0)] = True
no = hard | site | felled | cells(P['paths']) | discs(P['hand'], 6) | discs(P['shrubs'], 2.5) | ndi.binary_dilation(drawn > .4, iterations=1)
tall = (drawn > 2) | (C['bmask'] > 0); lamp = np.zeros((N, N), bool)
for a, b_ in P['lamps']:
    if max(abs(a), abs(b_)) < 1023: lamp[int(b_ + 1024), int(a + 1024)] = True
off = ndi.distance_transform_edt(~lamp)

# ---- 3. the widest crowns first, each where the bare canopy around it is densest
im = np.load(f'{WORK}/naip4096.npy')[:3].astype('f4').reshape(3, N, 2, N, 2).mean((2, 4)); im = np.stack([ndi.gaussian_filter(q, 1.5) for q in im], -1)
def disc(j, i, R):
    q = int(R + 1); J, I = np.mgrid[max(j-q, 0):min(j+q+1, N), max(i-q, 0):min(i+q+1, N)]; k = (J - j)**2 + (I - i)**2 <= R*R; return J[k], I[k]
pts = np.load(f'{AUDIT}/model/points.npy', mmap_mode='r'); pts = pts[pts['r'] == 1]; veg, roof = pts[np.isin(pts['c'], (1, 3, 4, 5))], pts[pts['c'] == 6]; near, above = [cKDTree(np.stack([q['x'], q['z']], 1)) for q in (veg, roof)]
def crown(j, i, R):                                                             # height of the crown, without wires above it. overhead.py tells them from a tall crown
    X, Z = i - 1023.5, j - 1023.5; q = veg[near.query_ball_point((X, Z), R + 4)]; e = q['y'] - dtm[j, i]; d = np.hypot(q['x'] - X, q['z'] - Z); own = np.sort(e[(d < R) & (e > 2) & (e < 34)])
    if (roof['y'][above.query_ball_point((X, Z), R)] - dtm[j, i] > 2).sum() > len(own): return 0      # a building that is gone
    if len(own) < 25: return 0
    top, low = gap(own)
    if low - top >= 2.5 and wire(q['x'], q['z'], e, d, R, low): own = crown_under(q['x'], q['z'], e, d, R, top)
    return float(np.percentile(own, 85))
join = lambda a, v, t: np.concatenate([a, np.rint(v).astype(t)])
def full(A): return join(x, A[:, 0]*10, '<i2'), join(z, A[:, 1]*10, '<i2'), join(y, A[:, 2]*100 + 2000, '<u2'), join(h, A[:, 3]*7, 'u1'), join(r, A[:, 4]*20, 'u1'), join(c, A[:, 5:].clip(0, 255), 'u1')
def plant(m):
    new = []
    for R in SIZES:
        shut = no | (off < 1.2*R + .5)                                          # a few leaves reach 1.2 times as far as the rest: keep them off lamps
        s = ndi.gaussian_filter((can & ~m).astype('f4'), R/2); J, I = np.where((s == ndi.maximum_filter(s, size=int(R) | 1)) & (s > .35))
        for j, i in sorted(zip(J, I), key=lambda q: -s[q]):
            a = disc(j, i, R)
            if (can[a] & ~m[a]).mean() < (.31 if R > 3 else .97) or can[a].mean() < .72 or (up[a] > 2.5).mean() < .5: continue
            if shut[j, i]:                                                        # move the trunk to the nearest free spot, within three quarters of the crown
                w = np.where(shut[a], 1e9, (a[0] - j)**2 + (a[1] - i)**2); q = int(w.argmin())
                if w[q] > R*R*.6: continue
                j, i = int(a[0][q]), int(a[1][q]); a = disc(j, i, R)
            if max(abs(j - 1024), abs(i - 1024)) > 1015: continue
            H = crown(j, i, R)
            if R > .7*H or tall[a].mean() > .05 or site[a].mean() > .1: continue
            new.append((i - 1023.5, j - 1023.5, dtm[j, i], H, R, *im[j, i])); m[a] = True
    return new
# src/trees.js limits a crown's width by its height, and by its form: an oval one is at most 1.14 times as wide as high, a pine far less. So read
# back how wide the scene draws each new tree, keep that as its width, and fill what is still bare, until nothing is
A = np.zeros((0, 8)); m = discs(P['drawn'])
for turn in range(9):
    more = plant(m)
    if not more: break
    A = np.concatenate([A, np.array(more)]); P = places(*full(A)); at = {(round(a*10), round(b_*10)): R for a, b_, R in P['fill']}
    for q in A: q[4] = round(min(q[4], at.get((round(q[0]*10), round(q[1]*10)), q[4]))*20)/20
    print('turn', turn + 1, 'added', len(more)); m = discs(P['drawn'] + P['fill'])
print('added', len(A), dict(zip(*[q.tolist() for q in np.unique(A[:, 4].round(), return_counts=True)])), 'height', np.percentile(A[:, 3], [10, 50, 90]).round(1))
h[FALSE] = 0
b = pack(*full(A)); open(FILE, 'wb').write(b); print('trees.dat', BASE + len(A), 'trees', len(b), 'bytes')
