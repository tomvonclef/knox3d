import test from 'node:test';
import assert from 'node:assert/strict';
import { DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Geo } from '../src/common.js';
import { baslerDecks, baslerHeight, baslerWalk } from '../src/baslerDecks.js';
import { baslerFleet } from '../src/baslerFleet.js';
import { flotilla } from '../src/flotilla.js';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { DECKS, FENCES } from '../src/walk.js';

const W=await loadWorld(read);
const [decks, guards]=baslerWalk();

test('both boathouse aprons meet the sill, the fixed walk and the bank',()=>{
  const g=new Geo();
  baslerDecks(g);
  assert.ok(g.p.every(Number.isFinite));
  const mesh=new Mesh(g.done(),new MeshBasicMaterial({side:DoubleSide}));
  const c=Math.cos(-.57594),s=Math.sin(-.57594);
  for (const [u,v,h] of [[0,-26.2,3.82],[0,26.2,3.82],[4,-41,3.96],[-3,-27,3.75],
    [7.6,-26,3.55],[-6,-31,.59],[-11,-35,3.13],[7,31.8,3.57],[-5,36,3.71]]) {
    const x=-156.096+u*c+v*s,z=811.075-u*s+v*c;
    const hit=new Raycaster(new Vector3(x,h+.15,z),new Vector3(0,-1,0)).intersectObject(mesh)[0];
    for (const y of [hit?.point.y,baslerHeight(x,z),W.walkAt(x,z)])
      assert.ok(Math.abs(h-y)<.04,[u,v,h,y]);
  }
});

test('Basler guards and walk match the export and clear the terrain',()=>{
  for (const [rows,actual] of [[decks,DECKS],[guards,FENCES]]) {
    for (const row of rows) assert.ok(actual.some(r=>row.every((v,i)=>Math.abs(v-r[i])<.006)),row);
  }
  for (const [x,y,z,a,h,b,w] of decks) {
    const dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
    for (let j=0;j<=100;j++) for (let f=-5;f<=5;f++) {
      const t=j/100, u=x+t*dx+f*w*dz/(10*len), v=z+t*dz-f*w*dx/(10*len), k=y+t*(h-y);
      assert.ok(W.groundAt(u,v)<k,[u,v,k,W.groundAt(u,v)]);
      if (y===.34 && h===.34) assert.ok(W.groundAt(u,v)<.15);
    }
  }
});

test('moving boats stay off the new landings throughout their drift',()=>{
  const out={g:new Group(),anim:[]}, m=new Matrix4();
  flotilla(W,out,new MeshBasicMaterial());
  // Two seeded placements now belong to the stationary four-boat raft.
  assert.equal(out.g.children.reduce((n,b)=>n+b.count,0),24);
  const boats=out.g.children.find(b=>b.name==='runabouts');
  const raftNeighbor=Array.from({length:boats.count},(_,i)=>i).find(i=>{
    boats.getMatrixAt(i,m);
    return m.elements[14]===803;
  });
  assert.ok(raftNeighbor!==undefined);
  for (let t=0;t<=45;t+=.5) {
    for (const move of out.anim) move(t);
    boats.getMatrixAt(raftNeighbor,m);
    assert.ok(Math.abs(m.elements[12]+116)<.18);
    boats.getMatrixAt(0,m);
    const p=m.elements;
    assert.ok(Math.abs(p[12]+132.1)<.18 && Math.abs(p[14]-804.65)<.01);
    for (const [x,,z,a,,b,w] of decks) {
      const dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
      // Project a rectangle enclosing the hull onto each deck axis.
      const clear=(i,j,half)=>Math.abs(i*(p[12]-(a+x)/2)+j*(p[14]-(b+z)/2))
        -1.85*Math.abs(i*p[0]+j*p[2])-5.65*Math.abs(i*p[8]+j*p[10])-half;
      assert.ok(Math.max(clear(dx/len,dz/len,len/2),clear(dz/len,-dx/len,w/2))>1.5);
    }
  }
});

test('the four October berths are separate and clear of the Basler walkway',()=>{
  const fleet=baslerFleet(), p=fleet.p;
  const mesh=new Mesh(fleet.done(),new MeshBasicMaterial({side:DoubleSide}));
  const hit=(x,z)=>new Raycaster(new Vector3(x,10,z),new Vector3(0,-1,0)).intersectObject(mesh)[0];
  // A roof on each of the four centerlines in the 2025 aerial.
  for (const [x,z] of [[-108,770],[-104,777],[-101,783],[-99,789]]) {
    assert.ok(hit(x,z)?.point.y>1.7);
  }
  // Water gaps, sampled across the three narrowest passages. Keep
  // each entire triangle on one side of the corresponding line.
  const gaps=[[.7554,.6553,427.03],[.7258,.6879,462.16],[.6722,.7404,515.12]];
  const out={g:new Group(),anim:[]},m=new Matrix4();
  flotilla(W,out,new MeshBasicMaterial());
  const other=[];
  for (const b of out.g.children) for (let i=0;i<b.count;i++) {
    b.getMatrixAt(i,m);
    // Include fittings and a full swing of the animated drift.
    other.push([m.elements[12],m.elements[14],6*m.getMaxScaleOnAxis()+.36]);
  }
  for (let i=0;i<p.length;i+=9) {
    for (const [a,b,d] of gaps) {
      const side=[0,3,6].map(j=>p[i+j]*a+p[i+j+2]*b-d);
      assert.ok(Math.min(...side)>.1||Math.max(...side)<-.1);
    }
    for (const j of [i,i+3,i+6]) {
      const x=p[j],z=p[j+2];
      assert.ok(W.groundAt(x,z)<Math.min(.15,p[j+1]));
      for (const [a,b,r] of other) assert.ok(Math.hypot(x-a,z-b)>r);
      for (const [a,,b,c,,d,w] of decks) {
        const u=c-a,v=d-b,l=Math.hypot(u,v);
        const dx=x-(a+c)/2,dz=z-(b+d)/2;
        assert.ok(Math.abs(u*dx+v*dz)/l>l/2+.2||Math.abs(v*dx-u*dz)/l>w/2+.2);
      }
    }
  }
});
