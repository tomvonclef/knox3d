"""Tell a wire above a tree from the top of a tall crown. 29_wiretrees.py and pipeline/2m_tree_fill.py both use this.

Both leave a gap in the upper half of the laser returns. Above the gap, a wire's returns form a line that goes on past the crown, and a crown's spread out.
On December 31, 2026 each of the 48 trees on the map with such a gap was looked at in the returns and in the 2016 and 2025 aerials. The returns above it were at most .35 times
as wide as long at 37 wires, roofs and building edges, and at least .46 times in the ten crowns. SLIM stands between. A utility pole came to .55: 29_wiretrees.py lists it"""
import numpy as np
SLIM = .4

def span(v, keep=.95):
    """length of the shortest stretch that holds 95% of the values"""
    s = np.sort(v); k = int(keep*len(s)); return float((s[k:] - s[:len(s) - k]).min())

def slimness(x, z):
    """width over length of the points, measured across and along their narrowest direction"""
    P = np.stack([x, z], 1).astype(float); P -= P.mean(0); W = [span(P @ [np.cos(t), np.sin(t)]) for t in np.linspace(0, np.pi, 60, endpoint=False)]; k = int(np.argmin(W))
    return W[k]/max(W[(k + 30) % 60], .1)

def gap(h):
    """(height below the widest gap in the upper half, height above it) of the heights h"""
    u = np.sort(h)[len(h)//2:]; k = int(np.diff(u).argmax()); return float(u[k]), float(u[k + 1])

def wire(x, z, h, dist, r, low):
    """x, z, h: vegetation returns within r + 4 of a tree. dist: how far each is from it. r: the crown's radius. low: where the returns above the gap start"""
    up = (h > low - .05) & (h < 40)
    return bool((up & (dist < r)).sum() >= 10 and slimness(x[up], z[up]) < SLIM)      # fewer returns can be the tip of a crown

def crown_under(x, z, h, dist, r, top):
    """heights of the tree's own returns, lowest first. top: the height below the first wire. Often a second wire hangs below it, or a pole or a bird gives one or two returns of
    its own. Either would still set the height of the tree, so take them off from the top down: a layer of ten or more that forms a line, or one or two with 2.4 m of air below"""
    own = np.sort(h[(dist < r) & (h > 2) & (h <= top + .01)])
    while len(own) > 1:
        for k in np.flatnonzero(np.diff(own) >= 1)[::-1]:
            low, cap, n = own[k + 1], own[-1], len(own) - 1 - k; up = (h > low - .05) & (h < cap + .05)
            if n < 3 and low - own[k] >= 2.4 or n > 9 and slimness(x[up], z[up]) < SLIM: own = own[:k + 1]; break
        else: break
    return own
