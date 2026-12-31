import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { inside } from '../src/campusPlan.js';
import { commerceRoof } from '../src/commerceRoof.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const W = await loadWorld(read), g = new Geo(), targets = [];
const empty = () => ({ p:[], n:[], w:[], s:[] });
for (const part of W.city.parts) {
  const tile = {...empty(),x:empty(),walls:[]};
  const roof = commerceRoof(part,g,tile);
  if (roof) targets.push({part,roof,tile});
}
const mesh = new Mesh(g.done(),new MeshBasicMaterial());
const top = (x,z) => new Raycaster(new Vector3(x,80,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
const a = Math.atan2(.399,.917), c = Math.cos(a), s = Math.sin(a);

test('Commerce upstands follow the two photographed seams, leaving the white span clear', () => {
  assert.equal(targets.length,2);
  for (const [u,v,y] of [[-2,39.6,61.45],[-32,24,57.08],[-26,42.5,55.79],[-21.6,35,57.08],
    [-27,23,55.12],[-23.4,10,56.18],[-23.4,35,57.88]]) {
    assert.ok(Math.abs(top(200.4+c*u+s*v,-528-s*u+c*v)-y)<.001,[u,v]);
  }
  for (let v=2;v<37;v++) for (let u=-16;u<0;u++)
    assert.equal(top(200.4+c*u+s*v,-528-s*u+c*v),undefined);
});

test('Commerce surface cells follow the pitched roof and measured covers', () => {
  let count=0;
  for (let z=-529;z<=-471;z+=2) for (let x=163;x<=219;x+=2) {
    const target=targets.findLast(t => inside(t.part[0][0],x,z));
    if (!target) continue;
    const u=c*(x-200.4)-s*(z+528), v=s*(x-200.4)+c*(z+528);
    const h=target.part[2]===604 ? 62.01-.0718*v : 56.662+.02756*u-.04453*v;
    assert.ok(Math.abs(W.surfAt(x,z)-(top(x,z) ?? h))<.001,[x,z]);
    count++;
  }
  assert.ok(count>350);
});

test('Commerce wall base, sill alignment and roof normals survive pitching', () => {
  for (const {part,roof,tile} of targets) {
    const [X,Z]=part[0][0], x=X/10,z=Z/10,h=part[2]/10;
    tile.p.push(x,42,z,x,h,z);
    tile.s.push(1,0,0,0,1,0,0,0);
    tile.w.push(0,0,0,0,0,h-42,0,0);
    tile.n.push(0,0,1,0,1,0);
    roof.finish();
    assert.deepEqual(tile.p.slice(0,4),[x,42,z,x]);
    assert.equal(tile.p[5],z);
    assert.ok(Math.abs(tile.w[5]+42-tile.p[4])<1e-8);
    assert.ok(Math.abs(Math.hypot(...tile.n.slice(3))-1)<1e-8);
    assert.ok(tile.n[5]>.04);
  }
});
