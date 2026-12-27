"""Streets that the open map gives no width or lane count, measured from the
NAIP aerials: write the width into city.dat, then move their curbs in kerb.webp.

    python3 pipeline/2h_widths.py

Run it after 2f_ground.py. It changes nothing on a second run."""
import gzip, json
from pathlib import Path

import numpy as np
import shapely
from PIL import Image
from shapely.geometry import LineString
from shapely.ops import unary_union

DATA = Path(__file__).resolve().parent.parent / 'public/data'
WIDTH = {'Town View Drive': 14.0}      # curb to curb, meters, October 2025 and April 2023
HALF = 1024
FULL = 3                                # kerb.webp holds distances up to this many meters

city = json.loads(gzip.open(DATA / 'city.dat').read())
path = lambda r: LineString(np.array(r[0]).reshape(-1, 2) / 10)
changed = [r for r in city['roads'] if r[3] in WIDTH and r[1] != round(WIDTH[r[3]] * 10)]
if changed:
    for r in changed:
        r[1] = round(WIDTH[r[3]] * 10)
    text = json.dumps(city, separators=(',', ':')).encode()
    (DATA / 'city.dat').write_bytes(gzip.compress(text, 9, mtime=0))
print('widths changed', len(changed))

# As in 2f_ground.py: the street's outline with rounded inside corners
wide = unary_union([path(r) for r in city['roads'] if r[3] in WIDTH])
near = wide.buffer(40)
street = unary_union([path(r).buffer(r[1] / 20, quad_segs=16) for r in city['roads']
                      if r[2] <= 4 and not r[4] and path(r).intersects(near)])
street = street.buffer(4.5, quad_segs=16).buffer(-4.5, quad_segs=16)

curb = np.array(Image.open(DATA / 'kerb.webp').convert('L'))
reach = max(WIDTH.values()) / 2 + 8
x0, z0, x1, z1 = wide.buffer(reach).bounds
cols = np.arange(max(0, int((x0 + HALF) * 2)), min(4096, int((x1 + HALF) * 2) + 1))
rows = np.arange(max(0, int((z0 + HALF) * 2)), min(4096, int((z1 + HALF) * 2) + 1))
x, z = np.meshgrid((cols + .5) / 2 - HALF, (rows + .5) / 2 - HALF)
points = shapely.points(x, z)
shapely.prepare(wide)
close = shapely.dwithin(points, wide, reach)
shapely.prepare(street)
d = shapely.distance(points[close], street.boundary)
d = np.where(shapely.contains(street, points[close]), d, -d)
new = np.rint(np.clip(np.clip(d, -FULL, FULL) * 127 / FULL + 128, 0, 255))
new[new < 4], new[new > 251] = 0, 255

part = curb[np.ix_(rows, cols)]
before = part.copy()
part[close] = np.maximum(part[close], new.astype('u1'))      # only ever widens the street
print('texels changed', int((part != before).sum()))
if (part != before).any():
    curb[np.ix_(rows, cols)] = part
    Image.fromarray(curb).save(DATA / 'kerb.webp', lossless=True, quality=80, method=5)
