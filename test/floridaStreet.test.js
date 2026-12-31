import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { read } from '../src/read-node.js';
import { floridaPaint, onFlorida } from '../src/floridaStreet.js';

test('Florida Street has a closed yellow circle with six diagonal bars', () => {
  const edge = [], bars = [];
  floridaPaint((x,z,a,b,w,r,k) => bars.push({x,z,a,b,w,k}),
    (x,y,z,a) => edge.push([x,z,a[3]]), () => 0);
  assert.equal(bars.filter(b => b.w===.46 && b.k===5).length,6);
  for (let i=0; i<edge.length; i+=6) {
    const j = (i+6)%edge.length;
    assert.deepEqual(edge[i+2],edge[j+1]);
    assert.deepEqual(edge[i+5],edge[j]);
  }
  for (const [x,z,k] of edge) {
    assert.equal(k,-5);
    assert.ok(Math.abs(Math.hypot(x-773.04,z+993.9)-7.12) < .101);
  }
});

test('the painted center and the lane around it stay on the baked pavement', async () => {
  const curb = await sharp(await read('data/kerb.webp')).greyscale().raw().toBuffer();
  for (let j=0; j<144; j++) {
    const a = j*Math.PI/72;
    for (const r of [7.1,10,12]) {
      const x = 773.04 + r*Math.cos(a), z = -993.9 + r*Math.sin(a);
      assert.ok(onFlorida(x,z));
      assert.ok(curb[Math.floor((z+1024)*2)*4096 + Math.floor((x+1024)*2)] > 128);
    }
  }
  assert.ok(!onFlorida(789,-994));
  assert.ok(!onFlorida(750,-995));
});
