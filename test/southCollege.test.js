import assert from 'node:assert/strict';
import test from 'node:test';
import { Geo } from '../src/common.js';
import { collegeAnchor, collegeArch, collegeCurb } from '../src/southCollege.js';

test('South College arches have a single top ring and a second lower ring', () => {
  const arches = [true, false].map(upper => {
    const g = new Geo();
    collegeArch(g, 0, 0, upper);
    assert.ok(g.p.every(Number.isFinite));
    const heights = g.p.filter((_, i) => i % 3 === 1);
    return { top: Math.max(...heights), faces: g.p.length / 9 };
  });
  assert.ok(Math.abs(arches[1].top - arches[0].top - .113) < .001);
  assert.equal(arches[1].faces - arches[0].faces, 30);
});

test('the fluted tie plate faces out and has twenty alternating ridges', () => {
  const g = new Geo();
  collegeAnchor(g, 0, 0, true);
  for (let i = 0; i < 40; i++) {
    assert.ok(g.n[9 * i + 2] > 0);
    assert.equal(g.p[i * 9 + 5] > .025, !(i % 2));
  }
});

test('South College curb returns leave a flush passage over the tactile plates', () => {
  const g = new Geo(), groundAt = (x, z) => .03 * x - .04 * z;
  collegeCurb(g, { groundAt });
  const a = .443 - Math.PI / 2;
  let studs = 0, returns = 0;
  for (let i = 0; i < g.p.length; i += 3) {
    const [x, y, z] = g.p.slice(i, i + 3);
    const h = y - groundAt(-447.586 + Math.cos(a) * x + Math.sin(a) * z,
      586.429 - Math.sin(a) * x + Math.cos(a) * z);
    if (z > 7.6 && z < 10.54) {
      assert.ok(h > .01 && h < .027);
      if (h > .025) studs++;
    } else if (h > .11) returns++;
  }
  assert.equal(studs, 300 * 4);
  assert.ok(returns > 0);
});
