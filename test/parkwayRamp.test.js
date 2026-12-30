import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { deckShapes } from '../src/decks.js';
import { roadPaint } from '../src/land.js';
import { parkwayRamp, rampJoint } from '../src/parkwayRamp.js';
import { read } from '../src/read-node.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), g = new Geo(), top = [];
const walls = parkwayRamp(W, g, (...verts) => top.push(...verts.map(([point]) => point)));

test('the James White connector lands on both bridge ends and clears the bank', () => {
  const ends = deckShapes(W.city.decks).D.filter(d => rampJoint(d.src));
  assert.equal(ends.length, 2);
  for (const d of ends) {
    const i = d.P[0][0] === 625.4 ? 0 : d.P.length - 1;
    const [x, y, z] = d.P[i], [dx, dz] = d.side[i];
    assert.equal(y, i ? 20.9 : 19.6);
    for (const v of [d.lo[i], d.hi[i]]) {
      assert.ok(top.some(([a,b,c]) => Math.hypot(a-x-v*dx,b-y-.028,c-z-v*dz) < .001));
    }
    const [u,h,v] = d.P[i ? i-1 : 1];
    for (let j = 0; j <= 20; j++) {
      const t = j/20;
      assert.ok(Math.abs(W.surfAt(x+t*(u-x),z+t*(v-z)) - (y+t*(h-y)+.028)) < .01);
    }
  }
  // Leave the underpasses below the two sloping ends of the highway.
  for (const [x,z] of [[618.5,-14.1],[693.5,-78]]) assert.ok(W.walkAt(x,z) < W.surfAt(x,z)-4);
  assert.equal(top.length, 72);
  for (let i = 0; i < top.length; i += 3) {
    const [a,b,c] = top.slice(i,i+3);
    for (let j = 0; j <= 16; j++) for (let k = 0; k+j <= 16; k++) {
      const [x,y,z] = a.map((v,n) => (j*v + k*b[n] + (16-j-k)*c[n])/16);
      assert.ok(y-W.groundAt(x,z) > .05);
      assert.ok(Math.abs(W.walkAt(x,z)-y) < .001);
      assert.ok(W.surfAt(x,z) >= y-.001);
    }
  }
});

test('the parapets clear the tire paths, carry collision fences and have no stray masts', () => {
  const mesh = new Mesh(g.done(), new MeshBasicMaterial());
  const lamps = lampPlan(W,roadIndex(W));
  assert.equal(walls.length, 24);
  for (const [i, row] of walls.entries()) {
    assert.ok(FENCES.some(f => row.every((v,j) => Math.abs(f[j]-v) < .0051)));
    const [x,z,u,v,foot,height] = row, [a,b] = walls[i^1];
    assert.ok(Math.hypot(x-a,z-b) > 7.7);
    for (let j = 0; j <= 10; j++) {
      // Probe just inside the joint. Float32 vertices round independently
      // of the fence endpoints at these world coordinates.
      const t = Math.max(.001,Math.min(.999,j/10));
      const X = x+(u-x)*t, Z = z+(v-z)*t;
      assert.ok(foot < W.groundAt(X,Z));
      const ray = new Raycaster(new Vector3(X,35,Z),new Vector3(0,-1,0));
      const y = ray.intersectObject(mesh)[0].point.y;
      assert.ok(Math.abs(W.surfAt(X,Z)-y) < .005 && y <= foot+height+.005);
      for (const [lx,,lz] of lamps) assert.ok(Math.hypot(lx-X,lz-Z) > 2);
    }
  }
  const roads = W.city.roads.filter(([p]) => p[0] === 6817 && p[1] === -725);
  const city = { roads, decks: W.city.decks, bays: [], lines: [], cross: [], covers: [], drives: [] };
  const { position: p, aA } = roadPaint({ ...W, city }, {}, [], () => false).geometry.attributes;
  let painted = 0;
  for (let i = 0; i < p.count; i++) if (aA.getW(i) >= 0) {
    const x = p.getX(i), z = p.getZ(i);
    if (x < 620 || x > 687 || z < -78 || z > -19) continue;
    assert.ok(aA.getW(i) & 256);
    assert.ok(Math.abs(p.getY(i)-W.surfAt(x,z)-.045) < .002);
    for (const [a,b,c,d] of walls) {
      const u = c-a, v = d-b;
      const t = Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
      assert.ok(Math.hypot(x-a-t*u,z-b-t*v) > 1.2);
    }
    painted++;
  }
  assert.ok(painted > 200);
});
