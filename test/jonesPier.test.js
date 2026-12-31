import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { jonesPier, jonesPierWalk } from '../src/jonesPier.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';

const W = await loadWorld(read);
const g = new Geo();
jonesPier(g,W);
const mesh = new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
const c = Math.cos(.567), s = Math.sin(.567);
const at = (u,v) => [947+c*u+s*v,318-s*u+c*v];
function hit(u,v,h=15) {
  const [x,z] = at(u,v);
  return new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0)).intersectObject(mesh)
    .map(p=>p.point.y);
}

test('the measured loading pier and both moorings rise above the water', () => {
  assert.ok(g.p.every(Number.isFinite));
  for (const [u,v,h] of [[-46.5,-2.38,7.49],[47.65,-2.17,7.89],[-1.4,7,6.35],[-1,1.5,3.8]]) {
    assert.ok(Math.abs(hit(u,v)[0]-h)<.05, [u,v,h]);
    assert.ok(W.groundAt(...at(u,v))<.15);
  }
  assert.ok(W.groundAt(976,288)<.15);
  assert.equal(hit(23,-1).length,0);
});

test('the approach stays on the pier and its landward lip seats into the slope', () => {
  const [decks,walls] = jonesPierWalk();
  assert.equal(decks.length,3);
  for (const [rows,all] of [[decks,DECKS],[walls,FENCES]]) {
    for (const row of rows) assert.ok(all.some(r=>row.every((v,i)=>Math.abs(v-r[i])<.006)));
  }
  for (const [start,end,left,right,y0,y1] of [[9.2,21,-.43,.2,3.8,3.72],[21,24,.2,.37,3.72,3.32]]) {
    for (let j=0;j<=50;j++) for (const offset of [.17,.72,1.28]) {
      const t = Math.max(.0001,Math.min(.9999,j/50));
      const u = left+(right-left)*t+offset;
      const v = start+(end-start)*t;
      const y = y0+(y1-y0)*t;
      assert.ok(Math.abs(hit(u,v,y+.07)[0]-y)<.002,[u,v,y]);
      assert.ok(W.groundAt(...at(u,v))<y);
    }
  }
  for (let u=.38;u<1.82;u+=.1) {
    const h = W.groundAt(...at(u,24));
    assert.ok(h>3.32-.19 && h<3.32,[u,h]);
  }
});

test('the pipes rise over the access drive and the walking surface remains on the ground', () => {
  // The level lane ends at v=34. The ground rises sharply immediately inland.
  for (let v=27;v<=39;v+=.5) {
    const u=55.75-(v-24.1)*2.4/16.4;
    for (const [d,top] of [[-.54,10.86],[-.14,10.86],[.34,11.15],[1.08,11.15]]) {
      const point = at(u+d,v), y = hit(u+d,v);
      assert.ok(Math.abs(y[0]-top+.2*(v-24.1)/16.4)<.002,[u+d,v,y]);
      assert.ok(y.length>=2 && y.at(-1)-W.groundAt(...point)>(v<=34 ? 6.4 : 4),[u+d,v,y]);
      assert.equal(W.walkAt(...point),W.groundAt(...point));
    }
    for (const d of [-.72,.06,1.36]) assert.equal(hit(u+d,v).length,0);
  }
  for (const u of [6,12,18,31,41,48]) assert.ok(Math.abs(hit(u,24.1)[0]-4.8)<.05);
  assert.equal(hit(24.5,24.1).length,0);
  assert.ok(hit(24.5,22.15)[0]>4.7);
});

test('the corrected bank crosses the waterline once and follows the ground returns', () => {
  for (const [x,z,h] of [[924,360,3.16],[940,344,1.36],[956,336,2.43],[968,328,2.27],
    [976,324,2.36],[984,320,2.56],[992,312,1.23],[1004,308,2.35],[1012,300,1.50],[1020,296,1.99]])
    assert.ok(Math.abs(W.groundAt(x,z)-h)<.2,[x,z,h]);
  for (let x=908;x<1024;x+=.25) {
    let crossings = 0, dry = false;
    for (let z=280;z<=377;z+=.25) {
      const above = W.groundAt(x,z)>.15;
      if (dry!==above) crossings++;
      dry=above;
    }
    assert.equal(crossings,1,'waterline at '+x);
  }
});
