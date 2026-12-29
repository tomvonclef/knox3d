"""Run with python3 -m unittest discover -s test -p test_fit_multiview.py."""
import json
from pathlib import Path
import tempfile
import unittest

import numpy as np
from PIL import Image

from tools.fit_multiview import fit, load, pair_error, parse, plumb, project, rays, tile_scores, triangulate


class MultiView(unittest.TestCase):
    def setUp(self):
        self.size = np.array([[800, 600], [800, 600]])
        self.cams = np.array([parse(f'{x},0,0,{x},0,-10@2.5@90@0', self.size[0])[0]
                              for x in (-2, 2)])
        self.ids = [0, 1]
        # Exact projections of (0, 1, -10) with f = 300.
        self.pixels = np.array([[460., 270.], [340., 270.]])

    def test_geometry_and_epipolar_line(self):
        xyz, angle, front = triangulate(self.cams[:, :3], rays(
            self.cams, self.size, self.ids, self.pixels))
        self.assertTrue(front)
        self.assertGreater(angle, 20)
        np.testing.assert_allclose(xyz, [0, 1, -10], atol=1e-9)
        np.testing.assert_allclose(project(self.cams, self.size, self.ids, xyz), self.pixels)
        self.assertAlmostEqual(pair_error(self.cams, self.size, self.ids, self.pixels), 0)
        self.pixels[1] += [50, 5]
        self.assertAlmostEqual(pair_error(self.cams, self.size, self.ids, self.pixels), 8)
        self.cams[1] = self.cams[0]
        self.assertIsNone(pair_error(self.cams, self.size, self.ids, self.pixels))

    def test_vertical_vanishing_point_at_infinity_and_with_roll(self):
        line = np.array([[300, 30, 300, 500]])
        self.assertAlmostEqual(plumb(self.cams, self.size, [0], line)[0], 0)
        self.cams[0, 5] = .1
        self.assertAlmostEqual(abs(plumb(self.cams, self.size, [0], line)[0]), 470*np.sin(.1))
        self.cams[1, 4:6] = [.25, -.13]
        p = project(self.cams, self.size, [1, 1], [[1, 2, -10], [1, 0, -10]])
        self.assertAlmostEqual(plumb(self.cams, self.size, [1], p.reshape(1, 4))[0], 0)

    def scene(self):
        views = {}
        for i, x in enumerate((-2, 2)):
            start = x + (.15 if i else -.1)
            points = [dict(world=[u, v, -d], photo=[400+300*(u-x)/d, 300-300*v/d])
                      for u in (-3, 0, 3) for v in (-2, 2) for d in (6, 14)]
            views[str(i)] = dict(size=[800, 600], mm=13, points=points,
                                start=f'{start},0,0,{start},0,-10@2.5@90@0')
        return dict(views=views, tracks=[dict(name='roof', views={'0': [460, 270], '1': [340, 270]})])

    def test_recovers_both_eyes_and_landmark_without_using_checks(self):
        data = self.scene()
        first = fit(data, fixed_lens=True)
        data['checks'] = [dict(name='bad check', views={'0': [650, 370], '1': [320, 190]})]
        second = fit(data, fixed_lens=True)
        self.assertEqual(first['views'], second['views'])
        self.assertGreater(second['checks'][0]['after'], 100)
        for k, x in [('0', -2), ('1', 2)]:
            camera = first['views'][k]['camera']
            self.assertAlmostEqual(float(camera.split(',')[0]), x, delta=.01)
            self.assertIn('@2.5@90.', camera)
        np.testing.assert_allclose(first['tracks'][0]['world'], [0, 1, -10], atol=.015)

    def test_weak_rays_and_check_reuse(self):
        data = self.scene()
        data['tracks'][0]['views']['1'] = [460, 270]
        self.assertTrue(fit(data)['rejected'])
        data['views']['0']['points'][0]['check'] = True
        data['tracks'][0]['views']['0'] = 0
        with self.assertRaisesRegex(ValueError, 'full fit'):
            fit(data)

    def test_dense_identity_and_metadata_mismatch(self):
        data = self.scene()
        data['tracks'] = []
        pixels = np.zeros((600, 800), dtype=np.uint8)
        for x in range(10, 780, 60):
            pixels[20:580, x:x+25] = 255
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for k, v in data['views'].items():
                v['start'] = v['start'].replace('-2.1', '-2').replace('2.15', '2')
                (root / (k+'.camera.json')).write_text(json.dumps(dict(size=v['size'], camera=v['start'])))
                np.full(pixels.shape, .1, dtype='<f4').tofile(root / (k+'.depth'))
                for suffix in ('.png', '.photo.jpg'):
                    Image.fromarray(pixels).save(root / (k+suffix), format='PNG')
            result = fit(data, frames=root, fixed_lens=True)
            self.assertLess(result['views']['0']['shiftMeters'], 1e-6)
            data['views']['0']['start'] += '0'
            with self.assertRaisesRegex(ValueError, 'starting camera'):
                fit(data, frames=root)

    def test_seven_views(self):
        data = load(Path('checks/camera-registration/multiview.json'))
        result = fit(data)
        self.assertEqual(len(result['views']), 7)
        self.assertEqual(len(result['tracks']), 43)
        self.assertEqual(len(result['checks']), 20)
        self.assertEqual(result['frozen']['after']['count'], 34)
        self.assertAlmostEqual(result['frozen']['before']['rms'], 5.1665, places=3)
        self.assertTrue(any(t['weak'] for t in result['tracks']))
        json.dumps(result, allow_nan=False)

    def test_tile_borders_do_not_cut_matches(self):
        with tempfile.TemporaryDirectory() as folder:
            files = [Path(folder)/name for name in ('reference.png', 'trial.png')]
            for i, path in enumerate(files):
                pixels = np.zeros((600, 800), dtype=np.uint8)
                pixels[:, 199+2*i:] = 255
                Image.fromarray(pixels).save(path)
            a, b = tile_scores(files[0], files)
            self.assertEqual(a['percent'], 100)
            self.assertEqual(b['percent'], 100)
            self.assertEqual(len(b['tiles']), 16)
            self.assertEqual(b['tiles']['A1']['percent'], 100)
            self.assertEqual(b['tiles']['A2']['percent'], 100)
            self.assertIsNone(b['tiles']['A3']['percent'])
