import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, PlaneGeometry, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { cutTheatre, theatreFence, theatreFountain } from '../src/theatreFountain.js';
import { FENCES } from '../src/walk.js';

const W = await loadWorld(read);
const land = new PlaneGeometry(32,32,8,8).rotateX(-Math.PI/2).translate(-904,0,988);
const p = land.attributes.position;
for (let i=0; i<p.count; i++) p.setY(i,W.ground[(p.getZ(i)+1024)/4*513+(p.getX(i)+1024)/4]);
cutTheatre(land);
const g = new Geo();
theatreFountain(g);
const meshes = [land,g.done()].map(geometry => new Mesh(geometry,new MeshBasicMaterial()));
const hits = (x,z) => new Raycaster(new Vector3(x,50,z),new Vector3(0,-1,0)).intersectObjects(meshes);

test('theatre bowl, catch basin and coping follow the survey in every direction', () => {
  const samples = [[.52,42.13],[1.3,42.66],[2.5,43.06],[2.88,43.01],
    [3.2,41.65],[4.48,41.65],[4.94,42.47],[5.3,42.4],[5.5,42.36],[8,42.36],[10.25,42.36]];
  for (let j=0;j<128;j++) {
    const a=(j+.25)*Math.PI/64;
    for (const [r,y] of samples) {
      const x=-904.22+Math.cos(a)*r, z=987.1+Math.sin(a)*r;
      const [hit]=hits(x,z);
      assert.ok(hit && Math.abs(hit.point.y-y)<.025, [x,z,y,hit?.point.y].join());
      assert.ok(Math.abs(W.walkAt(x,z)-hit.point.y)<.01, [j,r,x,z,W.walkAt(x,z),W.groundAt(x,z),hit.point.y].join());
      assert.ok(Math.abs(W.surfAt(x,z)-hit.point.y)<.01);
      assert.ok(hit.object===meshes[1]);
    }
  }
});

test('the rim blocks the basin and the plaza remains continuous with the four approaches', () => {
  const rows = theatreFence();
  assert.equal(rows.length,32);
  for (const [j,row] of rows.entries()) {
    assert.ok(FENCES.some(f=>row.every((v,i)=>Math.abs(v-f[i])<.0051)));
    const [x,z,u,v,h,t]=row;
    assert.deepEqual([u,v],rows[(j+1)%rows.length].slice(0,2));
    assert.ok(Math.abs(h+t-hits(x,z)[0].point.y)<.01);
  }
  for (let x=-913; x<=-895; x+=2) for (let z=979; z<=995; z+=2) {
    const [hit]=hits(x,z);
    assert.ok(Math.abs(W.surfAt(x,z)-hit.point.y)<.01);
  }
  for (let x=-914; x<=-894; x+=4) for (let z=978; z<=998; z+=4) {
    const k=W.cell(x,z);
    assert.equal(W.cost0[k]===0,Math.hypot(x+904.22,z-987.1)<4.56);
    if (Math.hypot(x+904.22,z-987.1)<13) assert.ok(Math.abs(W.navH[k]-W.walkAt(x,z))<.001);
  }
  for (let j=0;j<96;j++) {
    const a=j*Math.PI/48;
    for (const r of [10.29,10.32,10.35,10.38]) {
      const x=-904.22+Math.cos(a)*r, z=987.1+Math.sin(a)*r;
      const [hit]=hits(x,z);
      assert.ok(hit && Math.abs(hit.point.y-42.36)<.17);
    }
  }
});
