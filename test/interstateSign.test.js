import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { Geo } from '../src/common.js';
import { interstateSign, interstatePaint, onInterstate } from '../src/interstateSign.js';
import { lampPlan, roadIndex } from '../src/street.js';
import { FENCES } from '../src/walk.js';

const W = await loadWorld(read);

test('I-40 median, gantry and three pairs of legs agree with the survey and walk barriers', () => {
  const g = new Geo(), walls = interstateSign(W, g);
  const mesh = new Mesh(g.done(), new MeshBasicMaterial());
  const hits = (x, z) => new Raycaster(new Vector3(x, 50, z), new Vector3(0, -1, 0))
    .intersectObject(mesh).map(p => p.point.y);
  assert.equal(walls.length, 20);
  for (const [j, row] of walls.entries()) {
    assert.ok(FENCES.some(f => row.every((v, i) => Math.abs(v - f[i]) < .0051)));
    const [a,b,c,d,low] = row;
    if (j >= 17) {
      const [top] = hits((a+c)/2,(b+d)/2);
      assert.ok(top > 33.7 && top < 34.1);
      continue;
    }
    for (let i=1; i<20; i++) {
      const x = a+(c-a)*i/20, z = b+(d-b)*i/20, y = W.groundAt(x,z);
      // Under the truss the center post has its own rungs above the cap.
      const h = hits(x,z).find(v => v < 26.4);
      assert.ok(low < y && h-y > .65 && h-y < 1.8);
      assert.ok(Math.abs(h-W.surfAt(x,z)) < .001);
    }
  }
  // Panel groups face opposite directions. Their platforms clear all lanes.
  for (const [u,h] of [[-21,35.1],[-17,35.54],[-10,35.18],[7,34.76],[15,34.2],[17,34.78]]) {
    const v = .96*Math.sign(u), x = -972.253+.74822*u-.66345*v, z = -481.44+.66345*u+.74822*v;
    const heights = hits(x,z);
    assert.ok(Math.abs(heights[0]-h) < .1);
    assert.ok(heights.at(-1)-W.groundAt(x,z) > 6);
  }
});

test('the I-40 exit and through lanes stay paved, flush and free of generic lamp posts', async () => {
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({ left: 0, top: 928, width: 256, height: 352 }).greyscale().raw().toBuffer();
  for (const [x,,z] of lampPlan(W,roadIndex(W))) assert.ok(!onInterstate(x,z));
  const vertices = [];
  interstatePaint((x,y,z,[,,half,kind]) => vertices.push([x,y,z,half,kind]),W.groundAt);
  let yellow = 0, white = 0, arrows = 0;
  for (let i=0; i<vertices.length; i+=3) {
    const [a,b,c] = vertices.slice(i,i+3);
    const area = ((b[2]-a[2])*(c[0]-a[0]) - (b[0]-a[0])*(c[2]-a[2]))/2;
    assert.ok(area >= -1e-6);
    if (a[4] === -5) yellow += area;
    else if (a[3] > .1) arrows += area;
    else white += area;
    for (let m=0; m<=4; m++) for (let n=0; n<=4-m; n++) {
      const [x,y,z] = a.map((v,j) => (m*v + n*b[j] + (4-m-n)*c[j])/4);
      assert.ok(Math.abs(y-W.groundAt(x,z)-.055) < .001 && W.inTraffic(x,z));
      assert.ok(curb[Math.floor((z+560)*2)*256 + Math.floor((x+1024)*2)] > 128);
    }
  }
  assert.ok(yellow > 46 && yellow < 48 && white > 104 && white < 107);
  assert.ok(arrows > 9 && arrows < 10);
});
