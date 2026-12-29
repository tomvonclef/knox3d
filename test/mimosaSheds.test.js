import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { mimosaShed } from '../src/mimosaSheds.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { within } from '../tools/parts.js';

const W = await loadWorld(read), g = new Geo();
const parts = W.city.parts.filter(p => mimosaShed(p, g));
const sheds = new Mesh(g.done(), new MeshBasicMaterial());
const c = Math.cos(.4206), s = Math.sin(.4206);
const point = (u, v) => [510.23 + c*u + s*v, 955.82 - s*u + c*v];
const ray = (x, z) => new Raycaster(new Vector3(x, 50, z), new Vector3(0, -1, 0)).intersectObject(sheds);

test('Mimosa roofs follow the shallow gable, higher street edge and stepped west shed', () => {
  assert.equal(parts.length, 4);
  for (const [u, v, y] of [
    [21, 13.35, 32.5], [21, 15, 31.87], [21, 18.7, 32.16], [21, 22, 31.87],
    [36, 25, 31.25], [-33, 12, 28.5], [-28.4, 12, 30], [-27, 12, 28.54], [-24, 12, 27.92]
  ]) {
    const [x, z] = point(u, v), hit = ray(x, z)[0];
    assert.ok(hit && Math.abs(hit.point.y - y) < .06, 'roof at ' + [u,v]);
    assert.ok(hit.point.y > W.groundAt(x, z));
    assert.equal(parts.filter(([[ring]]) => within(ring, x, z)).length, 1);
  }
});

test('two shed footprints block navigation but the road and rear awning stay walkable', () => {
  for (const u of [-31, -26, 12, 24, 36]) {
    const [x, z] = point(u, u < 0 ? 11 : 18);
    assert.equal(W.cost0[W.cell(x, z)], 0);
    assert.ok(Math.abs(W.surfAt(x, z) - ray(x, z)[0].point.y) < .45);
    const street = point(u, 0);
    assert.equal(ray(...street).length, 0);
    assert.ok(W.cost0[W.cell(...street)]);
  }
  const rear = point(36, 26);
  assert.ok(W.cost0[W.cell(...rear)]);
  assert.equal(W.walkAt(...rear), W.groundAt(...rear));
  assert.ok(W.surfAt(...rear) > W.walkAt(...rear) + 3);
  for (const [x, z] of [[525.8,962.2], [530.2,960.2], [535.8,957.8], [541.2,955.2], [549.8,951.8]])
    assert.ok(W.parkingArtifact(x, z), 'false vehicle in the parapet shadow');
});
