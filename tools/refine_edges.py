"""Local point-to-line registration for a nearly aligned tools/photo.mjs --depth frame.

Usage: python3 tools/refine_edges.py out/frame0 photo.jpg [--fit-fov]
Requires NumPy, SciPy and Pillow. No images leave this machine.
"""
import argparse
from collections import Counter
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy.ndimage import gaussian_filter, map_coordinates, sobel
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation


def edges(gray):
    """Return [row, column, 3 sin(2a), 3 cos(2a)] at local gradient maxima."""
    smooth = gaussian_filter(gray.astype(float), 1.55)
    dy, dx = [sobel(smooth, axis=k) / 8 for k in (0, 1)]
    magnitude = np.hypot(dx, dy)
    r, c = np.nonzero(magnitude > 8)
    direction = np.array([dy[r, c], dx[r, c]]) / magnitude[r, c]
    keep = np.ones(len(r), bool)
    for sign in (-1, 1):
        neighbor = map_coordinates(magnitude, [r, c] + sign * direction, order=1)
        keep &= magnitude[r, c] >= neighbor
    y, x = r[keep], c[keep]
    angle = 2 * np.arctan2(dy[y, x], dx[y, x])
    return np.column_stack((y, x, 3 * np.sin(angle), 3 * np.cos(angle)))


def edge_score(a, b):
    """Symmetric score for actual images. The same metric as the tile reports."""
    if not len(a) or not len(b):
        raise ValueError('Both images need visible edges')
    hits = sum(np.count_nonzero(cKDTree(q).query(p)[0] <= 4) for p, q in [(a, b), (b, a)])
    return 100 * hits / (len(a) + len(b))


def rotation(a):
    return Rotation.from_euler('YXZ', [-a[3], a[4], a[5]]).as_matrix()


def landmark_term(matches, w, h, project):
    """Keep manual anchors in the local update. Use frozen fit points only."""
    if matches.get('photoSize', matches.get('size')) != [w, h]:
        raise ValueError('Use landmark pixels at the capture resolution')
    points = [p for p in matches['points'] if not p.get('check')]
    if not points or any('world' not in p for p in points):
        raise ValueError('Resolve fit points with fit-camera.mjs before edge refinement')
    groups = [p.get('group', i) for i, p in enumerate(points)]
    sizes = Counter(groups)
    if any(p.get('check') and p.get('group') in sizes for p in matches['points']):
        raise ValueError('Keep a whole feature together in fit or check')
    weights = np.array([p.get('weight', 1) / sizes[g] for p, g in zip(points, groups)])
    world = np.asarray([p['world'] for p in points], float)
    pixels = np.asarray([p['photo'] for p in points], float)
    transforms = np.tile(np.eye(2), (len(points), 1, 1))
    for i, p in enumerate(points):
        if 'normal' in p:
            n = np.asarray(p['normal'], float)
            if n.shape != (2,) or not np.linalg.norm(n):
                raise ValueError('Invalid edge normal')
            transforms[i] = np.outer(n, n) / (n @ n)
    if (world.shape != (len(points), 3) or pixels.shape != (len(points), 2)
            or np.any(weights <= 0) or not all(np.isfinite(x).all() for x in (world, pixels, transforms, weights))):
        raise ValueError('Invalid landmark coordinates or weights')

    def residual(a):
        offsets = project(a, world)[:, ::-1] + .5 - pixels
        return np.einsum('ijk,ik->ij', transforms, offsets)

    def term(a, steps, mass):
        errors = residual(a)
        jac = np.column_stack([((residual(a + s) - errors) * 1e6).ravel() for s in steps])
        # Give one quarter of the total edge weight to manual features
        # before robust weighting. Use the same 3 px scale as fit-camera.
        factor = .25 * mass / len(sizes)
        robust = weights * factor / np.hypot(1, np.linalg.norm(errors, axis=1) * 1280 / (3*w))
        jt = jac.T * robust.repeat(2)
        return jt @ jac, jt @ errors.ravel()

    return term


