import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { cumberlandRoofs } from '../src/cumberlandRoofs.js';
import { mossman } from '../src/cumberlandPlan.js';
import { mossmanBuilding } from '../src/mossman.js';
import { mossmanWalk } from '../src/mossmanPlaza.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read), yard = new Geo();
const building = mossmanBuilding(undefined,W);
cumberlandRoofs(yard);
const shell = [building,new Mesh(yard.done())];
const [cx,cz,angle] = mossman, c = Math.cos(angle), s = Math.sin(angle);
const point = (u,v) => [cx+u*c+v*s,cz-u*s+v*c];
const near = (a,b,eps=.002) => assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
function front(u,y) {
  const [x,z] = point(u,44);
  const ray = new Raycaster(new Vector3(x,y,z),new Vector3(-s,0,-c));
  return 44-ray.intersectObjects(shell)[0].distance;
}

test('Mossman entrance glazing is clear of roof returns and the wing steps back twice', () => {
  near(front(-4,31),38.77);
  near(front(-4,38),39.43);
  near(front(19,30),37.58);
  near(front(19,40),34.25);
  near(front(19,47),15.05);
  near(W.surfAt(...point(15,12)),54.35);
  assert.ok(building.userData.solidWalls.length>0);
});

test('the terrace and both halves of the flight meet their walking heights', () => {
  const down = new Vector3(0,-1,0);
  function check([x,z],height) {
    const ray = new Raycaster(new Vector3(x,29,z),down);
    near(ray.intersectObject(building)[0].point.y,height);
    near(W.walkAt(x,z),height);
    near(W.surfAt(x,z),height);
    assert.ok(W.groundAt(x,z)<=height);
    assert.ok(W.cost0[W.cell(x,z)]>0);
  }
  check(point(-4,41),27.6);
  check(point(4,46),27.6);
  for (let i=0; i<24; i++) for (const d of [-1.2,1.2]) {
    const t = 9.5+.45*(i+.5);
    check(point(8+t*Math.cos(.365)-d*Math.sin(.365),48.25+t*Math.sin(.365)+d*Math.cos(.365)),
      27.6-.16*(i+1));
  }
  const [decks,walls] = mossmanWalk(W);
  for (const [rows,all] of [[decks,DECKS],[walls,FENCES]]) {
    assert.equal(rows.length,7);
    for (const row of rows)
      assert.ok(all.some(entry => row.every((v,i) => Math.abs(v-entry[i])<.006)));
  }
});

test('opaque wall spans stay behind the recessed glazing', () => {
  for (const [x,z,X,Z,b,h] of building.userData.solidWalls) {
    const outward = new Vector3(z-Z,0,X-x).normalize();
    for (const u of [.08,.5,.92]) for (const v of [.18,.67,.92]) {
      const wall = new Vector3(x+(X-x)*u,b+(h-b)*v,z+(Z-z)*u);
      const from = wall.clone().addScaledVector(outward,1);
      const ray = new Raycaster(from,outward.clone().negate(),0,1);
      assert.ok(ray.intersectObject(building).length,wall.toArray().join(','));
    }
  }
});
