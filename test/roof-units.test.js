import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Color, Group, Mesh, Raycaster, Vector2, Vector3 } from 'three';
import { Cars } from '../src/cars.js';
import { Geo } from '../src/common.js';
import { Roofs } from '../src/roofs.js';
import { Tiles } from '../src/street.js';

test('large roof tiles and street tiles pair each AC unit with its own shadow', () => {
  const roofs = new Roofs(h => new Color(h).toArray()), small = new Tiles();
  for (const [x, side, seed] of [[0, 23, 6], [60, 48, 1], [120, 48, 2]]) {
    const corners = [[x, 0], [x, side], [x + side, side], [x + side, 0]];
    roofs.add([corners.map(([u, v]) => new Vector2(u, v))], 54, 42, 5, seed, .36);
  }
  const inside = (x, z, [[a, , b]]) => x >= a.x && x <= b.x && z >= a.y && z <= b.y;
  const big = roofs.build(small, inside, { shadow: 4096 });
  const units = new Set(['cond', 'rtuS', 'rtuM', 'rtuL', 'tower'].map(k => big.proto(k)));
  for (const tiles of [big, small]) {
    // Before packing, only the visible stamps exist. Ignore ducts, vents and stair heads.
    const stamps = [...tiles.t.values()].flatMap(t => t.a).filter(([p]) => units.has(p));
    assert.ok(stamps.length > 0);
    const scene = new Group();
    tiles.build(undefined, scene, null, true);
    let i = 0;
    for (const { geometry: g } of scene.children) {
      const pos = g.attributes.position;
      const bounds = (start, count) => new Box3().setFromArray(pos.array.subarray(3 * start, 3 * (start + count)));
      let end = 0, shadowEnd = g.drawRange.count;
      for (const { start, count, shadowStart, shadowCount } of g.userData.roofUnits ?? []) {
        const [p, x, y, z] = stamps[i++];
        assert.ok(start >= end && count === p.n && count > 0 && start + count <= g.drawRange.count);
        assert.ok(shadowStart >= shadowEnd && shadowCount === p.sh.n && shadowCount > 0 && shadowStart + shadowCount <= pos.count);
        const visible = bounds(start, count), shadow = bounds(shadowStart, shadowCount);
        const center = new Vector3(x, y + .5, z);
        assert.ok(visible.containsPoint(center) && shadow.containsPoint(center));
        assert.ok(visible.intersectsBox(shadow));
        end = start + count;
        shadowEnd = shadowStart + shadowCount;
      }
    }
    assert.equal(i, stamps.length);
  }
});

test('landmarks mark only the vertices drawn for each unit', () => {
  const g = new Geo();
  const box = x => g.box(x, 1, 0, 1, 1, 1);
  box(0);
  g.roofUnit(() => { box(1); box(2); });
  box(3);
  g.roofUnit(() => box(4));
  box(5);
  assert.deepEqual(g.done().userData.roofUnits, [{ start: 36, count: 72 }, { start: 144, count: 36 }]);
});

test('car impacts respect height when supplied and retain the original four-argument behavior', () => {
  const cars = new Cars({ parkingArtifact: () => false }, [[0, 0, 0, 10], [0, 0, 0, 30]], 2);
  cars.load(new Group());
  const hits = [], hit = car => hits.push(car.y);
  cars.crush(0, 0, 3, hit, 30);
  assert.deepEqual(hits, [30]);
  cars.crush(0, 0, 3, hit);
  assert.deepEqual(hits, [30, 10]);
});

