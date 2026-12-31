"""G10, North Gay Street and Convention Center surface and part corrections."""
import gzip
import json
import math
from pathlib import Path

import numpy as np
from shapely import Polygon, box, contains_xy, union_all

from landmark_sections import ground_at, outline, rectangle

SITES = json.loads((Path(__file__).resolve().parents[1] / 'src/roofTiers.json').read_text())


def local(site, x, z):
    x0, z0, yaw = site['frame']
    c, s = math.cos(yaw), math.sin(yaw)
    return (x-x0)*c-(z-z0)*s, (x-x0)*s+(z-z0)*c


def window(site, step):
    # Clip both north and south. The two end buildings cross the limits
    # of the terrain arrays but the geometry continues beyond them.
    x, z, _ = site['frame']
    n = 2048 // step
    j, i = int((z+1024)//step), int((x+1024)//step)
    r = 240 // step  # includes the southern drop-off beyond z=272
    area = np.s_[max(j-r, 0):min(j+r, n), max(i-r, 0):min(i+r, n)]
    Z, X = (np.mgrid[area]+.5)*step-1024
    return area, *local(site, X, Z)


def footprint(site, part):
    p = np.array(part[0][0]).reshape(-1, 2)/10
    return Polygon(np.column_stack(local(site, *p.T)))


def row(site, plan, floor, top, style, roof):
    return [outline(site, plan), round(10*floor), round(10*top), style, site['seed'], roof, 0]


def garage_plan(site):
    left, _, _, right = site['widths']
    turn, setback = site['turn']
    start, finish, narrow = site['waist']
    end = site['ramp'][-1][0]
    west, east, north, south, _ = site['tower']
    link = site['link']
    edge, a, b = site['notch']
    main = (box(left, 0, right, turn) | box(setback, turn, right, start)
            | box(narrow, start, edge, finish) | box(left, finish, right, end))
    main -= box(edge, a, right+1, b)
    tower = box(west, north, east, south) | box(link[0], south, link[1], 0)
    return main, tower


def clear_eaves(grid, ground, area, u, v, old, mask):
    # A surface cell used to take the maximum over its 2 m square.
    # Only undo the old roof levels and their one-cell fringe. Preserve
    # any higher deck or neighbouring roof in the same square.
    clear = np.zeros(grid.shape, bool)
    for plan, y in old:
        clear |= contains_xy(plan.buffer(1.5), u, v) & (abs(grid - y) < .08)
    j, i = np.nonzero(clear & mask)
    x = (i + area[1].start)*2 - 1023
    z = (j + area[0].start)*2 - 1023
    grid[j, i] = ground_at(ground, x, z)


def garage(parts, surface, ground):
    site = SITES['g10']
    body, tower = garage_plan(site)
    end = site['ramp'][-1][0]
    # Keep the original connecting walkway and arena south of G10.
    before = [(footprint(site, p), p[2]/10) for p in parts[8:11]]
    old = parts[8]
    remainder = footprint(site, old) & box(-500, end, 500, 700)
    parts.append([outline(site, remainder), *old[1:]])
    style, roof = [6, '#b9aa98'], [184, 179, 168]
    left, centre, joint, right = site['widths']
    stations, high, low = zip(*site['ramp'])
    parts[8] = row(site, body, old[1]/10, max(site['east']), style, roof)
    parts[9] = row(site, box(left, 0, joint, 82), min(low), max(high), style, roof)
    parts.append(row(site, box(left, 162, joint, end), min(low), max(high), style, roof))
    for w, e, n, s, y in site['heads']:
        parts.append(row(site, box(w, n, e, s), 20.6, y, style, [140, 138, 131]))
    parts[10] = row(site, tower, 6.8, site['tower'][4], style, [146, 143, 137])

    area, u, v = window(site, 2)
    grid = surface[area]
    inside = contains_xy(body, u, v)
    clear_eaves(grid, ground, area, u, v, before, ~inside)
    # The two parking aisles share a drainage valley. Along the eastern
    # row the deck stays level, separated from the ramp by an open slot.
    spine = np.interp(v, stations, low)
    bank = np.interp(v, stations, high)
    cross = np.where(u < centre, (centre-u)/(centre-left), (u-centre)/(joint-centre))
    deck = np.where(u < joint, spine+cross*(bank-spine), np.interp(u, [joint, right], site['east']))
    grid[inside] = deck[inside]
    grid[contains_xy(tower, u, v)] = site['tower'][4]
    # An open-sided footbridge. Only the canopy casts its full height
    # into the grid. The walk and rail lines are emitted by g10Walk.
    a, b, n, s, y, h = site['landing']
    stations, north, south = zip(*site['approach'], (a, y, y))
    k = contains_xy(box(stations[0], n, a, s), u, v)
    lo = np.interp(u[k], stations, north)
    hi = np.interp(u[k], stations, south)
    grid[k] = lo + (hi-lo)*(v[k]-n)/(s-n)
    k = contains_xy(box(a, n, b, s), u, v)
    grid[k] = np.interp(u[k], [a, b], [y, h])
    arc, e = site['canopy'], site['canopyEast']
    cover = Polygon([*arc, (e, arc[-1][1]), (e, arc[0][1])])
    grid[contains_xy(cover, u, v)] = site['canopyTop']


def bay_plan(site, key, line):
    a, b = line[0][0], line[-1][0]
    right, slope = site['east']
    if key == 'return':
        start = site['notch']['north']
        inner = site['notch']['left']
        left = site['returnWest']
        return Polygon([(inner, start), (right+slope*start, start), (right+slope*b, b),
                        (left, b), (left, a), (inner, a)])
    left = site['west']
    return Polygon([(left, a), (right+slope*a, a), (right+slope*b, b), (left, b)])


def north_gay(parts, surface, ground):
    site = SITES['northGay']
    area, u, v = window(site, 2)
    grid = surface[area]
    # Keep the adjoining buildings to the south. Clip the paper-thin
    # sliver of the old east eave projecting past the new party wall.
    stop = site['bays']['south'][-1][0]
    before = [(footprint(site, p), p[2]/10) for p in parts[969:971]]
    south = before[0][0] & box(-100, stop, 100, 100)
    south -= box(38.5, stop, 100, stop + .25)
    parts[969][0] = outline(site, south)
    lower = contains_xy(south, u, v)
    grid[lower & contains_xy(before[1][0].buffer(1.5), u, v) & (abs(grid-42.5) < .08)] = 37.4
    clear_eaves(grid, ground, area, u, v, before, ~lower & (v < stop + 8))
    # Insert adjoining bays from south to north so each new part touches
    # the existing group when tools/parts.js encounters it.
    for key, line in reversed(site['bays'].items()):
        plan = bay_plan(site, key, line)
        roof = [190, 187, 178] if key in ('north', 'return') else [79, 83, 84]
        p = row(site, plan, 26.2, max(y for _, y in line), [0, '#8c5845'], roof)
        if key == 'south':
            parts[970] = p
        else:
            parts.append(p)
        k = contains_xy(plan, u, v)
        grid[k] = np.interp(v[k], *zip(*line))
        if key == 'return':
            notch = site['notch']
            tail = k & (v < line[0][0])
            grid[tail] = notch['low'] + notch['pitch'] * (u[tail] - notch['left'])
    for w, e, end, top, _ in site['setbacks']:
        plan = box(w, stop, e, end)
        # One sits on part 969. The other has a recessed ground-level
        # enclosure and posts. Keep its outer face solid for collision.
        bottom = parts[969][2] if south.covers(plan.centroid) else parts[969][1]
        parts.append(row(site, plan, bottom/10, top, [0, '#8c5845'], [140, 144, 140]))
        grid[contains_xy(plan, u, v)] = top
    for x, z, w, d, top in site['plant']:
        grid[(abs(u-x) <= w/2) & (abs(v-z) <= d/2)] = top
    # Sample the two slopes of the broad ridge housing. Leave the
    # narrow copings out of the 2 m grid, as with the other parapets.
    housing = site['housing']
    w, e = housing['bounds']
    line = housing['profile']
    inside = (u >= w) & (u <= e) & (v >= line[0][0]) & (v <= line[-1][0])
    grid[inside] = np.interp(v[inside], *zip(*line))


def convention(parts, surface, ground):
    site = SITES['convention']
    area, u, v = window(site, 2)
    grid = surface[area]
    floor = site['base']
    # The original single extruded footprint reached the drop-off and
    # carried the north membrane height over both of the lower canopies.
    wing = Polygon(site['wing'])
    w, n, e, s = wing.bounds
    original = footprint(site, parts[203])
    podium = (original - box(-200, n, -50, 250)) | box(w, n-5, e, n)
    parts[203][0] = outline(site, podium)
    parts[203][2] = round(10*floor)
    # Replace the old south face and its one-cell raster margin.
    clear_eaves(grid, ground, area, u, v, [(original, 31.9)], ~contains_xy(podium, u, v))
    grid[contains_xy(podium, u, v) & (v > n-5) & (u < -50)] = floor
    parts.append(row(site, wing, 16.9, 29.3, [2, '#92624a'], [114, 119, 120]))
    k = contains_xy(wing, u, v)
    grid[k] = np.interp(v[k], [n, s], site['fall'])
    for x, right, start, end, top in site['porches']:
        plate = box(x, start, right, end)
        parts.append(row(site, plate, top-.36, top, [2, '#a8aba5'], [116, 119, 119]))
        grid[contains_xy(plate, u, v)] = top

    x, z, r, ledge, radius, cy = site['dome']
    corners = np.arange(8)*math.pi/4 + math.pi/8
    octagon = Polygon(np.column_stack((x + r*np.cos(corners), z + r*np.sin(corners))))
    grid[contains_xy(footprint(site, parts[206]).buffer(1.0), u, v)] = floor
    parts[206] = row(site, octagon, 21.8, cy+radius, [2, '#aea28f'], [140, 146, 144])
    k = contains_xy(octagon, u, v)
    grid[k] = np.maximum(ledge, cy+np.sqrt(np.maximum(0, radius**2-(u[k]-x)**2-(v[k]-z)**2)))
    old = union_all([footprint(site, parts[i]) for i in [205, 207]])
    grid[contains_xy(old.buffer(1.5), u, v)] = floor
    base = contains_xy(footprint(site, parts[203]), u, v)
    grid[base & (abs(grid-31.9) < .02)] = floor
    # The parapets stand proud of the sloped membranes. The north
    # projection interrupts the western parapet along its full width.
    for key, run in site['rooms'].items():
        axis, _, _, line = run
        w, e, n, s, cap = site['coping'][key]
        shell = box(w, n, e, s)
        if key == 'north':
            a, b, c, d, _ = site['coping']['bay']
            shell -= box(a, c, b, d)
        grid[contains_xy(shell, u, v)] = cap
        plan = rectangle(run)
        p = row(site, shell, floor, cap, [2, '#d2c5ad'], [135, 114, 97])
        if key in ('north', 'south'):
            parts[205 if key == 'north' else 207] = p
        else:
            parts.append(p)
        k = contains_xy(plan, u, v)
        grid[k] = np.interp((v if axis == 'u' else u)[k], *zip(*line))
    w, e, n, s, top = site['screen']
    rim = box(w, n, e, s)
    thickness = site['screenWidth']
    plan = rim - box(w+thickness, n+thickness, e+.1, s-thickness)
    parts.append(row(site, plan, floor, top, [2, '#bdb7a9'], [196, 190, 173]))
    grid[contains_xy(plan, u, v)] = top
    for x, z, width, length, top, _ in site['plant']:
        grid[(abs(u-x) <= width/2) & (abs(v-z) <= length/2)] = top
    for x, z, width, length, top in site['westFittings']:
        grid[(abs(u-x) <= width/2) & (abs(v-z) <= length/2)] = top
    w, e, n, s, top = site['cooler']
    grid[contains_xy(box(w, n, e, s), u, v)] = top
    w, e, n, s, top = site['skylight']
    k = contains_xy(box(w, n, e, s), u, v)
    grid[k] = np.interp(u[k], [w, (w+e)/2, e], [32.1, top, 32.1])


def correct_tiers(parts, surface, ground):
    for key, indices, tops in [('g10', [8, 9, 10], [204, 240, 240]),
                               ('northGay', [969, 970], [374, 425]),
                               ('convention', [203, 205, 206, 207], [319, 389, 389, 389])]:
        if any(parts[i][4] != SITES[key]['seed'] or parts[i][2] != y for i, y in zip(indices, tops)):
            raise ValueError(f'Expected original {key} outlines before the roof tier correction')
    garage(parts, surface, ground)
    north_gay(parts, surface, ground)
    convention(parts, surface, ground)


def tier_walk(cost):
    site = SITES['g10']
    area, u, v = window(site, 4)
    cost[area][contains_xy(union_all(garage_plan(site)), u, v)] = 0
    site = SITES['northGay']
    area, u, v = window(site, 4)
    for key, line in site['bays'].items():
        cost[area][contains_xy(bay_plan(site, key, line), u, v)] = 0

    for left, right, end, _, _ in site['setbacks']:
        cost[area][contains_xy(box(left, site['bays']['south'][-1][0], right, end), u, v)] = 0

    site = SITES['convention']
    area, u, v = window(site, 4)
    # The portico is open below. Existing nav heights are at pavement
    # level. Keep the lower wing and the rotunda closed.
    for w, e, n, s, _ in site['porches']:
        cost[area][contains_xy(box(w, n, e, s), u, v) & (cost[area] == 0)] = 13
    cost[area][contains_xy(Polygon(site['wing']), u, v)] = 0
    x, z, radius, *_ = site['dome']
    cost[area][np.hypot(u-x, v-z) < radius*math.cos(math.pi/8)] = 0


def update_data(source, out):
    """Rebuild only the three affected files from the preceding city."""
    def read(name):
        return gzip.decompress((source / name).read_bytes())
    city = json.loads(read('city.dat'))
    surface = np.frombuffer(read('surf.dat'), '<i2').reshape(1024, 1024).cumsum(axis=1)/100-20
    ground = np.frombuffer(read('ground.dat'), '<i2').reshape(513, 513).cumsum(axis=1)/100-20
    nav = read('nav.dat')
    cost = np.frombuffer(nav, 'u1', 512**2).reshape(512, 512).copy()
    correct_tiers(city['parts'], surface, ground)
    tier_walk(cost)
    delta = np.diff(np.rint((surface+20)*100), axis=1, prepend=0)
    out.mkdir(parents=True, exist_ok=True)
    for name, data in [('city.dat', json.dumps(city, separators=(',', ':')).encode()),
                       ('surf.dat', delta.astype('<i2').tobytes()),
                       ('nav.dat', cost.tobytes()+nav[cost.nbytes:])]:
        (out / name).write_bytes(gzip.compress(data, compresslevel=9, mtime=0))


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=update_data.__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('out', type=Path)
    args = parser.parse_args()
    update_data(args.source, args.out)
