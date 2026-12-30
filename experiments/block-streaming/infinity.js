import {
  addMeshLoDToScene, createMeshLoDInstance, disposeMeshLoDAsset, loadMeshLoD,
  removeMeshLoDFromScene, setMeshoptBaseUrl, whenSceneBuildsComplete,
} from '@babylonjs/lite';
import { formats } from '../../src/blockTextures.js';
import { blockCost } from './budget.js';
import { loadPartMaterial } from './material.js';
import { createTerrain } from './terrain.js';
import { createVegetation } from './vegetation.js';

export {
  addToScene, createDirectionalLight, createEngine, createFreeCamera, createHemisphericLight,
  createSceneContext, enableMirroredMeshes, enableSurfaceResizeObserver, onEngineDeviceLost, onEngineGpuError,
  registerScene, renderFrame, resizeEngine,
} from '@babylonjs/lite';

export async function cityLoader(engine, scene, signal, repeat, pacing) {
  setMeshoptBaseUrl('/out/block-streaming-infinity/');
  const base = new URL('/out/block-streaming-city/', location.href);
  const response = await fetch(new URL('manifest.json', base), { signal });
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) {
    throw new Error('City assets missing. Run npm run prepare:city and reload.');
  }
  const { tiles } = await response.json();
  const format = formats.find(f => engine._device.features.has(f.feature));
  if (!format) throw new Error('City textures require ASTC or BC compression.');
  const terrain = await createTerrain(engine, scene, repeat, signal);
  const vegetation = await createVegetation(engine, scene, tiles, signal);
  for (const tile of tiles) {
    const { gpuBytes, copyBytes } = blockCost(tile, format, vegetation.bytes(tile));
    tile.gpuBytes = gpuBytes;
    if (repeat) tile.copyBytes = copyBytes;
  }
  return { tiles, terrain, prepare };

  async function prepare(tile, request, scheduler) {
    const rows = tile.parts;
    if (!rows?.length) throw new Error('No city data for ' + tile.id);
    const parts = [];
    function dispose() {
      for (const { asset, look } of parts) {
        if (asset) disposeMeshLoDAsset(asset);
        look?.dispose();
      }
    }
    try {
      for (const part of rows) {
        request.throwIfAborted();
        const item = { name: part.file, users: 0 };
        parts.push(item);
        async function geometry(signal) {
          const ranges = scheduler?.ranges(part);
          item.asset = await loadMeshLoD(engine, new URL(part.file, base).href, {
            request: ranges, signal, cacheCapacityBytes: part.total, cacheBudgetBytes: part.total,
            cpuPageCacheBytes: 1024 * 1024, maxConcurrentRequests: 3, yieldAfterMs: 4,
          });
          ranges?.ready();
        }
        async function material(signal) {
          item.look = await loadPartMaterial(engine, part, base, signal, format, scheduler ?? pacing);
        }
        if (scheduler) await scheduler.loadPair(request, geometry, material);
        else {
          await geometry(request);
          await material(request);
        }
      }
      const plants = await vegetation.load(tile, scheduler?.deadline(request) ?? request);
      return { dispose, instantiate: (copy, signal) => instantiate(parts, plants(copy), copy, signal, scheduler) };
    } catch (error) {
      dispose();
      throw error;
    }
  }

  async function instantiate(parts, plants, tile, signal, scheduler) {
    const loaded = [];
    function dispose() {
      plants.dispose();
      for (const { instance, part } of loaded) {
        removeMeshLoDFromScene(scene, instance);
        part.users--;
      }
    }
    try {
      for (const part of parts) {
        if (scheduler && !part.users) {
          await scheduler.builds.take(signal);
          // A reflected copy may have started the same batch while we waited.
          if (part.users || signal.aborted) scheduler.builds.refund();
          signal.throwIfAborted();
        }
        const { asset, look, name } = part;
        const instance = createMeshLoDInstance(asset, look.material, { name, visible: false });
        instance.position.set(tile.dx, 0, tile.dz);
        if (repeat) instance.scaling.set(tile.sx, 1, tile.sz);
        loaded.push({ asset, instance, part });
        part.users++;
        addMeshLoDToScene(scene, instance);
      }
      await whenSceneBuildsComplete(scene);
      return { place: plants.place, dispose, loaded, plants: plants.count };
    } catch (error) {
      dispose();
      throw error;
    }
  }
}
