import test from 'node:test';
import assert from 'node:assert/strict';
import { Ray, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { buildLandmarks } from '../src/landmarks.js';
import { SITE } from '../src/park.js';
import { BASE_PIECES, entryWalk, welcomeCentre, onTicketApproach } from '../src/sunsphereEntry.js';
import { DECKS, FENCES } from '../src/walk.js';
import { withoutBrowser } from '../tools/level.js';

// The corners of some of its meshes
function entry(names = ['landing', ...BASE_PIECES]) {
  const pieces = Object.fromEntries(['landing', ...BASE_PIECES].map(name => [name, new Geo()]));
  welcomeCentre(pieces, SITE);
  return { p: names.flatMap(name => pieces[name].p) };
}

test('Sunsphere entry has sound triangles and a continuous deck above the park', async () => {
  const W = await loadWorld(read), G = entry();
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

test('south steps and landing connect the low court to the upper level', async () => {
  const { courtWalk, court } = await import('../src/park.js');
  const W = await loadWorld(read);
  const [runs, rails] = courtWalk();
  assert.ok(W.parkingArtifact(-239.2,124.2));
  assert.equal(runs[0][1],15.36);
  assert.ok(Math.abs(runs[20][4] - 18.48)<1e-6);
  assert.ok(Math.abs(runs[52][4] - 23.6)<1e-6);
  for(const [i,row] of runs.entries()) {
    const [x,y,z,u,h,v,w] = row;
    assert.ok(w >= 4 && h-y < .17);
    assert.ok(W.groundAt(x,z) < y+.11, 'ground clips step '+i);
    if(i<52 && i!==20) assert.ok(Math.hypot(...runs[i+1].slice(0,3).map((value,j)=>value-row[3+j]))<1e-6);
    assert.ok(DECKS.some(d=>row.every((value,j)=>Math.abs(value-d[j])<.0051)));
  }
  assert.ok(rails.every(row=>FENCES.some(d=>row.every((value,j)=>Math.abs(value-d[j])<.0051))));
  court(W, G=>{
    assert.ok(G.p.length && G.p.every(Number.isFinite));
    for(let i=0;i<G.p.length;i+=9) {
      const a=new Vector3().fromArray(G.p,i),b=new Vector3().fromArray(G.p,i+3),c=new Vector3().fromArray(G.p,i+6);
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14);
    }
    return {};
  });
});

test('no diagonal brace crosses the two ticket doors seen from the approach', () => {
  const G = entry();
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
  for (const z of [-1.8, -1.45, -.55, -.2]) for (const y of [22.92, 23.32, 23.72, 24.12]) {
    const ray = new Ray(new Vector3(9+.85, y, z+.62), new Vector3(-1,0,0));
    let nearest = Infinity;
    for (let i=0; i<G.p.length; i+=9) {
      if (ray.intersectTriangle(a.fromArray(G.p,i), b.fromArray(G.p,i+3), c.fromArray(G.p,i+6), false, hit))
        nearest = Math.min(nearest, ray.origin.distanceTo(hit));
    }
    assert.ok(Math.abs(nearest-4.1)<.01, 'obstruction at '+[z,y,nearest]);
  }
});

test('the Clinch terrace has an open connection and a protected drop on its west edge', async () => {
  const { clinchLandingWalk } = await import('../src/sunsphereEntry.js');
  const [walk, guard] = clinchLandingWalk();
  for (const [rows, baked] of [[walk,DECKS],[guard,FENCES]]) {
    for (const row of rows) assert.ok(baked.some(r => row.every((v,i) => Math.abs(v-r[i]) < .0051)));
  }
  for(const [x,z,a,b,y] of FENCES) {
    if(y < 21 || y > 24) continue;
    for(let i=0; i<=20; i++) {
      const u=x+(a-x)*i/20, v=z+(b-z)*i/20;
      assert.ok(u < -236.4 || u > -228.5 || v < 87 || v > 100, 'rail crosses the approach at '+[u,v]);
    }
  }
});

test('only the upper ticket approach overrides the tower obstacle', () => {
  assert.ok(onTicketApproach(-248,22.62,100.55));
  for (const point of [[-248,15.4,100.55],[-249,22.62,100.55],[-248,22.62,103],[-248,26,100.55]]) {
    assert.equal(onTicketApproach(...point),false);
  }
});

test('the pieces at the foot of the tower leave the Clinch Avenue landing complete', () => {
  const edge = 16 - 253.15 - SITE[0], xs = names => entry(names).p.filter((_, i) => i % 3 === 0);
  assert.ok(xs(['landing']).every(x => x > edge - .1));
  assert.ok(xs(BASE_PIECES).every(x => x < edge + .1));
  for (const name of BASE_PIECES) assert.ok(entry([name]).p.length, name);
});

test('a game can hide all that stands at the foot of the tower at once', async () => {
  const world = await loadWorld(read), { g, entry } = await withoutBrowser(() => buildLandmarks(world)), pieces = BASE_PIECES.map(name => g.getObjectByName('sunsphere_base_' + name));
  for (const on of [false, true]) {
    entry.visible = on;
    assert.ok(pieces.every(piece => piece.visible === on) && g.getObjectByName('sunsphere_entry').visible);
  }
});
