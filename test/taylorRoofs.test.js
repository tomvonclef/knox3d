import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { inside } from '../src/campusPlan.js';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { taylor, taylorPart } from '../src/taylorPlan.js';
import { taylorRoofs } from '../src/taylorRoofs.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const yard = new Geo(), plant = taylorRoofs(yard,undefined,W.city.parts);
const roofs = [new Mesh(yard.done()),plant];
const [cx,cz,a] = taylor, c = Math.cos(a), s = Math.sin(a);
const point = (u,v) => [cx+u*c+v*s,cz-u*s+v*c];
function top(x,z) {
  const ray = new Raycaster(new Vector3(x,100,z), new Vector3(0,-1,0));
  return ray.intersectObjects(roofs)[0]?.point.y;
}

test('Taylor separates the long gable, circular service screen, rotunda and low cross roof', () => {
  assert.deepEqual(W.city.parts.map(taylorPart).filter(Boolean), ['base','upper','upper','upper']);
  for (const [u,v,y] of [[-20.7,0,51.1],[-27,2,47.35],[-30,-25,43.6],
    [-14,-29.75,49.18],[-14,-25,43.6],[-14,-23.8,49.15],
    [0,13.5,49.1],[6,13.5,45.5],[10,6,39.8],
    [18.9,7,44.75],[35,12.4,44.55],[53,10,44.4],[35,4,40.92]]) {
    const p = point(u,v);
    assert.ok(Math.abs(top(...p)-y) < .15, [u,v,top(...p),y].join(', '));
    assert.equal(W.cost0[W.cell(...p)],0);
  }
  for (let i=0; i<7; i++) assert.ok(top(...point(-11.2+i*1.04,-16.95+i*3.07)) > 44.5);
  const court = point(35,26);
  assert.equal(top(...court),undefined);
  assert.ok(W.cost0[W.cell(...court)] > 0);
  assert.equal(W.walkAt(...court),W.groundAt(...court));
  assert.ok(Math.abs(W.surfAt(...court)-W.groundAt(...court)) < .2);
});

test('the north setback flanks the small return and only the entry gable projects south', () => {
  for (const [u,v,y] of [[-18.35,-36.5,39.3],[-14,-36.5,45.95],[-9.7,-36.5,39.3],
    [36.2,19.1,42.05],[35,18.1,41.17],[34.2,18.4,40.59]]) {
    assert.ok(Math.abs(top(...point(u,v))-y) < .05);
  }
  for (const u of [32,40.2]) {
    const p = point(u,19.1);
    assert.equal(top(...p),undefined);
    assert.ok(W.cost0[W.cell(...p)] > 0);
  }
});

test('Taylor has a roof over every surface sample and no remnants of the old high blocks', () => {
  const ring = W.city.parts.find(p => taylorPart(p) === 'base')[0][0];
  for (let z=cz-50; z<=cz+50; z+=2) {
    for (let x=cx-50; x<=cx+64; x+=2) {
      if (!inside(ring,x,z)) continue;
      // The grid omits small skylights, vents and coping.
      const y = top(x,z);
      assert.ok(Math.abs(W.surfAt(x,z)-y) < 1.5, [x,z,y,W.surfAt(x,z)].join(', '));
    }
  }
});

test('Taylor plant separates three banks and no triangles repeat or collapse', () => {
  assert.equal(plant.geometry.userData.roofUnits.length,3);
  const seen = new Set();
  for (const mesh of roofs) {
    const pos = mesh.geometry.attributes.position;
    for (let i=0; i<pos.count; i+=3) {
      const tri = [0,1,2].map(j => new Vector3().fromBufferAttribute(pos,i+j));
      const key = tri.map(v => v.toArray().join(',')).sort().join('/');
      assert.ok(!seen.has(key),key);
      seen.add(key);
      const [a,b,c] = tri;
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 0,key);
    }
  }
});
