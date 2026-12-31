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

test('the walls, gables and dormers of the school are cream, not brick', () => {
  const p = g.p, c = g.c, walls = new Set();
  for (let i=0; i<p.length; i+=9) {
    const [x,z] = [0,2].map(k => p[i+k]);
    const u = [0,1,2].map(k => p[i+3+k]-p[i+k]), v = [0,1,2].map(k => p[i+6+k]-p[i+k]);
    const n = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    if (Math.abs(n[1]) < .1*Math.hypot(...n) && Math.hypot(...n) > .01) walls.add([...c.slice(i,i+3)].map(q => q.toFixed(2)).join());
    assert.ok(x < -300 && z < -930);
  }
  assert.ok(walls.size);
  for (const w of walls) {
    const [r,gr,b] = w.split(',').map(Number);
    assert.ok(r > .5 && r/b < 1.6 && gr/b > 1,w);
  }
});
