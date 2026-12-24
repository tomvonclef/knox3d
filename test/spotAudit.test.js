import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { changes, terrainHeight, auditMeshes, grade } from '../tools/spotAudit.js';
import { sourceLinks, photoLeads } from '../tools/spotSources.js';

test('visibility identifies contiguous changes without wrapping across rows', () => {
  const a = new Uint8Array(8*8*4), b = a.slice();
  for (let i=2; i<6; i++) for (let j=3; j<6; j++) b[(8*i+j)*4] = 100;
  b[7*4] = 18;
  b[8*4] = 18;
  b[0] = 1;
  assert.deepEqual(changes(a,b,8,8),{changed:15,significant:14,largest:12,bounds:[3,2,5,5],review:true});
  b.fill(0);
  b[7*4] = b[8*4] = 16;
  assert.equal(changes(a,b,8,8).largest,1);
  assert.equal(changes(a,a,8,8).changed,0);
  assert.throws(()=>changes(a,b,2,3));
});

test('ground contact uses actual terrain triangles and catches gaps between endpoints', () => {
  const terrain = new Float32Array(513**2).fill(10);
  terrain[513] = terrain[1] = 8;
  const surface = (x,z) => terrainHeight(terrain,x,z);
  assert.equal(surface(-1022,-1022),8);
  assert.equal(surface(-1021,-1021),9);
  assert.equal(surface(1024,1024),10);
  assert.equal(surface(1025,10),null);
  const row = grade(new T.Vector3(-1024,9,-1024),new T.Vector3(-1020,9,-1020),10,15,surface);
  assert.equal(row.maxAirGap,1);
  assert.ok(row.review);
});

test('a basement under a hillside is normal unless terrain reaches the roof or a wall floats', () => {
  const a = new T.Vector3(0,5,0), b = new T.Vector3(10,5,0);
  const basement = grade(a,b,6,18,()=>10);
  assert.equal(basement.buried,basement.samples);
  assert.equal(basement.review,false);
  assert.ok(grade(a,b,6,11,()=>10).review);
  assert.ok(grade(a,b,6,18,()=>4).review);
});

test('audit uses indexed and transformed instance geometry and excludes distant copies', () => {
  const g = new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, 1,0,0, 0,1,0],3));
  g.setIndex([0,1,2, 1,1,2]);
  const mesh = new T.InstancedMesh(g,new T.MeshBasicMaterial(),2);
  mesh.setMatrixAt(1,new T.Matrix4().makeTranslation(300,0,0));
  mesh.position.x = 42;
  const report = auditMeshes([mesh],[],[42,0]);
  assert.equal(report.triangles,2);
  assert.equal(report.collapsed,1);
  assert.equal(report.examples[0].at[0],43);
  assert.equal(report.nonfinite,0);
});

test('nearby photos use the sampled subject and a failed catalogue stays visible', async () => {
  const links = sourceLinks([-850.13,-361.7],'Heins Street');
  assert.match(links.commons,/35\.9657\d+%7C-83\.9300/);
  assert.match(links.aerial2025,/235683,3984027,235863,3984207/);
  const result = await photoLeads(links,async url=>url === links.commons ?
    {ok:true,json:async()=>({query:{geosearch:[{pageid:123,title:'Photo',dist:21}]}})} : {ok:false,status:503});
  assert.equal(result.commons[0].distance,21);
  assert.match(result.panoramax.error,/503/);
});

test('an upper floor needs real support along its entire wall', async () => {
  const { classifyContact } = await import('../tools/spotAudit.js');
  const part = (ring,base,top,seed=3) => [[ring],base,top,[1,'#aaa'],seed];
  const upper = part([0,0,100,0,100,100,0,100],120,165);
  const lower = part([0,0,100,0,100,100,0,100],20,120);
  const check = parts => {
    const wall = { from:[0,10.5,0],to:[10,10.5,0],seed:3,maxAirGap:5,minRoofClearance:11,review:true };
    classifyContact([wall],{parts});
    return wall;
  };
  assert.equal(check([lower,upper]).review,false);
  assert.equal(check([upper]).review,true);
  assert.equal(check([part([0,0,70,0,70,100,0,100],20,120),upper]).review,true);
  assert.equal(check([part(lower[0][0],20,120,4),upper]).review,true);
});
