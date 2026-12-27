"""Check the exported landmarks in Blender. Run with python tools/check_landmarks.py and bpy installed."""
from pathlib import Path
from statistics import median
import sys

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]

def load(block, folder=root / 'scenes'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path, = folder.glob(block + '-*.glb')
    bpy.ops.import_scene.gltf(filepath=str(path))
    bpy.context.view_layer.update()
    return bpy.data.objects

def check_roof(block, building, x, z, survey):
    # Sample the 4 m square at 1 m intervals. Blender's Y points north.
    obj = load(block)[building]
    local = obj.matrix_world.inverted()
    down = local.to_3x3() @ Vector((0, 0, -1))
    heights = []
    for i in range(-2, 2):
        for j in range(-2, 2):
            start = local @ Vector((x + i + .5, -(z + j + .5), 200))
            hit, point, _, _ = obj.ray_cast(start, down)
            assert hit, (building, i, j)
            heights.append((obj.matrix_world @ point).z)
    h = median(heights)
    print(f'{building} roof {h:.2f} m, 2016 LiDAR {survey:.1f} m')
    assert abs(h - survey) < 1, (building, h, survey)

def check_points(block, name, points, folder=root / 'scenes'):
    # A 4 m median would blur the slender cross and mix the pool with
    # the deck. Cast individual rays into the named, exported mesh.
    obj = load(block, folder)[name]
    local = obj.matrix_world.inverted()
    down = local.to_3x3() @ Vector((0, 0, -1))
    for x, z, expected in points:
        hit, point, _, _ = obj.ray_cast(local @ Vector((x, -z, 150)), down)
        assert hit, (name, x, z)
        height = (obj.matrix_world @ point).z
        print(f'{name} at {x}, {z} measured {height:.2f} m, expected {expected:.2f} m')
        assert abs(height - expected) < .15, (name, x, z, height, expected)
    return obj


def check_showroom(obj):
    # West from North Gay. Check both lines plus the painted offset
    # and keyline left of the F. The opening in the O reveals the ribs.
    local = obj.matrix_world.inverted()
    west = local.to_3x3() @ Vector((-1, 0, 0))
    for z, y, expected in [
        (-1002.863, 39.4, -212.557), (-1006.013, 38.73, -212.566),
        (-1009.853, 39.7, -212.577), (-1006.543, 38.35, -212.567),
        (-1015.733, 37.64, -212.593), (-1006.333, 37.86, -212.567),
        (-1006.381, 37.86, -212.567), (-1011.923, 39.3, -212.603),
        # The sloped fabric and the bottom of a scallop.
        (-1009.514, 37, -212.113), (-1009.386, 36.45, -211.404),
        # Through the two displays and entry, then at the OPEN sign.
        (-1004.749, 34.48, -213.969), (-1009.568, 34.78, -214.526),
        (-1015.290, 35.27, -217.147), (-1011.232, 34.285, -212.887),
    ]:
        hit, point, _, _ = obj.ray_cast(local @ Vector((-205, -z, y)), west)
        assert hit, (obj.name, z, y)
        x = (obj.matrix_world @ point).x
        assert abs(x - expected) < .005, (obj.name, z, y, x, expected)
    print('517 North Gay lettering, ribs, striped canopy and display windows in b0 passed')


if __name__ == '__main__':
    if not bpy.app.background:
        raise RuntimeError('Run this check in a fresh background Blender process.')
    objects = load('a4')
    assert 'tennessee_amphitheater_canopy' in objects and 'tennessee_amphitheater' in objects
    assert 'building_b0490' not in objects
    objects = load('c1')
    sterchi = objects['sterchi_lofts']
    for sign in ('sterchi_blade_north', 'sterchi_blade_south', 'sterchis', 'sterchi_loft_apartments'):
        assert sign in objects, sign
    north = [(sterchi.matrix_world @ Vector(p)).y for p in sterchi.bound_box]
    assert min(north) < 640 < max(north)
    check_roof('d2', 'first_presbyterian_church', 404, -166, 45.0)
    check_roof('d4', 'andrew_johnson_building', 428, 176, 40.4)
    assert 'building_b0185' not in bpy.data.objects
    # Include props and any other geometry above the hotel terrace.
    deps = bpy.context.evaluated_depsgraph_get()
    hit, point, *_ = bpy.context.scene.ray_cast(deps, (426.9, -169.7, 200), (0, 0, -1))
    assert hit and 39 < point.z < 42, point
    check_points('b1', 'immaculate_conception_church', [
        (-94.570, -486.432, 89.54), (-88.325, -472.410, 63.97)])
    assert 'building_b0397' not in bpy.data.objects
    check_points('c2', 'embassy_suites', [
        (185.944, -227.336, 96.92), (204.311, -235.428, 92.92),
        (198.602, -233.131, 98.15)])

    # Each fold between two faces of the glass spine has a single rail.
    check_points('b3', 'convention_center_front', [
        (-161.732, 71.181, 41.55), (-192.948, 85.396, 41.55),
        (-220.888, 98.118, 41.55)])

    # Sample the upper roofs and the exposed podium independently. The
    # cooler and mechanical units are in the separate roof_units mesh.
    check_points('b4', 'knoxville_convention_center_roofs', [
        (-204.481, 120.260, 37.47), (-206.033, 143.915, 37.99),
        (-160.803, 105.286, 32.82), (-156.935, 180.680, 39.54),
        (-176.110, 250.969, 28.82), (-184.339, 254.615, 22.65),
        (-180.902, 267.311, 24.08)])
    check_points('b4', 'building_b0203', [
        (-169.657, 122.333, 31.70), (-184.727, 157.445, 31.70)])
    check_points('b4', 'convention_center_dome', [
        (-99.066, 199.964, 38.43), (-93.397, 197.453, 34.38)])

    # The edge blocks are built on demand, outside the tracked scenes.
    if '--tiers' in sys.argv:
        folder = Path(sys.argv[sys.argv.index('--tiers') + 1])
        check_points('a6', 'neyland_parking_garage', [
            (-310.136, 912.559, 23.81), (-340.175, 980.187, 20.47),
            (-279.064, 926.360, 20.47), (-403.501, 1122.756, 23.97),
            (-376.113, 1006.899, 20.31),
            (-369.715, 1009.741, 20.36), (-365.146, 1011.770, 24.60)], folder)
        row = check_points('b0', 'north_gay_517_and_adjoining_roofs', [
            (-227.388, -1056.158, 40.58), (-266.550, -1042.768, 40.90),
            (-266.808, -1013.800, 40.43), (-253.763, -1001.045, 42.58),
            (-217.966, -984.205, 40.96), (-223.536, -1066.940, 40.72),
            (-229.895, -1075.411, 39.79), (-215.938, -1074.321, 40.15),
            (-268.908, -1051.107, 40.72), (-220.093, -1046.831, 40.55),
            (-243.200, -1033.521, 40.58), (-246.370, -1018.623, 40.47),
            (-245.541, -1003.572, 40.30), (-243.586, -1002.918, 42.85)], folder)
        check_showroom(row)
        check_points('b0', 'roof_units', [
            (-246.924, -1014.102, 41.36), (-246.870, -1012.232, 41.91),
            (-247.004, -1010.517, 41.38)], folder)
