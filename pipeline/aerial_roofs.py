"""Roofs that the October 2025 aerial and the 2016 survey show to be wrong.

`aerial_roofs.json` holds one row per building part: its number, seed, the
eave and rise it had, and the pieces that replace it. The first piece keeps
the part's number. The others go to the end of the list, so that no other
building is renumbered. Heights and outlines are in decimeters, as in
`city.dat`. A piece takes from the old part whatever it leaves out. A row
marked `gone` is a building that no longer stands: its number stays, with an
empty outline that nothing draws or lists.
"""
import gzip
import json
import math
from pathlib import Path

import numpy as np
from shapely import LineString, Point, Polygon, box, contains_xy, distance, points
from shapely.ops import unary_union

from landmark_sections import ground_at

ROWS = json.loads(Path(__file__).with_name('aerial_roofs.json').read_text())
HIP, SKIRT = 3, 4
# src/hiltonPlan.js adds the hotel's return wing when the map loads. This holds
# its number, 1294, ahead of the pieces added here.
HILTON_WING = [[[]], 0, 0, [1, '#a75b41'], 435, [205, 209, 208], 0]
# Aisles of the parking lot that the L-shaped block on West Vine Avenue replaced:
# the first and last points of each, in decimeters.
OLD_AISLES = [(-1675, -4698, -1528, -4133), (-2037, -4529, -1802, -4013)]


def polygon(rings):
    outer, *holes = [np.reshape(r, (-1, 2)) / 10 for r in rings]
    return Polygon(outer, holes)


def slope(part, x, z):
    """How far up its rise the roof is at x, z: 0 at the eaves, 1 at the ridge.

    This repeats what src/city.js draws. Gables and hips span the outline's
    whole rectangle, and a skirt follows the outline.
    """
    form = part[7]
    if form[0] == SKIRT:
        edge = polygon(part[0]).exterior
        return np.minimum(distance(edge, points(x, z)) / (form[2] / 10), 1)
    a = math.radians(form[1])
    c, s = math.cos(a), math.sin(a)
    p = np.reshape(part[0][0], (-1, 2)) / 10
    u, w = p @ (c, s), p @ (-s, c)
    hu, hw = np.ptp(u) / 2, np.ptp(w) / 2
    du = abs(x*c + z*s - (u.min()+u.max())/2)
    dw = abs(z*c - x*s - (w.min()+w.max())/2)
    if form[0] == HIP:
        return np.clip(np.minimum(1 - dw/hw, (hu-du)/max(min(hu, hw*.95), .1)), 0, 1)
    return np.clip(1 - dw/hw, 0, 1)


def height(part, x, z):
    if len(part) > 8 and part[8]:
        _, a, b, c = part[8][0]
        return a + b*x + c*z
    top, rise = part[2]/10, part[6]/10
    return top + rise*slope(part, x, z) if rise else np.full(np.shape(x), top)


def piece(old, new):
    rise = new['rise']
    roof = new.get('roof', old[5])
    part = [new.get('ring', old[0]), new.get('base', old[1]), new['top'],
            new.get('style', old[3]), new.get('seed', old[4]), roof, rise]
    if rise:
        part.append([*new['form'], *roof])
    if 'plane' in new:
        part += [None, [[[part[0]], *new['plane']]]]
    return part


