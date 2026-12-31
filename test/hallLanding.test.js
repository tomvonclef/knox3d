import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { hallSection, hallMedian } from '../src/hallMedian.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes, hallNorth } from '../src/decks.js';

test('the south landing of Hall of Fame carries both northbound lanes above the bank', async () => {
  const W = await loadWorld(read);
  const { D, on } = deckShapes(W.city.decks.filter(d => d[3] === 'Hall of Fame Drive'));
  const span = D.find(d => hallNorth(d.src));
  const point = (i,v) => [span.P[i][0] + v*span.side[i][0], span.P[i][2] + v*span.side[i][1]];
  for (let i = 0; i < 3; i++) {
    assert.ok(span.hi[i] > 8 && span.hi[i] < 9);
    assert.ok(span.lo[i] < -2);
    const [x,z] = point(i,span.hi[i]);
    assert.ok(!on(x,36,z,span));
  }
  for (const v of [0,1.75,3.5,5.25,7]) {
    const start = point(0,v);
    assert.ok(Math.abs(W.groundAt(...start)-36) < .15);
    for (let j = 1; j < 24; j++) {
      const i = Math.floor(j/12), t = j/12-i, p = point(i,v), q = point(i+1,v);
      const [x,z] = p.map((a,k) => a + t*(q[k]-a));
      assert.equal(W.walkAt(x,z),36);
      assert.ok(Math.abs(W.surfAt(x,z)-36) < .1);
      assert.ok(W.cost0[W.cell(x,z)]);
    }
  }
  assert.ok(W.groundAt(459.63,-819.52) < 35);
});

test('the Hall of Fame median clears both spans and tapers before the Summit Hill crossing', async () => {
  const W = await loadWorld(read);
  const g = new Geo();
  hallMedian(g);
  const mesh = new T.Mesh(g.done(),new T.MeshBasicMaterial());
  const height = (x,z) => new T.Raycaster(new T.Vector3(x,50,z),new T.Vector3(0,-1,0))
    .intersectObject(mesh)[0]?.point.y;
  for (const [x,z,y,width] of [[437.7,-927,36.78,4.32], [441.4,-881,36.58,4.32],
    [445,-856,36.44,3.2], [451.75,-820,36.21,1.36], [457.3,-796,36.15,1.37]]) {
    const h = height(x,z);
    assert.ok(Math.abs(h-y)<.07);
    assert.ok(Math.abs(W.walkAt(x,z)-h)<.005);
    for (const s of [-1,1]) {
      assert.ok(height(x+s*(width/2-.24),z));
      assert.equal(height(x+s*(width/2+.24),z),undefined);
    }
  }
  assert.equal(height(462,-778.8),undefined);
  let count = 0;
  for (let z = -1023; z < -778; z += 2) {
    const [a,b,h] = hallSection(z);
    for (let x = 427; x < 464; x += 2) if (x > a && x < b) {
      assert.ok(Math.abs(height(x,z)-h)<.016);
      assert.ok(Math.abs(W.surfAt(x,z)-h)<.001);
      count++;
    }
  }
  assert.ok(count > 180);
  const deck = W.city.decks.find(([p]) => p[0]===4147 && p[1]===-11373)[0];
  for (let i=3; i<deck.length; i+=3) if (deck[i+1] >= -9008)
    assert.ok(Math.abs(deck[i+2]-deck[i-1]) < .7);
  for (const [x,z,y] of [[435,-875,36.52],[440,-840,36.35],[442,-830,36.28]]) {
    assert.ok(Math.abs(W.surfAt(x,z)+.044-y)<.13);
    assert.ok(Math.abs(W.walkAt(x,z)+.044-y)<.13);
  }
});
