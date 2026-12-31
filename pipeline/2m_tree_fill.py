"""Fill the woods. 2a_trees.py plants one tree for each crown top it finds, no wider than 8.5 m in radius, and leaves merged canopy bare.

Edits trees.dat in place. The first BASE trees keep their place and number, because the city's random looks follow the numbers:
  1. a tree as tall as the wire above it gets the height of its own crown
  2. a detection with nothing tall in 2016 and nothing green in 2025 gets height 0, which src/trees.js skips
  3. where the canopy mask is still bare, new trees go at the end of the file
New trees stay out of the places that 2m_tree_places.mjs lists: whatever someone planted, moved or cleared by hand. Run it again as often as you like.
Run it after 2b_land.py, and 2k_covers.mjs and tools/gis.mjs after it.
Usage: python 2m_tree_fill.py <pipeline work folder> <finished work folder of tools/audit/run.sh>
"""
import sys, os, json, gzip, subprocess, numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
WORK, AUDIT = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); FILE = f'{HERE}/../public/data/trees.dat'; N = 2048; BASE = 4131
SIZES = (9.5, 8, 6.5, 5, 4, 3)                            # crown radii to try. Small ones cost many trees for little cover, so 3 m only goes where nothing else reaches
b = gzip.open(FILE).read(); n = len(b)//11; take = lambda t, o, k=1: np.frombuffer(b, t, n*k, o*n).reshape(n, k).squeeze()[:BASE].copy()
x, z, y, h, r, c = take('<i2', 0), take('<i2', 2), take('<u2', 4), take('u1', 6), take('u1', 7), take('u1', 8, 3)
places = lambda: json.loads(subprocess.run(['node', f'{HERE}/2m_tree_places.mjs'], capture_output=True, check=True, text=True).stdout)
def save(*A): q = gzip.compress(b''.join(a.tobytes() for a in A), 9, mtime=0); open(FILE, 'wb').write(q); return len(q)
P = places()
C = np.load(f'{WORK}/city.npz'); can = np.load(f'{WORK}/trees.npz')['can']; dtm = C['dtm']; up = C['dsm'] - dtm
own = {(round(a, 1), round(b_, 1)) for a, b_, _ in P['drawn']} - {(round(a, 1), round(b_, 1)) for a, b_, _ in P['hand']}      # drawn just as the survey has them
def tree(tx, tz):
    d = np.hypot(x/10 - tx, z/10 - tz); i = int(d.argmin()); return i if d[i] < .8 and (round(x[i]/10, 1), round(z[i]/10, 1)) in own else None

# ---- 1. wires, 2. false detections, and one broad tree by hand
lowered = hidden = 0
for t in json.load(open(f'{AUDIT}/out/wiretrees.json'))['wire']:
    if (i := tree(t['x'], t['z'])) is not None or (i := next((int(k) for k in np.flatnonzero((np.rint(x/10) == t['x']) & (np.rint(z/10) == t['z']))), None)) is not None:
        if t['jump'] >= 3 and h[i]: h[i] = round(min(h[i]/7, max(t['crown_top'], 4))*7); lowered += 1
for tx, tz, *_ in json.load(open(f'{AUDIT}/out/trees.json'))['suspect']:
    if (i := tree(tx, tz)) is not None: h[i] = 0; hidden += 1
# One crown 24 m across and 20 m high stands west of this detection, in the survey and in the 2025 aerial.
BROAD = (4985, -1550, 20.5, 12); i = int(np.hypot(x - 5103, z + 1547).argmin())
if np.hypot(x[i] - 5103, z[i] + 1547) < 2: x[i], z[i] = BROAD[:2]; y[i] = round(float(dtm[-155 + 1024, 498 + 1024])*100 + 2000); h[i] = round(BROAD[2]*7); r[i] = BROAD[3]*20
print('lowered', lowered, 'hidden', hidden); save(x, z, y, h, r, c); P = places()     # as drawn now, without any filling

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
no = hard | site | cells(P['paths']) | discs(P['hand'], 6) | discs(P['shrubs'], 2.5) | ndi.binary_dilation(drawn > .4, iterations=1)
tall = (drawn > 2) | (C['bmask'] > 0); lamp = np.zeros((N, N), bool)
for a, b_ in P['lamps']:
    if max(abs(a), abs(b_)) < 1023: lamp[int(b_ + 1024), int(a + 1024)] = True
