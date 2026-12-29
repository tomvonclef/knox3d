import {
  addMeshLoDToScene, createMeshLoDInstance, disposeMeshLoDAsset, loadMeshLoD,
  removeMeshLoDFromScene, setMeshoptBaseUrl, whenSceneBuildsComplete,
} from '@babylonjs/lite';
import { formats } from '../../src/blockTextures.js';
import { blockBytes } from './budget.js';
import { loadPartMaterial } from './material.js';

export {
  addToScene, createDirectionalLight, createEngine, createFreeCamera, createHemisphericLight,
  createSceneContext, onEngineDeviceLost, onEngineGpuError, registerScene, renderFrame, resizeEngine,
} from '@babylonjs/lite';

export async function cityLoader(engine, scene, signal) {
  setMeshoptBaseUrl('/out/block-streaming-infinity/');
  const base = new URL('/out/block-streaming-city/', location.href);
  const response = await fetch(new URL('manifest.json', base), { signal });
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) {
    throw new Error('City assets missing. Run npm run prepare:city and reload.');
  }
  const { tiles } = await response.json();
  const format = formats.find(f => engine._device.features.has(f.feature));
  if (!format) throw new Error('City textures require ASTC or BC compression.');
  for (const tile of tiles) tile.gpuBytes = blockBytes(tile, format);
  return { tiles, load };

  async function load(tile, request) {
    const rows = tile.parts;
    if (!rows?.length) throw new Error('No city data for ' + tile.id);
    const loaded = [];
    function dispose() {
      for (const { instance, asset, look } of loaded) {
        if (instance) removeMeshLoDFromScene(scene, instance);
        disposeMeshLoDAsset(asset);
        look?.dispose();
      }
      loaded.length = 0;
    }
    // Parts contain absolute map coordinates. Only the translation changes
    // as we cross a seam or place another copy of a downtown block.
    function place(originX, originZ) {
      for (const { instance } of loaded) {
        instance.position.set(tile.dx - originX, 0, tile.dz - originZ);
        instance.visible = true;
      }
    }
    try {
      for (const part of rows) {
        request.throwIfAborted();
        const asset = await loadMeshLoD(engine, new URL(part.file, base).href, {
          signal: request, cacheCapacityBytes: part.total, cacheBudgetBytes: part.total,
          cpuPageCacheBytes: 1024 * 1024, maxConcurrentRequests: 3,
        });
        const item = { asset };
        loaded.push(item);
        item.look = await loadPartMaterial(engine, part, base, request, format);
        item.instance = createMeshLoDInstance(asset, item.look.material, { name: part.file, visible: false });
      }
      request.throwIfAborted();
      for (const { instance } of loaded) addMeshLoDToScene(scene, instance);
      await whenSceneBuildsComplete(scene);
      request.throwIfAborted();
      return { place, dispose, loaded };
    } catch (error) {
      dispose();
      throw error;
    }
  }
}
