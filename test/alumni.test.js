import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Geo, rng } from '../src/common.js';
import { alumniEntrance } from '../src/alumni.js';

const g = new Geo();
g.r = rng(155024516);
alumniEntrance(g);
const mesh = new T.Mesh(g.done(), new T.MeshBasicMaterial({ side: T.DoubleSide }));

// Look south from Middle Drive. Depth is measured from the front wall.
function depth(x, y) {
  const ray = new T.Raycaster(new T.Vector3(.413 - x, y, -2), new T.Vector3(0, 0, 1));
  const hit = ray.intersectObject(mesh)[0];
  assert.ok(hit, 'daylight through the wall at ' + [x, y]);
  return hit.point.z - .746;
}

test('Alumni Memorial has a single east leaf and four paired entrances', () => {
  for (let i = -2; i <= 2; i++) {
    const u = i * 3.81;
    assert.ok(depth(u + .27, 29.02) > .8);
    if (i === -2) {
      assert.ok(depth(u + .025, 29.02) > .79);
      assert.ok(depth(u + .53, 29.02) < .7);
      assert.ok(depth(u + .73, 29.02) > .8);
      assert.ok(depth(u + .2, 29.91) < .71);
    } else {
      assert.ok(depth(u + .025, 29.02) < .72);
      assert.ok(depth(u + .53, 29.02) > .8);
    }
  }
});

test('fifteen recessed Alumni lights each have a raised centre lobe above the crossbar', () => {
  for (let i = -2; i <= 2; i++) for (const offset of [-.592, 0, .592]) {
    const x = i * 3.81 + offset;
    assert.ok(depth(x, 36.66) > -.1);
    assert.ok(depth(x - .17, 36.66) < -.12);
    assert.ok(depth(x + .17, 36.66) < -.12);
    assert.ok(depth(x, 36.423) < -.12);
  }
});

test('the splayed jambs meet the door and the outer face of each pier', () => {
  for (let i = -2; i <= 2; i++) for (const d of [-1, 1]) {
    const z = u => depth(i * 3.81 + d * u, 29);
    assert.ok(z(1.15) > .7);
    assert.ok(z(1.35) > .33 && z(1.35) < .43);
    assert.ok(z(1.58) < .01);
  }
});
