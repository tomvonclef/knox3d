import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { calhounPart, calhouns, calhounWalk } from '../src/calhouns.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';

let mesh;
calhouns(g => mesh = new Mesh(g.done(), new MeshBasicMaterial({ side: DoubleSide })));
function height(x, z, y = 20) {
  const ray = new Raycaster(new Vector3(x,y,z), new Vector3(0,-1,0));
  return ray.intersectObject(mesh)[0]?.point.y;
}

test('only the two restaurant parts are replaced', async () => {
  const world = await loadWorld(read);
  for (const x of [4,17.75,31]) {
    const y = world.groundAt(392.9+x*Math.cos(.417)+29*Math.sin(.417),396.1-x*Math.sin(.417)+29*Math.cos(.417));
    assert.ok(y < .15, 'pier must meet water');
  }
  assert.deepEqual(world.city.parts.flatMap((p,i) => calhounPart(p) ? [i] : []), [175,176]);
});

test('the river gable meets both scanned slopes and the cross ridge', () => {
  for (const [x,z,y] of [[4,19,12.1],[11,19,13.55],[17.7,23,15],[24,19,13.66],
    [31,19,12.2],[15,9.8,14.94],[15,.6,11.98],[17.7,30.6,15]]) {
    assert.ok(Math.abs(height(x,z)-y)<.13, [x,z,height(x,z)]);
  }
  assert.ok(height(5,31)<8);
});

test('the west deck has headroom beneath both pitches and generated rails', () => {
  for (const z of [16.9,22.6,28]) {
    assert.ok(height(-8,z)>7);
    assert.ok(Math.abs(height(-8,z,6)-3.68)<.01);
  }
  const [decks, rails] = calhounWalk();
  for (const [expected, actual] of [[decks,DECKS],[rails,FENCES]]) {
    for (const row of expected) assert.ok(actual.some(r => row.every((v,i) => Math.abs(r[i]-v)<.006)));
  }
});
