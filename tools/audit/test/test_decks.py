"""The deck scores on made-up decks of known width: decks drawn like the slab pass, and decks 1 m too wide or too narrow on each side fail."""
import json, os, subprocess, sys, tempfile, unittest
import numpy as np

SCRIPTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../scripts')
WIDTHS, LENGTH, HIGH = (6, 8, 10, 14, 20, 28), 160, 12
PARAPET = .4                     # its returns aren't filed under the bridge
BAR = 1.2                        # what the drawing adds to the width in city.dat on each side
DTYPE = [('x', 'f4'), ('z', 'f4'), ('y', 'f4'), ('c', 'u1'), ('r', 'u1'), ('n', 'u1'), ('i', 'u2')]

# deck k: its middle, its direction and its width, all apart and at different angles
DECKS = [(-600 + 240*k, -300 + 90*k, np.radians(17*k), w) for k, w in enumerate(WIDTHS)]


class Decks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.w = w = cls.tmp.name
        os.makedirs(f'{w}/model'); os.makedirs(f'{w}/out')
        rng, rows = np.random.default_rng(7), []
        for x, z, a, wide in DECKS:                      # 1.9 returns a square meter, as in the 2016 survey
            n = int(LENGTH*wide*1.9)
            s, t = rng.uniform(-LENGTH/2, LENGTH/2, n), rng.uniform(-wide/2, wide/2, n)
            p = np.zeros(n, DTYPE)
            rail = abs(t) > wide/2 - PARAPET
            p['x'], p['z'], p['y'], p['c'], p['r'] = x + s*np.cos(a) - t*np.sin(a), z + s*np.sin(a) + t*np.cos(a), HIGH + .8*rail + rng.normal(0, .04, n), np.where(rail, 1, 17), 1
            rows.append(p)
        np.save(f'{w}/model/points.npy', np.concatenate(rows))
        np.zeros((513, 513), '<f4').tofile(f'{w}/model/model_nodes.f32')

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def score(self, extra):
        """Draws every deck `extra` meters too wide on each side and returns the scores"""
        w, h, decks = self.w, np.zeros((8192, 8192), '<i2'), []
        for x, z, a, wide in DECKS:
            half = LENGTH/2 + 12; j0, i0 = int((z - half + 1024)*4), int((x - half + 1024)*4); n = int(half*8)
            J, I = np.mgrid[j0:j0 + n, i0:i0 + n]; X, Z = (I + .5)/4 - 1024 - x, (J + .5)/4 - 1024 - z
            on = (abs(X*np.cos(a) + Z*np.sin(a)) < LENGTH/2) & (abs(Z*np.cos(a) - X*np.sin(a)) < wide/2 + extra)
            h[j0:j0 + n, i0:i0 + n][on] = HIGH*100
            ends = [(x + s*np.cos(a), z + s*np.sin(a)) for s in np.linspace(-LENGTH/2, LENGTH/2, 9)]
            decks.append([[round(v*10) for q in ends for v in (*q, HIGH)], round((wide + 2*extra - 2*BAR)*10), 1, 'made up'])
        np.save(f'{w}/model/h_bare.npy', h)
        if not os.path.exists(f'{w}/model/h_tree.npy'): os.link(f'{w}/model/h_bare.npy', f'{w}/model/h_tree.npy')
        with open(f'{w}/model/city.json', 'w') as f: json.dump({'decks': decks}, f)
        for f in ('12_decks.py', '51_deckslab.py'):
            subprocess.run([sys.executable, f'{SCRIPTS}/{f}'], env={**os.environ, 'AUDIT_W': w}, check=True, stdout=subprocess.DEVNULL)
        with open(f'{w}/out/decks.json') as f: rows = json.load(f)
        with open(f'{w}/out/deckslab.json') as f: iou = json.load(f)['iou']
        if os.environ.get('SHOW'): print(extra, [(r['model_w'], r['lidar_w']) for r in rows], iou)
        self.assertEqual(len(rows), len(DECKS))
        off = np.array([r['model_w'] - r['lidar_w'] for r in rows])
        return rows, off, np.mean(abs(off) <= 1), iou

    def test_right(self):
        rows, off, within, iou = self.score(0)
        for r, (*_, wide) in zip(sorted(rows, key=lambda r: r['deck']), DECKS):
            self.assertLess(abs(r['lidar_w'] - wide), .7, 'the survey is measured with the right width')
            self.assertLess(abs(r['model_w'] - wide), .5, 'and so is the drawing')
        self.assertEqual(within, 1)
        self.assertGreater(iou, .93)

    def test_too_wide(self):
        *_, off, within, iou = self.score(1)
        self.assertEqual(within, 0, f'{off}')
        self.assertLess(iou, .9)

    def test_too_narrow(self):
        *_, off, within, iou = self.score(-1)
        self.assertEqual(within, 0, f'{off}')
        self.assertLess(iou, .9)


if __name__ == '__main__':
    unittest.main()
