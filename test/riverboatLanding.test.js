import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { riverboatLanding, riverboatLevels, riverboatPart, riverboatWalk } from '../src/riverboatLanding.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';

const g = new Geo();
riverboatLanding(g);
const mesh = new Mesh(g.done(), new MeshBasicMaterial({side:DoubleSide}));
const height = (x,z,y=10) => new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0))
  .intersectObject(mesh)[0]?.point.y;
const c = Math.cos(.412), s = Math.sin(.412);
const at = (u,v) => [630+u*c+v*s,326-u*s+v*c];

test('the red pavilion roofs flank a lower center and the riverboat berth stays open', async () => {
  const W = await loadWorld(read), p = W.city.parts[1033];
  assert.deepEqual(W.city.parts.filter(riverboatPart),[p]);
  assert.deepEqual(p.slice(1,3),[9,37]);
  const before = structuredClone(p);
  riverboatLevels(W);
  assert.deepEqual(p,before);
  for (const [u,v,h] of [[-12.05,1.2,7.93],[0,1,3.7],[12.75,1.1,8.02]]) {
    assert.ok(Math.abs(height(...at(u,v))-h)<.002,[u,v,h]);
    assert.ok(Math.abs(height(...at(u,v),3)-.86)<.002);
  }
  const raster = (x,z) => W.surf[(z+1023)/2*1024+(x+1023)/2];
  for (const [x,z] of [[619,333],[631,323],[643,321]])
    assert.ok(Math.abs(raster(x,z)-height(x,z))<.002,[x,z]);
  for (const [x,z] of [[629,337],[633,333],[645,327]]) {
    assert.equal(height(x,z),undefined);
    assert.ok(raster(x,z)<.15 && W.groundAt(x,z)<.15);
  }
  for (let u=-29;u<=9;u++) assert.ok(Math.abs(W.groundAt(...at(u,-21.49))-2.94)<.2);
  for (const [x,h,z,a,k,b,width] of riverboatWalk()[0]) {
    const length = Math.hypot(a-x,b-z);
    assert.ok(Math.abs(k-h)/length<.075);
    const n = Math.ceil(length/.4);
    for (let i=0;i<n;i++) for (const offset of [-.45,0,.45]) {
      const t = (i+.5)/n;
      const X = x+(a-x)*t-offset*width*(b-z)/length;
      const Z = z+(b-z)*t+offset*width*(a-x)/length;
      const y = h+(k-h)*t;
      assert.ok(Math.abs(height(X,Z,y+.1)-y)<.002,[X,Z,y]);
      assert.ok(y>W.groundAt(X,Z) && y>.15,[X,Z,y]);
    }
  }
});

test('the descending walk, both gangways, rails and supports are in the walking data', () => {
  const [decks,walls] = riverboatWalk();
  assert.equal(decks.length,9);
  assert.equal(walls.filter(row=>row[5]===2.58).length,12);
  for (const [rows,all] of [[decks,DECKS],[walls,FENCES]]) {
    for (const row of rows) assert.ok(all.some(r=>row.every((v,i)=>Math.abs(v-r[i])<.006)));
  }
  for (const [i,h] of [[6,1.59],[7,1.49]]) {
    assert.equal(decks[i][1],h);
    assert.equal(decks[i][4],decks[8][1]);
  }
});
