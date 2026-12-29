"""Local bundle adjustment for overlapping Knox3D photographs. Coordinates only."""
import argparse
from collections import Counter
import json
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation


def parse(camera, size):
    view, time, fov, roll = camera.split('@')
    xyz = np.asarray(view.split(','), float)
    x, y, z = xyz[3:] - xyz[:3]
    if not 0 < float(fov) < 180 or np.hypot(x, z) < 1e-7:
        raise ValueError('Expected a perspective camera with nonvertical aim')
    f = size[1] / (2 * np.tan(np.deg2rad(float(fov))/2))
    return np.r_[xyz[:3], np.arctan2(-x, -z), np.arctan2(y, np.hypot(x, z)),
                 np.deg2rad(float(roll)), np.log(f)], time, np.linalg.norm(xyz[3:]-xyz[:3])


def matrices(cams):
    return Rotation.from_euler('YXZ', cams[:, 3:6]).as_matrix()


def describe(a, time, length, size):
    target = a[:3] - matrices(a[None, :])[0, :, 2] * length
    view = ','.join(f'{x:.9f}' for x in np.r_[a[:3], target])
    fov = np.rad2deg(2*np.arctan(.5*size[1]/np.exp(a[6])))
    return f'{view}@{time}@{fov:.9f}@{np.rad2deg(a[5]):.9f}'


def rays(cams, size, ids, pixels):
    uv = (pixels - size[ids]/2) / np.exp(cams[ids, 6:7])
    local = np.column_stack((uv[:, 0], -uv[:, 1], -np.ones(len(ids))))
    world = np.einsum('nij,nj->ni', matrices(cams)[ids], local)
    return world / np.linalg.norm(world, axis=1, keepdims=True)


def triangulate(eyes, directions):
    """Least squares distance to rays. Opposite rays are as weak as parallel ones."""
    planes = np.eye(3) - directions[:, :, None] * directions[:, None, :]
    point = np.linalg.lstsq(planes.reshape(-1, 3),
                            np.einsum('nij,nj->ni', planes, eyes).ravel(), rcond=None)[0]
    angle = np.rad2deg(np.arccos(np.clip(np.min(abs(directions @ directions.T)), 0, 1)))
    return point, float(angle), bool(np.all(((point-eyes)*directions).sum(axis=1) > 0))


def project(cams, size, ids, world):
    local = np.einsum('ni,nij->nj', world-cams[ids, :3], matrices(cams)[ids])
    depth = -local[:, 2:3]
    if np.any(depth <= 0):
        raise ValueError('Landmark behind camera. Check observations and starting poses')
    return size[ids]/2 + local[:, :2] * [1, -1] * np.exp(cams[ids, 6:7])/depth


def plumb(cams, size, ids, segments):
    """Cross-track error of upright segments against the vertical vanishing point."""
    # Transform world up into camera space. Keep the VP homogeneous so a
    # level camera (vertical vanishing point at infinity) is a regular case.
    up = matrices(cams)[ids, 1]
    mid = (segments[:, :2] + segments[:, 2:] - size[ids])/2
    along = up[:, :2] * [1, -1] * np.exp(cams[ids, 6:7]) + up[:, 2:3]*mid
    delta = segments[:, 2:] - segments[:, :2]
    return (along[:, 0]*delta[:, 1] - along[:, 1]*delta[:, 0]) / np.maximum(
        np.linalg.norm(along, axis=1), 1e-10)


def robust(residual, scale):
    # Squaring this vector gives soft L1 on its norm, independent of direction.
    length = np.linalg.norm(residual, axis=1, keepdims=True)
    return residual * np.sqrt(2 / (1 + np.hypot(1, length/scale)))


