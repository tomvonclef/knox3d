import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { broadwayLevels, broadwayRoof } from '../src/broadwayRoof.js';
import { read } from '../src/read-node.js';

const city = JSON.parse(gunzipSync(await read('data/city.dat')));
const g = new Geo();
const roofs = city.parts.map(p => broadwayRoof(p,g)).filter(Boolean);
const mesh = new Mesh(g.done(),new MeshBasicMaterial());
const at = (x,z) => new Raycaster(new Vector3(x,75,z), new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('North Broadway steps up to the taller west ridge and retains the east cross gable', () => {
  assert.equal(roofs.length,2);
  assert.equal(roofs.filter(r => r === 'skip').length,1);
  const c = Math.cos(.083), s = Math.sin(.083);
  const sample = (u,v) => at(-339+c*u-s*v,-993+s*u+c*v);
  for (const [u,v,y] of [[-1.72,-25,43.93],[.16,13,39.56],[15,1.49,39.22],[15,4.49,37.22],
    [5.4,-31.35,40.8],[7.8,26.7,36.8],[7.8,29.7,34.47]]) {
    assert.ok(Math.abs(sample(u,v)-y)<.015);
  }
});

test('all Broadway roof cells up to the map boundary match the visible mesh', () => {
  const surf = new Float32Array(1024*1024);
  broadwayLevels({city,surf});
  let hits = 0;
  for (let x=-361; x<=-309; x+=2) for (let z=-1023; z<=-937; z+=2) {
    const h = at(x,z);
    const y = surf[(z+1023)/2*1024+(x+1023)/2];
    if (h === undefined) assert.equal(y,0);
    else {
      hits++;
      assert.ok(Math.abs(h-y)<.001,[x,z,h,y].join());
    }
  }
  assert.ok(hits>410);
});
