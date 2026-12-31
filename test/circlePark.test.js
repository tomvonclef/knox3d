import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { roadPaint } from '../src/land.js';

const W = await loadWorld(read);
const curb = await sharp(Buffer.from(await read('data/kerb.webp')))
  .extract({left:600,top:3880,width:150,height:216}).greyscale().raw().toBuffer();
function distance(x,z) {
  const u = 2*(x+724)-.5, v = 2*(z-916)-.5;
  const i = Math.floor(u), j = Math.floor(v);
  const row = k => (1-u+i)*curb[k*150+i]+(u-i)*curb[k*150+i+1];
  return (1-v+j)*row(j)+(v-j)*row(j+1);
}

test('Volunteer Boulevard has two medians and a clear turn into Circle Park', () => {
  for (const [x,z] of [[-704,935],[-691.9,950],[-684.8,965],[-681,980],[-680.7,1009],[-683.7,1019]]) {
    assert.ok(distance(x,z) < 128,[x,z].join());
    assert.equal(W.inTraffic(x,z),false);
  }
  for (const [x,z] of [[-690.6,969],[-678,969],[-680.5,995],[-666,992.4],[-666,1002.6],[-676,1014]]) {
    assert.ok(distance(x,z) > 128,[x,z].join());
    assert.equal(W.inTraffic(x,z),true);
  }
});

test('the planted strip reaches the south edge of the printed map', async () => {
  const colour = await sharp(Buffer.from(await read('data/mini.webp')))
    .extract({left:169,top:1021,width:1,height:3}).removeAlpha().raw().toBuffer();
  for (let i = 0; i < 9; i += 3) assert.deepEqual([...colour.slice(i,i+3)], [176,190,140]);
});

test('five paved crossings and three stops stay on the sloping asphalt', () => {
  const roads = new Set(['Volunteer Boulevard','Circle Park Drive','Peyton Manning Pass']);
  const city = {...W.city, roads:W.city.roads.filter(r => roads.has(r[3])),
    cross:W.city.cross.filter(([x,z]) => x > -7050 && x < -6550 && z > 9600 && z < 10240),
    drives:[],covers:[],bays:[],lines:[]};
  const {position:p,aA} = roadPaint({...W,city},{},[],() => false).geometry.attributes;
  const faces = new Set(), walks = new Set(), stops = new Set();
  for (let i = 0; i < p.count; i += 3) {
    const code = aA.getW(i);
    if (code !== -1 && code !== -7) continue;
    const [[x,y,z],[a,b,c],[u,v,w]] = [i,i+1,i+2].map(j => [p.getX(j),p.getY(j),p.getZ(j)]);
    if (x < -702 || x > -654 || z < 965 || z > 1020) continue;
    const key = [[x,z],[a,c],[u,w]].map(q=>q.join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
    assert.ok(Math.abs((a-x)*(w-z)-(u-x)*(c-z)) > .001);
    const side = x > -669 ? 'east' : z < 990 ? 'north' : 'south';
    if (code === -7) walks.add(side === 'east' ? side : side+(x < -681 ? 'W' : 'E'));
    else {
      stops.add(side);
      if (side === 'east') assert.ok(Math.max(z,c,w) < 996.3); // clear the double yellow
    }
    for (let j=0; j<=12; j++) for (let k=0; j+k<=12; k++) {
      const X = x+(a-x)*j/12+(u-x)*k/12, Z = z+(c-z)*j/12+(w-z)*k/12;
      const gap = y+(b-y)*j/12+(v-y)*k/12-W.groundAt(X,Z);
      assert.ok(distance(X,Z)>128 && gap>.005 && gap<.095,[X,Z,gap].join());
    }
  }
  assert.equal(faces.size,46);
  assert.equal(walks.size,5);
  assert.equal(stops.size,3);
});
