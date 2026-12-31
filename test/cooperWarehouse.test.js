import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { inside } from '../src/campusPlan.js';
import { cooperWarehouseRoof } from '../src/cooperWarehouse.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const W = await loadWorld(read), g = new Geo(), targets = [];
for (const p of W.city.parts) {
  const before = g.p.length;
  const roof = cooperWarehouseRoof(p,g);
  if (g.p.length !== before) targets.push([p,roof]);
}
const mesh = new Mesh(g.done(),new MeshBasicMaterial());
const top = (x,z) => new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('Cooper siding roof meets the white warehouse and steps back at the south return', () => {
  assert.equal(targets.length,2);
  const [[main,roof],[low]] = targets, r = low[0][0];
  assert.equal(main[4],501);
  assert.equal(low[4],840);
  assert.equal(main[2]/10-roof.parapet,30.64);
  assert.deepEqual(r.slice(0,6),[...main[0][0].slice(0,2),...main[0][0].slice(-2),...main[0][0].slice(-4,-2)]);
  let count = 0;
  for (let z=-683;z<=-541;z+=2) for (let x=-423;x<=-401;x+=2) {
    if (!inside(r,x,z)) continue;
    assert.ok(Math.abs(W.surfAt(x,z)-28.4)<.001,[x,z]);
    count++;
  }
  assert.ok(count > 190 && count < 215);
  for (let z=-682;z<=-542;z+=4) for (let x=-422;x<=-402;x+=4)
    if (inside(r,x,z)) assert.equal(W.cost0[W.cell(x,z)],0);
  assert.ok(W.cost0[W.cell(-410,-674)] > 0);
});

test('The west eave projects over clear ground beside the freight siding', () => {
  for (let z=-680;z<=-567;z++) {
    const x = -401.4-.1065*(z+682.4);
    assert.ok(Math.abs(top(x-7,z)-28.4)<.001,z);
    assert.equal(top(x-8.5,z),undefined);
  }
  const [points] = W.extra.rails.find(([p]) => p.at(-2) === -4120 && p.at(-1) === -6660);
  const r = targets[1][0][0][0];
  for (let i=0;i<points.length-2;i+=2) for (let j=0;j<=200;j++) {
    const x = (points[i]+(points[i+2]-points[i])*j/200)/10;
    const z = (points[i+1]+(points[i+3]-points[i+1])*j/200)/10;
    if (z < -667 || z > -543) continue;
    assert.ok(!inside(r,x+1.85,z));
    assert.ok(W.surfAt(x,z)-W.groundAt(x,z)<2.5);
    assert.ok(28.12-W.groundAt(x,z)>5.5);
  }
});

test('The transverse wall and north plant sit above the main membrane', () => {
  for (let j=-15;j<=15;j++) assert.ok(Math.abs(top(-389.75+j,-632.86+j*.1065)-31.55)<.001);
  for (const z of [-663,-661,-659,-657]) {
    assert.ok(Math.abs(W.surfAt(-387,z)-32.9)<.001);
    assert.ok(Math.abs(top(-387,z)-32.9)<.07);
  }
  assert.equal(top(-389,-660),undefined);
  assert.ok(Math.abs(W.surfAt(-389,-661)-30.8)<.001);
});
