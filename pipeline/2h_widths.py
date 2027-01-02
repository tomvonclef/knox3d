"""Pavement that the open map leaves out, measured from the NAIP aerials: streets
without a width, and the turn and merge lanes beside a road.
Writes both into city.dat, moves the curbs in kerb.webp and paints the added
pavement on the printed map, mini.webp.

    python3 pipeline/2h_widths.py

Run it after 2f_ground.py. It changes nothing on a second run."""
import gzip, json, math
from pathlib import Path

import numpy as np
import shapely
from PIL import Image
from shapely.geometry import LineString
from shapely.ops import unary_union

DATA = Path(__file__).resolve().parent.parent / 'public/data'
# Town View from the aerials. TDOT 470C927001 gives Carmichael 16 feet
# of pavement along both mapped ways. Shoulders are separate features.
WIDTH = {'Town View Drive': 14.0, 'Carmichael Street': 16 * .3048}
# Lanes beside the mapped roadway, October 2025. Each road is found by its name
# and its first point in tenths of a meter. Side is -1 for the left. Then the width of the lane
# by meters along the road, and the line that parts it from the road by stretch.
DOTTED, SOLID, DASHED = 1, 2, 3
BAYS = [
    # turn lanes
    (('Henley Street', -1632, -648), -1, [(20, 0), (52, 3.5), (215, 3.5)], [(52, 215, SOLID)]),
    (('Neyland Drive', -313, 6117), -1, [(262, 0), (290, 3.9), (365, 3.9)], [(290, 365, SOLID)]),
    (('Cumberland Avenue', -690, 2023), -1, [(128, 0), (146, 3.6), (190, 3.6)], [(146, 190, SOLID)]),
    # merge and exit lanes, the first two on I-40
    (('', -10540, -3823), 1, [(0, 3.6), (165, 3.6)], [(0, 165, DOTTED)]),
    (('', -6483, -7394), 1, [(100, 3.6), (200, 3.6), (255, 0)], [(128, 235, DOTTED)]),
    (('James White Parkway', 5529, -2739), 1, [(112, 3.6), (125, 3.6), (237, 0)], [(117, 237, DOTTED)]),
    (('Neyland Drive', 3691, -5440), 1, [(80, 0), (130, 3), (215, 3.6), (245, 3.6)],
        [(95, 215, DOTTED), (215, 245, SOLID)]),
    (('Neyland Drive', 4460, -4059), 1, [(0, 2.4), (80, 0)], [(0, 75, DOTTED)]),
    (('Neyland Drive', 3953, 3436), 1, [(92, 3.6), (213, 3.6)], [(92, 170, DOTTED), (170, 213, DASHED)]),
    (('Neyland Drive', 2799, 3999), 1, [(10, 0), (30, 3), (95, 3)], [(20, 88, DOTTED)]),
]
# Lines between two mapped lanes that are not the usual dashes: counted from the
# left, then the stretch and the style. The first two are I-40 over the Old City
LINES = [
    (('', -3840, -8154), 3, 0, 340, DOTTED), (('', -3840, -8154), 3, 340, 9999, SOLID),
    (('', -528, -10540), 3, 0, 395, DOTTED), (('', -528, -10540), 3, 395, 9999, SOLID),
    (('James White Parkway', 7918, -874), 2, 0, 9999, DOTTED),
]
HALF = 1024
FULL = 3                                # kerb.webp holds distances up to this many meters

city = json.loads(gzip.open(DATA / 'city.dat').read())
path = lambda r: LineString(np.array(r[0]).reshape(-1, 2) / 10)
def road(start):
    found = [i for i, r in enumerate(city['roads']) if r[5] and (r[3], *r[0][:2]) == start and r[2] < 3]
    assert len(found) == 1, (start, found)
    return found[0]
