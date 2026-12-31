"""pipeline/patch_data.py on small made-up changes: it applies a change once, and writes nothing when the shipped map isn't what the change was made from."""
import gzip, json, os, shutil, subprocess, sys, tempfile, unittest
import numpy as np

TOOL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../pipeline/patch_data.py')
SPOT = np.s_[100:110, 200:210]           # in ground.dat, 4 m a cell


def steps(g): return np.diff(g, axis=1, prepend=0).astype('<i2').tobytes()
def save(d, ground, surf, cost, walk):
    os.makedirs(d, exist_ok=True)
    for f, b in dict(ground=steps(ground), surf=steps(surf), nav=cost.astype('u1').tobytes() + walk.astype('<u2').tobytes()).items():
        with open(f'{d}/{f}.dat', 'wb') as o: o.write(gzip.compress(b, 1, mtime=0))
def load(d):
    with gzip.open(f'{d}/ground.dat') as f: return np.cumsum(np.frombuffer(f.read(), '<i2').reshape(513, 513).astype('i4'), 1) & 0xffff


class Patch(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory(); self.addCleanup(t.cleanup); self.d = t.name
        self.map = [np.full((513, 513), 5000), np.full((1024, 1024), 6000), np.full((512, 512), 3), np.full((512, 512), 5000)]
        save(f'{self.d}/before', *self.map)
        after = [q.copy() for q in self.map]
        after[0][SPOT] -= 700; after[1][200:220, 400:420] -= 700; after[2][100:110, 200:210] = 0; after[3][100:110, 200:210] -= 700
        self.after = after; save(f'{self.d}/after', *after); save(f'{self.d}/shipped', *self.map)

    def run_it(self, before='before', after='after', shipped='shipped', *more):
        r = subprocess.run([sys.executable, TOOL, *(f'{self.d}/{q}' for q in (before, after, shipped, 'out')), *more], capture_output=True, text=True)
        self.wrote = os.path.isdir(f'{self.d}/out') and len(os.listdir(f'{self.d}/out')) > 0
        return r.returncode, r.stdout + r.stderr

    def stops(self, *a):
        code, text = self.run_it(*a)
        self.assertNotEqual(code, 0, text); self.assertFalse(self.wrote, 'nothing is written'); return text

    def test_applies_once(self):
        self.assertEqual(self.run_it()[0], 0)
        self.assertTrue((load(f'{self.d}/out') == self.after[0]).all())
        os.rename(f'{self.d}/out', f'{self.d}/patched')
        self.assertIn('already equals after', self.stops('before', 'after', 'patched'))

    def test_wrong_before(self):
        save(f'{self.d}/low', *(q if k == 2 else q - 800 for k, q in enumerate(self.map)))
        low = [q if k == 2 else q - 800 for k, q in enumerate(self.after)]; save(f'{self.d}/lowafter', *low)
        self.stops('low', 'lowafter')

    def test_short_file_leaves_nothing(self):
        with gzip.open(f'{self.d}/shipped/nav.dat') as f: b = f.read()
        with open(f'{self.d}/shipped/nav.dat', 'wb') as f: f.write(gzip.compress(b[:-10]))
        self.stops()

    def test_unchanged_files_stay_the_same(self):
        self.assertEqual(self.run_it('before', 'before')[0], 0)
        for f in ('ground', 'surf', 'nav'):
            with open(f'{self.d}/out/{f}.dat', 'rb') as a, open(f'{self.d}/shipped/{f}.dat', 'rb') as b: self.assertEqual(a.read(), b.read())

    def test_reviewed_hand_correction(self):
        hand = [q.copy() for q in self.map]; hand[0][102, 202] += 90; hand[2][102, 202] = 9; save(f'{self.d}/shipped', *hand)
        file = f'{self.d}/places.json'
        self.stops('before', 'after', 'shipped', '--review', file)
        with open(file) as f: places = json.load(f)
        self.assertEqual(len(places), 1); self.assertEqual(places[0]['differs']['ground heights'], dict(cells=1, map=90, change=-700))
        self.stops('before', 'after', 'shipped', '--review', file)                  # still without a reason
        for what, y in (('add', 5000 + 90 - 700), ('keep', 5000 + 90)):
            places[0].update(why='a curb raised by hand', heights=what)
            with open(file, 'w') as f: json.dump(places, f)
            self.assertEqual(self.run_it('before', 'after', 'shipped', '--review', file)[0], 0)
            g = load(f'{self.d}/out'); self.assertEqual(g[102, 202], y); self.assertEqual(g[103, 203], 4300)
            with gzip.open(f'{self.d}/out/nav.dat') as f: c = np.frombuffer(f.read(), 'u1')[:512*512].reshape(512, 512)
            self.assertEqual(c[102, 202], 9); self.assertEqual(c[103, 203], 0)

    def test_review_never_applies_twice(self):
        hand = [q.copy() for q in self.map]; hand[0][102, 202] -= 700; save(f'{self.d}/shipped', *hand); file = f'{self.d}/places.json'
        self.stops('before', 'after', 'shipped', '--review', file)
        with open(file) as f: places = json.load(f)
        places[0].update(why='wrongly reviewed', heights='add')
        with open(file, 'w') as f: json.dump(places, f)
        self.assertIn('twice', self.stops('before', 'after', 'shipped', '--review', file))

    def reviewed(self, *builds, what='add'):
        """Makes the list of places for these builds and marks all of them"""
        file = f'{self.d}/places.json'; self.stops(*builds, '--review', file)
        with open(file) as f: places = json.load(f)
        for q in places: q.update(why='made up', heights=what)
        with open(file, 'w') as f: json.dump(places, f)
        return file, places

    def corrected(self):
        """A mound made by hand, 90 cm high and wider than the change"""
        hand = [q.copy() for q in self.map]
        hand[0][95:115, 195:215] += 90; hand[1][190:230, 390:430] += 90; hand[3][95:115, 195:215] += 90; save(f'{self.d}/shipped', *hand); return hand

    def test_review_works_once(self):
        for what in ('add', 'keep'):
            hand = self.corrected(); file, _ = self.reviewed('before', 'after', 'shipped', what=what)
            self.assertEqual(self.run_it('before', 'after', 'shipped', '--review', file)[0], 0)
            self.assertTrue((load(f'{self.d}/out') == hand[0] + (self.after[0] - self.map[0])*(what == 'add')).all())
            shutil.rmtree(f'{self.d}/patched', ignore_errors=True); os.rename(f'{self.d}/out', f'{self.d}/patched')
            self.assertIn('already in', self.stops('before', 'after', 'patched', '--review', file)); os.remove(file)

    def test_wrong_before_with_every_square_reviewed(self):
        low = [q if k == 2 else q - 800 for k, q in enumerate(self.map)]; save(f'{self.d}/low', *low)
        low = [q if k == 2 else q - 800 for k, q in enumerate(self.after)]; save(f'{self.d}/lowafter', *low)
        file = f'{self.d}/places.json'; places = [dict(x=x, z=z, why='made up', heights='add') for x in range(-1024, 1025, 40) for z in range(-1024, 1025, 40)]
        with open(file, 'w') as f: json.dump(places, f)
        self.assertIn('wrong build', self.stops('low', 'lowafter', 'shipped', '--review', file))

    def test_review_of_another_change(self):
        self.corrected(); file, _ = self.reviewed('before', 'after', 'shipped')
        other = [q.copy() for q in self.map]; other[0][SPOT] -= 300; save(f'{self.d}/other', *other)
        self.assertIn('another change', self.stops('before', 'other', 'shipped', '--review', file))


if __name__ == '__main__':
    unittest.main()
