import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import sharp from 'sharp';
import { deckShapes } from '../src/decks.js';
import { read } from '../src/read-node.js';
import { summitSpan } from '../src/summitBridge.js';
import { loadWorld } from '../src/world.js';
import { fixtures, inLanes, laneFinder, unlisted } from '../tools/lanes.js';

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
  // The other bridges: Hall of Fame Drive with its outer lane, which a
  // mapped footway overlaps, I-40, the Summit Hill viaduct and the Henley
  // Street Bridge, then the middle of every road deck
  for (const [x, z] of [[434, -908], [450, -900.7], [447.5, -940], [-420, -804], [304, -680], [170, 634]])
    assert.equal(lane(x, W.surfAt(x, z), z), 'deck', `a lane at ${x}, ${z}`);
  let decks = 0;
  for (const { src, P, lo, hi, side } of deckShapes(W.city.decks).D) {
    if (src[2] >= 5 || summitSpan(src)) continue;
    let seen = 0, all = 0;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (l < .5) continue;
      const n = [(a[2] - b[2]) / l, (b[0] - a[0]) / l], v = (lo[i - 1] + hi[i - 1] + lo[i] + hi[i]) / 4 *
        Math.sign(n[0] * side[i][0] + n[1] * side[i][1]);
      all++;
      if (lane((a[0] + b[0]) / 2 + n[0] * v, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + n[1] * v) === 'deck') seen++;
    }
    // A sharp bend or a joint can hide one station.
    assert.ok(all && seen >= all - 1, `${seen} of ${all} stations on the deck at ${P[0]}`);
    decks++;
  }
  assert.ok(decks > 50);
  // The slip lane at West Hill, and the raised island beside it
  assert.equal(ground(440.89, 208.7), 'road');
  assert.equal(ground(434.1, 211.7), undefined);
});

test('roadway masts clear tracks and service lanes, and twin lamps clear signal bases', () => {
  const all = fixtures(W), signals = all.filter(([kind]) => kind === 'signal');
  const strips = [
    ...W.extra.rails.map(([p]) => [p, 1.8]),
    ...W.city.roads.filter(r => r[2] >= 5 && !r[4]).map(([p,w]) => [p, w/20 - .3])
  ];
  const conflicts = [];
  for (const [kind,x,y,z] of all) {
    const near = ([,a,b,c]) => Math.abs(y-b) < .5 && Math.hypot(x-a,z-c) < .5;
    if (kind === 'twin globes' && signals.some(near)) conflicts.push([kind,x,z]);
    if (kind !== 'mast' || Math.abs(y-W.groundAt(x,z)) > 1) continue;
    for (const [p,r] of strips) for (let i=0; i+3<p.length; i+=2) {
      const dx = x-p[i]/10, dz = z-p[i+1]/10;
      const u = (p[i+2]-p[i])/10, v = (p[i+3]-p[i+1])/10;
      const t = Math.max(0, Math.min(1, (dx*u+dz*v)/(u*u+v*v || 1)));
      if (Math.hypot(dx-t*u,dz-t*v) < r) conflicts.push([kind,x,z]);
    }
  }
  assert.deepEqual(conflicts, []);
});