bays = [[road(at), side, [round(v * 10) for q in shape for v in q], [v for q in lines for v in q]] for at, side, shape, lines in BAYS]
lines = [[road(at), *rest] for at, *rest in LINES]
changed = [r for r in city['roads'] if r[3] in WIDTH and r[1] != round(WIDTH[r[3]] * 10)]
if changed or city.get('bays') != bays or city.get('lines') != lines:
    city['bays'], city['lines'] = bays, lines
    for r in changed:
        r[1] = round(WIDTH[r[3]] * 10)
    text = json.dumps(city, separators=(',', ':')).encode()
    (DATA / 'city.dat').write_bytes(gzip.compress(text, 9, mtime=0))
print('widths changed', len(changed), 'bays', len(bays))

def lane(index, side, shape):
    """The outline of a bay, a little way into the road it lies beside."""
    line, half = path(city['roads'][index]), city['roads'][index][1] / 20
    w = np.array(shape).reshape(-1, 2) / 10
    s = np.arange(w[0, 0], min(w[-1, 0], line.length) + 1e-6, 2)
    p, q = (np.array([line.interpolate(max(0, min(line.length, v + e))).coords[0] for v in s]) for e in (-.5, .5))
    d = (q - p) / np.linalg.norm(q - p, axis=1)[:, None]
    n = np.stack([-d[:, 1], d[:, 0]], 1) * side
    m = (p + q) / 2
    return shapely.Polygon(np.concatenate([m + n * (half - 1), (m + n * (half + np.interp(s, *w.T))[:, None])[::-1]])).buffer(0)
extra = [lane(*b[:3]) for b in bays]

# Both sides of the Marion approach flare out around the turn lane.
# Share the aerial curb stations with the parking and fixture checks.
marion = json.loads((DATA.parents[1] / 'src/marionCurbs.json').read_text())
approach = shapely.Polygon([(w, z) for z, w, e in marion] + [(e, z) for z, w, e in reversed(marion)])
extra.append(approach)

# The paved shoulder beside Council Place follows the bend on its own
# alignment. Stop at the end of the surveyed section near the plant gate.
council = shapely.Polygon(json.loads((DATA.parents[1] / 'src/councilPavement.json').read_text()))

# Cooper Street at Broadway. The turn lanes widen on all four corners.
cooper = shapely.Polygon(json.loads((DATA.parents[1] / 'src/cooperPavement.json').read_text()))
# North of I-40 the mapped centerline passes through the east sidewalk.
# Pair the two curbs and keep a short overlap at each end of the old road
# so its signed distance field stays continuous where the alignments meet.
stations = np.array(json.loads((DATA.parents[1] / 'src/cooperNorth.json').read_text()))
west, east = stations[:, :2], stations[:, 2:]
cooper_north = shapely.Polygon(np.concatenate([west, east[::-1]]))
corridor = shapely.Polygon(np.concatenate([(2 * west - east)[1:-1], (2 * east - west)[-2:0:-1]]))
# The striped median taper and river-side shoulder east of Henley.
neyland = shapely.Polygon(json.loads((DATA.parents[1] / 'src/neylandPavement.json').read_text()))
# The Muroran service road has two lanes and flares into World's Fair Park Drive.
muroran = shapely.Polygon(json.loads((DATA.parents[1] / 'src/muroranPavement.json').read_text()))
# West Hill at the north abutment. Leave the refuge clear of pavement.
hill, refuge = json.loads((DATA.parents[1] / 'src/hillApproach.json').read_text())
north = shapely.Polygon(hill, [refuge])
# Hall of Fame Drive. The two merging turns flare around a grassy island.
slip, grass = json.loads((DATA.parents[1] / 'src/hallSlip.json').read_text())
hall, island = shapely.Polygon(slip), shapely.Polygon(grass)
# Florida Street ends in a painted turning circle beside Yardley Flats.
florida = shapely.Polygon(json.loads((DATA.parents[1] / 'src/floridaPavement.json').read_text()))
# Dale at Western. The freeway ramp flares into the junction and the
# south curb cuts back at the tip of the triangular refuge.
dale_ramp, dale_mouth, dale_island = [shapely.Polygon(r) for r in json.loads((DATA.parents[1] / 'src/dalePavement.json').read_text())]
# Circle Park Drive flares at Volunteer. Remove both planted medians
# after rounding the junction so the rounded corners cannot fill them.
circle, *beds = json.loads((DATA.parents[1] / 'src/circlePark.json').read_text())
circle_park = shapely.Polygon(circle)
medians = unary_union([shapely.Polygon(r) for r in beds])
# West Summit Hill Drive. The rounding below fills any gap of less than 9 m
# between two roadways, and the mapped widths reach into the median too, so
# cut out the seven measured islands. Within the measured stretch the outer
# curbs replace the mapped ones, which stand up to 5 m too far out.
hill = json.loads((DATA.parents[1] / 'src/summitMedian.json').read_text())
islands = unary_union([shapely.Polygon([r[:2] for r in rows] + [r[2:4] for r in rows[::-1]]).buffer(0) for rows in hill])
medians = medians.union(islands)
hill_lanes, hill_strip, hill_verge = [], [], []
sides = [[[(np.array(r[k * 2:k * 2 + 2]), np.array(r[4 + k * 2:6 + k * 2])) for r in rows if r[4 + k * 2] is not None]
          for k in (0, 1)] for rows in hill]
