"""Run with python3 -m unittest discover -s test -p test_refine_edges.py from the repo root."""
import unittest

import numpy as np

from tools.refine_edges import edge_score, edges, refine


class TestRegistration(unittest.TestCase):
    def setUp(self):
        # Front-facing rectangles at three depths. At f=180 a 10 cm
        # translation shifts their projections left by 3, 2 and 1 px.
        self.depth = np.zeros((360, 480))
        self.render = np.zeros_like(self.depth)
        self.photo = np.zeros_like(self.depth)
        self.camera = '0,0,0,0,0,-10@2.87@90@0'
        for j in range(6):
            for i in range(8):
                x, y = 60*i+9, 60*j+9
                dx = (i+j) % 3 + 1
                self.depth[y-6:y+48,x-6:x+48] = dx / 18
                self.render[y:y+42,x:x+42] = 220
                self.photo[y:y+42,x-dx:x+42-dx] = 220

    def test_recovers_lateral_parallax(self):
        r = refine(self.camera, self.depth, self.render, self.photo)
        view, t, fov, roll = r['camera'].split('@')
        xyz = [float(x) for x in view.split(',')[:3]]
        self.assertAlmostEqual(xyz[0], .1, delta=.02)
        self.assertLess(np.linalg.norm(xyz[1:]), .01)
        self.assertAlmostEqual(float(roll), 0, delta=.02)
        self.assertEqual(float(t), 2.87)
        self.assertEqual(float(fov), 90.)
        self.assertGreater(r['checkSamples'], 100)

    def test_identity_is_stable_and_score_symmetric(self):
        r = refine(self.camera, self.depth, self.render, self.render, fit_fov=True)
        self.assertLess(r['shiftMeters'], 1e-7)
        self.assertEqual(r['fullFrameBefore'], 100.)
        a, b = edges(self.render), edges(np.roll(self.photo, 7, axis=0))
        self.assertEqual(edge_score(a, b), edge_score(b, a))
        self.assertLess(edge_score(a, b), 100.)

    def test_empty_scene_and_wrong_shape_fail(self):
        for d in [self.depth[:300], self.depth*0]:
            with self.assertRaises(ValueError):
                refine(self.camera, d, self.render, self.photo)
        with self.assertRaises(ValueError):
            refine(self.camera, self.depth, self.render, self.photo*0)

    def test_frozen_landmarks_resist_sliding_and_ignore_checks(self):
        matches = dict(size=[480, 360], points=[
            dict(world=[x, y, -d], photo=[240+180*x/d, 180-180*y/d], normal=[1, 0])
            for d in (6, 9, 18) for x in (-3, 3) for y in (-2, 2)])

        def solve():
            return refine(self.camera, self.depth, self.render, self.photo, landmarks=matches)

        trial = solve()
        self.assertLess(trial['shiftMeters'], .085)
        matches['points'].append(dict(check=True, world=[0, 0, -2], photo=[30, 0]))
        self.assertEqual(trial, solve())
        matches['points'][0]['group'] = matches['points'][-1]['group'] = 'same'
        with self.assertRaisesRegex(ValueError, 'whole feature'):
            solve()
        matches['size'].reverse()
        with self.assertRaisesRegex(ValueError, 'resolution'):
            solve()
