"""Detailed landmarks. Use the renderer's local sections for GIS, roofs and walking."""
import json
import math
from pathlib import Path

import numpy as np
from shapely import Polygon, box, contains_xy, union_all
from shapely.geometry.polygon import orient

from survey_roofs import corners


SITES = json.loads((Path(__file__).resolve().parents[1] / 'src/roofSections.json').read_text())


def cells(site, step=2):
    x, z, yaw = site['frame']
    c, s = math.cos(yaw), math.sin(yaw)
    # The Gay Street frame is shared with the rest of the block.
    cx, cz = site.get('centre', (x, z))
    i, j = int((cx+1024)//step), int((cz+1024)//step)
    r = 54//step
    area = np.s_[j-r:j+r, i-r:i+r]
    Z, X = (np.mgrid[area]+0.5)*step-1024
    return area, X, Z, (X-x)*c-(Z-z)*s, (X-x)*s+(Z-z)*c


def outline(site, shape):
    p = orient(shape.simplify(.01))
    if not p.is_valid or p.interiors:
        raise ValueError('Unexpected landmark outline')
    return [corners(*site['frame'], list(p.exterior.coords)[:-1])]


def rectangle(run):
    axis, start, end, profile = run
    a, b = profile[0][0], profile[-1][0]
    return box(a, start, b, end) if axis == 'v' else box(start, a, end, b)


def tower(site):
    x, z, r, *_ = site['tower']
    return box(x-r, z-r, x+r, z+r)


def plans(site):
    wings = {key: rectangle(run) for key, run in site['sections'].items()}
    # At joins, assign each part of the ground plan to one roof only.
    if 'college' in wings:
        wings['cross'] -= wings['college']
        wings['link'] -= wings['college'] | wings['west'] | wings['gables']
        wings['porch'] -= wings['gables']
        wings['bay'] = Polygon(site['bay']['outline'])
        wings['south'] -= wings['west']
    else:
        wings['nave'] -= tower(site)
        wings['tower'] = tower(site)
    return wings


def buildings(parts, site):
    slot = site['index']
    original = parts[slot]
    seed, floor = site['seed'], original[1]
    if original[4] != seed or sum(p[4] == seed for p in parts) != 1:
        raise ValueError('Expected one original part per landmark, before subdivision')
    church = 'tower' in site
    walls = [0, '#784b3c' if church else '#a75838']
    for i, (key, plan) in enumerate(plans(site).items()):
        if key == 'tower':
            _, _, _, eave, peak = site['tower']
        elif key == 'bay':
            eave = peak = site['bay']['cap']
        else:
            line = site['sections'][key][3]
            heights = [y for _, y in line]
            eave, peak = min(heights), max(heights)
            if len(line) == 2:  # level membrane or a gently sloping shed
                eave = peak
        colour = [81, 83, 84] if church else [168, 79, 53]
        if eave == peak:
            colour = [151, 146, 135]
        style = [1, '#d6c5a6'] if key == 'bay' else walls
        row = [outline(site, plan), floor, round(eave*10), style, seed, colour,
               round(peak*10)-round(eave*10)]
        if i == 0:
            parts[slot] = row
        else:
            parts.append(row)


def roofs(site, u, v):
    height = np.full_like(u, -np.inf)
    for axis, start, end, line in site['sections'].values():
        along, across = (u, v) if axis == 'u' else (v, u)
        inside = ((start <= along) & (along <= end) &
                  (line[0][0] <= across) & (across <= line[-1][0]))
        h = np.interp(across[inside], *zip(*line))
        height[inside] = np.maximum(height[inside], h)
    if 'tower' in site:
        x, z, r, eave, peak = site['apse']
        d = np.hypot(u-x, v-z)
        k = (v >= z) & (d <= r)
        height[k] = np.maximum(height[k], peak-(peak-eave)*d[k]/r)
        x, z, r, ledge, tip = site['tower']
        a, b = abs(u-x), abs(v-z)
        k = (a <= r) & (b <= r)
        # Octagonal cap. Preserve the cross in its 2 m cell even when
        # the sample centre falls on the steep part of the spire.
        d = np.maximum(np.maximum(a, b), (a+b)/math.sqrt(2))/math.cos(math.pi/8)
        height[k] = np.interp(d[k], [.085, 2.39, 3.13], [tip, 74.1, ledge])
        height.flat[(a**2+b**2).argmin()] = tip+1.09
    else:
        height[contains_xy(Polygon(site['bay']['outline']), u, v)] = site['bay']['cap']
        college = contains_xy(rectangle(site['sections']['college']), u, v)
        angle = site['frame'][2]
        c, s = math.cos(angle), math.sin(angle)
        for start, end, row in site['dormers']:
            for z in row:
                d = abs(v-z)
                k = (start <= u) & (u <= end) & (d <= 1.31)
                height[k] = np.maximum(height[k], 40.22-d[k]*1.08/1.31)
                # Intersect the ridge segment with each 2 m cell on
                # the three separating axes (world x, world z and local v).
                # Keep centres on the adjacent low terrace at terrace level.
                half = (end-start)/2
                dx, dz = u-(start+end)/2, v-z
                ridge = (college & (d <= abs(c)+abs(s)) &
                         (abs(dx*c+dz*s) <= 1+half*abs(c)) &
                         (abs(dz*c-dx*s) <= 1+half*abs(s)))
                height[ridge] = np.maximum(height[ridge], 40.22)
        for x, z, w, depth in site['units']:
            height[(abs(u-x) <= w/2) & (abs(v-z) <= depth/2)] = 45.2
            height.flat[((u-x)**2+(v-z)**2).argmin()] = 45.2
    return height


def ground_at(g, x, z):
    # Same two triangles as W.groundAt. Restore the exposed forecourts.
    a, b = (x+1024)/4, (z+1024)/4
    i, j = a.astype(int), b.astype(int)
    a, b = a-i, b-j
    return np.where(a+b < 1, g[j,i]*(1-a-b)+g[j,i+1]*a+g[j+1,i]*b,
                    g[j+1,i+1]*(a+b-1)+g[j+1,i]*(1-a)+g[j,i+1]*(1-b))


def embassy(parts, surface):
    site = SITES['embassy']
    area, _, _, u, v = cells(site)
    grid = surface[area]
    if parts[775][4] != 896 or sum(p[4] == 896 for p in parts) != 3:
        raise ValueError('Expected the three original Conley parts')
    def rect(values):
        a, b, c, d = values
        return box(a, c, b, d)

    # Only the uppermost volumes changed. Retain the office-era deck
    # and the open service court. Don't fit a new lounge to a 2016 scan.
    cap = union_all([rect(q) for q in site['lounge']])
    parts.append([outline(site, cap), round(site['deck']*10), round(site['cap']*10),
                  [3, '#425058'], 896, [189, 185, 170], 0])
    inside = contains_xy(cap, u, v)
    grid[inside] = np.maximum(grid[inside], site['cap'])
    grid[contains_xy(rect(site['cabana']), u, v)] = site['deck'] + 3.19
    *header, top = site['header']
    grid[contains_xy(rect(header), u, v)] = top


def correct_sections(parts, surface, ground):
    for key in ('claxton', 'immaculate'):
        site = SITES[key]
        area, X, Z, u, v = cells(site)
        grid = surface[area]
        old = Polygon(np.array(parts[site['index']][0][0]).reshape(-1, 2)/10)
        buildings(parts, site)
        top = roofs(site, u, v)
        k = np.isfinite(top)
        # The old raster is a 2 x 2 maximum. Include fringe cells that
        # still have this building's old roof height just outside the ring.
        old_eave = 44.1 if key == 'claxton' else 55.8
        old_top = 44.2 if key == 'claxton' else 65.1
        clear = (~k & contains_xy(old.buffer(.8), X, Z) &
                 (grid >= old_eave) & (grid <= old_top))
        grid[clear] = ground_at(ground, X[clear], Z[clear])
        grid[k] = top[k]
    embassy(parts, surface)


def section_walk(cost):
    # Paving exposed by pulling back the old Claxton end wall and
    # church entrances. Keep the last step and rail in src/walk.js.
    for x, z in [(-730, 822), (-722, 822), (-734, 830), (-730, 834),
                 (-98, -490), (-102, -486)]:
        cost[(z+1024)//4, (x+1024)//4] = 13
    for key in ('claxton', 'immaculate'):
        site = SITES[key]
        area, _, _, u, v = cells(site, 4)
        footprint = union_all(list(plans(site).values()))
        cost[area][contains_xy(footprint, u, v)] = 0


def update_data(source, out):
    """Incremental bake on the city immediately before this correction."""
    import gzip
    from parking import EDGES

    def read(name):
        return gzip.decompress((source / name).read_bytes())

    def heights(name, n):
        delta = np.frombuffer(read(name), '<i2').reshape(n, n)
        return delta.cumsum(axis=1) / 100 - 20

    def packed(data):
        return json.dumps(data, separators=(',', ':')).encode()

    city = json.loads(read('city.dat'))
    cars = json.loads(read('cars.dat'))
    surface = heights('surf.dat', 1024)
    nav = read('nav.dat')
    cost = np.frombuffer(nav, 'u1', 512**2).reshape(512, 512).copy()
    correct_sections(city['parts'], surface, heights('ground.dat', 513))
    section_walk(cost)
    # Preserve corrections elsewhere and the order used for seeded draws.
    if [tuple(x) for x in cars['omit']] != EDGES[:len(cars['omit'])]:
        raise ValueError('Check new parking corrections before rebuilding')
    cars['omit'] = EDGES
    delta = np.diff(np.rint((surface+20)*100), axis=1, prepend=0)
    files = {
        'city.dat': packed(city),
        'surf.dat': delta.astype('<i2').tobytes(),
        'nav.dat': cost.tobytes() + nav[cost.nbytes:],
        'cars.dat': packed(cars)
    }
    out.mkdir(exist_ok=True, parents=True)
    for name, data in files.items():
        (out / name).write_bytes(gzip.compress(data, compresslevel=9, mtime=0))


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=update_data.__doc__)
    parser.add_argument('source', type=Path, help='directory with the pre-correction .dat files')
    parser.add_argument('out', type=Path, help='output directory')
    args = parser.parse_args()
    update_data(args.source, args.out)
