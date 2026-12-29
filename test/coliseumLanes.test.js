import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { read } from '../src/read-node.js';
import { PAINT } from '../src/crossings.js';
import { coliseumLane } from '../src/coliseumLanes.js';
import { roadPaint } from '../src/land.js';

const data = JSON.parse(gunzipSync(await read('data/city.dat')));
const selected = data.roads.filter(([p,,,name,br]) => coliseumLane({ name, br, p: [[p[0]/10,p[1]/10]] }));
const city = { roads: selected, cross: [], decks: [], drives: [], lines: [], bays: [], covers: [] };
const W = { city, groundAt: () => 18, walkAt: () => 18, inTraffic: () => false };
const { position: P, aA, aB } = roadPaint(W,{},[],() => false).geometry.attributes;
const L = Math.hypot(55.4,96.2);
function local(i) {
  const x = P.getX(i)-715.5, z = P.getZ(i)+253.1;
  return [(55.4*x+96.2*z)/L, (55.4*z-96.2*x)/L];
}
const faces = [];
for (let i = 0; i < P.count; i += 3) {
  const kind = -aA.getW(i), points = [0,1,2].map(j => local(i+j));
  if (kind > 0 && points.every(([s,v]) => s > -24 && s < 136 && Math.abs(v) < 8))
    faces.push({ kind, points });
}

test('the surveyed Hall of Fame approach replaces only its two generic ribbons', () => {
  assert.deepEqual(selected.map(r => r[0][0]), [6942,7155]);
  let ribbons = 0;
  for (let i = 0; i < P.count; i++) if (aA.getW(i) > 0) {
    assert.equal(aB.getY(i), -1);
    ribbons++;
  }
  assert.ok(ribbons > 0);
  const keys = new Set();
  for (const { points: [[x,z],[u,v],[a,b]], points } of faces) {
    assert.ok((v-z)*(a-x)-(u-x)*(b-z) > .001);
    const key = points.map(p => p.join()).sort().join('/');
    assert.ok(!keys.has(key));
    keys.add(key);
  }
});

test('the two yellow lines separate and the white dashes keep independent spacing', () => {
  const spans = (kind,station) => {
    const hits = [];
    for (const { kind: k, points } of faces) if (k === kind) {
      for (let i = 0; i < 3; i++) {
        const [a,b] = points[i], [u,v] = points[(i+1)%3];
        if ((a > station) !== (u > station)) hits.push(b+(v-b)*(station-a)/(u-a));
      }
    }
    return hits.sort((a,b) => a-b);
  };
  for (const [station,left,right] of [[27.7,-1,-.62],[119.1,-1.24,.37]]) {
    const values = spans(PAINT.yellow, station);
    assert.equal(values.length,8);
    assert.ok(Math.abs(values[0] - left + .075) < .05);
    assert.ok(Math.abs(values.at(-1) - right - .075) < .05);
  }
  const dash = spans(PAINT.white,31.6);
  assert.equal(dash.length,4);
  assert.ok(Math.abs(dash[0]+4.675) < .01);
  assert.equal(spans(PAINT.white,12.2).length,0);
  assert.ok(spans(PAINT.white,59.2).at(-1) > 6.5);
});
