import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { farragutRoof, farragutRoofRoom } from '../src/farragutRoof.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

test('the Farragut roof follows the survey and the aerials', async () => {
  const g = new Geo();
  farragutRoof(g);
  const mesh = new Mesh(g.done(), new MeshBasicMaterial({ side: 2 }));
  const top = (x, z) => new Raycaster(new Vector3(x, 90, z), new Vector3(0, -1, 0)).intersectObject(mesh)[0]?.point.y;
  for (const [what, x, z, y] of [['west head', 22.6, -36, 73.7], ['lounge', 37.5, -31, 71.25], ['old plant room', 35, -43, 71.25],
    ['north rooms', 55, -45, 70.65], ['north rooms', 59, -44, 69.55], ['shaft', 41.5, -46, 71.1], ['taller shaft', 43.2, -46, 72.1],
    ['parapet', 30, -25.45, 68.05], ['membrane', 15, -42, 66.95], ['terrace', 50, -34, 66.95]]) {
    assert.ok(Math.abs(top(x, z) - y) < .15, `${what}: ${top(x, z)}, not ${y}`);
  }
  // The two light courts stay open. Each lies between the wings.
  for (const x of [21.6, 46]) assert.equal(top(x, -42), undefined);

  const W = await loadWorld(read), old = W.city.parts.filter(farragutRoofRoom);
  assert.equal(old.length, 4);
  // Something walking over the roof stands on the lounge, not in it.
  const a = Math.atan2(.4075, .9132), c = Math.cos(a), s = Math.sin(a);
  for (const [x, z] of [[27, -30], [37, -36], [36, -43]]) assert.ok(W.surfAt(c * x + s * z + 271.2, c * z - s * x - 152.4) >= 71.25);
  assert.ok(W.surfAt(c * 52 - s * 33 + 271.2, -c * 33 - s * 52 - 152.4) < 69);
});
