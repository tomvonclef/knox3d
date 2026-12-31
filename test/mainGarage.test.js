import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { Cars } from '../src/cars.js';
import { garages, deckOf, garageLook } from '../src/garages.js';
import { mainGarageParking } from '../src/mainGarage.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const W = await loadWorld(read);
const part = W.city.parts[507], deck = deckOf(part);
const u = .9125, v = .409, scale = u*u+v*v;
const point = (e,s) => [147.6+(u*e+v*s)/scale, 299.9+(u*s-v*e)/scale];

test('Main Street Garage has two opposing slopes and a continuous high return', () => {
  assert.equal(garageLook(part).name, 'main_street_garage');
  let area = 0;
  for (const [[ring],height,a,b,c] of deck.split) {
    for (const [i,[x,z]] of ring.entries()) {
      const [x1,z1] = ring[(i+1)%ring.length];
      area += (x*z1-z*x1)/2;
      assert.ok(Math.abs(height(x,z)-a-b*x-c*z)<1e-7);
    }
  }
  assert.ok(Math.abs(area - 1317.18)<.001);
  for (const [e,s,y] of [[-10,-7,42.93], [-10,8,42.16], [8,-7,43.79], [8,8,44.52],
    [-10,17,44.98], [8,15,44.8]]) {
    const [x,z] = point(e,s);
    assert.ok(Math.abs(deck.at(x,z)-y)<.06);
    assert.ok(Math.abs(W.surfAt(x,z)-y)<.14);
  }
  assert.ok(deck.at(...point(.4,1))-deck.at(...point(.3,1))>1.9);
  assert.ok(deck.at(...point(-9,10.9))-deck.at(...point(-9,10.8))>2.8);
  for (const s of [11,16,21]) {
    let y = deck.at(...point(-18,s));
    for (let n=-179; n<=180; n++) {
      const next = deck.at(...point(n/10,s));
      assert.ok(Math.abs(next-y)<.01);
      y = next;
    }
  }
  assert.ok(Math.abs(W.surfAt(...point(15,20.5))-47.71)<.03);
  assert.ok(Math.abs(W.deckSeedAt(151,307)-44.3)<.1);
  assert.ok(W.surfAt(151,307)<42);
});

test('Main Street rooftop enclosure and the projected floors clear the aisles', () => {
  let cap = 0, low = 0;
  garages({...W, city:{parts:[part]}}, G => {
    for (let i = 0; i < G.p.length; i += 3) {
      const x = G.p[i], y = G.p[i+1], z = G.p[i+2];
      const e = (x-147.6)*u-(z-299.9)*v, s = (x-147.6)*v+(z-299.9)*u;
      if (y>47.7 && e>10 && s>18) cap++;
      if (Math.abs(e)<18 && Math.abs(e)>.8 && s>-9 && s<10.7) {
        assert.ok(y<=deck.at(x,z)+.001, 'intrusion at '+[x,y,z]);
        if (e<0 && y>39) low++;
      }
    }
    return {};
  });
  assert.ok(cap>0 && low>0);
});

test('Main Street cars sit on the grade and stay clear of both steps', () => {
  const spots = [[...point(-7,-3),.42,42], [...point(8,0),.42+Math.PI,44.3],
    [...point(.2,1),.42,44.3], [...point(-8,10),.42,42], [...point(13,20),.42,44.3],
    [158,320,.42], [378,-275,.42,44.3]];
  const before = structuredClone(spots);
  mainGarageParking([part],spots);
  assert.deepEqual(spots.slice(5),before.slice(5));
  const cars = new Cars(W,spots.slice(0,5),0);
  assert.equal(cars.all.length,2);
  for (const c of cars.all) for (const a of [-.8,.8]) for (const b of [-1.4,1.4]) {
    const p = new Vector3(a,0,b).applyMatrix4(cars.mat(c));
    assert.ok(Math.abs(p.y-deck.at(p.x,p.z))<.001);
  }
});
