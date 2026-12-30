import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { deckShapes } from '../src/decks.js';

test('Willow passes beneath the Summit Hill exit without climbing the deck', async () => {
  const W = await loadWorld(read);
  const ramp = deckShapes(W.city.decks).D.find(d => d.src[0][0] === 3867 && d.src[0][1] === -9434);
  // The measured ramp profile must stay in the top surface grid.
  assert.ok(Math.abs(W.surfAt(359.2,-796.7) - 27.45) < .10);
  const road = W.city.roads.find(r => r[3] === 'Willow Avenue' && r[0][0] === 2382)[0];
  let samples = 0;
  for (let i=4; i<=8; i+=2) for (let j=0; j<100; j++) {
    const x = (road[i] + j/100*(road[i+2]-road[i]))/10;
    if (x<345 || x>370) continue;
    const z = (road[i+1] + j/100*(road[i+3]-road[i+1]))/10;
    for (let v=-4; v<=4; v+=.25) {
      const y = W.groundAt(x,z+v);
      assert.ok(y>19.9 && y<20.6, [x,z+v,y].join());
      assert.equal(W.walkAt(x,z+v),y);
      const k = ramp.P.findIndex(p => p[2]>=z+v);
      const [a,b,c] = ramp.P[k-1], [u,h,w] = ramp.P[k];
      const t = (z+v-c)/(w-c);
      if (Math.abs(x-a-(u-a)*t)>5.45) continue;
      assert.ok(b + (h-b)*t - 1.5 - y > 5);
      samples++;
    }
  }
  assert.ok(samples>1000);
});