def onward(pairs, at, length, out=0):
    """One more pair past an end, straight on, its outer curb `out` farther away."""
    (a, b), (_, q) = pairs[at], pairs[-4 if at else 3]
    along = (b - q) / np.linalg.norm(b - q) * length
    return a + along, b + along + (b - a) / np.linalg.norm(b - a) * out
for k in (0, 1):
    runs = [sides[0][k]]
    for n in range(1, 7):
        # no street joins on this side of the opening, so the curb runs on
        if n in (3, 4) or k == 0 and n in (1, 6):
            runs[-1] = runs[-1] + sides[n][k]
        else:
            runs.append(sides[n][k])
    for n, pairs in enumerate(runs):
        beyond = lambda p, q: q + (q - p) * 8 / np.linalg.norm(q - p)
        # one half of the street, and the same with 8 m of ground beyond its curb
        for (a, b), (c, d) in zip(pairs, pairs[1:]):
            hill_lanes.append(shapely.Polygon([a, b, d, c]).buffer(.01))
            hill_strip.append(shapely.Polygon([a, beyond(a, b), beyond(c, d), c]).buffer(.01))
            if np.linalg.norm(a - c) > 4 and any(np.allclose(a, s[k][-1][0]) for s in sides):
                hill_verge.append(shapely.Polygon([b, beyond(a, b), beyond(c, d), d]))
        # Toward a corner the curb runs on for 10 m, and the rounding below makes
        # the turn. The first ones start beside the wider mapped curb.
        for at, out in ((0, 0 if n else 2), (-1, 0)):
            (a, b), (c, d) = pairs[at], onward(pairs, at, 10, out)
            hill_strip.append(shapely.Polygon([b, beyond(a, b), beyond(c, d), d]).buffer(.01))
hill_lanes, hill_strip, hill_verge = (unary_union(a) for a in (hill_lanes, hill_strip, hill_verge))
on_hill = lambda r: r[3].endswith('Summit Hill Drive') and r[2] == 2 and r[5]
# Restore the mapped centerline through the trees. A narrower road
# needs to replace the previous width on both sides of the line.
carmichael = unary_union([path(r) for r in city['roads'] if r[3] == 'Carmichael Street'])
previous = carmichael.buffer(8.5 / 2)
verge = previous.buffer(FULL)
# Locust from Church toward Clinch. The mapped width leaves out
# the second lane and the hatched space at the west curb.
stations = np.array(json.loads((DATA.parents[1] / 'src/locustApproach.json').read_text()))
axis = [1.6, 52.6] + stations[:, :1] * [-.399, -.917]
locust = shapely.Polygon(np.concatenate([axis + stations[:, 1:2] * [.917, -.399],
                                        (axis + stations[:, 2:3] * [.917, -.399])[::-1]]))
