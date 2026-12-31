import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { inLanes, laneFinder, unlisted } from '../tools/lanes.js';

const W = await loadWorld(read);
const kerb = await sharp(Buffer.from(await read('data/kerb.webp'))).greyscale().raw().toBuffer();
const accepted = JSON.parse(readFileSync(new URL('lanes.json', import.meta.url)));
const found = inLanes(W, kerb);

test('no lamp, signal, sign, meter, hydrant, bench, bin, pole or tree stands in a traffic lane', () => {
  const bad = unlisted(found, accepted).map(o => `${o.kind} at ${o.x}, ${o.z} on a ${o.on}`);
  assert.deepEqual(bad, [], 'node tools/lanes.mjs --new lists these');
});

test('every accepted post is still there', () => {
  const gone = Object.values(accepted).flat().filter(([kind, x, z]) =>
    !found.some(o => o.kind === kind && Math.hypot(o.x - x, o.z - z) < .06));
  assert.deepEqual(gone, [], 'node tools/lanes.mjs --write takes these out');
});

test('lanes are found on the ground, on bridges and below them', () => {
  const lane = laneFinder(W, kerb), ground = (x, z) => lane(x, W.groundAt(x, z), z);
  // Eastbound on the Summit Hill bridge, its sidewalk and the parapet mast
  assert.equal(lane(382.16, W.surfAt(382.16, -707.05), -707.05), 'deck');
  assert.equal(lane(387.7, W.surfAt(387.7, -703.8), -703.8), undefined);
  assert.equal(lane(363.98, W.surfAt(363.98, -723.36), -723.36), undefined);
  // James White Parkway under the bridge
  assert.equal(ground(377, -730), 'road');
  // The widened shoulder on Western, and its south parapet
  assert.equal(lane(-670.56, 33.64, -190.11), 'deck');
  assert.equal(lane(-688.02, 33.3, -210.37), undefined);
  // The slip lane at West Hill, and the raised island beside it
  assert.equal(ground(440.89, 208.7), 'road');
  assert.equal(ground(434.1, 211.7), undefined);
});