test('surveyed layouts replace only their own roof levels and keep fittings supported', async () => {
  const { read } = await import('../src/read-node.js');
  const { loadWorld } = await import('../src/world.js');
  const { roofLayout, drawLayout } = await import('../src/roofLayouts.js');
  const W = await loadWorld(read), { parts } = W.city;
  const bases = [], replaced = [], roofs = new Roofs(h => new Color(h).toArray());
  const triangles = new Set();
  for (const [index, part] of parts.entries()) {
    const layout = roofLayout(part);
    if (!layout) continue;
    if (layout.skip) { replaced.push(index); continue; }
    bases.push(index);
    // Tickle uses the existing facade height override in facade.js.
    const g = new Geo(), y = (index === 243 ? 28.87 : part[2] / 10) - (layout.parapet ?? (index === 328 ? .5 : 1.1));
    const stamps = drawLayout(g, layout, y);
    if (index === 162) {
      const mesh = new Mesh(g.done());
      const top = (x, z) => new Raycaster(new Vector3(x, 62, z), new Vector3(0, -1, 0))
        .intersectObject(mesh)[0]?.point.y;
      assert.equal(stamps.length, 0);
      assert.equal(y, 49.5);
      // Wall Avenue. The tall room encloses the lower equipment on
      // three sides. The two strips of the lower deck stay clear.
      const c = Math.cos(layout.angle), s = Math.sin(layout.angle);
      for (const [u, v, expected] of [
        [3, 9, 54.87], [3, 18, 56.55], [14.62, 18.1, 56.06],
        [22, 18, 54.87], [27, 18, 52.39], [30.1, 18, 54.87],
        [15, 26, 52.53], [15, 32, 51.23], [14, 8, y], [32, 19, y]
      ]) {
        const x = layout.x + u * c - v * s, z = layout.z - u * s - v * c;
        assert.ok(Math.abs((top(x, z) ?? y) - expected) < .01, [u, v, top(x, z)].join());
      }
      // The panel joins read darker in the aerial but keep the surveyed
      // height. Each sample must hit only one face at the top of the unit.
      const finish = (u, v, h) => {
        const x = layout.x + u * c - v * s, z = layout.z - u * s - v * c;
        const hits = new Raycaster(new Vector3(x, 62, z), new Vector3(0, -1, 0))
          .intersectObject(mesh).filter(hit => Math.abs(hit.point.y - h) < .01);
        assert.equal(hits.length, 1);
        return mesh.geometry.attributes.color.getY(hits[0].face.a);
      };
      const join = finish(15, 31.85, 51.23);
      for (const v of [30.8, 32.9]) assert.ok(finish(15, v, 51.23) > join);
      for (const u of [26.36, 27.53]) {
        const gap = finish(u, 19.6, 52.39);
        assert.ok(finish(u - .55, 19.6, 52.39) > gap);
        assert.ok(finish(u + .55, 19.6, 52.39) > gap);
      }
      let cells = 0;
      for (let x = 91; x <= 139; x += 2) for (let z = -435; z <= -387; z += 2) {
        const h = top(x, z);
        if (h === undefined) continue;
        assert.ok(Math.abs(h - W.surfAt(x, z)) < .01, [x, z, h, W.surfAt(x, z)].join());
        cells++;
      }
      assert.equal(cells, 96);
    }
    if (index === 243) {
      assert.equal(roofLayout(parts[244]), undefined);
      assert.equal(stamps.length, 0);
      assert.equal(y, 28.22);
      const mesh = new Mesh(g.done());
      assert.equal(mesh.geometry.userData.roofUnits.length, 4);
      const top = (x, z) => new Raycaster(new Vector3(x, 50, z), new Vector3(0, -1, 0))
        .intersectObject(mesh)[0]?.point.y ?? y;
      for (const [x, z, expected] of [
        [-219, 757, 30.33], [-215, 763, 30.32], [-217, 771, 30.30], [-225, 775, 30.30],
        [-223, 749, 31.04], [-227, 781, 31.05], [-227, 759, 28.22], [-211, 763, 28.22]
      ]) {
        assert.ok(Math.abs(top(x, z) - expected) < .001, [x, z, top(x, z)].join());
        assert.ok(Math.abs(W.surfAt(x, z) - expected) < .001);
      }
      for (const { start, count } of mesh.geometry.userData.roofUnits) {
        const box = new Box3().setFromArray(g.p.slice(start * 3, (start + count) * 3));
        assert.ok(Math.abs(box.min.y - y) < .001);
        assert.ok(box.max.y > 30.29 && box.max.y < 30.34);
      }
    }
    if (index === 271) {
      const mesh = new Mesh(g.done());
      const top = (x, z) => new Raycaster(new Vector3(x, 50, z), new Vector3(0, -1, 0))
        .intersectObject(mesh)[0]?.point.y;
      assert.equal(stamps.length, 13);
      assert.ok(Math.abs(W.surfAt(-429, -169) - 27.12) < .01);
      assert.ok(Math.abs(W.surfAt(-427, -163) - 27.01) < .01);
      for (const [kind, x, y, z] of stamps) {
        assert.equal(kind, 'rtuM');
        assert.ok(Math.abs(top(x, z) - y) < .001);
      }
      for (const [x, z, y] of [[-425, -179, 35.32], [-433, -167, 25.88], [-425, -169, 26.32]]) {
        assert.ok(Math.abs(top(x, z) - y) < .03, `depot roof at ${x},${z} is ${top(x, z)}`);
        assert.ok(Math.abs(top(x, z) - W.surfAt(x, z)) < .001);
      }
    }
    if (index === 713) {
      assert.ok(Math.abs(y - 18.85) < .001);
      assert.equal(stamps.length, 9);
      assert.equal(stamps.filter(([kind]) => kind === 'cond' || kind === 'rtuS').length, 6);
    }
    if (index === 402) {
      // 303 Flats wraps around an open garage. Even the corners of the
      // condenser bases must stay on the apartment roof.
      const { inside } = await import('../src/campusPlan.js');
      const [outer, garage] = part[0];
      assert.equal(roofLayout(parts[1299]), undefined);
      const corner = new Mesh(g.done());
      const top = (mesh, x, z) => new Raycaster(new Vector3(x, 62, z), new Vector3(0, -1, 0))
        .intersectObject(mesh)[0]?.point.y;
      for (const [x, z] of [[203,911], [205,911], [205,913], [207,913]]) {
        assert.ok(Math.abs(top(corner, x, z) - 35.1) < .001);
        assert.ok(Math.abs(W.surfAt(x, z) - 35.1) < .001);
      }
      assert.equal(top(corner, 207, 909), undefined);
      assert.equal(W.surfAt(207, 909), 33);
      const { blountTerrace } = await import('../src/blountCourt.js');
      const slab = new Geo();
      blountTerrace(slab);
      const court = new Mesh(slab.done());
      assert.equal(top(court, 267, 945), undefined, 'the south path stays clear');
      assert.equal(W.walkAt(267,945), W.groundAt(267,945));
      const pool = W.extra.pools.find(r => r[0] === 2628 && r[1] === 9386);
      for (let i = 0; i < pool.length; i += 2) {
        const x = pool[i]/10, z = pool[i+1]/10;
        assert.ok(Math.abs(top(court, x, z) - 21.22) < .001);
        assert.ok(Math.abs(W.surfAt(x,z) - 21.22) < .001);
      }
      for (let z = 914; z < 948; z += .5) for (let x = 251; x < 285; x += .5) {
        const h = top(court,x,z);
        if (h === undefined) continue;
        assert.ok(h > W.groundAt(x,z) + .03, 'terrace clears the old slope');
        assert.ok(Math.abs(W.walkAt(x,z) - h) < .001);
      }
      assert.equal(stamps.length, 160);
      for (const [i, [kind, x, , z, a, scale]] of stamps.entries()) {
        assert.equal(kind, 'cond');
        const d = .525 * scale, c = Math.cos(a), s = Math.sin(a);
        for (const u of [-d, d]) for (const v of [-d, d]) {
          const X = x + u*c + v*s, Z = z - u*s + v*c;
          assert.ok(inside(outer, X, Z) && !inside(garage, X, Z));
        }
        for (let j = 0; j < i; j++) {
          assert.ok(Math.hypot(x - stamps[j][1], z - stamps[j][3]) > 1.2);
        }
      }
    }
    roofs.measured.push(...stamps);
    const ring = part[0][0];
    function inside(x, z) {
      let hit = false;
      for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
        const a = ring[i] / 10, b = ring[i + 1] / 10, c = ring[j] / 10, d = ring[j + 1] / 10;
        if ((b > z) !== (d > z) && x < a + (z - b) * (c - a) / (d - b)) hit = !hit;
      }
      assert.ok(hit, `part ${index} overhang at ${x},${z}`);
    }
    if (index === 952) {
      // The six groups on each wing stay entirely inside the membrane.
      const counts = Array(12).fill(0);
      for (const [i, [kind, x, , z, a, scale]] of stamps.entries()) {
        const c = Math.cos(a), s = Math.sin(a), r = .525 * scale;
        assert.equal(kind, 'cond');
        for (const u of [-r, r]) for (const v of [-r, r]) inside(x + u*c + v*s, z - u*s + v*c);
        for (const [, X,, Z] of stamps.slice(0, i)) assert.ok(Math.hypot(x - X, z - Z) > 1.1);
        const bank = z > -970 ? (x - 976.4) / 5.49 : 6 + (z + 1002.2) / 5.85;
        assert.ok(Math.abs(bank - Math.round(bank)) < .39);
        counts[Math.round(bank)]++;
      }
      assert.deepEqual(counts, [7,8,8,8,8,7,8,9,8,9,8,6]);
    }
    const vertices = new Float32Array(g.p);
    for (let j = 0; j < vertices.length; j += 9) {
      const [a, b, c] = [0, 3, 6].map(k => new Vector3().fromArray(vertices, j + k));
      for (const v of [a, b, c]) inside(v.x, v.z);
      const key = [a, b, c].map(v => v.toArray().join()).sort().join('/');
      assert.ok(!triangles.has(key), `repeated face on ${index}`);
      triangles.add(key);
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 0);
    }
    for (const [, x, bottom, z] of stamps) {
      inside(x, z);
      if (index === 271) {
        const u = (x + 441.1) * Math.cos(.334) - (z + 182.4) * Math.sin(.334);
        assert.ok(Math.abs(bottom - (25.81 + .0534 * u)) < .001);
      } else assert.ok(bottom === y || (index === 95 && bottom === 65.52) || (index === 1016 && bottom === 43.45));
    }
  }
  assert.deepEqual(bases, [39, 54, 95, 141, 162, 167, 225, 236, 243, 271, 296, 328, 343, 372, 402, 412, 414, 543, 695, 700, 713, 718, 743, 952, 1016]);
  assert.deepEqual(replaced, [55, 96, 97, 98, 163, 168, 237, 238, 413]);
  assert.deepEqual(roofs.measured.filter(([kind]) => kind === 'tower').map(([, , y]) => Math.round(y * 10)), [792, 792, 778]);
  const big = roofs.build(new Tiles(), null, { shadow: 1024 });
  const scene = new Group();
  big.build(undefined, scene, null, true);
  const ranges = scene.children.flatMap(m => m.geometry.userData.roofUnits ?? []);
  assert.equal(ranges.length, roofs.measured.filter(([k]) => /^(rtu|cond|tower)/.test(k)).length);
  assert.ok(ranges.every(({ count, shadowCount }) => count > 0 && shadowCount > 0));
});