def pair_error(cams, size, ids, pixels):
    """Distance to each reciprocal epipolar line, in pixels at width 1280."""
    directions = rays(cams, size, ids, pixels)
    baseline = cams[ids[1], :3] - cams[ids[0], :3]
    # The ray from the other eye and the baseline span a plane through
    # both eyes. Its image in this view is a line, independent of depth.
    normals = np.cross(baseline, directions[::-1])
    local = np.einsum('ni,nij->nj', normals, matrices(cams)[ids])
    xy = local[:, :2] * [1, -1]
    length = np.linalg.norm(xy, axis=1)
    if np.min(length) < 1e-9:
        return None
    offsets = ((pixels-size[ids]/2)*xy).sum(axis=1) - local[:, 2]*np.exp(cams[ids, 6])
    return float(np.mean(abs(offsets)/length*1280/size[ids, 0]))


def load(path):
    data = json.loads(path.read_text())
    for v in data['views'].values():
        marks = json.loads((path.parent / v['matches']).read_text())
        v.update(size=marks.get('photoSize', marks['size']), points=marks['points'])
        if 'start' not in v:
            v['start'] = marks['previousCamera']
    return data


def edge_constraint(folder, key, camera, size, start, cols, weight):
    """Reduce thousands of local point-to-line equations to one small QR factor."""
    from PIL import Image, ImageOps
    from scipy.spatial import cKDTree
    if __package__:
        from .refine_edges import edges
    else:
        from refine_edges import edges

    prefix = folder / key
    if not prefix.with_suffix('.camera.json').exists():
        prefix = folder / (key+'0')
    meta = json.loads(prefix.with_suffix('.camera.json').read_text())
    w, h = size.astype(int)
    if meta['camera'] != camera or meta['size'] != [w, h]:
        raise ValueError(f'{key}: depth must be from the starting camera')
    with Image.open(folder / (key+'.photo.jpg')) as image:
        upright = ImageOps.exif_transpose(image)
        if abs(upright.width*h-upright.height*w) > max(w, h):
            raise ValueError('Wrong photo aspect ratio')
        photo = edges(np.asarray(upright.convert('L').resize((w, h), Image.Resampling.LANCZOS)))
    with Image.open(prefix.with_suffix('.png')) as image:
        if image.size != (w, h):
            raise ValueError('Wrong render size')
        source = edges(np.asarray(image.convert('L')))
    inverse = np.fromfile(prefix.with_suffix('.depth'), '<f4').reshape(h, w)
    rows, columns = source[:, :2].astype(int).T
    d = inverse[rows, columns]
    # Reserve the same four source tiles as refine_edges.py.
    reserved = columns*4//w == np.array([1, 3, 0, 2])[rows*4//h]
    good = (d > 1/125) & (d < 1/2) & ~reserved
    if good.sum() < 200 or len(photo) < 200:
        raise ValueError(f'{key}: insufficient local edges')
    source = source[good]
    uv = (source[:, 1::-1] + .5 - size/2) / np.exp(start[6])
    local = np.column_stack((uv[:, 0], -uv[:, 1], -np.ones(len(uv)))) / d[good, None]
    xyz = local @ matrices(start[None, :])[0].T + start[:3]
    tree = cKDTree(photo * [1, 1, 2, 2])

    def pixels(a):
        v = (xyz-a[:3]) @ matrices(a[None, :])[0]
        if np.any(v[:, 2] >= 0):
            raise ValueError('Edge projection left the local neighborhood')
        return size/2 - .5 + v[:, :2] * [-1, 1] * np.exp(a[6])/v[:, 2:3]

    def linearize(a):
        uv = pixels(a)
        distance, ids = tree.query(np.column_stack((uv[:, ::-1], source[:, 2:]*2)))
        theta = np.arctan2(photo[ids, 2], photo[ids, 3])/2
        normal = np.column_stack((np.cos(theta), np.sin(theta)))
        error = ((uv-photo[ids, 1::-1])*normal).sum(axis=1)
        jac = [((pixels(a+step)-uv)*normal).sum(axis=1)*1e6 for step in np.eye(7)[:cols]*1e-6]
        weights = np.exp(-.5*(distance/3.2)**2)
        if weights.sum() < 100:
            raise ValueError('Start closer to the photo before using rendered edges')
        system = np.column_stack([*jac, error]) * np.sqrt(weight*weights[:, None]/weights.sum())
        return np.linalg.qr(system, mode='r') * (1280/w) / 2

    return linearize