off = ndi.distance_transform_edt(~lamp)

# ---- 3. the widest crowns first, each where the bare canopy around it is densest
im = np.load(f'{WORK}/naip4096.npy')[:3].astype('f4').reshape(3, N, 2, N, 2).mean((2, 4)); im = np.stack([ndi.gaussian_filter(q, 1.5) for q in im], -1)
m = discs(P['drawn']); new = []
def disc(j, i, R):
    q = int(R + 1); J, I = np.mgrid[max(j-q, 0):min(j+q+1, N), max(i-q, 0):min(i+q+1, N)]; k = (J - j)**2 + (I - i)**2 <= R*R; return J[k], I[k]
pts = np.load(f'{AUDIT}/model/points.npy', mmap_mode='r'); pts = pts[np.isin(pts['c'], (1, 3, 4, 5)) & (pts['r'] == 1)]; near = cKDTree(np.stack([pts['x'], pts['z']], 1))
def crown(j, i, R):                                                             # height of the crown, and not of a wire above it, which shows as a gap in the upper half of the returns
    q = np.sort(pts['y'][near.query_ball_point((i - 1023.5, j - 1023.5), R)] - dtm[j, i]); q = q[(q > 2) & (q < 34)]
    if len(q) < 25: return 0
    u = q[len(q)//2:]; w = np.flatnonzero(np.diff(u) > 2.5); return float(np.percentile(q[q <= u[w[0]]] if len(w) else q, 85))
for R in SIZES:
    shut = no | (off < 1.2*R + .5)                                              # a few leaves reach 1.2 times as far as the rest: keep them off lamps
    s = ndi.gaussian_filter((can & ~m).astype('f4'), R/2); J, I = np.where((s == ndi.maximum_filter(s, size=int(R) | 1)) & (s > .35))
    for j, i in sorted(zip(J, I), key=lambda q: -s[q]):
        a = disc(j, i, R)
        if (can[a] & ~m[a]).mean() < (.31 if R > 3 else .97) or can[a].mean() < .72 or (up[a] > 2.5).mean() < .5: continue
        if shut[j, i]:                                                            # move the trunk to the nearest free spot, within three quarters of the crown
            w = np.where(shut[a], 1e9, (a[0] - j)**2 + (a[1] - i)**2); q = int(w.argmin())
            if w[q] > R*R*.6: continue
            j, i = int(a[0][q]), int(a[1][q]); a = disc(j, i, R)
        if max(abs(j - 1024), abs(i - 1024)) > 1015: continue
        H = crown(j, i, R)
        if R > .7*H or tall[a].mean() > .05 or site[a].mean() > .1: continue      # src/trees.js draws no crown wider than that for its height
        new.append((i - 1023.5, j - 1023.5, dtm[j, i], H, R, *im[j, i])); m[a] = True
A = np.array(new); print('added', len(A), dict(zip(*[q.tolist() for q in np.unique(A[:, 4], return_counts=True)])), 'height', np.percentile(A[:, 3], [10, 50, 90]).round(1))
join = lambda a, v, t: np.concatenate([a, np.rint(v).astype(t)])
size = save(join(x, A[:, 0]*10, '<i2'), join(z, A[:, 1]*10, '<i2'), join(y, A[:, 2]*100 + 2000, '<u2'), join(h, A[:, 3]*7, 'u1'), join(r, A[:, 4]*20, 'u1'), join(c, A[:, 5:].clip(0, 255), 'u1'))
print('trees.dat', BASE + len(A), 'trees', size, 'bytes')