test('Hilton rooms have recessed tops and the podium clears the drive and east yard', async () => {
  const { read } = await import('../src/read-node.js');
  const { loadWorld } = await import('../src/world.js');
  const { roofLayout, drawLayout } = await import('../src/roofLayouts.js');
  const { point } = await import('../src/hiltonPlan.js');
  const { hiltonParking } = await import('../src/hilton.js');
  const W = await loadWorld(read);
  const near = (h, y) => assert.ok(Math.abs(h - y) < .01, 'expected ' + y + ', got ' + h);
  for (const [u, v, h] of [[-14, -27, 42.2], [12, -15, 43.45], [42, -14, 42.2],
    [28, 5, 37.9], [23, 2, 87.4], [-4, 6, 86.6], [-6, -2, 89.4], [5, -60, 40.6]]) {
    const p = point(u, v);
    near(W.surfAt(...p), h);
    assert.equal(W.cost0[W.cell(...p)], 0);
  }
  for (const p of [[6, 2], [66, -30], [62, -26], [74, 6]]) {
    assert.ok(W.cost0[W.cell(...p)] > 0);
    near(W.walkAt(...p), W.groundAt(...p));
    assert.ok(W.surfAt(...p) < 35);
  }
  const g = new Geo();
  for (const i of [141, 167, 1016]) {
    const part = W.city.parts[i];
    drawLayout(g, roofLayout(part), part[2] / 10 - 1.1);
  }
  const mesh = new Mesh(g.done());
  const top = (u, v) => {
    const [x, z] = point(u, v);
    return new Raycaster(new Vector3(x, 100, z), new Vector3(0, -1, 0)).intersectObject(mesh)[0]?.point.y;
  };
  near(top(24, 2), 86.85);
  near(top(26.8, 2), 87.4);
  assert.equal(top(27.2, 2), undefined);
  near(top(-6, -3), 88.875);
  near(top(-10, -3), 89.4);
  near(top(-13, -28), 42.235);
  near(top(8, -16), 43.45);
  for (const [x, z, angle, y] of hiltonParking()) {
    near(W.surfAt(x, z), y);
    // Check bumper clearance against the actual raised roofs. The two-meter
    // surface cells straddle the transition between the parking and roof.
    for (const d of [-2.6, 2.6]) {
      const from = new Vector3(x + Math.sin(angle) * d, 50, z + Math.cos(angle) * d);
      const hit = new Raycaster(from, new Vector3(0, -1, 0)).intersectObject(mesh)[0];
      assert.ok(hit && Math.abs(hit.point.y - y) < .06);
    }
  }
});

