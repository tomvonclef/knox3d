import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { neylandEast, neylandMedianPaint, onNeylandApron, stadiumMedianPaint } from '../src/neylandMedian.js';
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
  // Both long edges of the short bar at the Volunteer Landing opening.
  for (let i = 0; i <= 20; i++) for (const side of [-1,1]) {
    const x = 284.58 + i*4.4/20 + side*.128, z = 406.23 - i*2.36/20 + side*.238;
    assert.ok(onNeylandApron(x,z));
    inside(x,z);
  }
  assert.ok(!onNeylandApron(292,403), 'the planted corner remains outside the new pavement');
  for (const [x,z] of lines) inside(x,z);
  for (const {x,z,u,v,w} of bars) for (const [a,b] of [[x,z],[u,v]]) {
    const s = w/2/Math.hypot(u-x,v-z);
    for (const k of [-s,s]) inside(a+k*(z-v),b+k*(u-x));
  }
});

test('the painted island by Neyland Stadium tapers before the white turn line', () => {
  const marks = [];
  stadiumMedianPaint((x,z,a,b,w,road,k=1) => marks.push({x,z,a,b,w,k}));
  const slashes = marks.filter(m => m.w===.4 && m.k===5);
  assert.equal(slashes.length,16);
  assert.equal(marks.filter(m => m.k===1).length,2);
  let previous = -Infinity;
  for (const {x,z,a,b} of slashes) {
    const u = ((x+237)-2.25*(z-887))/Math.hypot(1,2.25);
    assert.ok(u>previous+2 && u> -41 && u<7);
    assert.ok(a>x && b<z);
    previous = u;
  }
  // At the railroad crossing the two lines end side by side. At the
  // other end they meet the edge lines of road 753.
  for (const [X,Z] of [[-260.34, 956.51],[-260.21, 956.57],[-210.66,848.37],[-214.39,846.71]]) {
    assert.ok(marks.some(({x,z,a,b}) => Math.min(Math.hypot(x-X,z-Z),Math.hypot(a-X,b-Z))<.01));
  }
});
