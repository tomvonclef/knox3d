import { addToScene, createMeshFromData, createPbrMaterial, loadTexture2D, setMeshVisible } from '@babylonjs/lite';
import { joinEdges, patchPosition, ROW, terrainGeometry, terrainPatches } from './terrain-grid.js';

export async function createTerrain(engine, scene, repeat, signal) {
  const base = '/out/block-streaming-infinity/terrain';
  const response = await fetch(base + '.bin', { signal });
  if (!response.ok) throw new Error('Run prepare:infinity to build the fallback terrain.');
  const heights = new Int16Array(await response.arrayBuffer());
  if (heights.length !== ROW * ROW) throw new Error('Invalid terrain height grid.');
  if (repeat) joinEdges(heights);
  const baseColorTexture = await loadTexture2D(engine, base + '.webp', { srgb: true, invertY: false });
  signal.throwIfAborted();
  const material = createPbrMaterial({ baseColorTexture, metallicFactor: 0, roughnessFactor: 1 });
  const patches = [];
  for (const [x, z] of terrainPatches(repeat)) {
    const mesh = createMeshFromData(engine, 'Distant ground', ...terrainGeometry(heights, x, z));
    mesh.material = material;
    mesh.position.set(x, 0, z);
    addToScene(scene, mesh);
    patches.push({ x, z, mesh });
  }
  // Always run beneath the high-detail blocks, including during a jump,
  // a cancelled download, or a budget exclusion. No per-arrival work.
  let lastX, lastZ;
  return {
    update(originX, originZ) {
      if (lastX === originX && lastZ === originZ) return;
      lastX = originX;
      lastZ = originZ;
      for (const { x, z, mesh } of patches) {
        const u = patchPosition(x, originX, repeat), v = patchPosition(z, originZ, repeat);
        if (repeat) mesh.position.set(u, 0, v);
        else setMeshVisible(mesh, u !== undefined && v !== undefined);
      }
    },
  };
}
