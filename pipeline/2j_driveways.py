"""Where each driveway, alley and parking lot entrance cuts the curb. Writes
the list `drives` into city.dat.

    python3 pipeline/2j_driveways.py

Run it after 2f_ground.py and 2h_widths.py, because it finds the curb and the
paving in kerb.webp and land.webp. It works on public/data directly and
changes nothing on a second run.

A driveway is [x, z, nx, nz, width, kind, road]: the point on the curb in
tenths of a meter, the direction away from the street in hundredths, the width
between the flared sides in tenths, a number from KIND, and the index in
`roads` of the street that it leaves."""
import gzip, json, math
from pathlib import Path

import numpy as np
from PIL import Image

DATA = Path(__file__).resolve().parent.parent / 'public/data'
KIND = {'apron': 0, 'end': 1, 'mouth': 2}    # concrete, the open end of a street, asphalt
# Read by eye from the April 2023 and October 2025 aerials, by the point on the
# curb in tenths of a meter. Widths are in meters, good to about one.
# On the map, but the curb runs on in front of it:
CLOSED = [
    (-10014, 326), (-9399, -593), (-8753, 4291), (-8666, 6433), (-8542, 6727), (-8269, 2607),
    (-8264, -328), (-7760, -788), (-5825, 6928), (-5729, 9435), (-4829, 3285), (-3845, 7049),
    (-1858, 330), (-1969, 8387), (-1763, 8047), (-3618, 5658), (-2109, -7513),
    (1161, -4649), (1233, -4489), (2601, -7606), (4444, -2324), (4800, -1537), (4872, -419),
    (5006, 1120), (5285, 445), (5342, 420), (6006, 7242), (9453, -2121)]
# a concrete apron
APRON = {
    3.5: [(-905, 4961)],
    4: [(-7950, 2257), (816, -1986)],
    4.5: [(-8730, 1468), (4384, -1466)],
    5: [(-10147, 377), (-8709, 2578), (-8200, 2762), (-1506, -8446), (1056, -3817), (2153, -6334)],
    5.5: [(4361, 8577)],
    6: [(-8940, 598), (-8703, -160)],
    6.5: [(2820, 9676), (9277, -4382)],
    7: [(-8585, 2526), (-7742, 2169), (-6781, 202), (-1802, -3519), (-806, -1197), (5557, 7684),
        (5653, 7634), (7323, -2088), (8038, -5829), (9624, -6350), (9726, -4637)],
    7.5: [(-2991, -9271)],
    8: [(-9568, -9309), (-9483, -2410), (-8053, -410), (-7872, 832), (-6660, 3531), (-5168, -834),
        (-3410, -2368), (-3343, -4279), (-2628, 6921), (-2325, -7445), (-846, 5268), (1881, -6048),
        (1484, -5263), (2472, -5606), (3588, -4278), (5012, 449), (5153, 389), (6901, -8073)],
    9: [(-10150, -9150), (-9907, -5428), (-9860, -3093), (-9268, 1240), (-7906, 733),
        (-1444, -4124), (-1314, -4273), (-1200, 3022), (-1183, -2324), (2559, -7102), (2624, -9045),
        (5906, -8207), (6298, -3980), (6477, -3960), (7654, -1814)],
    10: [(-9078, 1169), (-8605, -3313), (-2897, -9092), (-2143, 3304), (5081, 9095), (5129, -7835),
        (5181, 9570), (5524, -7893), (5872, -4789), (6611, -3688), (6950, 8719), (9102, 6475),
        (9263, 6537), (9467, 5326), (9495, 6417)],
    11: [(5806, -8260)],
    12: [(-6961, 6411), (5167, -429)],
    13: [(-1721, 2949)],
}
# asphalt from the street straight in, between rounded curbs or none
MOUTH = {
    6.6: [(-1570, 4690), (-1510, 4718), (3450, 3950), (6848, 916), (10115, -6598)],
    7: [(9582, 5721)],
    8: [(-9562, 7755), (-9139, -7515), (-7081, -1297), (-5091, -2113), (-4178, 9951),
        (-4654, -2216), (-4573, -1967), (-2836, -7488), (-1479, -1424),
        (-226, -9434), (1456, -7214), (1565, -7082), (1680, -6943), (1788, -6813), (5097, 1335),
        (8173, 7316), (9818, 5981)],
    9: [(-7324, -3565), (-2079, -8618), (-933, -6197), (-76, 5162), (3446, -9995), (6861, 999),
        (6962, 9267), (7107, 9203)],
    10: [(-9965, 8634), (-7224, -8728), (-6244, -6301), (-5955, 9956), (1615, -6072), (7929, 854), (8832, -3882), (10126, 8663)],
    12: [(-6937, -9416), (-4897, 9589), (-1395, 7263), (5015, 8955), (9733, -4401)],
    14: [(-3197, -2753), (-2116, 8291), (9178, -1951)],
}
seen = {at: (0, KIND['apron']) for at in CLOSED}
seen.update({at: (w, KIND['apron']) for w, places in APRON.items() for at in places})
seen.update({at: (w, KIND['mouth']) for w, places in MOUTH.items() for at in places})

