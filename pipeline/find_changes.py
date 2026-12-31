"""List mapped buildings that may have been built, torn down or altered since the 2016 survey. Check each by eye: a sign is not proof.

The signs: the survey has no building there; OpenStreetMap calls the place a building site or gives a start in 2016 or later;
OpenStreetMap no longer has the building; neither current outline set has it; and the picture changed between the 2016 aerial and
those of 2023 and 2025, but not between 2016 and 2018.
Usage: python find_changes.py <work folder with grids.npz from 1_lidar.py> <folder with dl/ and meta/ from tools/audit/scripts/00_fetch.py> [out.csv]
"""
import sys, os, csv, json, gzip, numpy as np, shapely, xml.etree.ElementTree as ET
from scipy import ndimage as ndi
from shapely.geometry import Polygon, shape
from shapely.strtree import STRtree
from pyproj import Transformer
W, D = sys.argv[1:3]; out = sys.argv[3] if len(sys.argv) > 3 else None
to = Transformer.from_crs(4326, 26917, always_xy=True).transform
def xz(lon, lat, *_): e, n = to(lon, lat); return np.asarray(e) - 236623, 3983755 - np.asarray(n)
parts = json.loads(gzip.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/data/city.dat')).read())['parts']
P = [Polygon(np.array(p[0][0]).reshape(-1, 2)/10).buffer(0) if p[0] and len(p[0][0]) > 5 else Polygon() for p in parts]

# ---- the survey's height above ground, on 1 m cells out to 64 m past the map, so that buildings on its edge are whole
H = 1088; N = 2*H; G = np.load(f'{W}/grids.npz'); up = G['dsm'] - G['dtm']; assert up.shape == (N, N)
c = np.arange(-H + .5, H); X, Z = np.meshgrid(c, c)

# ---- edges in each aerial, moved to where 2016 has them
SHIFT = {'2025': (-.21, -.84), '2023': (.61, -.12)}; CELL = {'2025': .3}
def edges(y):
    a = np.load(f'{D}/dl/naip/{y}.npy', mmap_mode='r')[:3].mean(0, dtype='f4'); r = CELL.get(y, .6); dx, dz = SHIFT.get(y, (0, 0))
    a = ndi.map_coordinates(a, [(Z + dz + 1152)/r - .5, (X + dx + 1152)/r - .5], order=1); a = ndi.gaussian_filter(np.log(a + 8), 1.2)
    gx, gz = ndi.sobel(a, 1), ndi.sobel(a, 0); w = np.minimum(np.hypot(gx, gz) + 1e-3, .8); t = 2*np.arctan2(gz, gx); return w*np.cos(t), w*np.sin(t), w
E = {y: edges(y) for y in ('2016', '2018', '2023', '2025')}
def alike(y, z0, z1, x0, x1, k):                        # how well the edges agree with those of 2016, within 2 m
    a = [q[z0:z1, x0:x1][k] for q in E['2016']]; best = -1.
    for dx in range(-2, 3):
        for dz in range(-2, 3):
            if min(z0 + dz, x0 + dx) < 0 or max(z1 + dz, x1 + dx) > N: continue
            b = [q[z0+dz:z1+dz, x0+dx:x1+dx][k] for q in E[y]]; best = max(best, float((a[0]*b[0] + a[1]*b[1]).sum()/np.sqrt((a[2]**2).sum()*(b[2]**2).sum() + 1e-9)))
    return best

# ---- what the maps say now
def outlines(f): return [shapely.transform(shape(q['geometry']), lambda a: np.stack(xz(*a.T), -1)).buffer(0) for q in json.load(open(f'{D}/dl/{f}'))['features']]
def cover(t, l, q): return sum(l[j].intersection(q).area for j in t.query(q))/q.area
M, U = outlines('ms/ms_local.json'), outlines('usa_structures/usa.json'); tm, tu = STRtree(M), STRtree(U)
r = ET.parse(f'{D}/meta/osm_now.xml').getroot(); node = {n.get('id'): xz(float(n.get('lon')), float(n.get('lat'))) for n in r.iter('node')}; way = {w.get('id'): w for w in r.iter('way')}; O = []
for e in [*way.values(), *r.iter('relation')]:
    t = {q.get('k'): q.get('v') for q in e.findall('tag')}
    if not ('building' in t or 'demolished:building' in t or t.get('landuse') == 'construction'): continue
    for w in [e] if e.tag == 'way' else [way[m.get('ref')] for m in e.findall('member') if m.get('role') == 'outer' and m.get('ref') in way]:
        q = [node[a.get('ref')] for a in w.findall('nd') if a.get('ref') in node]
        if len(q) > 3: O.append((Polygon(q).buffer(0), t))
ts = STRtree([q for q, _ in O])

rows = []
for i, q in enumerate(P):
    if q.area < 80 or max(abs(q.centroid.x), abs(q.centroid.y)) > H - 10: continue
    b = q.buffer(5); x0, z0, x1, z1 = [min(max(int(v + H) + e, 0), N) for v, e in zip(b.bounds, (0, 0, 2, 2))]; at = X[z0:z1, x0:x1], Z[z0:z1, x0:x1]; k = shapely.contains_xy(b, *at)
    v = up[z0:z1, x0:x1][shapely.contains_xy(q.buffer(-1), *at)]; low = float((v < 2).mean()) if len(v) else 1.
    late = max(alike(y, z0, z1, x0, x1, k) for y in ('2023', '2025')); early = alike('2018', z0, z1, x0, x1, k)
    o = [O[j][1] for j in ts.query(q) if O[j][0].intersection(q).area > .4*q.area]; start = max([t.get('start_date', '')[:4] for t in o] + ['']); s = []
    if low > .5: s.append('no building in the survey')
    if any(t.get('building') == 'construction' or t.get('landuse') == 'construction' or 'demolished:building' in t for t in o): s.append('building site or demolished in OpenStreetMap')
    if start.isdigit() and int(start) >= 2016: s.append('built ' + start + ' in OpenStreetMap')
    if low < .3 and cover(tm, M, q) < .2 and cover(tu, U, q) < .2: s.append('in neither current outline set')
    if not o and i < 1000: s.append('not in OpenStreetMap now')            # many of the later parts were traced from the survey and were never in it
    if late < .2 and early > .3: s.append('aerial changed')
    if s: rows.append((i, round(q.centroid.x), round(q.centroid.y), round(q.area), round(float(np.median(v)), 1) if len(v) else '', len(s), '; '.join(s)))
rows.sort(key=lambda r: (-r[5], r[0])); head = ('part', 'x', 'z', 'area', 'height in 2016', 'signs', 'which')
if out:
    with open(out, 'w', newline='') as f: w = csv.writer(f); w.writerow(head); w.writerows(rows)
print(len(rows), 'of', sum(q.area >= 80 for q in P), 'parts have a sign'); print(*head, sep='\t'); [print(*r, sep='\t') for r in rows]
