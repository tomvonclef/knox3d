import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { DECKS, FENCES } from '../src/walk.js';
import { garageLook } from '../src/garages.js';
import { g10Geometry, g10Walk } from '../src/g10.js';
import { Geo } from '../src/common.js';
import { claytons } from '../src/claytons.js';
import { northGayRow } from '../src/northGay.js';
import { convention } from '../src/convention.js';
import { conventionDomeGeometry, conventionRoofGeometry } from '../src/conventionRoofs.js';
import { ballparkPart } from '../src/ballparkPlan.js';
import { loneTreePart } from '../src/loneTreePlan.js';
import { coversG10, roofTierAnchor, porticoRails, underPortico } from '../src/roofSites.js';
import sites from '../src/roofTiers.json' with { type: 'json' };
import { BLOCKS } from '../tools/city/blocks.mjs';
import { groupParts } from '../tools/parts.js';

const W = await loadWorld(read);
const at = ({ frame: [x, z, a] }) => (u, v) =>
  [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
const park = at(sites.g10), gay = at(sites.northGay), hall = at(sites.convention);
const mesh = g => new Mesh(g.done(), new MeshBasicMaterial({ side: DoubleSide }));
const garage = mesh(g10Geometry());
let row;
northGayRow(g => (row = mesh(g)));
const roof = mesh(conventionRoofGeometry(W.city.parts[203][0][0])), dome = mesh(conventionDomeGeometry());
const above = (m, u, v) => new Raycaster(new Vector3(u, 100, v), new Vector3(0, -1, 0)).intersectObject(m)[0]?.point.y;
const near = (value, target, tolerance = .06) =>
  assert.ok(Math.abs(value - target) < tolerance, `${value} differs from ${target}`);
const cost = p => W.cost0[W.cell(...p)];

test('roof tiers still belong to the three original GIS groups, including the two map edges', () => {
  const { groups } = groupParts(W.city);
  const named = { b0008: 6, b0969: 7, b0203: 9 };
  for (const { id, parts } of groups) {
    const custom = parts.map(q => q.p).filter(roofTierAnchor);
    if (!custom.length || ballparkPart(custom[0]) || loneTreePart(custom[0])) continue; // these have test/ballpark.test.js and test/loneTree.test.js
    assert.equal(custom.length, named[id], id);
    const anchor = roofTierAnchor(custom[0]);
    assert.ok(anchor.every(x => Math.abs(x) < 1024));
    for (const part of custom) {
      assert.deepEqual(roofTierAnchor(part), anchor);
      if (id === 'b0008') assert.ok(garageLook(part).skip);
    }
    delete named[id];
  }
  assert.deepEqual(named, {});
  assert.equal(W.farB.filter(coversG10).length, 1);
  assert.ok(!coversG10([-363, 1071, 0, 48, 9]));
});

test('G10 rises to both end turns, with a separate level river aisle and a cut-in', () => {
  for (const [u, v, h] of [[8, 8, 23.81], [8, 42, 22.33], [8, 82, 20.47], [42, 8, 20.47], [20, -6, 28.05]]) {
    near(above(garage, u, v), h);
    near(W.surfAt(...park(u, v)), h, .1);
    assert.equal(cost(park(u, v)), 0);
  }
  // South of the 2 km grid the mesh continues to the second turn.
  for (const [u, v, h] of [[14, 146, 24.71], [30, 146, 24.76], [8, 161, 20.57], [8, 238, 23.97], [42, 229, 20.47]])
    near(above(garage, u, v), h);
  assert.equal(above(garage, 50, 94), undefined);
  assert.ok(W.surfAt(...park(50, 94)) < 9);
  const opening = y => new Raycaster(new Vector3(56, y, 31), new Vector3(-1, 0, 0), 0, 9).intersectObject(garage).length;
  for (const y of [9.5, 12.5, 15.5, 18.5]) assert.equal(opening(y), 0);
  for (const y of [10.5, 13.5, 17.5, 20.5]) assert.ok(opening(y));
});

function inWalkTable(source, table) {
  for (const row of source)
    assert.ok(table.some(r => r.length === row.length && r.every((n, i) => Math.abs(n - row[i]) < .006)));
}

test('G10 bridge has a graded deck under its canopy, two rails and an unobstructed approach', () => {
  near(above(garage, -7, 121), 20.36);
  near(above(garage, -2, 121), 24.6);
  near(above(garage, 3.5, 121), 20.54);
  const [decks, rails] = g10Walk();
  assert.equal(decks.length, 3);
  for (let i = 1; i < decks.length; i++) {
    assert.deepEqual(decks[i - 1].slice(3, 6), decks[i].slice(0, 3));
  }
  assert.equal(rails.length, 2);
  inWalkTable(decks, DECKS);
  inWalkTable(rails, FENCES);
  assert.ok(W.parkingArtifact(-376.2, 1007.2));
});

test('G10 pavement meets the west bridge across the width of its sloping approach', () => {
  for (const v of [118.55, 119.65, 121.05, 122.45, 123.55]) {
    near(above(garage, -15.99, v), W.groundAt(...park(-16, v)), .026);
    near(above(garage, -12.81, v), above(garage, -12.79, v), .002);
  }
  near(above(garage, -14, 121.05), 20.31, .01);
  // The south corner can poke through a single flat slab by almost 2 cm.
  for (const u of [-15.8, -15.1, -14.5, -14, -13.6]) {
    for (const v of [120.5, 122.7, 123.35, 123.8]) {
      assert.ok(above(garage, u, v) > W.groundAt(...park(u, v)) + .005);
    }
  }
  const cells = [[-377, 1005, 20.31], [-377, 1007, 20.34], [-377, 1009, 20.34], [-375, 1005, 20.27], [-375, 1007, 20.27]];
  for (const [x, z, y] of cells) near(W.surfAt(x, z), y, .006);
});

test('North Gay retains the five distinct sections, short alley returns, awning and a clear sidewalk', () => {
  for (const [u, v, y] of [
    [46, -52, 40.6], [8, -35.6, 40.83], [37, -21.4, 40.37], [10, -6.7, 40.36], [10, -13.9, 39.84],
    [24, 5, 42.58], [24, 15, 42.37], [32, 19, 40.92], [61, 19, 40.96],
  ]) {
    near(above(row, u, v), y, .11);
    const p = gay(u, v);
    if (p[1] > -1024) near(W.surfAt(...p), y, .12);
  }
  near(above(row, 64.9, -5), 37.04);
  assert.ok(W.surfAt(...gay(64.9, -5)) < 34);
  assert.equal(above(row, 65.6, -6.6), undefined);
  assert.equal(above(row, 54, 20), undefined);
  near(above(row, 11.86, 7.86), 43.67, .1);
  // A change in membrane colour alone must not create a step.
  near(above(row, 29, 7.6), above(row, 29, 8.1), .03);
  assert.equal(row.geometry.userData.roofUnits.length, 12);
});

test('the northernmost return pulls back at its west wall and falls across the street axis', () => {
  assert.equal(above(row, 39.4, -71), undefined);
  assert.equal(above(row, 49, -78.85), undefined);
  near(above(row, 39.4, -55), 40.3, .09);
  near(above(row, 40.4, -72), 40.45);
  near(above(row, 42, -71), 39.79);
  near(above(row, 56, -71), 40.15);
  const ring = W.city.parts[1285][0][0];
  assert.equal(ring.length, 12);
  const { notch, returnWest, bays } = sites.northGay;
  for (const west of [notch.left, returnWest]) {
    const [x, z] = gay(west, bays.return[0][0]);
    assert.ok(ring.some((n, i) => i % 2 === 0 && Math.hypot(x - n / 10, z - ring[i + 1] / 10) < .075));
  }
});

test('North Gay copings cross the roof independently of the storefront bays', () => {
  for (const [u, v, y] of [
    [49, -77.73, 40.44], [49, -63.05, 40.72],
    [5, -43.73, 40.72], [54, -43.27, 40.55], [32, -28.2, 40.58],
    [10, -13, 40.48], [30, -13.1, 40.47], [46, -13.1, 40.46],
    [32, 1.84, 40.30], [34, 2.34, 42.85], [37, 17.4, 42.76],
  ]) near(above(row, u, v), y, .03);
  // Both lower skins are still exposed beside the raised strip.
  near(above(row, 49, -14.9), 39.70);
  near(above(row, 34, -12.4), 39.93);
  near(W.surfAt(...gay(10, -13)), 39.85);
});

test('the broad housing above the showroom has two slopes in the mesh and game surface', () => {
  for (const u of [27.7, 29, 31.9]) {
    near(above(row, u, -8.55), 41.36);
    near(above(row, u, -6.7), 41.85, .09);
    near(above(row, u, -4.97), 41.38);
  }
  near(above(row, 32.28, -6.3), 40.33);
  const [x, z, yaw] = sites.northGay.frame;
  for (const px of [-249, -247, -245]) {
    for (const pz of [-1013, -1011]) {
      const u = (px - x) * Math.cos(yaw) - (pz - z) * Math.sin(yaw);
      const v = (px - x) * Math.sin(yaw) + (pz - z) * Math.cos(yaw);
      near(W.surfAt(px, pz), above(row, u, v), .05);
    }
  }
});

test('Convention Center has separate membranes, a low service court, skylight and open cooling well', () => {
  for (const [u, v, y] of [
    [-63, 24, 37.47], [-74, 45, 37.99], [-17, 28, 32.82], [-44, 98.5, 39.54],
    [-25, 79, 39.18], [-80, 47, 33.12], [-81.7, 98.7, 38.57], [-90, 155, 28.82],
  ]) {
    near(above(roof, u, v), y);
    near(W.surfAt(...hall(u, v)), y, .12);
  }
  for (const [x, z] of [[-32, 40], [-34, 56], [-60, 66], [-79, 92.5]]) {
    assert.equal(above(roof, x, z), undefined);
    near(W.surfAt(...hall(x, z)), 31.7);
  }
  near(above(roof, -85.6, 96), 39.22);
  assert.equal(roof.geometry.userData.roofUnits.length, 11);
});

test('the rotunda sits on a low octagonal ledge and falls away from the crown', () => {
  near(above(dome, 1.1, 139.57), 38.4);
  near(above(dome, 6.1, 139.57), 35.5, .12);
  near(above(dome, 7.3, 139.57), 34.38);
  assert.equal(above(dome, 10.1, 139.57), undefined);
  near(W.surfAt(...hall(1.1, 139.57)), 38.34, .12);
});

test('the two drop-off canopies have clear pavement and individually collidable posts', () => {
  const posts = porticoRails();
  assert.equal(posts.length, 10);
  inWalkTable(posts, FENCES);
  for (const [u, v, h] of [[-99, 155, 22.65], [-101, 168, 24.08], [-100, 173, 24.08], [-100, 179, 24.08]]) {
    const p = hall(u, v);
    near(above(roof, u, v), h);
    near(W.surfAt(...p), h);
    assert.ok(underPortico(...p, 20));
    assert.ok(!underPortico(...p, h));
    assert.ok(cost(p) > 0);
    near(W.walkAt(...p), 18.5, .2);
  }
  assert.equal(cost(hall(-90, 155)), 0);
  assert.ok(!underPortico(...hall(-90, 155), 20));
  assert.ok(W.surfAt(-181, 277) < 20);
});

// Look from the street straight into the showroom, including its trim.
function shopFront(x, y) {
  const { east, bays } = sites.northGay;
  const a = Math.atan2(1, -east[1]);
  const mid = (bays.showroom[0][0] + bays.showroom.at(-1)[0]) / 2;
  const start = new Vector3(east[0] + east[1] * mid, y, mid);
  const outward = new Vector3(Math.sin(a), 0, Math.cos(a));
  start.addScaledVector(new Vector3(Math.cos(a), 0, -Math.sin(a)), x).addScaledVector(outward, 3);
  const [hit] = new Raycaster(start, outward.negate()).intersectObject(row);
  const color = new Color().fromBufferAttribute(row.geometry.attributes.color, hit.face.a);
  return { z: 3 - hit.distance, hex: color.getHexString() };
}

test('both windows and the doors at 517 have views into the showroom', () => {
  for (const x of [-5.59, 0, 5.59]) {
    assert.ok(shopFront(x, 35.38).z > 0);
    assert.ok(shopFront(x + .34, 35.4).z < -4);
  }
  // Left chair, lamp and pale sofa. Darker sofa, table and OPEN at the second sill.
  for (const [x, y, depth, hex] of [
    [-7.18, 34.73, -1.09, 'b1aba0'], [-6.16, 35.12, -.96, 'ffdea0'], [-4.62, 34.48, -.947, 'a69c88'],
    [.2, 34.78, -1.492, '76685e'], [.121, 34.29, -.07, '78533a'], [1.86, 34.285, .153, 'e42415']
  ]) {
    const face = shopFront(x, y);
    near(face.z, depth, .02);
    assert.equal(face.hex, hex);
  }
});

test('the dark offset, light edge and red paint on the F share the same plane', () => {
  // Enter from the left of the upright, then from below the foot.
  for (const [x, y, hex] of [
    [-3.04, 37.86, '211f23'], [-2.992, 37.86, 'efe6d5'], [-2.9, 37.86, '843630'],
    [-2.78, 37.465, '211f23'], [-2.78, 37.525, 'efe6d5'], [-2.78, 37.59, '843630']
  ]) {
    const face = shopFront(x, y);
    near(face.z, .459, .001);
    assert.equal(face.hex, hex);
  }
  // C, y, W, F and the last E. The a and O still have holes through to the ribs.
  for (const [x, y] of [[-6.51, 39.4], [-3.36, 38.73], [.48, 39.7], [-2.83, 38.35], [6.36, 37.64]]) {
    near(shopFront(x, y).z, .459, .001);
  }
  for (const [x, y] of [[-4.565, 39.15], [2.55, 39.3]]) near(shopFront(x, y).z, .441, .004);
});

test('thin letter fronts cover the cutouts once, including worn patches', () => {
  const g = new Geo();
  claytons(g);
  const p = new Vector3(), a = new Vector3(), b = new Vector3(), color = new Color();
  let front = 0, back = 0, worn = 0;
  for (let i = 0; i < g.p.length; i += 9) {
    p.fromArray(g.p, i);
    a.fromArray(g.p, i + 3);
    b.fromArray(g.p, i + 6);
    for (const v of [p, a, b]) assert.ok(Math.min(Math.abs(v.z - .441), Math.abs(v.z - .459)) < .0001);
    const ink = color.fromArray(g.c, i).getHexString();
    const area = a.sub(p).cross(b.sub(p)).z / 2;
    if (ink === '59483d') {
      assert.ok(area <= 0);
      back -= area;
    } else {
      near(p.z, .459, .0001);
      assert.ok(area > 0);
      front += area;
      if (ink === 'cdbca5' || ink === '927b68') worn += area;
    }
  }
  near(front, back, .00001);
  assert.ok(worn > front * .035 && worn < front * .12);
});

test('517 carries the green, gold, red and navy repeat over the lip into a scalloped hem', () => {
  const bands = [[.023, '235950'], [.053, 'ddb264'], [.087, 'a64341'],
    [.14, '235950'], [.1686, 'ddb264'], [.202, '27314c']];
  for (const [x, dye] of bands) {
    const slope = shopFront(x, 37), drop = shopFront(x, 36.55);
    near(slope.z, .921, .002);
    near(drop.z, 1.63, .002);
    assert.equal(slope.hex, dye);
    assert.equal(drop.hex, dye);
  }
  near(shopFront(.01, 36.45).z, 1.63, .002);
  assert.ok(shopFront(.17, 36.45).z < .5);
});

test('b0 preserves the lettering, OPEN tubes and fabric including its ends at 517', () => {
  const boxes = BLOCKS.find(b => b.id === 'b0').exactColors.filter(area => area.node === row.name);
  const { position, color } = row.geometry.attributes;
  const dyes = new Set(['235950', 'ddb264', 'a64341', '27314c']);
  const letters = new Set(['843630', '211f23', 'efe6d5', '652824', 'ae584e', '927b68', 'cdbca5', '59483d']);
  const sample = new Color();
  let fabric = 0, lettering = 0, tubes = 0;
  for (let i = 0; i < position.count; i += 3) {
    const hex = sample.fromBufferAttribute(color, i).getHexString();
    if (dyes.has(hex)) fabric++;
    else if (letters.has(hex)) lettering++;
    else if (hex === 'e42415') tubes++;
    else continue;
    for (let v = i; v < i + 3; v++) {
      const [x, z] = gay(position.getX(v), position.getZ(v));
      assert.ok(boxes.some(({ min, max }) =>
        [x, position.getY(v), z].every((p, k) => p >= min[k] && p <= max[k])));
    }
  }
  assert.equal(fabric, 72 * 6 * 4 + 2 * 5 * 6 * 2);
  assert.ok(lettering > 0 && tubes > 0);
});

test('all roof tier meshes have finite attributes and distinct nonzero triangles', () => {
  const p = new Vector3(), a = new Vector3(), b = new Vector3();
  const point = v => v.toArray().map(n => Math.round(n * 1000)).join(',');
  let glass;
  convention(W, g => (glass = mesh(g)));
  for (const { geometry } of [garage, row, roof, dome, glass]) {
    for (const attr of Object.values(geometry.attributes)) assert.ok(attr.array.every(Number.isFinite));
    const seen = new Set(), pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      p.fromBufferAttribute(pos, i);
      a.fromBufferAttribute(pos, i + 1);
      b.fromBufferAttribute(pos, i + 2);
      const face = [point(p), point(a), point(b)].sort().join('/');
      assert.ok(!seen.has(face), 'duplicate face at ' + face);
      seen.add(face);
      assert.ok(a.sub(p).cross(b.sub(p)).lengthSq() > 1e-12, 'collapsed face at ' + face);
    }
  }
});

