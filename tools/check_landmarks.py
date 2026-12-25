"""Check the exported landmarks in Blender. Run with python tools/check_landmarks.py and bpy installed."""
from pathlib import Path
from statistics import median

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]

def load(block):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path, = (root / 'scenes').glob(block + '-*.glb')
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
