import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { terminalPoint as at, westDock, tables, depotPath, depotGrade } from '../src/terminalPlan.js';
import { DECKS, FENCES } from '../src/walk.js';

const W = await loadWorld(read);

test('Jackson Terminal excludes cars at the slab ends, stairs and covered porch', () => {
  for (const [x,z] of [[-4.2,-703.8],[24.2,-719.2],[28.8,-722.8],[90.8,-769.2]])
    assert.ok(W.parkingArtifact(x,z));
  for (let u=-62;u<64;u+=.25) assert.ok(W.parkingArtifact(...at(u,78)));
  assert.ok(!W.parkingArtifact(...at(-68,72)));
});

test('the west landing covers the bank and meets the walkway', () => {
  for (let u=-62;u<-52.4;u+=.25) for (let v=63;v<80;v+=.25) {
    const p = at(u,v);
    assert.ok(W.groundAt(...p)<westDock.top-.1);
    assert.equal(W.walkAt(...p),westDock.top);
  }
  for (let u=-52;u<64;u+=.25) assert.equal(W.walkAt(...at(u,77.4)),24.9);
  for (const u of tables) {
    const [x,z] = at(u-.9,79.27);
    assert.ok(FENCES.some(([a,b])=>Math.hypot(x-a,z-b)<.01));
  }
});

test('West Depot slabs and ironwork meet the station bridge without blocking the approach', () => {
  const {start, end, curb, rail} = depotPath, mid = (curb + rail) / 2;
  const near = (x, z, [a,b]) => Math.hypot(x-a,z-b) < .01;
  assert.ok(DECKS.some(([x,h,z,a,k,b,w]) =>
    near(x,z,at(start,mid)) && near(a,b,at(end,mid)) &&
    h === depotGrade(start) && k === depotGrade(end) && Math.abs(w-(rail-curb)) < .005));
  assert.ok(DECKS.some(([x,y,z,,,,w]) => near(x,z,at(end+w/2,-63.2)) && y === depotGrade(end)));
  for (let u=start+.1; u<end; u+=.25) {
    for (const v of [curb+.05, mid, rail-.15]) {
      const p = at(u,v);
      assert.ok(Math.abs(W.walkAt(...p)-depotGrade(u)) < .001);
      assert.ok(W.groundAt(...p) < depotGrade(u));
    }
    const [x,z] = at(u,rail);
    assert.ok(FENCES.some(([a,b,c,d,y,h]) => {
      const length = Math.hypot(c-a,d-b);
      return Math.hypot(x-a,z-b)+Math.hypot(x-c,z-d) < length+.02 &&
        y <= depotGrade(u)+.01 && y+h >= depotGrade(u)+1.25;
    }));
  }
});