def fit(data, *, independent=False, no_verticals=False, fixed_lens=False, frames=None, edge_weight=100):
    views = data['views']
    keys = list(views)
    n = len(keys)
    size = np.array([v['size'] for v in views.values()], float)
    parsed = [parse(v['start'], v['size']) for v in views.values()]
    start = np.array([a for a, _, _ in parsed])
    # Full-frame diagonal gives the nominal focal length in image pixels.
    mm = np.array([v['mm'] for v in views.values()])
    if not np.all(mm > 0) or not np.all(size > 0):
        raise ValueError('Invalid lens or image size')
    exif = np.log(mm * np.linalg.norm(size, axis=1) / np.hypot(36, 24))
    units = 1280 / size[:, 0]
    used, names = set(), set()
    lines, line_views = [], []
    for i, v in enumerate(views.values()):
        for line in v.get('verticals', []):
            if len(line) != 4 or line[:2] == line[2:]:
                raise ValueError('Expected distinct endpoints for an upright line')
            lines.append(line)
            line_views.append(i)
    lv = np.array(line_views, int)
    lines = np.asarray(lines, float).reshape(-1, 4)
    tracks, rejected, points, priors, sigmas = [], [], [], [], []
    observations = []
    for t in ([] if independent else data['tracks']):
        name = t['name']
        if name in names or len(t['views']) < 2:
            raise ValueError('Use unique track names and at least two distinct views')
        names.add(name)
        ids, pixels, refs = [], [], set()
        for k, p in t['views'].items():
            i = keys.index(k)
            if isinstance(p, int):
                if not 0 <= p < len(views[k]['points']):
                    raise ValueError('Invalid mark index')
                mark = views[k]['points'][p]
                if mark.get('check') or 'normal' in mark or p in views[k].get('omit', []):
                    raise ValueError('A shared landmark must be a full fit point')
                refs.add((k, p))
                p = mark['photo']
            if len(p) != 2 or not np.all((np.asarray(p) >= 0) & (p <= size[i])):
                raise ValueError('Invalid track pixel')
            if any(q.get('check') and np.array_equal(q['photo'], p) for q in views[k]['points']):
                raise ValueError('Check point reused in track')
            ids.append(i)
            pixels.append(p)
        if used & refs:
            raise ValueError('A frozen point cannot belong to two tracks')
        tri, angle, visible = triangulate(start[ids, :3], rays(start, size, ids, pixels))
        weak = angle < 3 or not visible
        if weak and 'anchor' not in t:
            rejected.append(dict(name=name, angle=angle, reason='weak or backward intersection'))
            continue
        used.update(refs)
        j = len(points)
        # A fixed model prior anchors weak rays. Never turn a poorly determined
        # triangulation into a precise pseudo-measurement.
        anchor = t.get('anchor', tri)
        sigma = float(t['sigma']) if 'anchor' in t else np.inf
        if not sigma > 0:
            raise ValueError('Anchor sigma must be positive')
        points.append(anchor)
        priors.append(anchor)
        sigmas.append(sigma)
        tracks.append(dict(name=name, initialAngle=angle, initialIntersection=tri.tolist(),
                           anchored='anchor' in t, ids=ids, pixels=pixels))
        for i, p in zip(ids, pixels):
            observations.append((i, j, p, np.eye(2), ('track', t.get('group', name), i), 1))
    for i, (k, v) in enumerate(views.items()):
        for j, p in enumerate(v['points']):
            if p.get('check') or (k, j) in used or j in v.get('omit', []):
                continue
            normal = np.asarray(p.get('normal', [1, 0]), float)
            if not np.linalg.norm(normal):
                raise ValueError('Invalid normal')
            proj = np.outer(normal, normal)/(normal @ normal) if 'normal' in p else np.eye(2)
            observations.append((i, len(points), p['photo'], proj,
                                 ('control', p.get('group', j), i), p.get('weight', 1)))
            points.append(p['world'])
    if not observations:
        raise ValueError('No fit observations')
    ids, index, pixels, transforms, groups, weight = zip(*observations)
    ids, index = np.asarray(ids), np.asarray(index)
    counts = Counter(groups)
    factors = np.sqrt(np.array(weight)/[counts[g] for g in groups])[:, None]
    points = np.array(points, float)
    m = len(tracks)
    priors = np.array(priors).reshape(-1, 3)
    sigmas = np.array(sigmas)[:, None]
    cols = 6 if fixed_lens else 7
    scale = np.array([.35, .15, .35, .035, .035, .02, .02])[:cols]
    dense = []
    if frames is not None:
        if not np.isfinite(edge_weight) or edge_weight <= 0:
            raise ValueError('Expected positive edge weight')
        dense = [edge_constraint(frames, k, views[k]['start'], size[i], start[i], cols, edge_weight)
                 for i, k in enumerate(keys)]

    def unpack(x):
        cams = start.copy()
        cams[:, :cols] += x[:n*cols].reshape(n, cols) * scale
        xyz = points.copy()
        xyz[:m] += x[n*cols:].reshape(m, 3)
        return cams, xyz

    def residual(x):
        cams, xyz = unpack(x)
        offsets = (project(cams, size, ids, xyz[index])-pixels) * units[ids, None]
        errors = np.einsum('nij,nj->ni', transforms, offsets)
        parts = [x[:n*cols], (robust(errors, 3)*factors/2).ravel(),
                 ((xyz[:m]-priors)/sigmas).ravel()]
        if not fixed_lens:
            parts.append((cams[:, 6]-exif)/.03)
        if not no_verticals:
            parts.append(robust((plumb(cams, size, lv, lines)*units[lv])[:, None], 2).ravel()/1.5)
        if dense:
            change = np.column_stack(((cams-center)[:, :cols], np.ones(n)))
            parts.append(np.einsum('nij,nj->ni', factors_qr, change).ravel())
        return np.concatenate(parts)

    x = np.zeros(n*cols+3*m)
    for iteration in range(8 if dense else 1):
        center, _ = unpack(x)
        factors_qr = [fn(center[i]) for i, fn in enumerate(dense)]
        result = least_squares(residual, x, method='lm', ftol=1e-8)
        if not result.success:
            raise ValueError(result.message)
        x = result.x
    cams, xyz = unpack(x)
    output = {}
    baseline_errors, trial_errors = [], []
    for i, (k, v) in enumerate(views.items()):
        _, time, length = parsed[i]
        def line_error(a):
            e = plumb(a, size, lv, lines)[lv == i]*units[i]
            return float(np.median(abs(e))) if len(e) else None
        output[k] = dict(camera=describe(cams[i], time, length, size[i]),
                         shiftMeters=float(np.linalg.norm(cams[i, :3]-start[i, :3])),
                         verticalBefore=line_error(start), verticalAfter=line_error(cams))
        # Score the unmoved model. A well fitted latent point could otherwise
        # hide an error in the actual render.
        controls = [p for p in v['points'] if p.get('check')]
        if controls:
            def errors(a):
                coords = np.array([p['world'] for p in controls])
                delta = project(a, size, [i]*len(controls), coords) - [p['photo'] for p in controls]
                for j, p in enumerate(controls):
                    if 'normal' in p:
                        normal = np.asarray(p['normal'], float)
                        delta[j] = normal * (delta[j] @ normal)/(normal @ normal)
                return np.linalg.norm(delta, axis=1)*units[i]
            old, new = errors(start), errors(cams)
            baseline_errors.extend(old)
            trial_errors.extend(new)
            output[k]['checks'] = dict(before=stats(old), after=stats(new))
    for j, t in enumerate(tracks):
        ids, pixels = t.pop('ids'), t.pop('pixels')
        _, angle, visible = triangulate(cams[ids, :3], rays(cams, size, ids, pixels))
        error = project(cams, size, ids, xyz[j])-pixels
        t.update(world=xyz[j].tolist(), angle=angle, weak=angle < 3 or not visible,
                 maxPx=float(np.max(np.linalg.norm(error, axis=1)*units[ids])))
    checks = []
    for p in data.get('checks', []):
        ids = [keys.index(k) for k in p['views']]
        pixels = np.array(list(p['views'].values()), float)
        if pixels.shape != (2, 2):
            raise ValueError('A check needs two pixel pairs')
        checks.append(dict(name=p['name'], before=pair_error(start, size, ids, pixels),
                           after=pair_error(cams, size, ids, pixels)))
    return dict(views=output, tracks=tracks, rejected=rejected, checks=checks,
                frozen=dict(before=stats(baseline_errors), after=stats(trial_errors)),
                epipolar=dict(before=stats([p['before'] for p in checks if p['before'] is not None]),
                              after=stats([p['after'] for p in checks if p['after'] is not None])))