city = json.loads(gzip.open(DATA / 'city.dat').read())
before = json.dumps(city.get('drives'))
kerb = np.asarray(Image.open(DATA / 'kerb.webp').convert('RGB'))[..., 0]
lots = np.asarray(Image.open(DATA / 'land.webp').convert('RGB'))[..., 1]

def sample(grid, x, z):
    """Meters inside the pavement of the street, or of a parking lot."""
    c = min(max((x + 1024) * 2 - .5, 0), 4094.999)
    r = min(max((z + 1024) * 2 - .5, 0), 4094.999)
    i, j, f, g = int(r), int(c), r % 1, c % 1
    q = grid[i:i + 2, j:j + 2].astype(float)
    v = (q[0, 0] * (1 - g) + q[0, 1] * g) * (1 - f) + (q[1, 0] * (1 - g) + q[1, 1] * g) * f
    return (v - 128) * 3 / 127

line = lambda r: [(r[0][k] / 10, r[0][k + 1] / 10) for k in range(0, len(r[0]), 2)]
streets = [(i, line(r), r[1] / 20) for i, r in enumerate(city['roads']) if r[2] <= 4 and not r[4]]
drives = [(line(r), bool(r[5])) for r in city['roads'] if r[2] == 5 and not r[4]]

def street(x, z):
    """The street with the closest edge, and its direction there."""
    best = 1e9, None, None
    for i, p, half in streets:
        for (ax, az), (bx, bz) in zip(p, p[1:]):
            ex, ez = bx - ax, bz - az
            q = ex * ex + ez * ez
            if not q:
                continue
            t = max(0, min(1, ((x - ax) * ex + (z - az) * ez) / q))
            d = math.hypot(ax + ex * t - x, az + ez * t - z) - half
            if d < best[0]:
                best = d, i, (ex / math.sqrt(q), ez / math.sqrt(q))
    return best

def open_end(i, x, z, d):
    """Where a street stops and a driveway carries on: the direction it leaves in."""
    p = line(city['roads'][i])
    for (ax, az), (bx, bz) in ((p[0], p[1]), (p[-1], p[-2])):
        if math.hypot(ax - x, az - z) > city['roads'][i][1] / 20 + 1:
            continue
        if any(math.hypot(q[0] - ax, q[1] - az) < 1.5 for k, o, _ in streets if k != i for q in o):
            continue
        l = math.hypot(ax - bx, az - bz)
        n = (ax - bx) / l, (az - bz) / l
        if n[0] * d[0] + n[1] * d[1] > .5 and math.hypot(x - ax, z - az) > 1:
            return n
    return None