# Melrose Avenue. The crossing spans the gap in the diagonal parking
# and the paved apron opposite the row.
melrose = shapely.Polygon(json.loads((DATA.parents[1] / 'src/melroseApron.json').read_text()))
# Middle Drive by the Ayres Hall stairs. The nominal widths run
# over the north walk and the divider between the two one-way lanes.
middle = json.loads((DATA.parents[1] / 'src/middleCurbs.json').read_text())
middle_walk, splitter = [shapely.Polygon(r) for r in middle]
walks = middle_walk.union(splitter)
# James White Parkway at the Coliseum. The two mapped axes omit the
# central barrier and the hatched shoulder. Widen only between the spans.
bend = np.array(json.loads((DATA.parents[1] / 'src/parkwayBend.json').read_text()))[:, :2]
dx, dz = np.gradient(bend, axis=0).T
normal = np.column_stack([dz, -dx]) / np.hypot(dx, dz)[:, None]
ease = np.minimum(1, np.minimum(np.arange(len(bend)), np.arange(len(bend))[::-1]) / 2)[:, None]
parkway = shapely.Polygon(np.concatenate([bend - normal * (9.6 + 2.5 * ease),
                                           (bend + normal * (6.5 + 6.8 * ease))[::-1]]))
fork = json.loads((DATA.parents[1] / 'src/forkPavement.json').read_text())
ramp = shapely.Polygon(fork['ramp'])
divider = shapely.Polygon(fork['verge'])
callaway = shapely.Polygon(json.loads((DATA.parents[1] / 'src/callawayApron.json').read_text()))
interstate = shapely.Polygon(json.loads((DATA.parents[1] / 'src/interstateApron.json').read_text()))
# Volunteer Landing. The service lane opens into a wider two-way
# mouth at Walnut, around the planted edge beside the footbridge.
walnut = shapely.Polygon(json.loads((DATA.parents[1] / 'src/walnutMouth.json').read_text()))
aprons = unary_union([hill_strip, walnut, interstate, callaway, ramp, divider, parkway, walks, melrose, locust, circle_park, medians, dale_island, dale_ramp, dale_mouth, florida, hall, council, cooper, neyland, muroran, north])

# Highland at 14th. Replace both mapped edges, including the sidewalk
# inside the old road at the narrow crossing. The profiles end at full
# width and meet at tighter radii than the generic 4.5 m junction.
profiles = json.loads((DATA.parents[1] / 'src/highlandCurbs.json').read_text())
highland, original, strips = [], [], []
for name, rows in profiles.items():
    r, = [r for r in city['roads'] if r[3] == name and r[0][-2] in (-10540, -8035)]
    line = path(r)
    axis = np.array([line.interpolate(s).coords[0] for s, _, _ in rows])
    dx, dz = axis[-1] - axis[0]
    normal = np.array([-dz, dx]) / math.hypot(dx, dz)
    left, right = (axis + normal * np.array(rows)[:, i:i+1] for i in (1, 2))
    highland.append(shapely.Polygon(np.concatenate([left, right[::-1]])))
    strips.append(LineString(axis).buffer(8, cap_style='flat'))
    original.append(LineString(axis).buffer(r[1] / 20, cap_style='flat'))
highland = unary_union(highland).buffer(1.35).buffer(-1.35)
old_highland = unary_union(original)
junction = old_highland.buffer(FULL + .5)

# As in 2f_ground.py: the street's outline with rounded inside corners
streets = unary_union([path(r) for r in city['roads'] if r[3] in WIDTH and r[3] != 'Carmichael Street'])
wide = unary_union([streets, *extra])
region = wide.union(aprons).union(corridor).union(verge).union(junction)
extra.extend([parkway, locust, circle_park, dale_ramp, dale_mouth, florida, hall, council, cooper, neyland, muroran, north])
near = region.buffer(40)
def roadway(r):
    shape = path(r).buffer(WIDTH.get(r[3], r[1] / 10) / 2, quad_segs=16)
    return shape.difference(hill_strip) if on_hill(r) else shape.difference(hill_verge)
