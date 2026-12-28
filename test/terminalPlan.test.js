import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { buildStreet, roadIndex, Tiles } from '../src/street.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { terminalPoint as at, terminalUV, westDock, tables, depotPath, depotGrade, depotParking, wellEdge, depotWells } from '../src/terminalPlan.js';
import { regasParking } from '../src/regasSite.js';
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

test('Southern Depot sidewalk ends above the parking lane and the cars sit inside their bays', () => {
  const { start, end, curb, treeRow } = depotPath;
  const { first, pitch, width, spaces } = depotParking;
  assert.ok(curb < treeRow && treeRow < wellEdge);
  assert.ok(first - pitch / 2 >= start && first + (spaces - .5) * pitch <= end);
  for (let u = start + .1; u < end; u += .25) {
    const road = at(u, curb - .05);
    assert.equal(W.walkAt(...road), W.groundAt(...road));
    const rise = depotGrade(u) - W.groundAt(...at(u, curb));
    assert.ok(rise > 0 && rise < .39, 'curb meets the asphalt');
  }
  const cars = regasParking().map(([x, z]) => terminalUV(x, z))
    .filter(([u, v]) => u > start && u < end && v < curb && v > curb - width);
  assert.equal(cars.length, 3);
  for (const [u, v] of cars) {
    const bay = Math.round((u - first) / pitch);
    assert.ok(bay >= 0 && bay < spaces);
    assert.ok(Math.abs(u - first - bay * pitch) < .01);
    assert.ok(Math.abs(v - curb + width / 2) < .01);
  }
});

test('street fixtures clear the Southern Depot parking lane', t => {
  const put = t.mock.method(Tiles.prototype, 'put');
  const city = { lamps: [], fronts: [], market: { signs: [] }, roofs: { build: () => new Tiles() }, trees: [] };
  buildStreet(W, city, new Group(), { shadow: 4096 }, roadIndex(W), null);
  const { start, end, curb } = depotPath;
  const moved = new Set();
  for (const { arguments: [kind, x, y, z] } of put.mock.calls) {
    const [u, v] = terminalUV(x, z);
    if (u < start || u > end || v < curb - depotParking.width || v > wellEdge) continue;
    assert.ok(v > curb, kind + ' in the parking lane');
    assert.ok(depotWells.every(w => u < w.left - .2 || u > w.right + .2), kind + ' in a tree well');
    assert.notEqual(kind, 'pole', 'the Regas frontage has no overhead utility line');
    if (kind === 'meter') {
      assert.ok(Math.abs(y - depotGrade(u)) < .001);
      moved.add(kind);
    }
  }
  assert.deepEqual(moved, new Set(['meter']));
});