def stats(values):
    if not len(values):
        return None
    return dict(count=len(values), rms=float(np.sqrt(np.mean(np.square(values)))),
                median=float(np.median(values)), worst=float(max(values)))


def tile_scores(photo, images):
    """Compare upright unwarped images. Search globally, then bin by source pixel."""
    from PIL import Image, ImageOps
    from scipy.spatial import cKDTree
    if __package__:
        from .refine_edges import edges
    else:
        from refine_edges import edges

    with Image.open(images[0]) as image:
        w, h = image.size
    with Image.open(photo) as image:
        upright = ImageOps.exif_transpose(image)
        if abs(upright.width*h-upright.height*w) > max(w, h):
            raise ValueError('Wrong photo aspect ratio')
        ref = edges(np.asarray(upright.convert('L').resize((w, h), Image.Resampling.LANCZOS)))
    result = []
    for path in images:
        with Image.open(path) as image:
            if image.size != (w, h):
                raise ValueError('Both renders must have the same resolution')
            trial = edges(np.asarray(image.convert('L')))
        if not len(ref) or not len(trial):
            raise ValueError('Both images need edges')
        hits = np.concatenate([cKDTree(b).query(a)[0] <= 4 for a, b in [(ref, trial), (trial, ref)]])
        rows, cols = np.vstack([ref, trial])[:, :2].T
        index = (4*rows//h)*4 + 4*cols//w
        tiles = {}
        for i in range(16):
            local = hits[index == i]
            name = 'ABCD'[i//4] + str(i%4+1)
            tiles[name] = dict(count=len(local), percent=float(local.mean()*100) if len(local) >= 100 else None)
        result.append(dict(image=str(path), percent=float(hits.mean()*100), tiles=tiles))
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bundle', type=Path, nargs='?')
    parser.add_argument('--tiles', type=Path, nargs=3, metavar=('PHOTO', 'BASE', 'TRIAL'))
    parser.add_argument('--independent', action='store_true', help='Disable shared tracks for comparison')
    parser.add_argument('--no-verticals', action='store_true')
    parser.add_argument('--fixed-lens', action='store_true')
    parser.add_argument('--frames', type=Path, help='Private folder with indexed photos, renders and depth')
    parser.add_argument('--edge-weight', type=float, default=100, help='Total edge weight per view')
    args = parser.parse_args()
    if args.tiles and not args.bundle:
        result = tile_scores(args.tiles[0], args.tiles[1:])
    elif args.bundle and not args.tiles:
        result = fit(load(args.bundle), independent=args.independent,
                     no_verticals=args.no_verticals, fixed_lens=args.fixed_lens,
                     frames=args.frames, edge_weight=args.edge_weight)
    else:
        parser.error('Provide a bundle, or --tiles PHOTO BASE TRIAL')
    print(json.dumps(result, indent=2, allow_nan=False))
