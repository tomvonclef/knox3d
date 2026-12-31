"""River edge: model water against the near-infrared water edge in each aerial."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from lib import *
from scipy import ndimage as ndi
hb = np.asarray(H('bare'))[2::4, 2::4] / 100.; ht = np.asarray(H('tree'))[2::4, 2::4] / 100.
c = np.arange(-1023.5, 1024); X, Z = np.meshgrid(c, c)
g = np.fromfile(f'{W}/model/model_ground.f32', '<f4').reshape(1024, 1024).repeat(2, 0).repeat(2, 1)
def big(m):
    l, n = ndi.label(m); s = np.bincount(l.ravel()); s[0] = 0; return l == s.argmax()
def many(m):
    l, n = ndi.label(m); s = np.bincount(l.ravel()); k = np.bincount(l.ravel(), M.ravel()); s[0] = 0; return ((s > 1500) & (k > .5 * s))[l]
M = big(ndi.binary_closing((hb < .35) | (g < -.2), iterations=1)); R = {}; E = {}
for y, o in (('2025', (-.21, -.84)), ('2021', (-.52, -.5)), ('2018', (0, -.74))):
    a = naip_at(y, X + o[0], Z + o[1], (0, 1, 2, 3)).astype("f4"); ir = ndi.gaussian_filter(a[..., 3], 1); r = a[..., 1]; nd = (ir - r) / (ir + r + 1)
    core = ndi.binary_erosion(M, iterations=25) & (ht < 1); print(y, 'ir in river', np.percentile(ir[core], [5, 50, 95]), 'nd', np.percentile(nd[core], [5, 50, 95]))
    t = np.percentile(ir[core], 97) + 8
    w = many(ndi.binary_opening((ir < t) & (nd < np.percentile(nd[core], 98) + .04), iterations=2)); E[y] = ndi.binary_closing(w, iterations=4)
over = ht > 1.2
edge = M & ~ndi.binary_erosion(M); far = np.maximum(abs(X), abs(Z)) < 1005
for y, w in E.items():
    we = w & ~ndi.binary_erosion(w); d = ndi.distance_transform_edt(~we); ok = edge & far & ~ndi.binary_dilation(over, iterations=2); q = d[ok]
    R[y] = dict(edge_m=int(ok.sum()), median=round(float(np.median(q)), 2), p90=round(float(np.percentile(q, 90)), 2), over_5m=round(float((q > 5).mean()), 3)); print(y, R[y])
f1 = ndi.binary_opening(E['2025'] & E['2021'] & ~M & far & ~over, iterations=2)
f2 = ndi.binary_opening(M & far & ~ndi.binary_dilation(E['2025'] | E['2021'] | E['2018'], iterations=2) & ~ndi.binary_dilation(over, iterations=3), iterations=2)
for nm, f in (('water in aerials, land in model', f1), ('water in model, land in all aerials', f2)):
    l, n = ndi.label(f)
    if not n: print(nm, 0); continue
    s = ndi.sum(f, l, range(1, n + 1)); cm = ndi.center_of_mass(f, l, range(1, n + 1)); o = np.argsort(-s)[:10]
    L = [(round(cm[k][1] - 1024), round(cm[k][0] - 1024), int(s[k])) for k in o]; print(nm, int(f.sum()), L); R[nm] = dict(m2=int(f.sum()), largest=L)
json.dump(R, open(f'{W}/out/water.json', 'w'), indent=1)
p = np.load(f'{W}/model/points.npy', mmap_mode='r'); m = np.asarray(p['c']) == 2; x, z, y = [np.asarray(p[k])[m] for k in 'xzy']; ok = (abs(x) < 1005) & (abs(z) < 1005); x, z, y = x[ok], z[ok], y[ok]
i, j = (x + 1024).astype(int), (z + 1024).astype(int); inside = ndi.binary_erosion(M, iterations=3)[j, i]; dry = inside & (y > .8)
print('ground returns above 0.8 m more than 3 m inside model water', int(dry.sum()), 'of river-side ground returns', int(inside.sum()))
q = np.zeros(M.shape, bool); q[j[dry], i[dry]] = 1; l, n = ndi.label(ndi.binary_dilation(q, iterations=2)); s = ndi.sum(q, l, range(1, n + 1)); cm = ndi.center_of_mass(q, l, range(1, n + 1)); o = np.argsort(-s)[:12]
print([(round(cm[k][1] - 1024), round(cm[k][0] - 1024), int(s[k])) for k in o])
m = np.asarray(p['c']) == 9; x, z, y = [np.asarray(p[k])[m] for k in 'xzy']; ok = (abs(x) < 1005) & (abs(z) < 1005); x, z, y = x[ok], z[ok], y[ok]; i, j = (x + 1024).astype(int), (z + 1024).astype(int); onland = ~ndi.binary_dilation(M, iterations=3)[j, i]
print('2016 water returns', len(x), 'more than 3 m outside model water', int(onland.sum())); q = np.zeros(M.shape, bool); q[j[onland], i[onland]] = 1; l, n = ndi.label(ndi.binary_dilation(q, iterations=3)); s = ndi.sum(q, l, range(1, n + 1)); cm = ndi.center_of_mass(q, l, range(1, n + 1)); o = np.argsort(-s)[:12]
print([(round(cm[k][1] - 1024), round(cm[k][0] - 1024), int(s[k])) for k in o])