def cells(shapes):
    x0, z0, x1, z1 = np.array([s.bounds for s in shapes]).T
    i0, j0 = (int(max((v.min()+1024)//2 - 1, 0)) for v in (x0, z0))
    i1, j1 = (int(min((v.max()+1024)//2 + 2, 1024)) for v in (x1, z1))
    area = np.s_[j0:j1, i0:i1]
    Z, X = (np.mgrid[area] + .5)*2 - 1024
    return area, X, Z


def replace_parts(parts, surface, ground, chosen):
    """Apply `chosen` rows. Returns the pieces that go to the end of the list."""
    rows = [(row, parts[row['part']]) for row in chosen]
    for row, old in rows:
        if old[4] != row['seed'] or [old[2], old[6]] != row['was']:
            raise ValueError(f"Part {row['part']} is not the one measured from the aerial")
    changed = {row['part'] for row in chosen}
    others = [(polygon(p[0]).buffer(0), p) for i, p in enumerate(parts) if i not in changed]
    late, stamps = [], []
    for row, old in rows:
        new = [piece(old, p) for p in row['pieces']]
        parts[row['part']] = new[0] if new else [[[]], old[1], old[1], *old[3:6], 0]
        late += new[1:]
        before, plans = polygon(old[0]).buffer(0), [polygon(p[0]).buffer(0) for p in new]
        area, X, Z = cells([before, *plans])
        grid = surface[area]
        # Cells of the old roof, and those beside it that took its height
        # because its edge crosses them. Leave whatever else stands there.
        inside = contains_xy(before, X, Z)
        fringe = contains_xy(before.buffer(1.5), X, Z) & ~inside
        low, high = old[2]/10 - .15, (old[2] + old[6])/10 + .15
        clear = inside | fringe & (grid > low) & (grid < high)
        for shape, part in others:
            if shape.intersects(before.buffer(1.5)):
                over = contains_xy(shape, X, Z)
                if part[2] > old[2] - 5:
                    clear &= ~over
        grid[clear] = ground_at(ground, X[clear], Z[clear])
        stamps += [(area, contains_xy(shape, X, Z) & (clear | ~inside), part) for shape, part in zip(plans, new)]
    # Stamp only once every old roof is gone, or clearing a neighbor's would
    # take a new roof that now covers its ground.
    for area, k, part in stamps:
        grid, (Z, X) = surface[area], (np.mgrid[area] + .5)*2 - 1024
        grid[k] = np.maximum(grid[k], height(part, X[k], Z[k]))
    return late


def correct_aerial_roofs(parts, surface, ground):
    late = replace_parts(parts, surface, ground, ROWS)
    if len(parts) != 1294:
        raise ValueError('The Hilton return wing must keep number 1294')
    parts += [HILTON_WING, *late]


def drop_old_aisles(city):
    """Take out the lanes that new buildings cover, and the curb cuts they left.

    `bays`, `lines` and `drives` hold road numbers, so they are renumbered to match.
    """
    roads = city['roads']
    gone = []
    for ends in OLD_AISLES:
        found = [i for i, r in enumerate(roads) if r[2] == 5 and (*r[0][:2], *r[0][-2:]) == ends]
        if len(found) != 1:
            raise ValueError(f'Expected one lane at {ends}, found {len(found)}')
        gone += found
    lanes = [LineString(np.reshape(roads[i][0], (-1, 2))) for i in gone]
    kept = [i for i in range(len(roads)) if i not in gone]
    number = {old: new for new, old in enumerate(kept)}
    city['roads'] = [roads[i] for i in kept]
    for name in ('bays', 'lines'):
        if name in city:
            city[name] = [[number[i], *rest] for i, *rest in city[name]]
    if 'drives' in city:
        city['drives'] = [[*d, number[i]] for *d, i in city['drives']
                          if min(Point(d[:2]).distance(lane) for lane in lanes) > 5]


def coliseum_decks(surface):
    """Set the tops of the Coliseum's ramps, footbridges and raised walk.

    The plans are those of src/coliseumRamps.js, which draws them.
    """
    def oval(x, z, half, yaw, r):
        a = math.radians(yaw)
        u, v = half*math.cos(a), half*math.sin(a)
        return LineString([(x-u, z+v), (x+u, z-v)]).buffer(r)

    def deck(line, half):
        return LineString(line).buffer(half, cap_style=2)
    shapes = [(oval(*plan, r1) - oval(*plan, r0), top) for *plan, r0, r1, top in (
        (798.62, -427.17, 1.4, 115, 3.3, 7.4, 34.6),
        (821.2, -431.38, 1.4, 116.5, 3.3, 7.4, 37.5),
        (867.75, -352.6, 1.7, 119.8, 3.5, 7.8, 31.4))]
    shapes += [
        (deck([(804.8, -438.4), (859.5, -343.5)], 2.4), 32.8),
        (deck([(903.7, -261.4), (960.7, -165)], 2.4), 39.7),
        (deck([(892.2, -280.7), (904, -260.9)], 2.6), 29.77),
        (deck([(960.7, -165), (963.1, -161)], 2.4), 36.14)]
    walk = [(847.2, -253.4), (898.6, -283.5), (903.8, -287.9), (907.1, -293.8), (908.3, -300.5),
            (907.1, -307.2), (905.6, -310.2), (872.3, -367)]
    shapes.append((deck(walk, 2.25), 27.77))
    for shape, top in shapes:
        area, X, Z = cells([shape])
        k = contains_xy(shape, X, Z)
        surface[area][k] = np.maximum(surface[area][k], top)


def aerial_walk(cost, before, parts, chosen=ROWS):
    """Close walking cells under new outlines and open those now clear.

    A cell is shut when more than 42% of it is built on, as in 2_city.py.
    Only cells that cross that line change. An opened one costs 13, like
    any ground off a path.
    """
    offsets = (np.arange(4) + .5) - 2
    for row in chosen:
        plans = [polygon(p[0]).buffer(0) for p in (before[row['part']], parts[row['part']]) if p[0][0]]
        x0, z0, x1, z1 = unary_union(plans).buffer(4).bounds
        i0, j0 = (max(int((v + 1024)//4), 0) for v in (x0, z0))
        i1, j1 = (min(int((v + 1024)//4) + 1, 512) for v in (x1, z1))
        Z, X = (np.mgrid[j0:j1, i0:i1] + .5)*4 - 1024
        area = box(x0 - 4, z0 - 4, x1 + 4, z1 + 4)

        def built(rows):
            near = unary_union([q for p in rows if p[0][0] and (q := polygon(p[0]).buffer(0)).intersects(area)])
            return np.mean([contains_xy(near, X + a, Z + b) for a in offsets for b in offsets], axis=0) > .42
        was, now = built(before), built(parts)
        shut = cost[j0:j1, i0:i1]
        shut[now & ~was] = 0
        shut[was & ~now & (shut == 0)] = 13


def update_data(source, out, only=None):
    """Rebuild city.dat, surf.dat and nav.dat from the preceding city.

    With --only, apply just those rows to files that have every other row.
    """
    def read(name):
        return gzip.decompress((source / name).read_bytes())
    city = json.loads(read('city.dat'))
    surface = np.frombuffer(read('surf.dat'), '<i2').reshape(1024, 1024).cumsum(axis=1)/100 - 20
    ground = np.frombuffer(read('ground.dat'), '<i2').reshape(513, 513).cumsum(axis=1)/100 - 20
    nav = read('nav.dat')
    cost = np.frombuffer(nav, 'u1', 512**2).reshape(512, 512).copy()
    before = list(city['parts'])
    if only:
        chosen = [row for row in ROWS if row['part'] in only]
        if len(chosen) != len(set(only)):
            raise ValueError(f'No row for every one of {only}')
        city['parts'] += replace_parts(city['parts'], surface, ground, chosen)
        aerial_walk(cost, before, city['parts'], chosen)
    else:
        correct_aerial_roofs(city['parts'], surface, ground)
        coliseum_decks(surface)
        aerial_walk(cost, before, city['parts'])
        drop_old_aisles(city)
    delta = np.diff(np.rint((surface+20)*100), axis=1, prepend=0)
    out.mkdir(parents=True, exist_ok=True)
    for name, data in [('city.dat', json.dumps(city, separators=(',', ':')).encode()),
                       ('surf.dat', delta.astype('<i2').tobytes()),
                       ('nav.dat', cost.tobytes() + nav[cost.nbytes:])]:
        (out / name).write_bytes(gzip.compress(data, compresslevel=9, mtime=0))


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=update_data.__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--only', type=int, nargs='+', metavar='PART')
    args = parser.parse_args()
    update_data(args.source, args.out, args.only)
