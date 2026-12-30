import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { roadPaint } from '../src/land.js';
import { deckShapes, sampleDeck } from '../src/decks.js';
import { callawaySpans } from '../src/callawayRamp.js';
import { grandSpans, grandRibbon, grandRibbons, grandPaint, grandExitPoint } from '../src/grandRamps.js';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';

const W = await loadWorld(read);
const {D} = deckShapes(W.city.decks);
const callaway = callawaySpans(D);
const rails = new Geo();
const [a,b,c,d] = grandSpans(D,rails);

function edge(d,i,key) {
  const [x,y,z] = d.P[i], [u,w] = d.side[i], v = d[key][i];
  return [x+u*v,y+(d.roll[i]??0)*v,z+w*v];
}
function close(p,q) { assert.ok(Math.hypot(...p.map((v,k)=>v-q[k]))<1e-7); }

test('Grand profiles meet at both surveyed joints without touching the Callaway approach', () => {
  assert.ok(callaway.includes(a));
  assert.deepEqual(a.P[0],callawaySpans(deckShapes(W.city.decks).D)[0].P[0]);
  for (const [west,east,h,width] of [[a,b,33.11,10.29],[c,d,32.69,10.19]]) {
    const i = west.P.length-1;
    assert.equal(east.P[0][1],h);
    assert.ok(Math.abs(west.hi[i]-west.lo[i]-width)<1e-6);
    for (const k of ['lo','hi']) close(edge(west,i,k),edge(east,0,k));
    for (const v of [-2.3,0,2.3]) close(grandRibbon(west,1,v),grandRibbon(east,0,v));
    assert.deepEqual(west.P[west.grand.first],west.axis[west.grand.first]);
    assert.deepEqual(east.P.at(-1),east.axis.at(-1));
  }
  assert.deepEqual(grandSpans(deckShapes([a.src,b.src,c.src]).D),[]);
});

test('Grand deck margins close at the divider nose and carry a common surface to the abutment', () => {
  for (let i=9;i<b.P.length;i++) close(edge(b,i,'lo'),edge(d,i,'hi'));
  assert.ok(Math.hypot(...edge(b,8,'lo').map((v,k)=>v-edge(d,8,'hi')[k]))>1);
  let cells = 0;
  for (const deck of [a,b,c,d]) {
    const {first,last} = deck.grand;
    for (let i=first;i<last;i++) for (const side of ['lo','hi']) {
      const [x,y,z] = edge(deck,i,side), [u,h,v] = edge(deck,i+1,side);
      assert.ok(Math.abs(h-y)<.1*Math.hypot(x-u,z-v));
    }
    sampleDeck({...deck,P:deck.P.slice(0,last+1)},first,(k,y)=>{
      assert.ok(Math.abs(W.surf[k]-y)<.001, k+' at '+y+' got '+W.surf[k]);
      cells++;
    });
  }
  assert.ok(cells>850);
  assert.ok(rails.p.length>8000 && rails.p.every(Number.isFinite));
  const marks = [];
  grandPaint(grandRibbons(W.city.decks),(...v)=>marks.push(v));
  assert.ok(marks.length>=6*12);
  assert.ok(marks.every(([x,y,z,a])=>x>-515 && x< -485 && z> -380 && z< -358 && y>31 && y<33 && a[3]===-.75));
});

test('Grand gore narrows to one divider and both painted edges continue over the abutment', () => {
  const xz = ([x,,z]) => [x,z];
  close(grandRibbon(b,1,-1.55),grandRibbon(d,1,1.55));
  for (const [deck,side] of [[b,1],[d,-1]]) for (const v of [-1.55,1.55]) {
    close(xz(grandRibbon(deck,1,v)),grandExitPoint(side,0,v,0,0));
    close(grandExitPoint(side,31,v,-444,-332),[-444,-332]);
  }
});

test('Grand approach paint stays above the bank and the chevrons stop on the deck', () => {
  const roads = W.city.roads.filter(([p]) => [-5675,-5571,-4716,-4679].includes(p[0]) && p[1]<-3000);
  const city = {...W.city,roads,lines:[],bays:[],cross:[],drives:[],covers:[]};
  const {position:p,aA} = roadPaint({...W,city},{},[],()=>false).geometry.attributes;
  let probes=0, chevrons=0;
  for (let j=0; j<p.count; j+=3) {
    if (aA.getW(j)===-.75) chevrons++;
    if (p.getX(j)< -477 || p.getX(j)> -440 || p.getZ(j)< -356 || p.getZ(j)> -320) continue;
    assert.ok(aA.getW(j)>=0);
    if (aA.getW(j)>=256 || aA.getY(j)>=30) continue;
    const average = get => (get(j)+get(j+1)+get(j+2))/3;
    const x = average(i=>p.getX(i)), z = average(i=>p.getZ(i)), y = average(i=>p.getY(i));
    assert.ok(Math.abs(y-W.groundAt(x,z)-.05)<.001);
    probes++;
  }
  assert.ok(probes>200 && chevrons>=24);
});
