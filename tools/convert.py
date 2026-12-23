# python convert.py scenes/market-square.glb : writes market-square.blend (pictures packed inside) and market-square.usdz beside it. Needs `pip install bpy`.
import bpy, sys, os
src = os.path.abspath(sys.argv[-1]); base = os.path.splitext(src)[0]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.unit_settings.system = 'METRIC'; bpy.ops.import_scene.gltf(filepath=src)
bpy.context.preferences.filepaths.save_version = 0; bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=base + '.blend', compress=True); print('wrote', base + '.blend', os.path.getsize(base + '.blend') >> 20, 'MB')
bpy.ops.wm.usd_export(filepath=base + '.usdz', export_materials=True, generate_preview_surface=True, use_instancing=True, export_textures_mode='NEW', convert_orientation=True, export_global_forward_selection='NEGATIVE_Z', export_global_up_selection='Y'); print('wrote', base + '.usdz', os.path.getsize(base + '.usdz') >> 20, 'MB')