def opening(x, z, n, d):
    """Width of the driveway behind the walk, and how far along the curb its
    middle lies from x, z. n points away from the street and d along the driveway."""
    t = -n[1], n[0]
    slant = (d[0] * t[0] + d[1] * t[1]) / max(.35, d[0] * n[0] + d[1] * n[1])
    found = []
    for o in (3, 3.5, 4, 4.5, 5, 6):
        at = lambda u: sample(lots, x + n[0] * o + t[0] * u, z + n[1] * o + t[1] * u) > 0
        mid = slant * o
        if not at(mid):
            continue
        a = b = 0
        while a < 8 and at(mid - a - .25):
            a += .25
        while b < 8 and at(mid + b + .25):
            b += .25
        found.append((a + b + .25, mid + (b - a) / 2 - slant * o))
    return sorted(found)[len(found) // 2] if found else (0, 0)

out = []
for p, one in drives:
    last = None
    for (ax, az), (bx, bz) in zip(p, p[1:]):
        l = math.hypot(bx - ax, bz - az)
        steps = max(1, math.ceil(l * 4))
        for k in range(steps + 1):
            x, z = ax + (bx - ax) * k / steps, az + (bz - az) * k / steps
            v = sample(kerb, x, z)
            was, last = last, (x, z, v)
            if not was or (v > 0) == (was[2] > 0) or max(abs(x), abs(z)) > 1020:
                continue
            f = was[2] / (was[2] - v)
            x, z = was[0] + (x - was[0]) * f, was[1] + (z - was[1]) * f
            gx = sample(kerb, x + .8, z) - sample(kerb, x - .8, z)
            gz = sample(kerb, x, z + .8) - sample(kerb, x, z - .8)
            g = math.hypot(gx, gz)
            if g < .3 or not l:
                continue
            n = -gx / g, -gz / g
            out_ = 1 if v < was[2] else -1        # the drawn direction may lead into the street
            d = (bx - ax) / l * out_, (bz - az) / l * out_
            # a gap in a median, or the strip between two carriageways
            if any(sample(kerb, x + n[0] * o, z + n[1] * o) > 0 for o in (1, 2, 3, 4)):
                continue
            far, i, _ = street(x, z)
            # the painted curb lies up to 3.7 m outside the width the map gives a street
            if far > 4:
                continue
            end = open_end(i, x, z, d)
            if end:
                out.append((x, z, *end, city['roads'][i][1] / 10, KIND['end'], i))
                continue
            wide, shift = opening(x, z, n, d)
            if not 3 <= wide <= 9:
                wide, shift = (3 if 0 < wide < 3 else 4.6 if one or not wide else 6.6), 0
            shift = max(-1.5, min(1.5, shift))
            x, z = x - n[1] * shift, z + n[0] * shift
            v = sample(kerb, x, z)
            out.append((x + n[0] * v, z + n[1] * v, *n, wide, KIND['apron'], i))

# The Clinch Avenue garage has a lowered curb but no mapped service road.
# Use the local curb direction and the two lanes from the Hilton survey.
x, z = 45.0, -68.7
_, i, (dx, dz) = street(x, z)
if city['roads'][i][3] == 'Clinch Avenue':
    out.append((x, z, dz, -dx, 11.4, KIND['apron'], i))

# The west lot on Clark has no mapped service road. The asphalt runs
# between two grass verges in both NAIP flights (references/sidewalks.md).
x, z = -967.6, -602.1
_, i, (dx, dz) = street(x, z)
if city['roads'][i][3] == 'Clark Street Northwest':
    out.append((x, z, dz, -dx, 7.5, KIND['mouth'], i))

# The service road through Volunteer Landing carries on behind the rebuilt
# opening on Walnut Street, well past the end of the mapped street.
_, i, _ = street(288.5, 412.3)
out.append((296.8, 407.5, .90, -.43, 3.2, KIND['end'], i))

# One opening where two driveways run side by side
kept = []
for a in sorted(out, key=lambda a: -a[4]):
    for k, b in enumerate(kept):
        gap = math.hypot(a[0] - b[0], a[1] - b[1])
        if a[2] * b[2] + a[3] * b[3] < .8 or gap > (a[4] + b[4]) / 2 + 1:
            continue
        t = -b[3], b[2]
        u = (a[0] - b[0]) * t[0] + (a[1] - b[1]) * t[1]
        lo, hi = min(-b[4] / 2, u - a[4] / 2), max(b[4] / 2, u + a[4] / 2)
        if b[5] == a[5] == KIND['apron'] and hi - lo < 11:
            m = (lo + hi) / 2
            kept[k] = (b[0] + t[0] * m, b[1] + t[1] * m, *b[2:4], hi - lo, *b[5:])
        break
    else:
        kept.append(a)

city['drives'] = []
missing = set(seen)
for x, z, nx, nz, wide, kind, i in sorted(kept):
    at = round(x * 10), round(z * 10)
    missing.discard(at)
    wide, kind = seen.get(at, (wide, kind))
    if wide:
        city['drives'].append([*at, round(nx * 100), round(nz * 100), round(wide * 10), kind, i])
if missing:
    raise SystemExit(f'No such driveway: {sorted(missing)}')
if json.dumps(city['drives']) != before:
    text = json.dumps(city, separators=(',', ':')).encode()
    (DATA / 'city.dat').write_bytes(gzip.compress(text, 9, mtime=0))
print('driveways', len(city['drives']), {k: sum(d[5] == v for d in city['drives']) for k, v in KIND.items()})
