import assert from 'node:assert/strict';
import test from 'node:test';
import { garages, deckOf, garageLook } from '../src/garages.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { promenadeParking } from '../src/promenade.js';

const W = await loadWorld(read);
const part = W.city.parts[145], deck = deckOf(part);
const point = (e,s) => [239.4 + .9125*e + .409*s, -400.8 - .409*e + .9125*s];

test('Promenade has a surveyed split and two continuous turns in the original footprint', () => {
  assert.equal(garageLook(part).name, 'promenade_garage');
  const outline = part[0][0];
  function area(ring) {
    return ring.reduce((a,[x,z],i) => {
      const [u,v] = ring[(i+1)%ring.length];
      return a+(x*v-u*z)/2;
    },0);
  }
  const original = Array.from({length:4}, (_,i) => outline.slice(2*i,2*i+2).map(v => v/10));
  const total = deck.split.reduce((a,[[r]]) => a + area(r), 0);
  assert.ok(Math.abs(total - area(original)) < .001);
  for (const [e,s,y] of [[-8,0,33.56], [8,0,31.95], [0,64,32.9], [6,64,32.2], [0,-62,33.1], [6,-62,32.6]]) {
    assert.ok(Math.abs(deck.at(...point(e,s))-y) < .12);
  }
  for (const s of [-63,65]) {
    let last = deck.at(...point(-13,s));
    for (let i = -129; i <= 130; i++) {
      const [x,z] = point(i/10,s), current = deck.at(x,z);
      assert.ok(Math.abs(current-last) < .012);
      assert.ok(Math.abs(current-W.surfAt(x,z)) < .18);
      last = current;
    }
  }
});

test('the divider stops before both turns and the ceiling stays below them', () => {
  let wall = 0;
  garages({...W,city:{parts:[part]}}, G => {
    for (let i = 0; i < G.p.length; i += 3) {
      const x=G.p[i], y=G.p[i+1], z=G.p[i+2];
      const e = (x-239.4)*.9125 - (z+400.8)*.409, s = (z+400.8)*.9125 + (x-239.4)*.409;
      if (Math.abs(e-.95) < .3 && Math.abs(s) < 52 && y > 34) wall++;
      if (Math.abs(e) < 13 && ((s < -57 && s > -67) || (s > 62 && s < 67))) {
        assert.ok(y <= deck.at(x,z)+.001, 'intrusion at ' + [x,y,z]);
      }
    }
    return {};
  });
  assert.ok(wall > 0);
});

test('adjust the generated garage cars after seeding and leave curb cars alone', () => {
  const spots = [[...point(-12,0),0,33], [...point(5,0),0,31.9],
    [...point(5,65),0,31.9], [...point(-12,-63),0,33], [263,-406,0], [373,-290,0,33]];
  const before = structuredClone(spots);
  promenadeParking(spots);
  assert.deepEqual(spots.slice(4), before.slice(4));
  for (const [x,z,,y] of spots.slice(0,2)) assert.equal(y, deck.at(x,z));
  for (const p of spots.slice(2,4)) assert.ok(p[3] < -50);
  assert.equal(deck.seedAt(...point(-12,0)), 33);
  assert.equal(deck.seedAt(...point(5,0)), 31.9);
});
