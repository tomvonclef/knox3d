import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Mesh, Raycaster, Vector3 } from 'three';
import { read } from '../src/read-node.js';
import { Geo } from '../src/common.js';
import { textilesRoof, textilesLevels } from '../src/textiles.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const g = new Geo(), changes = city.parts.map(part => textilesRoof(part,g)).filter(Boolean);
const mesh = new Mesh(g.done());
const ray = (x,z) => new Raycaster(new Vector3(x,65,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('the 14th Street correction replaces only the Textiles center roof and plant', () => {
  assert.deepEqual(changes,[{lid: 1, bare: 1, y1: 44.4}]);
  assert.equal(textilesRoof([[[0,0,1,0,1,1,0,1]],0,447,null,739],g),undefined);
  assert.equal(g.roofUnits.length,14);
});

test('the west ridge, tower rim, membrane and housings follow USGS returns', () => {
  for (const [x,z,y] of [
    [-681.75,321.414,45.66], [-679.657,322.47,47.22], [-677.136,321.714,45.64],
    [-674.836,332.37,48.69], [-673.284,331.448,48], [-674.891,335.817,47.31],
    [-672.055,331.339,48.97], [-677.531,333.783,48.96], [-673.797,335.858,48.8],
    [-676.236,336.325,46.82], [-675.674,336.786,46.8],
    [-672.344,320.162,44.74], [-655.619,318.274,44.6],
    [-674.739,318.871,45.88], [-655.473,307.724,46.05]
  ]) assert.ok(Math.abs(ray(x,z)-y)<.2, [x,z,ray(x,z),y].join(', '));
});

test('the two-metre grid agrees with each upward face and leaves 14th Street alone', () => {
  const surf = new Float32Array(1024**2);
  textilesLevels({city,surf});
  let hits = 0;
  for (let x = -693; x <= -641; x += 2) for (let z = 293; z <= 341; z += 2) {
    const h = surf[(z+1023)/2*1024+(x+1023)/2], y = ray(x,z);
    if (y === undefined) assert.equal(h,0);
    else {
      assert.ok(Math.abs(h-y)<.001, [x,z,h,y].join(', '));
      hits++;
    }
  }
  assert.ok(hits>220);
  assert.equal(surf.filter(Boolean).length,hits);
});
