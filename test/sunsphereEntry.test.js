import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { SITE } from '../src/park.js';
import { entryWalk, welcomeCentre } from '../src/sunsphereEntry.js';
import { DECKS, FENCES } from '../src/walk.js';

test('Sunsphere entry has sound triangles and a continuous deck above the park', async () => {
  const W = await loadWorld(read), G = new Geo();
  welcomeCentre(G, SITE);
  assert.ok(G.p.length > 0 && G.p.every(Number.isFinite));
  for (let i = 0; i < G.p.length; i += 9) {
    const a = new Vector3().fromArray(G.p, i);
    const b = new Vector3().fromArray(G.p, i+3);
    const c = new Vector3().fromArray(G.p, i+6);
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-12, 'triangle '+i/9);
  }
  const [deck, walls] = entryWalk();
  for (const [rows, baked] of [[deck, DECKS], [walls, FENCES]]) {
    for (const row of rows) assert.ok(baked.some(r => row.every((v,i) => Math.abs(v-r[i]) < .0051)));
  }
  for (let i=1; i<deck.length-1; i++) assert.deepEqual(deck[i-1].slice(3,6),deck[i].slice(0,3));
  const [,,,x,y,z] = deck.at(-2);
  assert.ok(Math.abs(y-W.groundAt(x,z)) < .13);
  assert.ok(deck[1][1]-W.groundAt(deck[1][0],deck[1][2]) > 6.9);
  assert.ok(walls.every(w => w[4] > 22));
});

test('Sunsphere shoes meet the ground and the south court is free of parked cars', async () => {
  const W = await loadWorld(read);
  for (let k=0; k<6; k++) {
    const a=.108+k*Math.PI/3;
    const h=W.groundAt(-253.15+15.5*Math.cos(a),101.62+15.5*Math.sin(a));
    assert.ok(h > 14.955 && h < 16.155, 'footing '+k+' grade '+h);
  }
  for (const p of [[-261.2,113.8],[-248.2,115.2],[-242.8,124.2]]) assert.ok(W.parkingArtifact(...p));
});
