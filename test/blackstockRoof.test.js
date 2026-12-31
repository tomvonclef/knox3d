import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { blackstockRoof } from '../src/blackstockRoof.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const { city, surf, cost0, cell } = W;
const roof = new Geo(), outer = new Geo(), walls = [];
const facade = ([x,z],[u,v],a,b) => outer.quad([x,a,z],[x,b,z],[u,b,v],[u,a,v]);
const parts = city.parts.filter(p => blackstockRoof(p,roof,walls,facade));
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial());
const model = [mesh(roof),mesh(outer)];
const down = new Vector3(0,-1,0);
const hit = (x,z) => new Raycaster(new Vector3(x,50,z),down).intersectObjects(model)[0]?.point.y;

test('Blackstock has two parallel gables, a low link and one transverse gable', () => {
  assert.deepEqual(parts,[city.parts[632]]);
  const c = Math.sqrt(1-.069**2);
  for (const [u,v,y] of [[10,1.5,29.64],[10,8.5,30.18],[14,15,29.68],[13,16.7,28.86],
    [8,18,30.18],[8,23.7,30.65],[8,29,30.23],[17,28,29.32],[20,28,30.04],[23,28,29.32]]) {
    assert.ok(Math.abs(hit(-682.4+c*u-.069*v,-887.4+.069*u+c*v)-y) < .03,[u,v].join());
  }
  assert.equal(hit(-682.4+c*4-.069*16.7,-887.4+.069*4+c*16.7),undefined);
});

test('Blackstock roof heights match the surface and no walkable cell enters the walls', () => {
  let count = 0;
  for (let x = -687; x < -652; x += 2) for (let z = -891; z < -848; z += 2) {
    const y = hit(x,z), k = (z+1023)/2*1024+(x+1023)/2;
    if (y === undefined) assert.ok(surf[k] < 28.5,[x,z,surf[k]].join());
    else {
      assert.ok(Math.abs(y-surf[k]) < .001,[x,z,y,surf[k]].join());
      count++;
    }
  }
  assert.ok(count > 170);
  for (let x = -686; x < -652; x += 4) for (let z = -890; z < -848; z += 4)
    if (hit(x,z) !== undefined) assert.equal(cost0[cell(x,z)],0);
});

test('Blackstock wall spans lie on opaque faces and the geometry has no repeated triangles', () => {
  const faces = new Set();
  for (const m of model) {
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      const tri = [0,1,2].map(j => new Vector3().fromBufferAttribute(pos,i+j));
      assert.ok(new Triangle(...tri).getArea() > .001);
      const key = tri.map(v => v.toArray().join()).sort().join('/');
      assert.ok(!faces.has(key));
      faces.add(key);
    }
  }
  assert.equal(walls.length,9);
  for (const [x,z,u,v,lo,hi] of walls) {
    const dir = new Vector3(z-v,0,u-x).normalize();
    for (const t of [.01,.5,.99]) for (const y of [lo,hi]) {
      const eye = new Vector3(x+(u-x)*t,y,z+(v-z)*t).addScaledVector(dir,-.1);
      const hits = new Raycaster(eye,dir).intersectObjects(model);
      assert.ok(hits.some(h => Math.abs(h.distance-.1) < .001));
    }
  }
});