test('Hilton garage has opposing ramps at both ends and an open lower passage', async () => {
  const { read } = await import('../src/read-node.js');
  const { loadWorld } = await import('../src/world.js');
  const { drawLayout, roofLayout } = await import('../src/roofLayouts.js');
  const { point, frame } = await import('../src/hiltonPlan.js');
  const W = await loadWorld(read);
  const g = new Geo();
  drawLayout(g, roofLayout(W.city.parts[141]), 39.1);
  const mesh = new Mesh(g.done());
  function deck(u, v, y = 50) {
    const [x,z] = point(u, v);
    const hits = new Raycaster(new Vector3(x,y,z), new Vector3(0,-1,0)).intersectObject(mesh);
    assert.ok(hits.length, 'missing garage pavement at ' + [u,v]);
    return hits[0].point.y;
  }
  for (const [outer, inner] of [[-37, -31], [47, 42]]) {
    for (const [v, below, above] of [[-58,37.7,40.5], [-52,38.4,39.9], [-48,38.9,39.4], [-45,39.1,39.1]]) {
      assert.ok(Math.abs(deck(outer, v) - below) < .1);
      assert.ok(Math.abs(deck(inner, v) - above) < .1);
    }
    assert.ok(Math.abs(deck(outer, -61) - 40.62) < .03);
    assert.ok(Math.abs(deck(outer, -61, 40) - 37.65) < .01);
  }
  // Query the surface at cell centres, away from dividers and paint.
  for (const [u,v] of [[-37,-55],[-31,-55],[47,-55],[42,-55]]) {
    const [x,z] = point(u,v).map(n => Math.floor(n/2)*2+1);
    const [x0,z0,a] = frame;
    const h = deck((x-x0)*Math.cos(a)-(z-z0)*Math.sin(a), (z-z0)*Math.cos(a)+(x-x0)*Math.sin(a));
    assert.ok(Math.abs(W.surfAt(x,z) - h) < .01);
    assert.equal(W.cost0[W.cell(x,z)], 0);
  }
});
