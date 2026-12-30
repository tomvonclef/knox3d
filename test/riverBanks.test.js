import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from '../src/read-node.js';
import { loadWorld } from '../src/world.js';
import { shrubs } from '../src/park.js';
import { roadIndex } from '../src/street.js';
import { deckProfile, isHenley } from '../src/bridge.js';

const W = await loadWorld(read);

test('south bank comes up to the surveyed shore on both sides of the bend', () => {
  // Medians of the 2016 class 2 returns within 95 cm on each axis.
  for (const [x, z, y] of [
    [344, 752, 1.42], [356, 752, 2.42], [376, 744, 2.36], [384, 740, 2.48],
    [400, 728, 1.21], [412, 724, 2.24], [428, 720, 3.06], [436, 716, 3.37],
    [448, 708, 1.70], [476, 696, 2.93], [480, 692, -.09], [484, 692, .39],
    [492, 692, 3.4], [500, 684, .21], [504, 684, 1.99], [508, 672, -.14],
    [512, 664, .7], [516, 660, .85], [700, 512, 1.02], [704, 508, 1.62], [708, 504, 1.82],
    [712, 500, 1.78], [716, 496, .84], [720, 496, 2.45], [736, 484, 1.91],
  ]) {
    assert.ok(Math.abs(W.groundAt(x, z) - y) < .4, [x, z].join());
  }
});

test('the last wet Henley pier stands clear of the bank below the unchanged deck', () => {
  // Low class 9 returns from the 2016 flight on either side of the span.
  for (const [x,z] of [[254.93,769.54], [247.64,797.83], [254.13,770.34], [312.44,762.89]]) {
    assert.ok(W.groundAt(x,z) < .15, [x,z].join());
  }
  for (const [x,z,y] of [[236,812,5.5], [240,808,5.1], [248,800,.8], [252,800,2.4],
    [268,788,4.7], [272,784,3.9], [296,772,4.6], [300,768,1], [308,768,5.6]]) {
    assert.ok(Math.abs(W.groundAt(x,z) - y) < .8, [x,z].join());
  }
  const {V, at} = deckProfile(W, W.city.decks.find(isHenley));
  for (let s = 421; s <= 473; s += .5) for (const offset of [-11, 0, 11]) {
    const [x,y,z] = V(s, offset, at(s)[1]);
    assert.ok(Math.abs(W.surfAt(x,z) - y) < .2, [s,offset].join());
    if (s === 433.5) assert.ok(W.groundAt(x,z) < .15);
  }
});

test('the river meets each slope once without isolated patches of water', () => {
  for (const [west, east, north, south] of [[216, 328, 744, 840], [328, 464, 684, 764], [464, 520, 648, 704], [700, 740, 464, 520]]) {
    for (let x = west; x <= east; x += .25) {
      assert.ok(W.groundAt(x, north) < .15);
      let dry = false;
      for (let z = north; z <= south; z += .25) {
        if (W.groundAt(x, z) > .15) dry = true;
        else assert.ok(!dry, 'water behind bank at ' + [x, z]);
      }
      assert.ok(dry, 'missing bank at ' + x);
    }
  }
});

test('no false deck or submerged walking cell at the bank', () => {
  for (const [x, z] of [[246, 770], [250, 774], [258, 770], [262, 770], [298, 770],
    [350, 750], [362, 750], [386, 734], [390, 730], [394, 730],
    [410, 722], [422, 722], [462, 698], [474, 694], [482, 694], [494, 690],
    [506, 678], [510, 670], [514, 662], [706, 506], [710, 502], [718, 498], [730, 490]]) {
    const k = W.cell(x, z);
    assert.ok(Math.abs(W.navH[k] - W.groundAt(x, z)) < .001);
    if (W.cost0[k]) assert.ok(W.groundAt(x, z) > .15);
    for (const a of [x - 1, x + 1]) for (const b of [z - 1, z + 1]) {
      assert.equal(W.walkAt(a, b), W.groundAt(a, b));
      assert.ok(W.surfAt(a, b) >= W.groundAt(a, b) - .001);
    }
  }
});

test('changing the bank keeps its shrubs on dry land and the Summit Hill planters in place', () => {
  const all = shrubs(W, roadIndex(W).edge, true), plaza = all.slice(-20);
  for (const [x, z] of [[272.72727, 782.89258], [271.07664, 784.78831],
    [295.14998, 771.45791], [220.99905, 827.99889]]) {
    assert.ok(all.some(([a, b]) => Math.hypot(x - a, z - b) < .001));
    assert.ok(W.groundAt(x, z) > .15);
  }
  assert.ok(Math.hypot(plaza[1][0] - 25.52844, plaza[1][1] + 423.94565) < .001);
  assert.ok(Math.hypot(plaza[4][0] - 27.08234, plaza[4][1] + 425.40319) < .001);
});

test('shallow water west of Gay Street Bridge stays open to the river', () => {
  // Class 9 returns beside the steep bend in the 2016 survey.
  for (const [x,z] of [[506.5,670.46], [508.57,664.22], [510.36,664], [513.88,658.26]]) {
    assert.ok(W.groundAt(x,z) < .15, [x,z].join());
  }
  assert.equal(W.cost0[W.cell(506,678)], 0);
  // Hold the planting seed on the old slope. The actual root follows the new grade.
  assert.ok(W.bankSeedGround(484,692) < -1);
  assert.ok(W.groundAt(484,692) > .15);
});

