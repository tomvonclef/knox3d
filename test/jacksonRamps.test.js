import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { drawRamps, jacksonPoint, rampWalk } from '../src/jacksonRamps.js';
import { DECKS, FENCES } from '../src/walk.js';

test('both Jackson ramps carry level lanes above the parking apron', async () => {
  const W = await loadWorld(read);
  for (const sign of [-1,1]) {
    for (const [u,y] of [[20,29.25],[40,28],[60,26.75],[80,25.6],[100,24.45]]) {
      for (const v of [-2,0,2]) {
        const [x,z] = jacksonPoint(sign*u,v);
        assert.ok(Math.abs(W.walkAt(x,z)-y)<.1);
        assert.ok(W.parkingArtifact(x,z));
      }
    }
    const p = jacksonPoint(sign*35,-2);
    assert.ok(W.walkAt(...p)-W.groundAt(...p)>3);
    // The eastern sample lies on Jackson Terminal’s covered walk.
    assert.equal(W.parkingArtifact(...jacksonPoint(sign*35,-13)), sign > 0);
  }
  const [decks,walls] = rampWalk();
  for (const [rows,baked] of [[decks,DECKS],[walls,FENCES]]) {
    for (const row of rows) assert.ok(baked.some(b=>b.every((n,j)=>Math.abs(n-row[j])<.011)));
  }
});

test('Jackson ramp slab, girders and balustrades have finite triangles', () => {
  const G = new Geo();
  drawRamps(G);
  assert.ok(G.p.length>0);
  const a=new Vector3(), b=new Vector3(), c=new Vector3();
  for (let i=0;i<G.p.length;i+=9) {
    a.fromArray(G.p,i);
    b.fromArray(G.p,i+3).sub(a);
    c.fromArray(G.p,i+6).sub(a);
    const area=b.cross(c).length();
    assert.ok(Number.isFinite(area) && area>1e-7);
  }
});

test('Gay Street has a separate paved underpass clear of the old bank and van', async () => {
  const W = await loadWorld(read);
  assert.ok(W.parkingArtifact(-20.8,-677.8));
  for (const v of [-9,-8,-7,-6]) {
    for (let u=-60;u<=60;u+=.25) {
      const p = jacksonPoint(u,v);
      assert.ok(Math.abs(W.groundAt(...p)-24)<.55);
      assert.ok(W.parkingArtifact(...p));
    }
  }
  const centre = jacksonPoint(0,0);
  assert.ok(W.walkAt(...centre)-W.groundAt(...centre)>5);
});

test('the two Jackson zebra crossings are clear and tied into the curbs', async () => {
  const W = await loadWorld(read);
  for (const side of [-1,1]) {
    let h = null;
    for (let i=-30;i<=60;i++) {
      const p = jacksonPoint(side*8.5,i/10);
      assert.ok(W.parkingArtifact(...p));
      const next = W.walkAt(...p);
      assert.ok(next>29.9 && next<30.25);
      if (h!==null) assert.ok(Math.abs(next-h)<.05);
      h = next;
    }
  }
});

test('North Gay parking follows the grade and leaves two through lanes', async () => {
  const { viaductParking } = await import('../src/viaductParking.js');
  const { Cars } = await import('../src/cars.js');
  const W = await loadWorld(read);
  const { all } = new Cars(W, viaductParking(W), 64);
  assert.equal(all.length,39);
  let west = 0;
  for (const car of all) {
    const u = (car.x+8)*.768-(car.z+682.7)*.64;
    const s = -(car.x+8)*.64-(car.z+682.7)*.768;
    assert.ok(Math.abs(u)>5.3 && Math.abs(u)<7);
    assert.ok(Math.abs(car.y-W.walkAt(car.x,car.z))<.2);
    if (s<60) assert.ok(Math.hypot(car.px,car.rz)>.01);      // the deck is level at its crest
    if (s>13) assert.ok(u*(.768*Math.sin(car.a)-.64*Math.cos(car.a)) < -4, "back into angled spaces");
    if (u<0) { west++; assert.ok(s>13); }
  }
  assert.equal(west,18);
});