def refine(camera, depth, render, photo, fit_fov=False, landmarks=None):
    h, w = depth.shape
    if render.shape != (h, w) or photo.shape != (h, w):
        raise ValueError('Depth, render and upright photo must have matching dimensions')
    parts = camera.split('@')
    eye_target = np.asarray(parts[0].split(','), float)
    time, fov, roll = [float(parts[i] or default) if len(parts) > i else default
                       for i, default in enumerate([0, 55, 0], 1)]
    if not 0 < fov < 180 or len(eye_target) != 6 or not np.isfinite([*eye_target, time, roll]).all():
        raise ValueError('Invalid camera')
    f = h / (2 * np.tan(np.deg2rad(fov) / 2))
    x, y, z = aim = eye_target[3:] - eye_target[:3]
    if np.hypot(x, z) < 1e-8:
        raise ValueError('Start with a nonvertical camera')
    start = np.r_[eye_target[:3], np.arctan2(x, -z), np.arctan2(y, np.hypot(x, z)),
                  np.deg2rad(roll), np.log(f)]
    reference, source = edges(photo), edges(render)
    score = edge_score(source, reference)
    rows, cols = source[:, :2].astype(int).T
    inverse = depth[rows, cols]
    # Only refine local architecture. Zero marks sky and the distant scenery.
    use = (inverse > 1/125) & (inverse < 1/2)
    samples = source[use]
    if len(samples) < 100:
        raise ValueError('Too few nearby rendered edges with valid depth')
    # Pixel indices are integer centers. Three.js screen coordinates start
    # at the outer corner, half a pixel away.
    rays = np.column_stack(((samples[:, 1] + .5 - w/2) / f,
                            (h/2 - samples[:, 0] - .5) / f, -np.ones(len(samples))))
    xyz = (rays / inverse[use, None]) @ rotation(start).T + start[:3]

    def project(a, points=xyz):
        v = (points - a[:3]) @ rotation(a)
        if np.any(v[:, 2] >= -1e-5):
            raise ValueError('Pose moved past a landmark. Start closer to the photo')
        scale = np.exp(a[6]) / v[:, 2]
        return np.column_stack((h/2 - .5 + scale * v[:, 1], w/2 - .5 - scale * v[:, 0]))

    # Four tiles spread across the field never contribute model samples
    # to the update. They are a diagnostic, not independent survey data.
    tile_row = (samples[:, 0] * 4 // h).astype(int)
    tile_col = (samples[:, 1] * 4 // w).astype(int)
    check = tile_col == np.array([1, 3, 0, 2])[tile_row]
    if check.sum() < 50 or (~check).sum() < 100:
        raise ValueError('Spread edges across the image, including tiles A2, B4, C1 and D3')
    tree = cKDTree(reference * [1, 1, 2, 2])
    # Small local motion only. A quadratic penalty limits weakly observed
    # directions and scales with the number of usable pixels.
    count = 7 if fit_fov else 6
    steps = np.eye(7)[:count] * 1e-6
    anchors = landmark_term(landmarks, w, h, project) if landmarks is not None else None
    sigma = np.array([.30, .12, .30, .04, .04, .03, .015])[:count]
    prior = np.diag(.025 * (~check).sum() / sigma**2)
    a = start.copy()
    for iteration in range(12):
        xy = project(a)
        dist, ids = tree.query(np.column_stack((xy, samples[:, 2:] * 2)))
        angle = np.arctan2(reference[ids, 2], reference[ids, 3]) / 2
        normal = np.column_stack((np.sin(angle), np.cos(angle)))
        weights = np.exp(-.5 * (dist / 3.2)**2)
        weights[check] = 0
        if weights.sum() < 100:
            raise ValueError('Insufficient local correspondences. Fit manual landmarks first')
        error = ((xy - reference[ids, :2]) * normal).sum(axis=1)
        # Freeze nearest neighbors and normals for each Gauss-Newton step.
        jac = np.column_stack([((project(a + v) - xy) * normal).sum(axis=1) * 1e6
                               for v in steps])
        matrix = jac.T @ (jac * weights[:, None])
        rhs = -jac.T @ (weights * error) - prior @ (a - start)[:count]
        if anchors:
            curvature, gradient = anchors(a, steps, weights.sum())
            matrix += curvature
            rhs -= gradient
        step = np.linalg.solve(matrix + prior, rhs)
        a[:count] += step
        if np.max(np.abs(step / sigma)) < 1e-5:
            break

    def support(pose):
        # Reprojected support at frozen depths cannot predict disocclusions.
        # Re-render and score the full image before adopting the trial.
        query = np.column_stack((project(pose)[check], samples[check, 2:]))
        return float(100 * (cKDTree(reference).query(query)[0] <= 4).mean())

    before, after = support(start), support(a)
    target = a[:3] - rotation(a)[:, 2] * np.linalg.norm(aim)
    degrees = np.rad2deg(2 * np.arctan(h * .5 / np.exp(a[6])))
    view = ','.join(f'{n:.9f}' for n in [*a[:3], *target])
    return dict(camera=f'{view}@{time}@{degrees:.9f}@{np.rad2deg(a[5]):.9f}',
                shiftMeters=float(np.linalg.norm(a[:3] - start[:3])), iterations=iteration+1,
                fitSamples=int((~check).sum()), checkSamples=int(check.sum()), fullFrameBefore=score,
                checkSupportBefore=before, checkSupportAfter=after,
                warnings=[] if after > before else ['Withheld edge support did not increase. Keep the starting view.'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('frame', help='Capture prefix including the index, without .png')
    parser.add_argument('photo', type=Path)
    parser.add_argument('--fit-fov', action='store_true')
    parser.add_argument('--landmarks', type=Path, help='Frozen matches or fit-camera output in capture pixels')
    parser.add_argument('--verify', type=Path, help='Freshly rendered trial PNG to score instead of fitting')
    args = parser.parse_args()
    meta = json.loads(Path(args.frame + '.camera.json').read_text())
    w, h = meta['size']
    with Image.open(args.photo) as image:
        upright = ImageOps.exif_transpose(image)
        if abs(upright.width*h - upright.height*w) > max(w, h):
            raise ValueError('Use the same uncropped aspect ratio as the upright photo')
        photo = np.asarray(upright.convert('L').resize((w,h), Image.Resampling.LANCZOS))
    render = np.asarray(Image.open(args.frame + '.png').convert('L'))
    if render.shape != (h,w):
        raise ValueError('Capture metadata does not match the render')
    if args.verify:
        trial = np.asarray(Image.open(args.verify).convert('L'))
        if trial.shape != render.shape:
            raise ValueError('Trial must have the same dimensions as the render')
        ref = edges(photo)
        result = dict(fullFrameBefore=edge_score(edges(render), ref), fullFrameAfter=edge_score(edges(trial), ref))
    else:
        depth = np.fromfile(args.frame + '.depth', '<f4').reshape(h,w)
        matches = json.loads(args.landmarks.read_text()) if args.landmarks else None
        result = refine(meta['camera'], depth, render, photo, args.fit_fov, matches)
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
