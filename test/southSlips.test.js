import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Shape, ShapeGeometry, Vector2, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { southPier, southSlips, southSlipsWalk } from '../src/southSlips.js';
import { DECKS, FENCES } from '../src/walk.js';

test('south marina floats, fingers and ramp surfaces follow the walking strips', async () => {
  const W = await loadWorld(read);
  const matches = W.extra.piers.filter(southPier);
  assert.equal(matches.length, 1);
  const P = [];
  for (let i=0; i<matches[0].length; i+=2) P.push([matches[0][i]/10, matches[0][i+1]/10]);
  const g = new Geo();
  southSlips(g, P, (p,h) => new ShapeGeometry(new Shape(p.map(([x,z]) => new Vector2(x,-z))))
    .rotateX(-Math.PI/2).translate(0,h,0));
  const mesh = new Mesh(g.done(), new MeshBasicMaterial({ side: DoubleSide }));
  const [decks, fences] = southSlipsWalk();
  assert.equal(decks.filter(d=>d[6]<1.2).length,46);
  assert.equal(decks.filter(d=>d[4]>d[1]).length,2);
  const ray = new Raycaster(new Vector3(),new Vector3(0,-1,0));
  for (const [x,y,z,a,b,d,width] of decks) {
    const L = Math.hypot(a-x,d-z), n = Math.ceil(L*2);
    for (const offset of [0,-.38,.38]) for (let k=1; k<n; k++) {
      const X = x+(a-x)*k/n+(z-d)*width*offset/L;
      const Z = z+(d-z)*k/n+(a-x)*width*offset/L;
      const Y = y+(b-y)*k/n;
      ray.ray.origin.set(X,6,Z);
      const hits = ray.intersectObject(mesh);
      assert.ok(hits.some(p=>Math.abs(p.point.y-Y)<.02), [X,Z,Y].join());
      if (Z < 1024) assert.ok(W.groundAt(X,Z)<Y, [X,Z,Y].join());
    }
    if (b>y) {
      const step = b-W.groundAt(a,d);
      assert.ok(step>=0 && step<.16, 'shore step '+step);
    }
  }
  for (const [rows,generated] of [[decks,DECKS],[fences,FENCES]]) {
    for (const row of rows) assert.ok(generated.some(d=>row.every((v,i)=>Math.abs(d[i]-v)<.006)));
  }
});
