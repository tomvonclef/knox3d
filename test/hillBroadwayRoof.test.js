import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { hillBroadwayRoof, hillBroadwayLevels } from '../src/hillBroadwayRoof.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const roof = new Geo(), surf = new Float32Array(1024**2);
const parts = city.parts.filter(p => hillBroadwayRoof(p,roof));
hillBroadwayLevels({city,surf});
const mesh = new Mesh(roof.done());
const top = (x,z) => new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('the white extensions and raised bays at South Broadway follow the survey', () => {
  assert.deepEqual(parts,[city.parts[658]]);
  for (const [x,z,y] of [
    [-49.8465,437.5816,39.75], [-54.6439,440.1431,40], [-58.9407,443.0507,40.24],
    [-52.0759,441.3345,41.68], [-52.3029,443.2254,42.71], [-46.8741,444.4944,41.05],
    [-50.0002,445.4182,42.99], [-52.2072,446.2565,43.05], [-54.0498,447.1138,41.73],
    [-48.6488,448.5031,42.53], [-49.6095,449.9764,42.71], [-51.8483,451.0641,42.52],
    [-45.6805,449.3269,40.24], [-43.4406,453.0764,39.87], [-52.4968,455.9222,39.99]
  ]) assert.ok(Math.abs(top(x,z)-y)<.22, [x,z,top(x,z),y].join(', '));
});

test('the roof and surface grid agree and all four walls meet the soffit', () => {
  let n=0;
  for (let x=-65; x<=-37; x+=2) for (let z=431; z<=461; z+=2) {
    const h = top(x,z), cell = surf[(z+1023)/2*1024+(x+1023)/2];
    if (h===undefined) assert.equal(cell,0);
    else { assert.ok(Math.abs(h-cell)<.001); n++; }
  }
  assert.ok(n>60);
  assert.equal(surf.filter(Boolean).length,n);
  const ring = parts[0][0][0];
  for (let i=0; i<8; i+=2) for (let j=0; j<20; j++) {
    const at = k => (ring[k]*(20-j)+ring[(k+2)%8]*j)/200;
    const underside = new Raycaster(new Vector3(at(i),37,at(i+1)),new Vector3(0,1,0)).intersectObject(mesh)[0];
    assert.ok(Math.abs(underside.point.y-parts[0][2]/10)<.001);
  }
});

test('every edge of the fitted Hill roof has one opposite and no face repeats', () => {
  const edges = new Set(), faces = new Set(), p = mesh.geometry.attributes.position;
  for (let i=0; i<p.count; i+=3) {
    const tri = [0,1,2].map(j => new Vector3().fromBufferAttribute(p,i+j));
    assert.ok(new Triangle(...tri).getArea()>.001);
    const q = tri.map(v => v.toArray().join(','));
    for (let j=0; j<3; j++) {
      const key = q[j]+'/'+q[(j+1)%3];
      assert.ok(!edges.has(key));
      edges.add(key);
    }
    const key = q.sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
  }
  for (const key of edges) assert.ok(edges.has(key.split('/').reverse().join('/')));
});
