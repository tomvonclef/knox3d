import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Geo } from '../src/common.js';
import { flagshipRoof, flagshipLevels } from '../src/flagship.js';
import { read } from '../src/read-node.js';
import { within } from '../tools/parts.js';
import { grade, terrainHeight } from '../tools/spotAudit.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const [main, upper] = city.parts.slice(510, 512);
const bytes = gunzipSync(await read('data/ground.dat'));
const raw = new Int16Array(bytes.buffer, bytes.byteOffset, 513 * 513);
const ground = new Float32Array(raw.length);
for (let i = 0; i < raw.length; i++) {
  if (i % 513) raw[i] += raw[i - 1];
  ground[i] = raw[i] / 100 - 20;
}

test('the continuous Flagship roof clears both uphill walls', () => {
  const g = new Geo(), { y1, fl } = flagshipRoof(main, g);
  assert.equal(flagshipRoof(upper, g), 'skip');
  assert.equal(flagshipRoof(city.parts[957], g), undefined);
  const p = main[0][0], corner = i => ({ x: p[i] / 10, y: main[1] / 10 - 1.5, z: p[i + 1] / 10 });
  const height = (x, z) => terrainHeight(ground, x, z);
  for (const i of [10, 12]) {
    const a = corner(i), b = corner(i + 2);
    assert.ok(grade(a, b, fl, main[2] / 10, height).minRoofClearance < 0);
    const check = grade(a, b, fl, y1, height);
    assert.equal(check.review, false);
    assert.ok(check.minRoofClearance > 15 && check.maxBurial < .6);
  }
  for (let i = 0; i < g.p.length; i += 3) {
    assert.ok(within(p, g.p[i], g.p[i + 2]));
    assert.ok(g.p[i + 1] < y1 + 1);
  }
});

test('Flagship surface follows the main footprint and the two small roof fixtures', () => {
  const W = { city, surf: new Float32Array(1024 * 1024) };
  flagshipLevels(W);
  let count = 0, raised = 0;
  for (let x = 635; x <= 701; x += 2) for (let z = 929; z <= 1023; z += 2) {
    const y = W.surf[((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1)];
    if (!within(main[0][0], x, z)) assert.equal(y, 0);
    else {
      assert.ok(y >= 54 && y < 55);
      if (y > 54) raised++;
      count++;
    }
  }
  assert.equal(count, 408);
  assert.ok(raised > 0 && raised < 5);
});
