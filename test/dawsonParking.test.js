import assert from 'node:assert/strict';
import test from 'node:test';
import { dawsonParking } from '../src/dawsonParking.js';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const lines = dawsonParking();

test('the Dawson lot has two paired rows with open drive aisles', () => {
  const spines = lines.filter(([x,z,a,b]) => Math.hypot(x-a,z-b) > 15);
  assert.equal(spines.length, 2);
  const distance = (x,z) => ((x-799.6)*48.2 + (z-702.2)*108.2) / Math.hypot(48.2,108.2);
  assert.ok(Math.abs(distance(...spines[0]) - 26.7) < .1);
  assert.ok(Math.abs(distance(...spines[1]) - 44.6) < .1);
  for (const [x,z,a,b] of lines) {
    for (let i = 0; i <= 50; i++) {
      const t = i/50, p = x + (a-x)*t, q = z + (b-z)*t;
      // driveway() includes a meter behind the paving for furniture.
      const drive = W.driveway(p,q);
      assert.ok(!drive || drive.o > drive.d.depth + .5);
      assert.equal(W.walkAt(p,q), W.groundAt(p,q));
    }
  }
});

test('Dawson stall dividers follow the sloping asphalt', () => {
  const city = { roads: [], cross: [], decks: [], covers: [], lines: [], bays: [], drives: [] };
  const { position: p, aA } = roadPaint({ ...W, city }, {}, [lines], () => false).geometry.attributes;
  let count = 0;
  for (let i = 0; i < p.count; i += 3) {
    if (aA.getW(i) !== -2) continue;
    const center = f => (f(i)+f(i+1)+f(i+2))/3;
    const x = center(j => p.getX(j)), y = center(j => p.getY(j)), z = center(j => p.getZ(j));
    const lift = y-W.groundAt(x,z);
    assert.ok(lift > .012 && lift < .1);
    count++;
  }
  const expected = lines.reduce((n,[x,z,a,b]) => n + 2*Math.ceil(Math.hypot(x-a,z-b)/3), 0);
  assert.equal(count, expected);
});
