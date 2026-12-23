"""Which roof a building has, from its LiDAR heights: flat, gable, hip, or a sloped skirt round a flat middle."""
import numpy as np
from scipy import ndimage as ndi

def fit(p, m, hh, x0, z0):
    """p footprint, m its mask, hh heights above the base; returns None or (type, eave, rise, ridge angle, skirt width, heights of the fitted roof)."""
    if p.area < 45 or m.sum() < 45: return None
    r = p.minimum_rotated_rectangle; c = np.array(r.exterior.coords)[:4]; e0, e1 = c[1] - c[0], c[2] - c[1]; L0, L1 = np.hypot(*e0), np.hypot(*e1)
    if L1 > L0: e0, e1, L0, L1 = e1, e0, L1, L0
    if L1 < 4: return None
    u, w = e0 / L0, e1 / L1; o = c.mean(0); core = ndi.binary_erosion(m, iterations=1); jj, ii = np.where(core if core.sum() > 40 else m); x, z = ii + .5 + x0 - o[0], jj + .5 + z0 - o[1]; h = hh[jj, ii]
    a, b = np.abs(x*u[0] + z*u[1]), np.abs(x*w[0] + z*w[1]); U, V = L0 / 2, L1 / 2; dist = ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1][jj, ii]; full = p.area / r.area
    lo, hi = np.percentile(h, [2, 98]); ok = (h >= lo - .5) & (h <= hi + .5); a, b, h, dist = a[ok], b[ok], h[ok], dist[ok]
    def err(f):                                         # best eave and rise for this shape, then the typical miss
        A = np.stack([np.ones_like(f), f], 1); w_ = np.ones(len(h))
        for _ in range(4): k = np.linalg.lstsq(A * w_[:, None], h * w_, rcond=None)[0]; e = np.abs(h - A @ k); w_ = 1 / np.sqrt(np.maximum(e, .25))
        return float(np.minimum(e, 3).mean()), float(k[0]), float(k[1])
    flat = float(np.minimum(np.abs(h - np.median(h)), 3).mean()); C = []
    if full > .72:
        C.append((1, 0, *err(1 - b / V))); C.append((2, 0, *err(1 - a / U)))
        if L0 / L1 < 6: C.append((3, 0, *err(np.minimum(1 - b / V, np.maximum(U - a, 0) / V).clip(0, 1))))
    for s in (2, 3, 4.5, 6, 8):
        if s < V * .62: C.append((4, s, *err(np.minimum(dist / s, 1))))
    C = [q for q in C if 1.1 < q[4] < 14 and q[3] > 1.8 and q[4] / (q[1] or (U if q[0] == 2 else V)) < 1.9]
    if not C: return None
    t, s, e, eave, rise = min(C, key=lambda q: q[2] * (1.06 if q[0] == 2 else 1) + (.04 if q[0] == 4 else 0)); d = w if t == 2 else u
    if e > .72 * flat or e > .9: return None
    jj, ii = np.mgrid[0:m.shape[0], 0:m.shape[1]]; x, z = ii + .5 + x0 - o[0], jj + .5 + z0 - o[1]; a, b = np.abs(x*u[0] + z*u[1]), np.abs(x*w[0] + z*w[1])
    f = 1 - b / V if t == 1 else 1 - a / U if t == 2 else np.minimum(1 - b / V, np.maximum(U - a, 0) / V) if t == 3 else np.minimum(ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1] / s, 1)
    return t, eave, rise, float(np.degrees(np.arctan2(d[1], d[0])) % 180), s, (eave + rise * np.clip(f, 0, 1)).astype(np.float32)
