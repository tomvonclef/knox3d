import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Path, PlaneGeometry, Shape, ShapeGeometry, Vector2 } from 'three';
import { addWater, waterGeometry } from '../tools/water.js';
import { Glb } from '../tools/glb.js';

function water(geometry, kind, height) {
  const mesh = new Mesh(geometry.rotateX(-Math.PI / 2));
  mesh.position.y = height;
  mesh.userData.water = kind;
  mesh.updateMatrixWorld();
  return mesh;
}

function area({ position: p, normal, index }) {
  let sum = 0;
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
    const twice = (p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]);
    assert.ok(twice > 0);
    assert.equal(normal[a + 1], 1);
    sum += twice / 2;
  }
  return sum;
}

test('adjacent blocks split a lake through an island, keeping world-space ripple coordinates', () => {
  const ring = r => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => new Vector2(x, y));
  const lake = new Shape(ring(6));
  lake.holes.push(new Path(ring(2)));
  const mesh = water(new ShapeGeometry(lake), 'lake', 13.82);
  mesh.position.x = -256;
  mesh.position.z = 128;
  mesh.updateMatrixWorld();
  const left = waterGeometry(mesh, [-272, 120, -256, 136]);
  const right = waterGeometry(mesh, [-256, 120, -240, 136]);
  assert.equal(area(left), 64);
  assert.equal(area(right), 64);
  function seam({ position, uv }, edge) {
    const shared = [];
    for (let i = 0; i < position.length / 3; i++) {
      assert.equal(position[i * 3 + 1], Math.fround(13.82));
      assert.ok(Math.abs(position[i * 3]) <= 8);
      if (position[i * 3] === edge) shared.push([position[i * 3 + 2], uv[2 * i], uv[2 * i + 1]]);
    }
    return shared.sort((a, b) => a[0] - b[0]);
  }
  const points = seam(left, 8);
  assert.ok(points.length >= 4 && points.every(([z]) => Math.abs(z) >= 2));
  assert.deepEqual(points, seam(right, -8));
  assert.equal(waterGeometry(mesh, [-257, 127, -255, 129]), null);
  assert.equal(waterGeometry(mesh, [-250, 120, -234, 136]), null);
});

test('a small block entirely inside a large water surface retains both triangles', () => {
  const mesh = water(new PlaneGeometry(200, 200).toNonIndexed(), 'pond', 36.56);
  const pond = waterGeometry(mesh, [7, 12, 11, 16]);
  assert.equal(area(pond), 16);
  assert.ok(pond.position.every((v, i) => i % 3 === 1 ? v === Math.fround(36.56) : Math.abs(v) <= 2));
});

test('river follows sloping terrain with wet, dry and exactly level corners', async () => {
  const river = water(new PlaneGeometry(8192, 8192), 'river', .15), box = [0, 0, 4, 4];
  const slope = (a, b) => [0, a, 0, 0, a, 4, 4, b, 0, 4, b, 0, 0, a, 4, 4, b, 4];
  const part = waterGeometry(river, box, slope(-.85, 1.15));
  assert.equal(area(part), 8);
  assert.equal(part.tangent.length, part.position.length / 3 * 4);
  assert.deepEqual([...part.tangent.slice(0, 4)], [1, 0, 0, -1]);
  assert.ok(part.position.every((v, i) => i % 3 === 0 ? v <= 0 : i % 3 !== 1 || v === Math.fround(.15)));
  assert.equal(area(waterGeometry(river, box, slope(-1, -2))), 16);
  assert.equal(area(waterGeometry(river, box, slope(-1, .15))), 16);
  // A surveyed height of 15 cm can decode to either side of the plane.
  assert.equal(waterGeometry(river, box, slope(-1, Math.fround(.15))).index.length, 6);
  assert.equal(waterGeometry(river, box, slope(.15 - 1e-7, 1)), null);
  const glb = new Glb();
  assert.equal(await addWater(glb, 0, [river], box, slope(.15, 2)), 0);
  assert.equal(glb.j.images.length + glb.j.materials.length + glb.j.nodes.length, 0);
});

test('a stream keeps its slope where a block cuts it', () => {
  // Falls 1 m over 8 m to the east
  const g = new PlaneGeometry(8, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -p.getX(i) / 8);
  const part = waterGeometry(water(g, 'lake', 35), [0, -4, 2, 4]);
  assert.equal(area(part), 4);
  for (let i = 0; i < part.position.length; i += 3) assert.ok(Math.abs(part.position[i + 1] - (35 - (part.position[i] + 1) / 8)) < 1e-5);
});

test('water exports its tangent frame as a glTF four-component attribute', async () => {
  const lake = water(new PlaneGeometry(8, 8), 'lake', 13.82);
  const geometry = waterGeometry(lake, [-2, -2, 2, 2]);
  const glb = new Glb();
  glb.node({ mesh: glb.mesh('lake', [geometry]) });
  const bytes = await glb.done().arrayBuffer();
  const size = new DataView(bytes).getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, size)));
  const attrs = json.meshes[0].primitives[0].attributes;
  const tangent = json.accessors[attrs.TANGENT];
  assert.equal(tangent.type, 'VEC4');
  assert.equal(tangent.componentType, 5126);
  assert.equal(tangent.count, json.accessors[attrs.POSITION].count);
  const view = json.bufferViews[tangent.bufferView];
  assert.deepEqual(new Float32Array(bytes, 28 + size + view.byteOffset, tangent.count * 4), geometry.tangent);
});
