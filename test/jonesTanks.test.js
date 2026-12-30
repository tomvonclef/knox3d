import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { Geo } from '../src/common.js';
import { jonesLevels, jonesTank } from '../src/jonesTanks.js';

const W = await loadWorld(read);
const yard = new Geo();
const parts = W.city.parts.filter(p => p[3][0] === 9 && jonesTank(yard,W,p));

function top(x,z) {
  const p = yard.p;
  let h = -Infinity;
  for (let i=0; i<p.length; i+=9) {
    const dx = x-p[i], dz = z-p[i+2];
    const a = p[i+3]-p[i], b = p[i+5]-p[i+2], c = p[i+6]-p[i], d = p[i+8]-p[i+2];
    const det = a*d-b*c;
    if (Math.abs(det) < 1e-9) continue;
    const u = (d*dx-c*dz)/det, v = (a*dz-b*dx)/det;
    if (Math.min(u,v,1-u-v) >= -1e-7)
      h = Math.max(h,p[i+1]*(1-u-v) + p[i+4]*u + p[i+7]*v);
  }
  return h;
}

test('the five steel roofs follow the surveyed cones and keep their ground obstacles', () => {
  assert.equal(parts.length,5);
  assert.ok(yard.p.every(Number.isFinite));
  for (const [x,z,r,lip,peak] of [
    [1033.91,331.34,12.44,19.89,20.58], [1008.75,344.70,9.29,19.99,20.47],
    [988.46,375.29,13.93,20.41,21.37], [962.52,391.78,9.34,20.33,21.07],
    [1018.50,367.12,9.31,20.56,21.11]
  ]) {
    for (const t of [.25,.5,.8,.98])
      assert.ok(Math.abs(top(x-r*t,z)-(peak+t*(lip-peak)))<.05, [x,z,t].join());
    if (x<1024) {
      assert.equal(W.cost0[W.cell(x,z)],0);
      assert.ok(Math.abs(W.surfAt(x,z)-peak)<.15);
    }
  }
});

test('each outside stair rises from local grade to its landing with no detached run', () => {
  for (const [x,z,r,lip,a,b] of [
    [988.46,375.29,13.93,20.41,48,-13],
    [962.52,391.78,9.34,20.33,-90,3],
    [1018.5,367.12,9.31,20.56,145,246]
  ]) {
    const point = t => [x+(r+.47)*Math.cos(t*Math.PI/180),z+(r+.47)*Math.sin(t*Math.PI/180)];
    const ground = W.groundAt(...point(a));
    for (let i=1; i<=80; i++) {
      const y = top(...point(a+(b-a)*i/80));
      assert.ok(Math.abs(y-(ground+(lip-ground)*i/80)) < .24,[x,z,i,y].join());
    }
  }
});

test('the roof grid hits real geometry, with gaps between pipes and ground walks below', () => {
  for (let x=949; x<=1023; x+=2) for (let z=317; z<=403; z+=2) {
    const y = W.surfAt(x,z);
    if (y>19) assert.ok(Math.abs(y-top(x,z))<.75,[x,z,y].join());
  }
  for (const [x,z,y] of [[969,399,8],[991,393,10.4],[985,401,9.9],[973,425,13]]) {
    assert.ok(Math.abs(W.surfAt(x,z)-y)<.04);
    assert.ok(Math.abs(top(x,z)-y)<.35);
    assert.ok(W.walkAt(x,z)<7);
  }
  for (const [x,z] of [[993,391],[969,405],[975,407],[1001,337]]) {
    assert.ok(W.surfAt(x,z)<7);
    assert.equal(top(x,z),-Infinity);
  }
});

test('another tank or an unrelated part reusing the seed still takes the generic path', () => {
  const sample = parts[0], other = structuredClone(sample);
  other[0][0] = other[0][0].map(x => x - 1100);
  const unknown = structuredClone(sample);
  unknown[4] = -1;
  const g = new Geo();
  for (const p of [other,unknown]) assert.equal(jonesTank(g,W,p),false);
  assert.equal(g.p.length,0);
  jonesLevels({city:{parts:[other,unknown]}});
});
