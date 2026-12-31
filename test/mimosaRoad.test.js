import test from 'node:test';
import assert from 'node:assert/strict';
import { roadPaint } from '../src/land.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { mimosaPoint } from '../src/mimosaRoad.js';
import { readDriveways } from '../src/driveways.js';

const W = await loadWorld(read);
const length = Math.hypot(146,65.3), c = 146/length, s = 65.3/length;
const point = (u,v) => [607.57+c*u+s*v,912.28-s*u+c*v];
const frame = (x,z) => [(x-607.57)*c-(z-912.28)*s,(x-607.57)*s+(z-912.28)*c];

test('Mimosa’s double yellow and white lines follow the photographed lane, clear of the bank', () => {
  const roads = W.city.roads.filter(([p]) => p[0] === 3813 && p[1] === 10120);
  assert.equal(roads.length,1);
  const city = { roads, cross: [], decks: [], covers: [], lines: [], bays: [], drives: [] };
  const { position, aA, aC } = roadPaint({ ...W,city },{},[],()=>false).geometry.attributes;
  const center = [], north = [], south = [];
  for (let i=0; i<position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    const [u,v] = frame(x,z);
    if (u < -74 || u > -12 || Math.abs(v)>7) continue;
    const across = v-(2.58+.0115*u);
    if (aA.getW(i) >= 0) {
      assert.equal(aC.getZ(i) & 3,1);
      assert.ok(Math.abs(across-aC.getX(i))<.01);
      center.push(u);
    } else {
      assert.equal(aA.getW(i),-1);
      const line = across-aA.getX(i);
      assert.ok(Math.abs(line-(v<0 ? -3.43 : 3.22))<.005);
      const lift = position.getY(i)-W.groundAt(x,z);
      assert.ok(lift>.05 && lift<.06);
      (v<0 ? north : south).push(u);
    }
  }
  for (const samples of [center,north,south]) assert.ok(Math.max(...samples)-Math.min(...samples)>56);
});

test('the lane shift leaves the driveways fixed and the street walkable and clear of parked cars', () => {
  const drives = readDriveways(W.city).filter(d => W.city.roads[d.road][3] === 'Mimosa Avenue Southeast');
  assert.ok(drives.length>=4);
  for (const {x,z} of drives) assert.deepEqual(mimosaPoint(x,z),[x,z]);
  for (let u=-94; u<=22; u+=.5) {
    const [x,z] = mimosaPoint(...point(u,0));
    for (const v of [-4,-2,0,2,4]) {
      const a = x+s*v, b = z+c*v;
      assert.ok(W.inTraffic(a,b));
      assert.ok(W.cost0[W.cell(a,b)]);
      assert.equal(W.walkAt(a,b),W.groundAt(a,b));
    }
  }
  for (const [u,v] of [[-58.9,-6.65],[-50,-7.2],[-28.4,-6.5],[-19.4,-6.96]]) {
    const [x,z] = mimosaPoint(...point(u,v));
    assert.equal(W.walkAt(x,z),W.groundAt(x,z));
  }
  for (let x=522; x<=630; x+=4) for (let z=898; z<=958; z+=4) {
    const [u,v] = frame(x,z);
    if (u < -75 || u > -11) continue;
    const d = v-2.58-.0115*u;
    if (Math.abs(d)<4.2) assert.equal(W.cost0[W.cell(x,z)],10);
    if (d< -5.62 && d> -7.24) assert.equal(W.cost0[W.cell(x,z)],13);
    if (d< -4.46 && d> -5.62) assert.equal(W.cost0[W.cell(x,z)],17);
  }
});
