import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { Mesh, Raycaster, Triangle, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { eleventhGables, eleventhGableLevels } from '../src/eleventhGables.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const roof = new Geo(), surf = new Float32Array(1024**2);
const parts = city.parts.filter(p => eleventhGables(p,roof));
eleventhGableLevels({city,surf});
const mesh = new Mesh(roof.done());
const top = (x,z) => new Raycaster(new Vector3(x,60,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('both 11th Street ridges and three chimney tops follow the survey', () => {
  assert.deepEqual(parts,city.parts.slice(452,454));
  for (const [x,z,y] of [
    [-516.9035,26.6833,40.90], [-513.3928,25.9166,41.86], [-508.3144,24.2602,42.44],
    [-511.3645,25.8967,42.89], [-514.8872,27.8744,43.16], [-516.0611,30.5039,41.50],
    [-511.8325,30.1383,42.88], [-509.5856,27.9689,42.08], [-506.5952,26.9685,41.17],
    [-512.5381,26.8951,44.84], [-513.5794,35.9160,41.72], [-509.7739,33.9711,41.24],
    [-505.1585,32.6077,42.08], [-507.7861,33.4090,42.65], [-511.3527,36.0394,42.93],
    [-512.9869,38.8732,41.64], [-507.9333,38.3143,42.89], [-506.5360,36.3455,42.52],
    [-503.1198,35.7536,40.47], [-509.0733,35.7606,44.67], [-501.6602,32.7935,44.61]
  ]) assert.ok(Math.abs(top(x,z)-y)<.23, [x,z,top(x,z),y].join(', '));
});

test('both roof grids match the mesh and each wall meets its soffit', () => {
  let n=0;
  for (let x=-525; x<=-495; x+=2) for (let z=15; z<=47; z+=2) {
    const h = top(x,z), cell = surf[(z+1023)/2*1024+(x+1023)/2];
    if (h===undefined) assert.equal(cell,0);
    else { assert.ok(Math.abs(h-cell)<.001); n++; }
  }
  assert.ok(n>60);
  assert.equal(surf.filter(Boolean).length,n);
  for (const p of parts) {
    const ring = p[0][0];
    for (let i=0; i<ring.length; i+=2) for (let j=0; j<20; j++) {
      const at = k => (ring[k]*(20-j)+ring[(k+2)%ring.length]*j)/200;
      const underside = new Raycaster(new Vector3(at(i),37,at(i+1)),new Vector3(0,1,0)).intersectObject(mesh)[0];
      assert.ok(Math.abs(underside?.point.y-p[2]/10)<.001,[i,j,at(i),at(i+1)].join());
    }
  }
});

test('every edge of the 11th Street roofs has one opposite and no face repeats', () => {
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

test('11th Street supports cached roof data and the current aerial bake', () => {
  const rows = JSON.parse(readFileSync(new URL('../pipeline/aerial_roofs.json', import.meta.url)));
  const cached = structuredClone(parts);
  cached[0][2] = 406;
  cached[0][6] = 18;
  cached[0][7] = [4,0,25,...cached[0][5]];
  cached[1][2] = 417;
  cached[1][6] = 16;
  cached[1].length = 7;
  const fresh = parts.map((p,i) => {
    const [first] = rows.find(row => row.part===452+i && row.seed===p[4]).pieces;
    return Object.freeze([...p.slice(0,2),first.top,...p.slice(3,6),first.rise,[...first.form,...p[5]]]);
  });
  for (const models of [cached,fresh]) {
    const grid = new Float32Array(surf.length);
    eleventhGableLevels({ city:{parts:models}, surf:grid });
    assert.deepEqual(models,parts);
    assert.deepEqual(grid,surf);
  }
});
