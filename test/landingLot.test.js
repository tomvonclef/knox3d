import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { landingLot, landingPaint, landingCars } from '../src/landingLot.js';
import { roadPaint } from '../src/land.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const W = await loadWorld(read);
const lines = landingLot(), pieces = landingPaint(lines);

test('the four curved runs at Volunteer Landing stay on lot pavement and above the bank', async () => {
  const { rows } = W.cars, hits = [];
  for (let i=0; i<rows.length; i+=4) {
    if (rows[i]===6545 && rows[i+1]===1828) hits.push(rows[i+3]);
  }
  assert.deepEqual(hits,[58]);
  assert.equal(lines.length,87);
  const {data:lot, info} = await sharp(await read('data/land.webp')).extract({ left:3248,top:2230,width:200,height:350 })
    .raw().toBuffer({resolveWithObject:true});
  const data = { roads:[], cross:[], covers:[], drives:[], lines:[], bays:[] };
  const { position:p, aA } = roadPaint({ ...W,city:data }, {}, [pieces], () => false).geometry.attributes;
  let faces = 0;
  for (let i=0; i<p.count; i+=3) {
    if (aA.getW(i)!==-2 || p.getX(i)<600 || p.getX(i)>700 || p.getZ(i)<100 || p.getZ(i)>250) continue;
    faces++;
    for (let a=0; a<=8; a++) for (let b=0; a+b<=8; b++) {
      const at = key => (p[key](i)*a+p[key](i+1)*b+p[key](i+2)*(8-a-b))/8;
      const x=at('getX'), z=at('getZ'), dy=at('getY')-W.groundAt(x,z);
      assert.ok(dy>.03 && dy<.08, [x,z,dy]);
      const u=(x-600)*2-.5, v=(z-91)*2-.5, j=Math.floor(u), k=Math.floor(v);
      const value = (n,c) => lot[n*info.channels+c];
      const sample = (n,c) => value(n,c)*(1-u+j)+value(n+1,c)*(u-j);
      const field = c => sample(k*200+j,c)*(1-v+k)+sample((k+1)*200+j,c)*(v-k);
      assert.ok(field(1)>128 && field(2)<128, [x,z,field(1),field(2)]);
    }
  }
  const sections = pieces.reduce((sum,[x,z,u,v]) => sum+Math.ceil(Math.hypot(x-u,z-v)/3),0);
  assert.equal(faces,sections*2);
});

test('the southwest row keeps eight parked cars clear of each divider without changing their order', () => {
  const { cars } = W.cars, spots = [];
  for (let i=0; i<cars.length; i+=6) {
    const x=cars[i]/10, z=cars[i+1]/10, a=Math.PI/2-cars[i+2]*Math.PI/180;
    if (x>629 && x<654 && z>186 && z<228 && !W.inTraffic(x,z) && !W.parkingArtifact(x,z)) spots.push([x,z,a]);
  }
  const old = spots.map(p => [...p]);
  landingCars(spots,lines);
  assert.equal(spots.length,old.length);
  let aligned=0;
  for (const [i,[x,z,a]] of spots.entries()) {
    const [px,pz,pa] = old[i];
    if (px===x && pz===z) continue;
    aligned++;
    assert.ok(Math.hypot(x-px,z-pz)<1.5 && Math.cos(a-pa)>.98);
    assert.ok(!W.inTraffic(x,z) && !W.parkingArtifact(x,z));
    for (const [u,v,r,t] of lines) for (let k=0; k<=32; k++) {
      const dx=u+(r-u)*k/32-x, dz=v+(t-v)*k/32-z;
      assert.ok(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>1.05 || Math.abs(dx*Math.sin(a)+dz*Math.cos(a))>2.5);
    }
  }
  assert.equal(aligned,8);
});
