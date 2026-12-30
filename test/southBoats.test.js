import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { buildScenery } from '../src/scenery.js';
import { southSlipBoats, southSlips, southPier } from '../src/southSlips.js';
import { midriverCruiser, openRiverBoat } from '../src/flotilla.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const scene = buildScenery(W,[]);
const hulls = [];
scene.traverse(o => {
  if (!o.isInstancedMesh) return;
  for (let i=0; i<o.count; i++) {
    const m = new Matrix4();
    o.getMatrixAt(i,m);
    const [x,,z] = m.elements.slice(12,15);
    if (x > -170 && x < 45 && z > 850) hulls.push([x,z,m]);
  }
});

test('the cruiser west of the railroad has a forward hatch and two aft roof lights', () => {
  const boats = hulls.filter(([x,z]) => Math.hypot(x+93.37,z-872.03)<15);
  assert.equal(boats.length,1);
  const m = boats[0][2];
  assert.ok(m.elements[10] < -.96 && m.elements[8] > .23);
  const g = midriverCruiser();
  const mesh = new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
  mesh.applyMatrix4(m);
  mesh.updateMatrixWorld();
  // Dark details in the 32 x 36 m October 2025 aerial at 30 pixels/m.
  for (const [i,j] of [[480,457],[431,600],[479,613]]) {
    const ray = new Raycaster(new Vector3(i/30-109,10,j/30+855),new Vector3(0,-1,0));
    const [hit] = ray.intersectObject(mesh);
    assert.ok(hit);
    assert.ok(g.c[hit.face.a*3]<.1);
  }
});

test('all twelve occupied slips leave water between each hull and the floating dock', () => {
  const r = W.extra.piers.find(southPier);
  const p = [];
  for (let i=0; i<r.length; i+=2) p.push([r[i]/10,r[i+1]/10]);
  let edge;
  const ignore = new Proxy({},{ get: () => () => ignore });
  southSlips(ignore,p,points => { edge = points; return ignore; });
  const berths = southSlipBoats().flat();
  assert.equal(berths.length,12);
  assert.ok(!hulls.some(([x,z])=>Math.hypot(x+6.6,z-1023)<.1));
  for (const [x,,z,a,[sx,,sz]] of berths) {
    assert.equal(hulls.filter(([X,Z])=>Math.hypot(x-X,z-Z)<.01).length,1);
    // Transform the dock boundary into the hull frame and check the
    // enclosing rectangle of each cruiser or pontoon at 5 cm intervals.
    const pontoon = sx > .9;
    const width = (pontoon ? 1.34 : 1.65)*sx;
    const bow = (pontoon ? 3.95 : 5.05)*sz, stern = (pontoon ? -3.6 : -5.36)*sz;
    for (let i=0; i<edge.length; i++) {
      const [u,v] = edge[i], [c,d] = edge[(i+1)%edge.length];
      const n = Math.ceil(Math.hypot(c-u,d-v)*20);
      for (let k=0; k<n; k++) {
        const dx=u+(c-u)*k/n-x, dz=v+(d-v)*k/n-z;
        const s=dx*Math.sin(a)+dz*Math.cos(a), t=dx*Math.cos(a)-dz*Math.sin(a);
        assert.ok(s<stern || s>bow || Math.abs(t)>width, [x,z,i].join());
      }
    }
  }
});

test('the small boat off Neyland Drive has two broad ends and an open center', () => {
  const boats = hulls.filter(([x,z]) => Math.hypot(x+161,z-943)<8);
  assert.equal(boats.length,1);
  const [x,z,m] = boats[0];
  assert.ok(Math.hypot(x+160.84,z-943.1)<.01);
  assert.ok(Math.abs(m.elements[10]+.832)<.001 && Math.abs(m.elements[8]-.555)<.001);
  const g=openRiverBoat();
  assert.ok(g.p.every(Number.isFinite));
  const mesh = new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
  mesh.applyMatrix4(m);
  mesh.updateMatrixWorld();
  function height(u,v) {
    const p=new Vector3(u,4,v).applyMatrix4(m);
    assert.ok(W.groundAt(p.x,p.z)<0);
    return new Raycaster(p,new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
  }
  for (const side of [-.91,.91]) {
    for (const end of [-3.19,3.19]) assert.ok(height(side,end)>.4);
    assert.ok(height(side,1.7)>1);
  }
  assert.equal(height(0,-3.19),undefined);
  assert.equal(height(0,3.34),undefined);
  assert.ok(height(0,-1.9)>1);
  assert.ok(Math.abs(height(0,1.62)-.5825)<.01);
});
