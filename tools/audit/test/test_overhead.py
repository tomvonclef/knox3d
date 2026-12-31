"""overhead.py on made-up laser returns: wires are told from the tops of tall crowns, at any angle and also where they cross only a corner of a crown. Under the first wire, a second one or a stray return doesn't make the tree taller."""
import os, sys, unittest
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../scripts'))
from overhead import crown_under, gap, slimness, wire

R = 5                            # the crown's radius


def returns(overhead):
    """a crown 9 m high round (0, 0) and what is above it, as wire() takes them"""
    g = np.random.default_rng(2); a, d = g.uniform(0, 2*np.pi, 300), (R + 4)*np.sqrt(g.uniform(0, 1, 300)); low = np.stack([d*np.cos(a), d*np.sin(a), g.uniform(2.1, 9, 300)], 1)
    p = np.concatenate([low, overhead]); x, z, h = p.T; dist = np.hypot(x, z); k = dist < R + 4; return x[k], z[k], h[k], dist[k]


def wires(angle, off=0., n=3, apart=1.):
    """n wires side by side, a return each half meter, off to the side of the trunk"""
    t = np.arange(-12, 12, .5); L = [np.stack([t, np.full(len(t), off + apart*k), np.full(len(t), 20 + .5*k)], 1) for k in range(n)]; p = np.concatenate(L); c, s = np.cos(angle), np.sin(angle)
    return np.stack([p[:, 0]*c - p[:, 1]*s, p[:, 0]*s + p[:, 1]*c, p[:, 2]], 1)


def top(x, z, r, n=80):
    """the top of a tall crown, with open space under it"""
    g = np.random.default_rng(3); a, d = g.uniform(0, 2*np.pi, n), r*np.sqrt(g.uniform(0, 1, n)); return np.stack([x + d*np.cos(a), z + d*np.sin(a), g.uniform(18, 24, n)], 1)


def found(overhead):
    x, z, h, d = returns(overhead); low, high = gap(h[d < R]); assert high - low > 3; return wire(x, z, h, d, R, high)


def height(*overhead):
    x, z, h, d = returns(np.concatenate(overhead)); return crown_under(x, z, h, d, R, gap(h[d < R])[0])[-1]


class Overhead(unittest.TestCase):
    def test_wires(self):
        for a in np.radians([0, 17, 45, 90, 133]):
            for off in (-2, 0, 2): self.assertTrue(found(wires(a, off)), (a, off))

    def test_single_wire(self): self.assertTrue(found(wires(.3, 1, 1)))

    def test_crowns(self):
        for x, z, r in ((0, 0, 9), (0, 0, 3), (4, 0, 5), (-3, 5, 6)): self.assertFalse(found(top(x, z, r)), (x, z, r))

    def test_tip_of_a_crown(self): self.assertFalse(found(top(0, 0, .3, 6)))

    def test_second_wire(self):                                     # 7 and 5 m under the first ones
        for a in np.radians([0, 45, 133]): self.assertLess(height(wires(a), wires(a, .5, 1) - [0, 0, 7], wires(a, 0, 1) - [0, 0, 5]), 9.1)

    def test_stray_returns(self): self.assertLess(height(wires(.3), np.array([[1, 1, 14.], [1.2, 1, 14.2]])), 9.1)

    def test_loose_top_stays(self):                                 # a few returns close above the rest, or a thin layer that is no line
        self.assertGreater(height(wires(.3), np.array([[1, 1, 10.5]])), 10.4); g = np.random.default_rng(4); self.assertGreater(height(wires(.3), np.stack([*g.uniform(-3, 3, (2, 40)), g.uniform(11.5, 12, 40)], 1)), 11.4)

    def test_slimness(self):
        t = np.linspace(0, 10, 200); self.assertLess(slimness(t, t*.5), .01); g = np.random.default_rng(1); self.assertGreater(slimness(*g.uniform(0, 5, (2, 500))), .8)


if __name__ == '__main__': unittest.main()
