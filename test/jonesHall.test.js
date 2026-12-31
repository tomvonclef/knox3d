import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh, MeshBasicMaterial, Raycaster, Vector3} from 'three';
import {read} from '../src/read-node.js';
import {loadWorld} from '../src/world.js';
import {Geo} from '../src/common.js';
import {inside} from '../src/campusPlan.js';
import {jonesHallRoof} from '../src/jonesHall.js';

const W=await loadWorld(read);
const part=W.city.parts[912];
const g=new Geo(), lid=jonesHallRoof(part,g);
const mesh=new Mesh(g.done(),new MeshBasicMaterial());
function hit(x,z) {
  const ray=new Raycaster(new Vector3(x,15,z),new Vector3(0,-1,0));
  return ray.intersectObject(mesh)[0]?.point.y;
}

test('the plain roof above the Jones yard slopes to the western lip', () => {
  assert.equal(lid.bare,1);
  assert.equal(lid.lid,1);
  assert.equal(part[2],113);
  assert.equal(jonesHallRoof([[[0,0]],0,113,[0],351],g),undefined);
  const c=Math.cos(.4036), s=Math.sin(.4036);
  for (const [u,v,y] of [[-9.32,-13,11.065],[0,0,11.247],[8,10,11.314]]) {
    const top=hit(870.9+c*u+s*v,482.75-s*u+c*v);
    assert.ok(Math.abs(top-y)<.005,[u,v,top]);
  }
  // All five seams are flush. No raised units or projecting parapet.
  for (let u=-9.3; u<=9.6; u+=.035) {
    const top=hit(870.9+c*u,482.75-s*u);
    assert.ok(top>11.06 && top<11.32);
  }
});

test('the roof, walls and yard agree with the surface and walking grids', () => {
  let count=0;
  for (let x=851; x<=891; x+=2) for (let z=461; z<=505; z+=2) {
    const y=hit(x,z), h=W.surfAt(x,z);
    if (y===undefined) assert.ok(h<8,[x,z,h]);
    else {
      assert.ok(Math.abs(y-h)<.001,[x,z,y,h]);
      count++;
    }
  }
  assert.ok(count>140 && count<155);
  for (let z=466; z<=502; z+=4) for (let x=854; x<=886; x+=4) {
    // Preserve the blocked cell within 0.5 m of the west wall. The
    // two cells crossing the north facade switch to their new sides.
    const yard=!inside(part[0][0],x,z) && !(x===862 && z===486);
    assert.equal(W.cost0[W.cell(x,z)]!==0,yard,[x,z]);
    if (yard) assert.equal(W.walkAt(x,z),W.groundAt(x,z));
  }
});
