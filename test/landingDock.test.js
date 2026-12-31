import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Shape, ShapeGeometry, Vector2, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { landingDock, landingDockWalk, landingPier } from '../src/landingDock.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';

test('Volunteer Landing gangway reaches dry land and slopes continuously onto the floating pier', async () => {
  const W = await loadWorld(read);
  const rings = W.extra.piers.filter(landingPier);
  assert.equal(rings.length, 1);
  const P = [];
  for (let i=0; i<rings[0].length; i+=2) P.push([rings[0][i]/10, rings[0][i+1]/10]);
  const g = new Geo();
  landingDock(g, P, (p,y) => new ShapeGeometry(new Shape(p.map(([x,z]) => new Vector2(x,-z))))
    .rotateX(-Math.PI/2).translate(0,y,0));
  const mesh = new Mesh(g.done(), new MeshBasicMaterial({ side: DoubleSide }));
  const surface = (x,z,start=10) => new Raycaster(new Vector3(x,start,z), new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y;
  const yaw = Math.atan2(43,95);
  const point = (u,v) => [373.9 + u*Math.cos(yaw) + v*Math.sin(yaw), 424.45 - u*Math.sin(yaw) + v*Math.cos(yaw)];
  for (const u of [-.1,.7,1.5]) {
    let previous = W.groundAt(...point(u,-7.81));
    for (let i=0; i<=254; i++) {
      const p = point(u,-7.75+i/10), y = surface(...p);
      assert.ok(y >= .549 && y > W.groundAt(...p), [p,y]);
      assert.ok(Math.abs(y-previous) < (i===0 ? .17 : .02), [p,y,previous]);
      previous = y;
    }
    assert.ok(Math.abs(previous-.15-.4)<.001);
  }
  for (const [v,y] of [[-7.7,3.33],[-4.09,1.81],[-1.64,.52],[.69,.52]]) {
    for (const u of [-7.75,-3,3,6.2,7.75]) {
      const p = point(u,v);
      assert.ok(Math.abs(surface(...p,y+.2)-y)<.001 && W.groundAt(...p)<y, [p,y]);
    }
  }
  assert.ok(Math.abs(surface(360.41,448.76)-2.38)<.01);
  assert.ok(Math.abs(surface(361.65,451.05)-2.38)<.01);
  for (const u of [-21,-10,12,32,64,86]) assert.ok(Math.abs(surface(...point(u,17.7))-.55)<.001);
  const c = Math.cos(.417), s = Math.sin(.417);
  for (const [u,v] of [[-21,22],[-20,26],[-18,29],[-12,29],[-6,29],[0,29],[-10,31],[-4,32]]) {
    assert.ok(W.groundAt(392.9+u*c+v*s,396.1-u*s+v*c)<.15, [u,v]);
  }
  assert.ok(W.groundAt(368,528)<.15 && surface(368,528)===undefined);
});

test('dock decks and railings are included in the walking data', () => {
  const [decks,rails] = landingDockWalk();
  for (const [rows,actual] of [[decks,DECKS],[rails,FENCES]]) {
    for (const row of rows) assert.ok(actual.some(r=>row.every((v,i)=>Math.abs(r[i]-v)<.006)));
  }
  assert.equal(decks[0][1], decks[1][1]);
  assert.deepEqual(decks[1].slice(3,6), decks[2].slice(0,3));
  assert.equal(decks[2][4], decks[3][1]);
});
