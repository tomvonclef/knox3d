import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { church } from '../src/stJohns.js';

const g = new Geo();
church(g);
const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));
const cast = (origin, dir) => new T.Raycaster(new T.Vector3(...origin), new T.Vector3(...dir)).intersectObject(mesh)[0].point;
const front = (x, y) => cast([x - .12, y, 20], [0, 0, -1]).z;

test('the gable opening reveals all seven petals, centre and flanking quatrefoils', () => {
  const glass = (x, y) => assert.ok(Math.abs(front(x, y) - 18.525) < .001);
  glass(0, 40.68);
  for (let j = 0; j < 7; j++) {
    const a = j * 2 * Math.PI / 7;
    for (const r of [.8, 1.3, 1.72]) glass(r * Math.sin(a), 40.68 - r * Math.cos(a));
  }
  for (const d of [-1, 1]) {
    glass(2.24 * d, 39.491);
    assert.ok(Math.abs(front(3.63 * d, 40) - 18.75) < .001);
    for (const x of [.5, 1.5, 2.5]) assert.ok(front(x * .943 * d, 37) > 18.81);
  }
  assert.ok(Math.abs(front(0, 43.58) - 18.75) < .001);
});

test('the Walnut portal sits behind two pairs of stone shafts', () => {
  const west = v => cast([-14, 36.2, 16.27 + v], [1, 0, 0]).x;
  const above = cast([-14, 38.012, 16.554], [1, 0, 0]);
  assert.ok(above.x > -10.5, "the stone arch must leave the transom glass visible");
  assert.ok(Math.abs(west(1.7) + 10.99) < .001);
  for (const d of [-1, 1]) {
    assert.ok(west(.3 * d) - west(1.7 * d) > .5);
    assert.ok(west(1.017 * d) < west(.3 * d) - .4);
    assert.ok(west(1.302 * d) < west(1.017 * d) - .1);
  }
});

test('all six column bases project within five pixels of the 6240-wide Cumberland reference', () => {
  const camera = new T.PerspectiveCamera(35.69, 1.5, .05, 1000);
  camera.position.set(139.13, 35.70, 121.23);
  camera.lookAt(160.10, 44.29, 70.38);
  camera.rotateZ(.93 * Math.PI / 180);
  camera.updateMatrixWorld();
  // Find the six foot drums in the generated mesh. Repeated triangle
  // vertices do not change the extrema of each drum.
  const positions = mesh.geometry.attributes.position;
  const drums = Array.from({ length: 6 }, () => new T.Box3());
  for (let i = 0; i < positions.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(positions, i);
    if (v.z < 18.6 || v.z > 19 || Math.abs(v.x + .12) > 2.6 ||
        Math.abs(Math.abs(v.y - 36.595) - .0515) > .00001) continue;
    drums[Math.round((v.x + .12) / .943 + 2.5)].expandByPoint(v);
  }
  const pixels = [[4736, 2956], [4817, 2959], [4898, 2963], [4971, 2966], [5044, 2976], [5117, 2979]];
  for (const [j, box] of drums.entries()) {
    assert.ok(!box.isEmpty());
    const p = box.getCenter(new T.Vector3()).applyAxisAngle(new T.Vector3(0, 1, 0), .424)
      .add(new T.Vector3(156.4, 0, 72.3)).project(camera);
    const [x, y] = pixels[j];
    assert.ok(Math.hypot((1 + p.x) * 3120 - x, (1 - p.y) * 2080 - y) < 5);
  }
});
