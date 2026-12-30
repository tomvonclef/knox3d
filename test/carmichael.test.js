import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { read } from '../src/read-node.js';

test('Carmichael has 16 feet of pavement centered on both mapped ways', async () => {
  const { roads } = JSON.parse(gunzipSync(Buffer.from(await read('data/city.dat'))));
  const street = roads.filter(r => r[3] === 'Carmichael Street');
  assert.equal(street.length, 2);
  const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
    .extract({left:3620, top:3690, width:476, height:250}).greyscale().raw().toBuffer();
  function paved(x, z) {
    const u = 2*(x+1024)-.5-3620, v = 2*(z+1024)-.5-3690;
    const i = Math.floor(u), j = Math.floor(v);
    const row = k => (1-u+i)*curb[k*476+i] + (u-i)*curb[k*476+i+1];
    return (1-v+j)*row(j)+(v-j)*row(j+1) >= 128;
  }
  // The road table uses decimeters. The distance field uses the full width.
  const half = 8 * .3048;
  for (const [line, width] of street) {
    assert.equal(width, 49);
    for (let i=0; i+3<line.length; i+=2) {
      const x=line[i]/10, z=line[i+1]/10, dx=line[i+2]/10-x, dz=line[i+3]/10-z;
      const length=Math.hypot(dx,dz);
      // Leave room for the rounded corners at the junctions.
      for (let t=12; t<length-12; t+=.25) {
        const onRoad = d => paved(x+(t*dx-d*dz)/length, z+(t*dz+d*dx)/length);
        assert.ok(onRoad(0));
        for (const side of [-1,1]) {
          assert.ok(onRoad(side*(half-.04)));
          assert.ok(!onRoad(side*(half+.04)));
        }
      }
    }
  }
  assert.ok(paved(837.3,908.6) && paved(943,931.7));
  assert.ok(!paved(843.85,916.12) && !paved(879.02,923.81));
});