extra.append(hill_lanes)
street = unary_union([roadway(r) for r in city['roads']
                      if r[2] <= 4 and not r[4] and path(r).intersects(near)] + extra)
street = street.buffer(4.5, quad_segs=16).buffer(-4.5, quad_segs=16).difference(shapely.Polygon(refuge)).difference(island)
street = street.difference(corridor).union(cooper_north).difference(medians).difference(dale_island)

# Preserve the narrow cut between the cars. The junction rounding
# above would widen the cut into the adjoining stalls.
street = street.union(melrose).union(walnut)
extra.extend([melrose, walnut])
# The 4.5 m rounding also joins two separate interstate ramps.
# Cut the narrow grass strip back out and retain the wider fork.
street = street.difference(divider).union(ramp)
extra.append(ramp)
street = street.union(interstate).union(callaway)
extra.extend([callaway, interstate])

middle_patch = street.intersection(walks)
street = street.difference(walks)

street = street.difference(unary_union(strips).buffer(-.1)).union(highland)

curb = np.array(Image.open(DATA / 'kerb.webp').convert('L'))
reach = max(WIDTH.values()) / 2 + 8
x0, z0, x1, z1 = region.buffer(reach).bounds
cols = np.arange(max(0, int((x0 + HALF) * 2)), min(4096, int((x1 + HALF) * 2) + 1))
rows = np.arange(max(0, int((z0 + HALF) * 2)), min(4096, int((z1 + HALF) * 2) + 1))
x, z = (cols + .5) / 2 - HALF, (rows + .5) / 2 - HALF
# The approaches now span nearly the entire map. Limit each distance
# query to a padded rectangle around one connected piece of road.
close = np.zeros((len(z), len(x)), dtype=bool)
for shape, pad in [(wide, reach), (aprons, FULL + 1.5), (corridor, 0), (verge, 0), (junction, 0)]:
    for piece in shapely.get_parts(shape):
        left, top, right, bottom = piece.bounds
        i = slice(x.searchsorted(left - pad), x.searchsorted(right + pad, side='right'))
        j = slice(z.searchsorted(top - pad), z.searchsorted(bottom + pad, side='right'))
        u, v = np.meshgrid(x[i], z[j])
        if pad:
            close[j, i] |= shapely.dwithin(shapely.points(u, v), piece, pad)
        else:
            close[j, i] |= shapely.contains_xy(piece, u, v)
j, i = np.nonzero(close)
points = shapely.points(x[i], z[j])
shapely.prepare(street)
d = shapely.distance(points, street.boundary)
d = np.where(shapely.contains(street, points), d, -d)
new = np.rint(np.clip(np.clip(d, -FULL, FULL) * 127 / FULL + 128, 0, 255))
new[new < 4], new[new > 251] = 0, 255

part = curb[np.ix_(rows, cols)]
before = part.copy()
# Replace the old asphalt across the island and its curb. Elsewhere
# retain the wider of the existing and measured road outlines.
rim = shapely.dwithin(points, island, FULL) | shapely.contains(corridor, points)
rim |= shapely.contains(verge, points) | shapely.contains(junction, points)
rim |= shapely.dwithin(points, medians, FULL) | shapely.dwithin(points, dale_island, FULL)
rim |= shapely.dwithin(points, hill_lanes, FULL)
rim |= shapely.dwithin(points, walks, FULL) | shapely.dwithin(points, divider, FULL)
# Beside the Summit Hill strip curbs only move in. That also keeps the narrow
# median on Walnut, which the rounding would fill.
beside = shapely.dwithin(points, hill_strip, FULL + 1.5)
part[close] = np.where(rim, new, np.where(beside, np.minimum(part[close], new), np.maximum(part[close], new))).astype('u1')
print('texels changed', int((part != before).sum()))
if (part != before).any():
    curb[np.ix_(rows, cols)] = part
    Image.fromarray(curb).save(DATA / 'kerb.webp', lossless=True, quality=80, method=5)

