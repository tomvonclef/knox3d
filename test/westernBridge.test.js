import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { Geo } from '../src/common.js';
import { roadIndex } from '../src/street.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { westernSpans, westernPiers, westernViaduct, grandCrossing, grandPiers } from '../src/westernBridge.js';

const W = await loadWorld(read);

test('Western Avenue keeps one bridge section across the join above Grand', () => {
  const { D } = deckShapes(W.city.decks.filter(d => d[3] === 'Western Avenue'));
  const [east, west] = westernSpans(D);
  assert.deepEqual(east.P.at(-1), west.P[0]);
  assert.deepEqual(east.side.at(-1), west.side[0]);
  assert.equal(east.lo.at(-1), west.lo[0]);
  assert.equal(east.hi.at(-1), west.hi[0]);
  assert.equal(east.src[0].at(-1), west.src[0][2]);
  for (const d of [east, west]) {
    for (const [i, [x, y, z]] of d.P.entries()) {
      assert.ok(Math.abs(d.hi[i] - d.lo[i] - 27) < .001);
      if (!i || i === d.P.length - 1) continue;
      const [dx, dz] = d.side[i];
      for (const v of [d.hi[i] - 1.6, 0, d.lo[i] + 1.6]) {
        assert.ok(Math.abs(W.surfAt(x + dx * v, z + dz * v) - y) < .1);
      }
    }
  }
  // Median offsets at three unobstructed USGS cross sections.
  for (const [i, north, south] of [[4, 12.86, 14.15], [10, 12.54, 14.49], [16, 12.19, 14.75]]) {
    assert.ok(Math.abs(east.hi[i] - north) < .15);
    assert.ok(Math.abs(east.lo[i] + south) < .15);
  }
  assert.ok(W.surfAt(-537, -228) > W.groundAt(-537, -228) + 8);
});

test('Western over World’s Fair Park Drive follows the surveyed rails and clears the streets below', () => {
  const deck = westernSpans(deckShapes(W.city.decks).D).find(westernViaduct);
  for (const i of [0,50]) assert.deepEqual([deck.lo[i],deck.hi[i]],[-10.45,10.45]);
  // Independent cross sections between the controls.
  for (const [i,north,south] of [[12,11.30,11.54], [23,12.35,11.03], [35,12.75,10.57], [46,13.05,10.43]]) {
    assert.ok(Math.abs(deck.hi[i]-north)<.2);
    assert.ok(Math.abs(deck.lo[i]+south)<.2);
  }
  let samples = 0;
  sampleDeck(deck, 0, (k,h) => {
    assert.ok(Math.abs(W.surf[k]-h)<.001);
    samples++;
  });
  assert.ok(samples>1750);
  assert.ok(W.surfAt(-736,-195)>W.groundAt(-736,-195)+8);
  assert.ok(Math.abs(W.surfAt(-736,-195)-W.walkAt(-736,-195))<.2);

  const below = roadIndex(W, r => !r[4]), g = new Geo();
  westernPiers(g,deck,W.groundAt);
  let feet = 0;
  for (let i=0; i<g.p.length; i+=3) {
    const [x,y,z] = g.p.slice(i,i+3);
    const gap = y-W.groundAt(x,z);
    if (gap>4) continue;
    assert.ok(gap<0 && gap>-.5);
    assert.ok(below.mappedEdge(x,z)>1);
    for (const [track] of W.extra.rails) for (let j=0; j+3<track.length; j+=2) {
      const a = track[j]/10, b = track[j+1]/10, dx = track[j+2]/10-a, dz = track[j+3]/10-b;
      const t = Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz || 1)));
      assert.ok(Math.hypot(x-a-t*dx,z-b-t*dz)>2);
    }
    feet++;
  }
  assert.equal(feet, 9*18);
});

test('the crossing over Grand Avenue stands on six columns beside the street', () => {
  const [deck,...more] = deckShapes(W.city.decks).D.filter(grandCrossing);
  assert.ok(deck && !more.length);
  const streets = roadIndex(W, r => !r[4]), g = new Geo(), feet = new Set();
  grandPiers(g,deck,W.groundAt);
  for (let i=0; i<g.p.length; i+=3) {
    const [x,y,z] = g.p.slice(i,i+3), gap = y-W.groundAt(x,z);
    // The top of the caps stays below the road.
    assert.ok(y<W.surfAt(x,z)-1);
    if (gap>2) continue;
    assert.ok(gap<0 && gap>-1);
    assert.ok(streets.edge(x,z)>1);
    feet.add(`${x.toFixed(2)} ${z.toFixed(2)}`);
  }
  assert.equal(feet.size, 6*4);
});
