import assert from 'node:assert/strict';
import test from 'node:test';
import { Ray, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { campusFootbridge, campusFootbridgeWalk, campusPoint, drawCampusFootbridge } from '../src/campusFootbridge.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const g = new Geo();
drawCampusFootbridge(g);

function deckAt(x, z) {
  const ray = new Ray(new Vector3(x, 50, z), new Vector3(0,-1,0)), hit = new Vector3();
  for (let i = 0; i < g.p.length; i += 9) {
    if (g.n[i+1] < .85 || g.c[i] < .52) continue;
    const [a,b,c] = [0,3,6].map(j => new Vector3().fromArray(g.p, i+j));
    if (ray.intersectTriangle(a,b,c,true,hit)) return hit.y;
  }
}

test('the west campus bridge crosses above Cumberland and returns to both landings', () => {
  assert.equal(W.city.decks.filter(campusFootbridge).length, 1);
  for (const [station,y] of [[-17,38.86],[-9,39.79],[0,40.07],[11,39.85],[23,38.25]]) {
    const [x,z] = campusPoint(station);
    assert.ok(Math.abs(deckAt(x,z)-y)<.001, [station,x,z].join());
  }
  for (const station of [-21.99,28.99]) for (const v of [-1.3,0,1.3]) {
    const [x,z] = campusPoint(station,v);
    assert.ok(Math.abs(deckAt(x,z)-W.groundAt(x,z))<.17, [station,v].join());
  }
  for (let station=-7; station<=7; station++) {
    const [x,z] = campusPoint(station);
    assert.ok(deckAt(x,z)-.52-W.walkAt(x,z)>4.3);
  }
});

test('the surface grid follows the new deck and releases the old strip', () => {
  let count = 0;
  for (let z=579; z<=629; z+=2) for (let x=-985; x<=-957; x+=2) {
    const y = deckAt(x,z), top = W.surfAt(x,z);
    if (y !== undefined) {
      assert.ok(Math.abs(top-Math.max(y,W.groundAt(x,z)))<.001, [x,z,top,y].join());
      count++;
    }
  }
  assert.ok(count > 33);
  for (const [x,z] of [[-977,599],[-977,601],[-975,603]]) {
    assert.ok(Math.abs(W.surfAt(x,z)-W.groundAt(x,z))<.1);
  }
});

test('walk.js carries the measured deck and both rails', () => {
  const [paths, rails] = campusFootbridgeWalk();
  const key = row => row.map(n => Math.round(n*100)/100).join();
  for (const [local, all] of [[paths,DECKS],[rails,FENCES]]) {
    const keys = new Set(all.map(key));
    for (const row of local) assert.ok(keys.has(key(row)), key(row));
  }
});