# The printed map, 2 m to the pixel, in the paper color 2b_land.py gives a road
ROAD = np.array([255, 252, 243.])
added = unary_union([path(r).buffer(WIDTH[r[3]] / 2, cap_style='flat') for r in city['roads'] if r[3] in WIDTH] + extra)
shapely.prepare(added)
fine = (np.arange(4096) + .5) / 2 - HALF
# The south bed on Volunteer continues past the last added lane.
a, b, c, d = (int((v + HALF) // 2) for v in shapely.total_bounds([added, medians, previous]))
a, b, c, d = max(a, 0), max(b, 0), min(c, 1023), min(d, 1023)
gx, gz = np.meshgrid(fine[a * 4:c * 4 + 4], fine[b * 4:d * 4 + 4])
cover = shapely.contains_xy(added, gx, gz).reshape(d - b + 1, 4, c - a + 1, 4).mean((1, 3))
paper = np.array(Image.open(DATA / 'mini.webp').convert('RGB'))
part = paper[b:d + 1, a:c + 1].astype(float)
island_pixels = shapely.contains_xy(island, gx[1::4, 1::4], gz[1::4, 1::4])
island_pixels |= shapely.contains_xy(medians, gx[1::4, 1::4] + .25, gz[1::4, 1::4] + .25)
stale = (cover > .99) & (np.abs(part - ROAD).max(-1) > 30) & ~island_pixels
print('map pixels to repaint', int(stale.sum()))
fresh = stale.sum() > .1 * (cover > .99).sum()
if fresh:
    part += (ROAD - part) * cover[..., None]
else:
    # A baked map may already have the other widenings.
    stale &= shapely.contains_xy(approach.union(aprons), gx[1::4, 1::4], gz[1::4, 1::4])
    part[stale] = ROAD
# Repaint the old and new footprint of Cooper in 2b_land.py's street
# and sidewalk colors. Stop at the interstate on the printed map.
old = next(path(r).buffer(r[1] / 20) for r in city['roads'] if r[3] == 'Cooper Street' and r[0][:2] == [-3724, -8298])
px, pz = gx[1::4, 1::4] + .25, gz[1::4, 1::4] + .25
patch = shapely.contains_xy(corridor.intersection(old.union(cooper_north)), px, pz) & (pz < -856)
part[patch] = np.where(shapely.contains_xy(cooper_north, px[patch], pz[patch])[:, None], ROAD, [232, 223, 200])
# Repaint the old residential width, including the two intersections.
bank = shapely.contains_xy(previous, px, pz)
part[bank] = np.where(shapely.contains_xy(street, px[bank], pz[bank])[:, None], ROAD, [150, 170, 116])
patch |= bank
split = shapely.contains_xy(divider.difference(ramp), px, pz)
part[split] = [150, 170, 116]
patch |= split
# Use the same two colors as the Cooper Street patch.
corners = shapely.contains_xy(old_highland.buffer(4.5).buffer(-4.5).union(highland), px, pz)
part[corners] = np.where(shapely.contains_xy(highland, px[corners], pz[corners])[:, None], ROAD, [232, 223, 200])
patch |= corners
# The crossing lands on a concrete walk at the nose of the divider.
landing = shapely.contains_xy(middle_patch, px, pz)
part[landing] = [232, 223, 200]
patch |= landing
# The triangular island between Dale and its slip lane is paved.
refuge_pixels = shapely.contains_xy(dale_island, px, pz)
part[refuge_pixels] = [232, 223, 200]
patch |= refuge_pixels
# Use the grass color from 2b_land.py at the island, including pixels
# formerly painted as pavement by the mapped turn lanes.
if fresh or stale.any() or np.any(part[island_pixels] != [176, 190, 140]) or np.any(part[patch] != paper[b:d + 1, a:c + 1][patch]):
    part[island_pixels] = [176, 190, 140]
    paper[b:d + 1, a:c + 1] = np.rint(part).astype('u1')
    Image.fromarray(paper).save(DATA / 'mini.webp', lossless=True, quality=80, method=5)