test('Convention Center west rows step around the three service units and leave the walk strips open', () => {
  const rows = sites.convention.westRows;
  assert.equal(rows.length, 24);
  for (const [i, [start, count]] of rows.entries()) {
    const z = 28.45 + i*1.74, left = -99.34 + start*1.54, right = left + count*1.54;
    for (const x of [left+.77, right-.77]) near(above(roof,x,z), 32.17);
    for (const [x, y, w, d] of sites.convention.plant) {
      if (Math.abs(z-y) < d/2+.75) assert.ok(right < x-w/2-.1 || left > x+w/2+.1, [i,x,y]);
    }
  }
  for (const [x,z] of [[-90.94,45.9],[-90.94,55],[-90.94,61.57],[-98.32,67.5],[-95,29.32]])
    assert.equal(above(roof,x,z), undefined);
  for (const [x,z,top] of [[-219,127,32.55],[-217,125,32.57],[-189,155,33.63],[-187,155,34.11]]) {
    const [cx,cz,a] = sites.convention.frame;
    const u = (x-cx)*Math.cos(a) - (z-cz)*Math.sin(a);
    const v = (x-cx)*Math.sin(a) + (z-cz)*Math.cos(a);
    near(above(roof,u,v),top);
    near(W.surfAt(x,z),top);
  }
  near(above(roof,-63.9,44.32),38.96);
});
