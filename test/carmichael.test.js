import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { read } from '../src/read-node.js';

test('Carmichael stays on the narrow bench east of Millers', async () => {
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:3704, top:3832, width:160, height:100}).greyscale().raw().toBuffer();
  const length = Math.hypot(105.7,23.1), c = 105.7/length, s = 23.1/length;
  function paved(t,d) {
    const x = 2*(837.3+t*c-d*s-828)-.5, z = 2*(908.6+t*s+d*c-892)-.5;
    const i = Math.floor(x), j = Math.floor(z);
    const row = k => (1-x+i)*curb[k*160+i] + (x-i)*curb[k*160+i+1];
    return (1-z+j)*row(j)+(z-j)*row(j+1) >= 128;
  }
  for (const [t,left,right] of [[6,-4.25,4.25], [17,-1.35,3.7], [22,-1.7,3.1],
    [29,-1.65,3.25], [36,-2.25,3.15], [52,-2.3,2.6], [62,-4.25,4.25]]) {
    assert.ok(!paved(t,left-.15) && paved(t,left+.15));
    assert.ok(!paved(t,right+.15) && paved(t,right-.15));
  }
  for (let t=7; t<=61; t+=.25) {
    let last = false, edges = 0;
    for (let d=-6; d<=6; d+=.05) {
      const hit = paved(t,d);
      if (hit !== last) edges++;
      if (d>=-1.25 && d<=2.5) assert.ok(hit, [t,d].join());
      last = hit;
    }
    assert.equal(edges,2);
  }
  // Trunk by the south shoulder and both wooden poles remain off the road.
  assert.ok(!paved(30.85,4.83) && !paved(8,5.95) && !paved(44,5.95));
});