test('North Gay stair connects nine runs to the east deck opening', async () => {
  const { gayStair } = await import('../src/gayStair.js');
  const g = new Geo(), [runs,walls] = gayStair(g);
  assert.ok(g.p.length>0 && g.p.every(Number.isFinite));
  assert.equal(runs.filter(r=>r[4]>r[1]).length,9);
  for (const [i,r] of runs.slice(1,28).entries()) {
    assert.ok(r.slice(0,3).every((v,k)=>Math.abs(v-runs[i][k+3])<1e-9));
  }
  for (const [list,generated] of [[runs,DECKS],[walls,FENCES]]) {
    for (const r of list) assert.ok(generated.some(row=>r.every((v,k)=>Math.abs(v-row[k])<.006)));
  }
});

test('North Gay parapet has an open landing and a continuous raised sidewalk', async () => {
  const { gayParapet } = await import('../src/gayStair.js');
  const g = new Geo();
  gayParapet(g,[0,0,0],[6,.2,0],1,true,false);
  const spans=[];
  for(let i=0;i<g.p.length;i+=9) {
    const x=[g.p[i],g.p[i+3],g.p[i+6]];
    const h=[0,1,2].map(j=>g.p[i+j*3+1]-x[j]/30);
    assert.ok([...x,...h].every(Number.isFinite));
    if(Math.max(...h)>.15) {
      assert.ok(Math.max(...x)<1.48 || Math.min(...x)>2.90);
    } else if(Math.min(...h)>.12) spans.push(Math.max(...x)-Math.min(...x));
  }
  assert.ok(Math.max(...spans)>5.9);
});

test('stair sign lettering faces the Jackson approach and clears the landing', async () => {
  const { stairSign } = await import('../src/stairSign.js');
  const g = new Geo();
  stairSign(g);
  const ink = [], panel = [];
  for (let i=0;i<g.p.length;i+=3) {
    const [x,y,z]=g.p.slice(i,i+3);
    assert.ok(Number.isFinite(x+y+z) && z<1);
    if (y>1.1) {
      assert.ok(x>=-1.80 && x<=-.80 && Math.abs(z-.8)<.016);
      panel.push(x);
    }
    if(y>1.58 && g.c[i]<.07 && g.n[i+2]>.999) ink.push(y);
  }
  assert.ok(Math.max(...panel)-Math.min(...panel)>.58);
  assert.ok(ink.length>200);
  assert.ok(Math.max(...ink)>2.9 && Math.min(...ink)<1.61);
});

test('the upper grip runs level from the signed guard into the descending flight', async () => {
  const { gayStair } = await import('../src/gayStair.js');
  const g = new Geo();
  gayStair(g);
  const yaw = Math.atan2(.64,.768), c=Math.cos(yaw), s=Math.sin(yaw);
  const joint = [];
  for (let i=0;i<g.p.length;i+=3) {
    const x=g.p[i]+8, z=g.p[i+2]+682.7;
    const u=c*x-s*z-11.25, v=s*x+c*z+9.85;
    if(Math.abs(g.p[i+1]-31.455)<.028 && Math.abs(v-.89)<.028) joint.push(u);
  }
  for(const x of [-.8,-.44]) assert.ok(joint.some(u=>Math.abs(u-x)<.01));
});

test('the signed guard joins the viaduct parapet to the core at the bridge opening', async () => {
  const { gayStair, gaySidewalks } = await import('../src/gayStair.js');
  const [,walls] = gayStair();
  const [,rails] = gaySidewalks(await loadWorld(read));
  const [guard,core] = walls.slice(-5);
  const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
  assert.ok(rails.some(r=>distance(guard.slice(2),r)<.20));
  assert.ok(distance(guard,core.slice(2))<.001);
  assert.ok(Math.abs(distance(guard,guard.slice(2))-1)<.001);
});
