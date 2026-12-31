import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { aerialColor, roofTone } from '../src/roofColor.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { landmarkMeshes } from '../tools/level.js';

// A roof drawn as the top of a box must not color the box's sides too. The
// edge of a thin roof slab, up to 26 cm, may.
test('no landmark wall has the color of a roof', async () => {
  const { city } = await loadWorld(read), { meshes } = await landmarkMeshes();
  const key = c => c.map(v => v.toFixed(4)).join(), tones = new Set(city.parts.filter(p => p[0][0]?.length).map(p => key(roofTone(aerialColor(p[5], p[4]))[0])));
  const walls = new Map(), [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (const m of meshes) {
    const { index, attributes: { position, color } } = m.geometry, n = (index ?? position).count;
    if (!color) continue;
    m.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i += 3) {
      const id = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
      if (!tones.has(key([0, 1, 2].map(k => color.getComponent(id[0], k))))) continue;
      [a, b, c].forEach((v, k) => v.fromBufferAttribute(position, id[k]).applyMatrix4(m.matrixWorld));
      const long = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
      const up = b.clone().sub(a).cross(c.clone().sub(a)), twice = up.length();
      if (twice < .001 || Math.abs(up.y) > .3 * twice || twice / long < .26) continue;
      walls.set(m.name, (walls.get(m.name) ?? 0) + twice / 2);
    }
  }
  assert.deepEqual([...walls].map(([name, area]) => `${name}: ${area.toFixed(1)} m²`), []);
});
