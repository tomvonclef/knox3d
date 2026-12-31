import assert from 'node:assert/strict';
import test from 'node:test';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { hillFlats } from '../src/hillflats.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';

const W = await loadWorld(read);
const meshes = [];
hillFlats(W, g => {
  const m = {};
  meshes.push([m,g]);
  return m;
});
const east = meshes.find(([m]) => m.name==='hill_flats_east')[1];
const mesh = new Mesh(east.done(), new MeshBasicMaterial());
const at = (x,z) => new Raycaster(new Vector3(x,80,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;

test('the Town View stair at the bend is flat and the next stair has two sloping faces', () => {
  for (const v of [-2.4,0,2.4]) {
    assert.ok(Math.abs(at(701.4-.866025*v,-610.4+.5*v)-62.37)<.001);
    assert.ok(Math.abs(at(693+.5*v,-596.15+.866025*v)-(62.64-.5*Math.abs(v)))<.001);
  }
});

test('surface samples on both stair covers agree with the visible roof', () => {
  const grid = [[693,-599],[691,-597],[693,-597],[693,-595],[695,-595],[693,-593],
    [703,-613],[701,-611],[703,-611],[699,-609],[701,-609]];
  for (const [x,z] of grid) {
    const h = W.surf[(z+1023)/2*1024+(x+1023)/2];
    assert.ok(Math.abs(at(x,z)-h)<.001,[x,z,h].join());
  }
});
