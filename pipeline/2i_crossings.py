"""How each crosswalk is marked and which way it runs. Writes both into the
crossings of city.dat, from the open map's tags and from the aerials.

    python3 pipeline/2i_crossings.py osm.xml [more extracts]

The extracts are OpenStreetMap XML that covers the whole map, such as the
osm.xml that 2_city.py reads. Run it after 2_city.py. It works on public/data
directly and changes nothing on a second run.

A crossing becomes [x, z, s, look, dx, dz]: tenths of a meter, 1 for a crossing
or 2 for a traffic signal, a number from LOOK, and the direction people walk
in hundredths. dx and dz are 0 where the map has no path to follow, and the
crossing then runs square to the street."""
import gzip, json, math, sys
import xml.etree.ElementTree as ET
from pathlib import Path

from pyproj import Transformer

DATA = Path(__file__).resolve().parent.parent / 'public/data'
LOOK = {'nothing': 0, 'zebra': 1, 'lines': 2, 'brick': 3, 'ladder': 4, 'rose': 6, 'pale': 7, 'check': 8, 'stop': 9, 'slab': 10}

# Read by eye from the October 2025 aerial, or April 2023 where a car, a tree
# or fresh asphalt hides the marking. Keys are x and z in tenths of a meter.
SEEN = {
    # no paint
    'nothing': [
        (-6861, -4261), (645, 4743), (-7981, -1506), (-7934, -1575), (-4954, 883), (-6112, -1428),
        (-4775, -58), (-2921, -8500), (-9435, -9827), (5603, 141), (-6051, -6964), (-6172, -5767),
        (-6147, -5980), (-6334, -8031), (-6777, -4415), (-7514, -3545), (-7454, -3641),
        (3935, 10067), (-1142, -4865), (-2162, -4395), (9601, -8353), (5889, -7932),
        (5754, -7917), (-3629, 5608), (8741, -4010), (8683, -3850), (9316, -4320), (9276, -4191),
        (-7862, 8435), (-7769, 8365), (-7930, 8110), (-8017, 8176)],
    # a stop bar and no crossing
    'stop': [
        (-1350, 7322), (2368, 2918), (-1182, 905), (-3392, -2837), (-3479, -2452)],
    # bars, though the open map says otherwise
    'zebra': [
        (-1439, -2787), (-4371, 2476), (2466, -7591)],
    # red brick between white lines
    'brick': [
        (-9066, 5595), (-9021, 5809), (-8968, 5786), (-9121, 5748), (-3587, 3754), (-7408, 5173),
        (-7483, 4940), (-6505, 4763), (-6364, 4704), (-5565, 4209), (-3728, 3676), (-3628, 3881),
        (-3750, 3798), (-6587, 4693), (-7382, 5002), (-7531, 5060), (-8915, 5668), (-5623, 4322),
        (-35, -4646), (33, -4491), (2155, -8623), (2048, -8622), (2011, -8521), (2107, -8463),
        (2412, -7473), (2356, -7653)],
    # rose pavers between white lines
    'rose': [
        (3334, 100), (963, -5253), (1118, -4904), (2571, -1633), (2488, -1654), (1569, -3897),
        (1490, -4077), (698, -5803), (653, -5733), (-10, -6741), (3448, 144), (3399, 247),
        (2008, -2911), (2532, -1723), (2988, -703), (2883, -734), (2935, -823), (3035, -788),
        (3283, 206), (1448, -3962), (2111, -2872)],
    # pale pavers between white lines
    'pale': [
        (-6756, 10114), (-6866, 10090), (-8383, 7503), (-6875, 9810), (-6751, 9790),
        (2064, -2577), (-6659, 9968)],
    # a wide pale paved table
    'slab': [
        (-7944, 8326), (-7847, 8269), (-8261, 7624), (-8200, 7596), (-8566, 6890), (-8513, 6868),
        (-7255, 9008), (-7347, 9084), (-8740, 6331), (-8792, 6353), (-4618, 298)],
    # the orange and white checkerboard at the stadium
    'check': [
        (-6037, 9745)],
}
seen = {at: look for look, places in SEEN.items() for at in places}

to_utm = Transformer.from_crs(4326, 26917, always_xy=True)
nodes, tags, ways = {}, {}, {}
for name in sys.argv[1:]:
    root = ET.parse(name).getroot()
    read = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}
    for n in root.iter('node'):
        e, north = to_utm.transform(float(n.get('lon')), float(n.get('lat')))
        nodes[n.get('id')] = e - 236623, 3983755 - north
        if read(n).get('highway') == 'crossing':
            tags[n.get('id')] = read(n)
    for w in root.iter('way'):
        t = read(w)
        if 'crossing' in (t.get('footway'), t.get('cycleway'), t.get('path')):
            ways[w.get('id')] = [r.get('ref') for r in w.findall('nd')], t
if not nodes:
    sys.exit(__doc__)

def beside(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    f = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz or 1e-9)))
    return math.hypot(a[0] + dx * f - p[0], a[1] + dz * f - p[1])

def path(p):
    """The mapped walkway through a crossing: its direction and tags."""
    best = 1, None, None
    for refs, t in ways.values():
        line = [nodes[r] for r in refs if r in nodes]
        for a, b in zip(line, line[1:]):
            if a != b and (d := beside(p, a, b)) < best[0]:
                # a piece too short to show the direction gives way to the whole path
                best = d, (line[0], line[-1]) if math.dist(a, b) < 2.5 else (a, b), t
    return best[1:]

city = json.loads(gzip.open(DATA / 'city.dat').read())
before = json.dumps(city['cross'])
missing = set(seen)
for c in city['cross']:
    p = c[0] / 10, c[1] / 10
    line, t = path(p)
    near = min(tags, key=lambda i: math.dist(nodes[i], p))
    t = {**(tags[near] if math.dist(nodes[near], p) < 1.5 else {}), **(t or {})}
    marks = t.get('crossing:markings', 'yes').split(':')[0]
    look = {'no': 'nothing', 'lines': 'lines', 'surface': 'lines', 'ladder': 'ladder'}.get(marks, 'zebra')
    missing.discard((c[0], c[1]))
    look = seen.get((c[0], c[1]), look)
    dx = dz = 0
    if line:
        dx, dz = line[1][0] - line[0][0], line[1][1] - line[0][1]
        far = math.hypot(dx, dz) or 1
        dx, dz = round(100 * dx / far), round(100 * dz / far)
    c[3:] = [LOOK[look], dx, dz]
if missing:
    sys.exit(f'No such crossing: {sorted(missing)}')
if json.dumps(city['cross']) != before:
    text = json.dumps(city, separators=(',', ':')).encode()
    (DATA / 'city.dat').write_bytes(gzip.compress(text, 9, mtime=0))
count = {n: sum(c[3] == v for c in city['cross']) for n, v in LOOK.items()}
print('crossings', len(city['cross']), count)
