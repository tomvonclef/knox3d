import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { neylandEast, neylandMedianPaint, onNeylandApron } from '../src/neylandMedian.js';
import { readRoad } from '../src/stripes.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const lines = [], bars = [];
neylandMedianPaint((x,z,u,v,w,r,k=1) => bars.push({x,z,u,v,w,k}),
  (x,y,z,a) => lines.push([x,z,-a[3]]), () => 0);

test('Neyland eastbound has five diagonals below the median and eight lane dashes', () => {
  const roads = city.roads.map(readRoad).filter(neylandEast);
  assert.deepEqual(roads.map(r => r.i),[194]);
  assert.equal(bars.filter(t => t.k===5 && t.w>.4).length,5);
  assert.equal(bars.filter(t => t.k===1 && t.w===.15).length,8);
  assert.ok(onNeylandApron(146,489));
  assert.ok(!onNeylandApron(140,481));
  for (const k of [1,5]) {
    const edges = lines.filter(p => p[2]===k);
    assert.ok(edges.length>450);
    for (let i = 6; i < edges.length; i += 6) {
      assert.deepEqual(edges[i-4],edges[i+1]);
      assert.deepEqual(edges[i-1],edges[i]);
    }
  }
});

test('the baked shoulder contains both edge stripes and the full hatch widths', async () => {
  const curb = await sharp(await read('data/kerb.webp')).greyscale().raw().toBuffer();
  const inside = (x,z) => {
    const a = (x+1024)*2-.5, b = (z+1024)*2-.5;
    const i = Math.floor(a), j = Math.floor(b), u = a-i, v = b-j;
    const sample = t => curb[t]*(1-u)+curb[t+1]*u;
    assert.ok((1-v)*sample(j*4096+i)+v*sample((j+1)*4096+i)>128);
  };
  for (const [x,z] of lines) inside(x,z);
  for (const {x,z,u,v,w} of bars) for (const [a,b] of [[x,z],[u,v]]) {
    const s = w/2/Math.hypot(u-x,v-z);
    for (const k of [-s,s]) inside(a+k*(z-v),b+k*(u-x));
  }
});
