import {
  addToScene, createMeshFromData, createPbrMaterial, enableThinInstanceDynamicDrawCount,
  loadTexture2D, onBeforeRender, setPbrAlphaCutoff, setThinInstanceColors, setThinInstanceCount, setThinInstances,
} from '@babylonjs/lite';

const base = '/out/block-streaming-infinity/';
async function fetchPlants(file, signal) {
  const response = await fetch(base + file, { signal });
  if (!response.ok) throw new Error(file + ' returned HTTP ' + response.status);
  return response;
}

// Each kind has a run of column-major transforms followed by its RGBA tints.
export function plantGroups(data, counts) {
  let start = 0;
  const groups = counts.map(count => {
    const colors = start + 16 * count, end = colors + 4 * count;
    const group = { count, matrices: data.subarray(start, colors), colors: data.subarray(colors, end) };
    start = end;
    return group;
  });
  if (start !== data.length) throw new Error('Unexpected vegetation data size');
  return groups;
}

// One draw per kind and material, even across block boundaries. Repack only
// after arrivals or evictions, keeping the buffer capacity at its high water mark.
export function updatePlants({ meshes, crown }, kind, active) {
  let count = 0;
  for (const block of active) count += block.groups[kind].count;
  if (!crown.thinInstances || count > crown.thinInstances.matrices.length / 16) {
    const capacity = 2 ** Math.ceil(Math.log2(Math.max(1, count)));
    const matrices = new Float32Array(capacity * 16);
    for (const mesh of meshes) setThinInstances(mesh, matrices, capacity);
    setThinInstanceColors(crown, new Float32Array(capacity * 4));
  }
  const { matrices, colors } = crown.thinInstances;
  // Only the root takes a world-sized translation. Adjacent copies differ
  // by a whole survey width, calculated before packing into float32.
  const { dx = 0, dz = 0 } = active.values().next().value ?? {};
  let cursor = 0;
  for (const block of active) {
    const group = block.groups[kind];
    matrices.set(group.matrices, 16 * cursor);
    colors.set(group.colors, 4 * cursor);
    for (let i = cursor; i < cursor + group.count; i++) {
      matrices[16 * i + 12] += block.dx - dx;
      matrices[16 * i + 14] += block.dz - dz;
    }
    cursor += group.count;
  }
  for (const mesh of meshes) {
    mesh.position.set(dx, 0, dz);
    setThinInstanceCount(mesh, count);
  }
  setThinInstanceColors(crown, colors);
}

export async function createVegetation(engine, scene, tiles, signal) {
  const { counts, shapes } = await (await fetchPlants('vegetation.json', signal)).json();
  for (const { id } of tiles) if (!counts[id]) throw new Error('Missing vegetation for ' + id);
  const baseColorTexture = await loadTexture2D(engine, base + 'leaves.png', { srgb: true });
  const bark = createPbrMaterial({ baseColorFactor: [.13, .11, .088, 1], metallicFactor: 0, roughnessFactor: .95 });
  const leaves = createPbrMaterial({ baseColorTexture, doubleSided: true, metallicFactor: 0, roughnessFactor: .95 });
  setPbrAlphaCutoff(leaves, .38);
  const active = new Set();
  const pools = shapes.map((shape, kind) => {
    const positions = new Float32Array(shape.positions), normals = new Float32Array(shape.normals);
    const crown = createMeshFromData(engine, 'leaves-' + kind, positions, normals, new Uint32Array(shape.leaves),
      new Float32Array(shape.uv), undefined, undefined, new Float32Array(shape.colors));
    crown.material = leaves;
    const meshes = [crown];
    if (shape.wood.length) {
      const trunk = createMeshFromData(engine, 'bark-' + kind, positions, normals, new Uint32Array(shape.wood));
      trunk.material = bark;
      meshes.push(trunk);
    }
    const pool = { crown, meshes };
    updatePlants(pool, kind, active);
    for (const mesh of meshes) {
      enableThinInstanceDynamicDrawCount(mesh);
      addToScene(scene, mesh);
    }
    return pool;
  });
  let dirty = false;
  onBeforeRender(scene, () => {
    if (!dirty) return;
    pools.forEach((pool, kind) => updatePlants(pool, kind, active));
    dirty = false;
  });
  return {
    // One mat4 per mesh plus a tint on each crown. Allow for capacity doubling.
    bytes: tile => counts[tile.id].reduce((n, count, i) => n + count * (64 * pools[i].meshes.length + 16) * 2, 0),
    async load({ id }, request) {
      const data = new Float32Array(await (await fetchPlants('plants-' + id + '.bin', request)).arrayBuffer());
      return ({ dx, dz, sx = 1, sz = 1 }) => {
        // Reflections edit their own matrices. Keep the source immutable.
        const values = sx < 0 || sz < 0 ? data.slice() : data;
        const block = { dx, dz, groups: plantGroups(values, counts[id]) };
        // Reflect positions and yaw once on arrival. Keep each plant's
        // handedness so its bark still faces out in a shared draw.
        if (values !== data) for (const { matrices } of block.groups) {
          for (let i = 0; i < matrices.length; i += 16) {
            for (let j = i; j < i + 16; j += 4) {
              matrices[j] *= sx;
              matrices[j + 2] *= sz;
            }
            if (sx !== sz) for (let k = 0; k < 3; k++) matrices[i + k] *= -1;
          }
        }
        return {
          count: data.length / 20,
          place() { active.add(block); dirty = true; },
          dispose() { if (active.delete(block)) dirty = true; },
        };
      };
    },
  };
}
