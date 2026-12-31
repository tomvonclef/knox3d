"""What the scores must notice: a repair undone by a later one, missing buildings, wrong roofs that the survey didn't see as roofs, a second steep place on a street, and changed evidence."""
import contextlib, hashlib, io, json, os, shutil, subprocess, sys, tempfile, unittest
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy import ndimage as ndi

AUDIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LL = Transformer.from_crs(26917, 4326, always_xy=True)
DTYPE = [('x', 'f4'), ('z', 'f4'), ('y', 'f4'), ('c', 'u1'), ('r', 'u1'), ('n', 'u1'), ('i', 'u2')]
square = lambda x, z, r=8: [(x - r, z - r), (x + r, z - r), (x + r, z + r), (x - r, z + r), (x - r, z - r)]
lonlat = lambda q: [LL.transform(236623 + x, 3983755 - z) for x, z in q]


class Folder(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory(); self.addCleanup(t.cleanup); self.w = t.name
        for d in ('model', 'out', 'meta', 'dl/usa_structures', 'dl/ms'): os.makedirs(f'{self.w}/{d}')

    def put(self, name, value):
        with open(f'{self.w}/{name}', 'w') as f: json.dump(value, f)
    def get(self, name):
        with open(f'{self.w}/out/{name}.json') as f: return json.load(f)
    def run_script(self, name, *args, audit=AUDIT):
        return subprocess.run([sys.executable, f'{audit}/scripts/{name}', *args], env={**os.environ, 'AUDIT_W': self.w}, capture_output=True, text=True)


class Scores(Folder):
    """The table, from made-up result files that all meet their targets"""
    def setUp(self):
        super().setUp(); self.audit = f'{self.w}/audit'; os.makedirs(f'{self.audit}/scripts')          # a copy, since --accept writes to it
        shutil.copy(f'{AUDIT}/scripts/60_score.py', f'{self.audit}/scripts'); shutil.copytree(f'{AUDIT}/baseline', f'{self.audit}/baseline')
        with open(f'{self.audit}/baseline/scores.json') as f: rows = json.load(f)
        with open(f'{self.audit}/baseline/scores.json', 'w') as f: json.dump([{**b, 'best': b['start']} for b in rows], f)      # as before any repair, so that storing one doesn't break this test
        with contextlib.suppress(FileNotFoundError): shutil.copy(f'{AUDIT}/scripts/lib.py', f'{self.audit}/scripts')
        self.results = {
            'ground': dict(steep_count=20, under_deck_over2=.02), 'roadground': dict(main=dict(over1=.02)), 'canopy': dict(trees=5200, covered=.85, covered_woods=.95, bare_over_60=9, cleared_m2=6000, counted=dict(covered=.83, covered_woods=.88, bare_over_60=20)),
            'wiretrees': dict(wire=[]), 'trees': dict(stats=dict(trees_over_5m_neither_green_2025_nor_tall_2016=4)), 'houses_detached': dict(iou=.75, over_13=.04), 'flatgables': dict(flat=[]),
            'heights': [dict(err=.1, b6=1, height=9) for _ in range(1000)], 'footprints': dict(osm_now=dict(stats=dict(median_iou=.995, all_over_70=.98, missing_in_model=9, reference_buildings=700, compared=690))),
            'deckslab': dict(iou=.92), 'decks': [dict(model_w=9, lidar_w=9, absoff=.2) for _ in range(50)], 'roofsign': dict(wrong=5), 'inputs': {}}
    def score(self, *args, **change):
        for k, v in {**self.results, **change}.items(): self.put(f'out/{k}.json', v)
        r = self.run_script('60_score.py', *args, audit=self.audit); return r.returncode, r.stdout + r.stderr

    def test_all_pass(self): code, text = self.score('decks'); self.assertEqual(code, 0, text)

    def test_undone_repair(self):
        self.assertEqual(self.score()[0], 0); self.assertEqual(self.score('--accept')[0], 0)       # the trees are done
        lost = dict(self.results['canopy'], covered=.70, covered_woods=.70, bare_over_60=60)       # better than in December, and far worse than the repair
        code, text = self.score('decks', canopy=lost); self.assertNotEqual(code, 0, text); self.assertEqual(text.count('worse'), 3, text)
        self.assertEqual(self.score('--accept', canopy=lost)[0], 0); self.assertNotEqual(self.score('decks', canopy=lost)[0], 0, 'storing a worse run changes nothing')

    def test_more_ground_left_out(self):                            # calling bare woods cleared would raise the score
        self.assertEqual(self.score('decks')[0], 0); code, text = self.score('decks', canopy=dict(self.results['canopy'], cleared_m2=9000)); self.assertNotEqual(code, 0, text); self.assertEqual(text.count('worse'), 1, text)

    def test_undone_but_on_target(self):
        self.score('--accept'); self.assertNotEqual(self.score('decks', canopy=dict(self.results['canopy'], covered_woods=.901))[0], 0)

    def test_roofs_that_the_survey_missed(self):
        bad = self.results['heights'][:900] + [dict(err=9, b6=.3, height=14)]*100
        code, text = self.score('buildings', heights=bad); self.assertNotEqual(code, 0, text)

    def test_missing_buildings(self):
        gone = dict(self.results['footprints']['osm_now']['stats'], missing_in_model=330, all_over_70=.5, compared=350)
        code, text = self.score('buildings', footprints=dict(osm_now=dict(stats=gone))); self.assertNotEqual(code, 0, text)


class Measures(Folder):
    def test_cleared_ground(self):                                  # the map holds the listed patches and nothing else
        with open(f'{AUDIT}/baseline/cleared.json') as f: rows = json.load(f)
        m = np.array(Image.open(f'{AUDIT}/baseline/cleared.png')) > 0; self.assertEqual(m.shape, (2048, 2048)); self.assertEqual(int(m.sum()), sum(q['m2'] for q in rows))
        L, n = ndi.label(m, np.ones((3, 3))); self.assertEqual(n, len(rows))
        for k, c in enumerate(ndi.center_of_mass(m, L, range(1, n + 1))):
            q = min(rows, key=lambda q: np.hypot(q['x'] + 1023.5 - c[1], q['z'] + 1023.5 - c[0])); self.assertLess(np.hypot(q['x'] + 1023.5 - c[1], q['z'] + 1023.5 - c[0]), .2); self.assertEqual(q['m2'], int((L == k + 1).sum())); self.assertGreater(len(q['seen']), 10)

    def test_footprints_count_what_is_missing(self):
        at = [(x, z) for x in range(-200, 201, 100) for z in (-100, 0)]; ring = [lonlat(square(*q)) for q in at]
        xml = ['<osm>'] + [f'<node id="{k}{j}" lon="{lo:.8f}" lat="{la:.8f}"/>' for k, r in enumerate(ring) for j, (lo, la) in enumerate(r[:4])]
        xml += [f'<way id="{k}" version="1" timestamp="2020">' + ''.join(f'<nd ref="{k}{j}"/>' for j in (0, 1, 2, 3, 0)) + '<tag k="building" v="yes"/></way>' for k in range(len(at))] + ['</osm>']
        with open(f'{self.w}/meta/osm_now.xml', 'w') as f: f.write('\n'.join(xml))
        shapes = [dict(type='Feature', properties=dict(BUILD_ID=k, PRIM_OCC='', IMAGE_DATE='', PROP_ADDR=''), geometry=dict(type='Polygon', coordinates=[r])) for k, r in enumerate(ring)]
        self.put('dl/usa_structures/usa.json', dict(features=shapes)); self.put('dl/ms/ms_local.json', dict(features=shapes))
        np.lib.format.open_memmap(f'{self.w}/model/h_bare.npy', 'w+', '<i2', (8192, 8192)).flush(); np.zeros((1024, 1024), '<f4').tofile(f'{self.w}/model/model_ground.f32')
        part = lambda q: [[[round(v*10) for p in square(*q)[:4] for v in p]], 0, 90, [0], None, None, 0]
        for keep in (10, 6):
            self.put('model/city.json', dict(parts=[part(q) for q in at[:keep]]))
            r = self.run_script('08_footprints.py'); self.assertEqual(r.returncode, 0, r.stderr); s = self.get('footprints')['osm_now']['stats']
            self.assertEqual(s['missing_in_model'], 10 - keep); self.assertEqual(s['all_over_70'], keep/10); self.assertGreater(s['median_iou'], .98)

    def test_two_steep_places_on_one_street(self):
        g = np.zeros((513, 513), '<f4'); I = np.arange(513)*4 - 1024
        for at, high in ((-200, 7), (150, 8)): g += high*np.clip(1 - abs(I - at)/16, 0, 1)[None, :]
        g.tofile(f'{self.w}/model/model_nodes.f32')
        p = np.zeros(400, DTYPE); p['c'][:200] = 17; p['y'][:200] = 10; p['x'] = np.tile(np.linspace(300, 310, 200), 2); p['y'][200:] = 1; np.save(f'{self.w}/model/points.npy', p)
        self.put('model/city.json', dict(roads=[[[-4000, 0, 4000, 0], 80, 2, 'Made-up Street', 0]]))
        r = self.run_script('50_ground.py'); self.assertEqual(r.returncode, 0, r.stderr); s = self.get('ground')
        self.assertTrue(all(min(abs(q['x'] + 200), abs(q['x'] - 150)) < 25 for q in s['steep'])); self.assertEqual(s['steep_count'], 2, 'one for each mound'); self.assertEqual(s['steep_streets'], 1)

    def test_changed_evidence(self):
        audit = f'{self.w}/audit'; os.makedirs(f'{audit}/scripts'); shutil.copy(f'{AUDIT}/scripts/inputs.py', f'{audit}/scripts')
        with open(f'{self.w}/dl/a.npy', 'wb') as f: f.write(b'aerial')
        with open(f'{audit}/inputs.sha256', 'w') as f: f.write(hashlib.sha256(b'aerial').hexdigest() + '  dl/a.npy\n')
        for q in ('meta/osm_now.xml', 'dl/ms/ms_local.json', 'dl/usa_structures/usa.json'): self.put(q, {})
        self.assertEqual(self.run_script('inputs.py', self.w, f'{self.w}/out/inputs.json', audit=audit).returncode, 0); self.assertEqual(len(self.get('inputs')), 4)
        with open(f'{self.w}/dl/a.npy', 'wb') as f: f.write(b'another')
        r = self.run_script('inputs.py', self.w, audit=audit); self.assertNotEqual(r.returncode, 0); self.assertIn('dl/a.npy', r.stderr)


if __name__ == '__main__':
    unittest.main()
