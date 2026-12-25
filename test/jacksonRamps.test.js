import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { drawRamps, jacksonPoint, rampWalk } from '../src/jacksonRamps.js';
import { DECKS, FENCES } from '../src/walk.js';

test('both Jackson ramps carry level lanes above the parking apron', async () => {
  const W = await loadWorld(read);
  for (const sign of [-1,1]) {
    for (const [u,y] of [[20,29.25],[40,28],[60,26.75],[80,25.6],[100,24.45]]) {
      for (const v of [-2,0,2]) {
        const [x,z] = jacksonPoint(sign*u,v);
        assert.ok(Math.abs(W.walkAt(x,z)-y)<.1);
        assert.ok(W.parkingArtifact(x,z));
      }
    }
    const p = jacksonPoint(sign*35,-2);
    assert.ok(W.walkAt(...p)-W.groundAt(...p)>3);
    // The eastern sample lies on Jackson Terminal’s covered walk.
    assert.equal(W.parkingArtifact(...jacksonPoint(sign*35,-13)), sign > 0);
  }
  const [decks,walls] = rampWalk();
  for (const [rows,baked] of [[decks,DECKS],[walls,FENCES]]) {
    for (const row of rows) assert.ok(baked.some(b=>b.every((n,j)=>Math.abs(n-row[j])<.011)));
  }
});

test('Jackson ramp slab, girders and balustrades have finite triangles', () => {
  const G = new Geo();
  drawRamps(G);
  assert.ok(G.p.length>0);
  const a=new Vector3(), b=new Vector3(), c=new Vector3();
  for (let i=0;i<G.p.length;i+=9) {
    a.fromArray(G.p,i);
    b.fromArray(G.p,i+3).sub(a);
    c.fromArray(G.p,i+6).sub(a);
    const area=b.cross(c).length();
    assert.ok(Number.isFinite(area) && area>1e-7);
  }
});

test('Gay Street has a separate paved underpass clear of the old bank and van', async () => {
  const W = await loadWorld(read);
  assert.ok(W.parkingArtifact(-20.8,-677.8));
  for (const v of [-9,-8,-7,-6]) {
    for (let u=-60;u<=60;u+=.25) {
      const p = jacksonPoint(u,v);
      assert.ok(Math.abs(W.groundAt(...p)-24)<.55);
      assert.ok(W.parkingArtifact(...p));
    }
  }
  const centre = jacksonPoint(0,0);
  assert.ok(W.walkAt(...centre)-W.groundAt(...centre)>5);
});
