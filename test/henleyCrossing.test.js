import assert from 'node:assert/strict';
import test from 'node:test';
import { henleyCrossing } from '../src/henleyCrossing.js';

test('Henley at Main has six separate walks and three guide paths', () => {
  const bars = [];
  for (const [x,z,n] of [[-31.9,274.3,21],[-14.5,271.1,15],[-16.9,301.7,16],
    [-2.8,295.1,18],[1.4,282.6,12],[-33.6,292.1,13]]) {
    const start = bars.length;
    assert.ok(henleyCrossing({x,z},(...args) => bars.push(args)));
    assert.equal(bars.slice(start).filter(b => b[4] === .31).length,n);
  }
  assert.equal(bars.filter(b => b[4] === .59).length,3);
  assert.equal(bars.filter(b => b[4] === .41).length,18+16+8);
  const covers = (x,z) => bars.some(([a,b,p,q,w]) => {
    const u = p-a, v = q-b, d = Math.hypot(u,v), s = ((x-a)*u+(z-b)*v)/d;
    return s >= 0 && s <= d && Math.abs((x-a)*v-(z-b)*u) <= w*d/2;
  });
  for (const [x,z] of [[-32.17,288],[-13,274.61],[-19.94,300.5],[-3.33,285.06],
    [-36.28,276.83],[-21.33,303.39],[1.92,292.65]]) assert.ok(covers(x,z));
  for (const [x,z] of [[-21,271.5],[-9.5,299.5]]) assert.ok(!covers(x,z));
});