test('the south bank between Henley and the railway recedes under its overhanging trees', () => {
  // Class 9 returns under the crowns and medians of class 2 within
  // 95 cm along each axis, on land and across the shallow shelf.
  for (const [x,z] of [[161.24,887.85],[166.47,882.45],[171.28,875.82],
    [176.56,868.11],[178.88,862.72],[180.06,855.42],[184.70,849.32]]) {
    assert.ok(W.groundAt(x,z)<.15, [x,z].join());
  }
  for (const [x,z,y] of [[156,896,1.55],[172,880,-.21],[176,872,-.2],
    [176,876,.21],[184,856,-.25],[184,860,1.2],[184,864,2.23],
    [188,848,.5],[188,852,.64],[192,848,1.04]]) {
    assert.ok(Math.abs(W.groundAt(x,z)-y)<.25, [x,z].join());
  }
  for (let x=146; x<=198; x+=.5) {
    let dry = false;
    for (let z=824; z<=906; z+=.25) {
      const land = W.groundAt(x,z)>.15;
      assert.ok(!dry || land, [x,z].join());
      dry = land;
    }
    assert.ok(dry);
  }
  for (const [x,z] of [[154,894],[162,886],[166,882],[174,874],
    [178,862],[182,850],[186,854],[190,850]]) {
    const i = W.cell(x,z);
    assert.ok(Math.abs(W.navH[i]-W.groundAt(x,z))<.001);
    if (W.navH[i]<=.15) assert.equal(W.cost0[i],0);
    for (const a of [x-1,x+1]) for (const b of [z-1,z+1]) {
      assert.equal(W.walkAt(a,b),W.groundAt(a,b));
      assert.ok(Math.abs(W.surfAt(a,b)-W.groundAt(a,b))<.001);
    }
  }
  const low = shrubs(W,roadIndex(W).edge,true);
  for (const [x,z] of low) if (x>144 && x<200 && z>832 && z<904)
    assert.ok(W.groundAt(x,z)>.15,[x,z].join());
});

test('the bank west of the riverboat crosses the waterline once below the promenade', () => {
  // Class 9 water points and class 2 ground samples on the two shoulders.
  for (const [x,z] of [[594.96,332.33],[595.39,331.26],[594.83,331.83],
    [593.81,331.73],[591.49,332.87],[595.06,331.82],[595.70,330.84]]) {
    assert.ok(W.groundAt(x,z)<.15, [x,z].join());
  }
  for (const [x,z,y] of [[546.57,349.01,.27],[545.4,348.93,.74],
    [547.54,348.54,.42],[545.49,349.22,.4],[544.3,349.14,.75],[573.62,337.5,.99]]) {
    assert.ok(Math.abs(W.groundAt(x,z)-y)<.25, [x,z].join());
  }
  const c = Math.cos(.412), s = Math.sin(.412);
  for (let u=-41; u<24; u+=.5) {
    let wet = false;
    for (let i=-200; i<=100; i++) {
      const x=579+c*u+s*i/20, z=340-s*u+c*i/20;
      const water=W.groundAt(x,z)<.15;
      assert.ok(!wet || water, [x,z].join());
      wet=water;
    }
    assert.ok(wet);
  }
  for (const [x,z] of [[542,350],[546,350],[554,346],[562,342],
    [574,338],[582,334],[590,330],[594,334],[598,330]]) {
    const i=W.cell(x,z);
    assert.ok(Math.abs(W.navH[i]-W.groundAt(x,z))<.001);
    if (W.navH[i]<=.15) assert.equal(W.cost0[i],0);
  }
  for (const [x,z] of shrubs(W,roadIndex(W).edge,true)) {
    if (x>534 && x<620 && z>310 && z<360) assert.ok(W.groundAt(x,z)>.15,[x,z].join());
  }
});

test('the trailer yard has a narrow dry bank east of Gay Street Bridge', () => {
  // Medians of the ground returns up to 85 cm from each axis.
  for (const [x,z,y] of [[580,608,1.53],[588,600,.29],[596,596,.91],
    [608,588,1.15],[628,572,1.59],[636,564,1],[640,560,.91],
    [648,552,.88],[656,544,-.39],[660,544,.97],[664,544,2.33]]) {
    assert.ok(Math.abs(W.groundAt(x,z)-y)<.21,[x,z]);
  }
  for (let x=580; x<=664; x+=.25) {
    let dry=false;
    for (let z=526; z<=616; z+=.25) {
      const land = W.groundAt(x,z)>.15;
      assert.ok(!dry || land,[x,z]);
      dry=land;
    }
    assert.ok(dry);
  }
  for (const [x,z] of [[606,590],[614,582],[622,578],[634,566],[646,554],[662,542]]) {
    const k = W.cell(x,z);
    assert.ok(Math.abs(W.navH[k]-W.groundAt(x,z))<.001);
    for (const a of [x-1,x+1]) for (const b of [z-1,z+1])
      assert.ok(W.surfAt(a,b)>=W.groundAt(a,b)-.001);
  }
});
