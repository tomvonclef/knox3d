import assert from 'node:assert/strict';
import test from 'node:test';
import { BLOCKS } from '../tools/city/blocks.mjs';
import * as T from 'three';
import { Geo } from '../src/common.js';
import { alleyWalk, regasBlock, regasPart } from '../src/regasBlock.js';
import { blockAngle, blockPoint, regasLights, regasPaint, regasParking, regasTrees } from '../src/regasSite.js';
import { Cars } from '../src/cars.js';
import { read } from '../src/read-node.js';
import { courtGlass, DECK, FLOORS, PARAPET, SIGN, TERRACE, WALLS, height, place, regasSquare, regasWalk, signStrokes, solidWalls, williamsWalk } from '../src/regas.js';
import { DECKS, FENCES } from '../src/walk.js';
import { loadWorld } from '../src/world.js';
import { within } from '../tools/parts.js';

const W = await loadWorld(read), g = regasSquare(new Geo(), W);
// the drawings' feet: along Depot Avenue, and back from it
const plan = (x, z) => { const a = x + 10.3, b = z + 901.4; return [(.78622 * a - .61795 * b + 108.75) / .3048, (-.61795 * a - .78622 * b - .75) / .3048]; };
const points = [];
for (let i = 0; i < g.p.length; i += 3) points.push([...plan(g.p[i], g.p[i + 2]), g.p[i + 1]]);
const geometry = new T.BufferGeometry();
geometry.setAttribute('position', new T.Float32BufferAttribute(g.p, 3));
const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));

test('Regas Square stays on its lot and every face retains area at viewer precision', () => {
  assert.ok(g.p.every(Number.isFinite));
  const p = geometry.attributes.position, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1).sub(a);
    c.fromBufferAttribute(p, i + 2).sub(a);
    assert.ok(b.cross(c).lengthSq() > 0, `collapsed triangle ${i/3}`);
  }
  for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(g.n[i], g.n[i + 1], g.n[i + 2]) > .99, `normal ${i / 3}`);
  for (const [u, d, y] of points) {
    const rod = Math.abs(d + 8) < .4 && (Math.abs(u - 2) < .4 || Math.abs(u - 18) < .4);
    // IMG_8351 shows the five cantilevered slab ends and their rails
    // past the north lot line. Restrict the projection to those floors.
    const balcony = u >= 330.995 && u <= 343.205 &&
      FLOORS.some(f => y >= height(f) - .301 && y <= height(f) + 1.071);
    assert.ok(u > -7 && u < 359.5 && d > -14 && d < (balcony ? 126.47 : 123.5) && y > 26 && y < (rod ? 62.6 : 60.2), `${u}, ${d}, ${y}`);
  }
});

test('the Williams soffit meets the pier and leaves the alley open in IMG_8419', () => {
  const camera = new T.PerspectiveCamera(70.2670362, .75, .25, 100);
  camera.position.set(-28.1640379,30.2140177,-930.5478717);
  camera.lookAt(-35.1486783,32.6945573,-925.2103463);
  camera.rotateZ(-.626393 * Math.PI/180);
  camera.updateMatrixWorld();
  const at = (x,y) => {
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(x/450-1,1-y/600),camera);
    return ray.intersectObject(mesh,false)[0];
  };
  assert.ok(Math.abs(at(745,566).point.y-33.42)<.04);
  assert.equal(at(746,568),undefined);
});

test('floors, parapet and corner stand at the heights in the approved drawings', () => {
  const top = keep => points.reduce((high, p) => (keep(p) ? Math.max(high, p[2]) : high), 0), near = (a, b, what) => assert.ok(Math.abs(a - b) < .15, `${what}: ${a}, not ${b}`);
  near(top(([u, d]) => u > 64 && u < 93.5 && d < -3), height(PARAPET), 'Depot Avenue parapet');
  near(top(([u, d]) => u < 12 && d < -12), height(201.6), 'corner roof');
  for (const x of [2, 18]) near(top(([u,d]) => Math.abs(u-x) < .4 && Math.abs(d+8) < .4), height(201.75)+2.48, 'roof rod');
  const [x, z] = place(175, 20), down = new T.Raycaster(new T.Vector3(x, 80, z), new T.Vector3(0, -1, 0));
  near(down.intersectObject(mesh)[0].point.y, height(FLOORS[0]), 'courtyard');
  for (const u of [138, 172, 215]) {
    const [px, pz] = place(u, 42);
    down.set(new T.Vector3(px, 80, pz), new T.Vector3(0, -1, 0));
    near(down.intersectObject(mesh)[0].point.y, height(DECK), 'roof behind the courtyard parapet');
  }
  for (let i = 1; i < 5; i++) near(height(FLOORS[i]) - height(FLOORS[i - 1]), 3.658, 'twelve feet a floor');
  assert.ok(Math.abs(W.surfAt(...place(60, 60)) - height(DECK)) < .1, 'the map has the same roof');
});

test('the front meets the pavement along the slope of Depot Avenue', () => {
  for (const [u, y] of [[0, 100.45], [355, 96.25]]) {
    const ground = W.groundAt(...place(u, -8));
    assert.ok(Math.abs(ground - height(y)) < .4, `${u}: ground ${ground}, drawn ${height(y)}`);
  }
  const foot = points.reduce((low, p) => Math.min(low, p[2]), 99);
  for (let u = 0; u <= 355; u += 15) for (const d of [-4, 121]) assert.ok(foot < W.groundAt(...place(u, d)) - .3, `gap under the wall at ${u}, ${d}`);
});

test('each wall is one run of stretches with its openings inside them', () => {
  for (const [name, { run }] of Object.entries(WALLS)) run.forEach(([kind, a, b, , openings = []], i) => {
    if (i) assert.equal(a, run[i - 1][2], `${name} ${i}`);
    const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    for (const q of openings) assert.ok(Math.min(...q) > lo + .5 && Math.max(...q) < hi - .5, `${name} ${kind} ${q}`);
  });
});

test('no wall lets you see into the hollow building', () => {
  const ray = new T.Raycaster();
  const look = (from, to, y) => {
    const [p, q] = [from, to].map(at => { const [x, z] = place(...at); return new T.Vector3(x, height(y), z); });
    ray.set(p, q.clone().sub(p).normalize()); ray.far = p.distanceTo(q);
    const [hit] = ray.intersectObject(mesh);
    assert.ok(hit, `${from} to ${to} at ${y}`);
    return hit.distance;
  };
  for (const y of [103, 126, 162, 178]) {
    const open = y < 112 ? 15 : 0; // the arcades at street level
    for (let u = 5 + open; u < 340; u += 23) look([u, -30], [u, 60], y), look([u, 150], [u, 70], y);
    for (let d = 3 + open; d < 95; d += 13) look([-30, d], [60, d], y), look([390, d], [300, d], y);
  }
  // Walk under the arcade and look into the corner where the two shopfronts meet.
  for (const u of [10.8, 11.3, 11.9]) look([u, -11], [u, 12], 106);
  // Market piers, door jambs and the joint between the doors.
  for (const u of [245.26, 254.22, 257.35, 260.49, 269.13]) look([u, -12], [u, 12], 106);
  // The backs of the parking openings stay recessed, with a return on each side.
  look([333, 124], [318, 99], 106);
  // At this height a view from the alley crosses the open driveway.
  // Continue to the far jamb. A lower ray must hit the parapet instead.
  assert.ok(look([341, 126], [355.08, 94], 106) > 8);
  assert.ok(look([341, 126], [355.08, 94], 103) < 2);
  look([361, 111], [330, 85], 106);
  look([361, 111], [345, 120], 103);
  // The former 3 m recess cut across the wide ramp seen through the grille.
  const partition = (121 - 119.25) * .3048 + .10;
  assert.ok(Math.abs(look([332, 121], [332, 100], 106) - partition) < .006);
  assert.ok(Math.abs(look([331, 113], [331, 122], 106) - ((119.25 - 113)*.3048 - .134)) < .01);
  assert.ok(Math.abs(look([356.2, 110], [332, 110], 110) - 6.4) < .02);
});

test('the market has a level terrace up to its doors, closed by rails except at the steps', () => {
  const [decks, rails] = regasWalk(W), [terrace, steps] = decks, floor = height(99.4);
  assert.equal(terrace[1], floor); assert.equal(terrace[4], floor); assert.equal(steps[4], floor);
  const rise = floor - steps[1];
  assert.ok(rise > .4 && rise < .9, `${rise} m of steps`);
  // nothing stands across the way in, and the rails leave no other gap along the edge
  const front = rails.slice(0, 2).map(r => [plan(r[0], r[1])[0], plan(r[2], r[3])[0]]);
  assert.ok(front[0][1] < 253 && front[1][0] > 261 && front[0][0] < TERRACE.from + 1 && front[1][1] > TERRACE.to - 1);
  for (const [rows, saved] of [[decks, DECKS], [rails, FENCES]]) {
    for (const row of rows) assert.ok(saved.some(q => q.length === row.length && row.every((v, i) => Math.round(v * 100) / 100 === q[i])), `missing from src/walk.js: ${row}`);
  }
});

test('the market name fits on the sign board between its piers', () => {
  assert.ok(SIGN.from > 243.2 + 2.2 && SIGN.from + SIGN.width / .3048 < 271.2 - 2.2, 'between the piers');
  assert.ok(SIGN.foot > 112.25 && SIGN.foot + SIGN.height / .3048 < 116.25, 'on the board');
  const strokes = signStrokes();
  assert.ok(strokes.length > 40);
  for (const { points, width } of strokes) for (const [x, y] of points) assert.ok(x > width / 2 && x < SIGN.width - width / 2 && y > width / 2 && y < SIGN.height - width / 2, `${x}, ${y}`);
});

test('people stand on the courtyard, not in the air level with the roof', () => {
  // Only the faces near the paving, as a ray tries every face
  const low = height(FLOORS[0]) - .1, near = [], down = new T.Vector3(0, -1, 0);
  for (let i = 0; i < g.p.length; i += 9) if ([1, 4, 7].some(k => g.p[i + k] > low) && [1, 4, 7].some(k => g.p[i + k] < low + 2.5)) near.push(...g.p.slice(i, i + 9));
  const part = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(near, 3)), mesh.material);
  const drawn = (x, z) => new T.Raycaster(new T.Vector3(x, low + 2.5, z), down).intersectObject(part)[0].point.y;
  // 30 cm in from the walls and the guard. Look from head height, under the
  // balconies. What is above the paving is furniture or plants.
  let bare = 0, all = 0;
  for (let u = 120.4; u <= 235.2; u += 1.4) for (let d = -2.2; d <= 39; d += 1.4) {
    const [x, z] = place(u, d), stand = W.surfAt(x, z), seen = drawn(x, z);
    assert.ok(Math.abs(stand - height(FLOORS[0]) - .02) < .01, `${u}, ${d}: ${stand}`);
    assert.ok(seen > stand - .01, `${u}, ${d}: stands at ${stand}, sees ${seen}`);
    all++; bare += Math.abs(seen - stand) < .03;
  }
  assert.ok(bare > .75 * all, `${bare} of ${all} on bare paving`);
  // Past the guard it is the street, and behind the walls the roof.
  for (let u = 121; u <= 235; u += 3) {
    const out = place(u, -4.4), back = place(u, 48);
    assert.equal(W.surfAt(...out), W.groundAt(...out));
    assert.ok(W.surfAt(...back) > 54);
  }
  // The roof reaches the edge that is drawn, 5 cm from the walls.
  for (let d = -2; d < 40; d += .5) for (const u of d > 9.2 ? [117.7, 237.9] : [119.2, 236.4]) assert.ok(W.surfAt(...place(u, d)) > 54, `${u}, ${d}`);
  for (let u = 118; u < 237.7; u += .5) assert.ok(W.surfAt(...place(u, 40.2)) > 54, `${u}, 40.2`);
});

test('the courtyard is open to the sky between the walls and over the shops', () => {
  const tops = (u, d) => W.city.parts.filter(({ 0: [ring] }) => ring.length && within(ring, ...place(u, d))).map(p => p[2] / 10);
  for (const [u, d] of [[121, -2], [235, 8], [119, 20], [236, 38], [178, 20]]) {
    const at = tops(u, d);
    assert.equal(at.length, 1, `${u}, ${d}`);
    assert.ok(Math.abs(at[0] - height(FLOORS[0])) < .1, `${u}, ${d}: ${at}`);
  }
  for (const [u, d] of [[115, 5], [241, 5], [178, 45], [60, 50], [300, 50]]) assert.deepEqual(tops(u, d), [54.5], `${u}, ${d}`);
  // The guard runs from wall to wall, and its top is the glass's.
  const guard = regasWalk(W)[1].at(-1), ends = [plan(guard[0], guard[1]), plan(guard[2], guard[3])];
  assert.ok(ends[0][0] < 119.5 && ends[1][0] > 236.1 && ends.every(([, d]) => Math.abs(d + 3.25) < .01));
  assert.ok(Math.abs(guard[4] - height(FLOORS[0])) < .01 && Math.abs(guard[5] - 1.15) < .01);
});

test('hidden-wall spans lie inside the building', () => {
  for (const [x, z, a, b, lo, hi] of solidWalls) {
    for (const [u, d] of [plan(x, z), plan(a, b)]) assert.ok(u > 10 && u < 345 && d > 8 && d < 101, `${u}, ${d}`);
    assert.ok(lo > 31 && lo < hi && hi < height(DECK));
  }
});

test('the Depot stone strip projects above the recessed board and below the brick', () => {
  const [x,z] = place(175,-12), [a,b] = place(175,5);
  const front = h => {
    const ray = new T.Raycaster(new T.Vector3(x,height(h),z), new T.Vector3(a-x,0,b-z).normalize());
    const [{point}] = ray.intersectObject(mesh);
    return plan(point.x,point.z)[1];
  };
  assert.ok(Math.abs(front(117.4) + 1.77) < .04, 'board');
  for (const h of [117.6,119.6]) assert.ok(Math.abs(front(h) + 4) < .04, 'stone');
  assert.ok(Math.abs(front(119.8) + 3.77) < .04, 'brick');
  assert.equal(regasLights.length, 24);
  for (const [x,z] of regasLights) {
    const [u,d] = plan(x,z);
    assert.ok(u > 0 && u < 356 && d < -4 && d > -12 && !W.inTraffic(x,z));
  }
});

test('the grill and fire tables stand on the private deck behind the glass guard', () => {
  const y = height(FLOORS[0]), down = new T.Raycaster();
  const top = (u, d) => {
    const [x, z] = place(u, d);
    down.set(new T.Vector3(x, y + 2, z), new T.Vector3(0, -1, 0));
    return down.intersectObject(mesh)[0].point.y - y;
  };
  for (const [u, d, h] of [[147, 23, 1.33], [161, 6, .48], [161.91, 6, .53], [196, 12, .02], [175, -3.25, 1.15]])
    assert.ok(Math.abs(top(u, d) - h) < .03, `${u},${d}`);
  for (const [u, d] of [[167, 26], [180, 9.3]]) assert.ok(top(u, d) > .47);
  const [x,z] = place(175,-8), [a,b] = place(175,0);
  const ray = new T.Raycaster(new T.Vector3(x,y+.95,z), new T.Vector3(a-x,0,b-z).normalize(), 0, 2.2);
  assert.equal(ray.intersectObject(mesh).length, 0);
  const guard = courtGlass();
  assert.equal(ray.intersectObject(guard).length, 1);
  assert.ok(guard.material.transparent && !guard.material.depthWrite);
  assert.ok(g.glass.p.length > 0, 'balconies have separate transparent sheets');
});

test('each removable condenser has a distinct footprint on the high roof', () => {
  const boxes = [];
  for (const { start, count } of g.roofUnits) {
    const body = points.slice(start, start + count);
    for (const [u,d,y] of body) {
      assert.ok(y > height(DECK) && y < height(PARAPET));
      assert.ok(u < 117.9 || u > 237.7 || d > 40);
      assert.ok(d < 101.4);
    }
    const box = new T.Box3().setFromPoints(body.map(p => new T.Vector3(...p)));
    assert.ok(!boxes.some(other => other.intersectsBox(box)));
    boxes.push(box);
  }
  // Count the visible banks separately, so a misplaced row cannot
  // disappear on one wing and get counted twice on the other.
  const centers = boxes.map(b => b.getCenter(new T.Vector3()));
  assert.equal(centers.filter(p => p.x > 237.7).length, 39, 'Williams wing');
  assert.equal(centers.filter(p => p.x < 117.9).length, 38, 'Gay wing');
  assert.equal(centers.filter(p => p.x >= 117.9 && p.x <= 237.7).length, 13, 'rear recesses');
});

// A frame can stop above the walk or disappear behind the glazing's
// stone base. Check the actual door face near the foot and near the head.
function checkDoor(model, from, to) {
  const [x,z] = from, [u,v] = to, direction = new T.Vector3(u-x, 0, v-z);
  const distance = direction.length(), floor = W.groundAt(u, v);
  direction.normalize();
  for (const h of [.06, 2.05]) {
    const ray = new T.Raycaster(new T.Vector3(x, floor+h, z), direction);
    const [hit] = ray.intersectObject(model);
    assert.ok(hit && Math.abs(hit.distance-distance) < .045, `door at ${u}, ${v}, height ${h}`);
  }
}

test('the Regas arcades and service doors follow the grade at each threshold', () => {
  const front = (u, d) => checkDoor(mesh, place(u, d-3), place(u, d-.1/.3048));
  for (const u of [20, 48, 285, 313]) front(u, 6.2);
  for (const u of [88-.6/.3048, 116.6, 145.2, 173.2, 201.2]) front(u, -3.8+.85/.3048);
  for (const d of [28, 54]) checkDoor(mesh, place(8, d), place(10.6-.1/.3048, d));
  checkDoor(mesh, place(347, 40), place(344.4+.1/.3048, 40));
  checkDoor(mesh, place(359, 81.9), place(356.2-.215/.3048, 81.9));
  for (const u of [40.8, 67]) checkDoor(mesh, place(u, 104), place(u, 101.4+.06/.3048));
});

test('only the historic restaurant, Magnolia shop and two neighboring roofs use the block overrides', () => {
  const ids = kind => W.city.parts.flatMap((p,i) => regasPart(p) === kind ? [i] : []);
  assert.deepEqual(ids('historic'), [522,523,1053,1054]);
  assert.deepEqual(ids('roof'), [509,973]);
  const models = [];
  regasBlock(W, g => {
    assert.ok(g.p.every(Number.isFinite));
    for (let i = 0; i < g.n.length; i += 3) assert.ok(Math.hypot(...g.n.slice(i, i+3)) > .99);
    const mesh = new T.Mesh(g.done());
    models.push(mesh);
    return mesh;
  });
  assert.equal(models.length, 3);
  for (const row of alleyWalk(W)) {
    assert.ok(FENCES.some(q => row.every((v, i) => Math.round(v * 100) / 100 === q[i])));
  }
  const [historic] = models;
  const heightAt = (u,v) => {
    const [x,z] = blockPoint(u,v);
    const ray = new T.Raycaster(new T.Vector3(x,70,z), new T.Vector3(0,-1,0));
    return ray.intersectObject(historic)[0].point.y;
  };
  assert.ok(heightAt(60,42) < heightAt(60,40), 'the equipment well sits below the hip');
  assert.ok(heightAt(57,44) > heightAt(60,42), 'equipment above the flat membrane');
  assert.ok(Math.abs(heightAt(44,60) - 33.8) < .01, 'shop roof below the parapet');
  // The brick sweeps around the corner without a window or an open seam.
  historic.material.side = T.DoubleSide;
  for (const angle of [.2, .65, 1.1, 1.4]) {
    const [x,z] = blockPoint(72.3,69.1), [a,b] = blockPoint(72.3+5*Math.sin(angle),69.1+5*Math.cos(angle));
    const ray = new T.Raycaster(new T.Vector3(a,36,b), new T.Vector3(x-a,0,z-b).normalize());
    assert.ok(Math.abs(ray.intersectObject(historic)[0].distance - 3.1) < .015, 'continuous brick curve');
  }
  for (const x of [45.4, 62.3]) checkDoor(historic, blockPoint(x,72), blockPoint(x,71.26));
  for (const z of [59.3, 52.7, 46.1]) checkDoor(historic, blockPoint(75,z), blockPoint(74.46,z));
  checkDoor(historic, blockPoint(72.35,25.8), blockPoint(72.35,26.41));
});

test('all three Magnolia shades clear the walk and stop before the restaurant pier', () => {
  const [x0,z0] = blockPoint(0,0), c = Math.cos(blockAngle), s = Math.sin(blockAngle);
  const bays = new Set();
  regasBlock(W, g => {
    for (let i = 0; i < g.p.length; i += 3) {
      const x = g.p[i], y = g.p[i+1], z = g.p[i+2];
      const u = c*(x-x0) - s*(z-z0), d = s*(x-x0) + c*(z-z0);
      if (d < 71.9 || u < 39 || u > 52) continue;
      assert.ok(u > 40 && u < 50.18, 'shade confined to shop frontage');
      const clearance = y - W.walkAt(x,z);
      assert.ok(clearance >= 2.39, `low edge at ${x}, ${z}`);
      if (clearance < 2.5) bays.add(Math.floor((u-40)/3.4));
    }
    return new T.Mesh(g.done());
  });
  assert.deepEqual([...bays].sort(), [0,1,2]);
});

test('crossings stay distinct and the viaduct bars follow the deck', () => {
  const bridge = { br: true, L: 156.78 }, marks = new Set();
  let deck = 0, zebra = 0;
  const short = [];
  regasPaint((x,z,a,b,width,road,kind,s) => {
    const key = [[x,z],[a,b]].sort().join('/');
    assert.ok(!marks.has(key));
    marks.add(key);
    if (road) {
      assert.equal(road, bridge);
      assert.ok(s < bridge.L && s > bridge.L-4);
      deck++;
    }
    if (kind === 1 && width >= .36) zebra++;
    if (kind === 1 && width === .29) short.push(new T.Vector2(x,z));
  }, bridge);
  assert.equal(deck, 25);
  assert.equal(zebra, 25 + 2*15 + 2*11);
  assert.equal(short.length, 19);
  assert.ok(Math.abs(short[0].distanceTo(short.at(-1)) - 9.18) < .01);
});

test('parked vehicles clear the travel lanes, roofs and planting', () => {
  const spots = regasParking(), cars = new Cars(W, spots, 400), trees = regasTrees(W);
  assert.equal(cars.all.length, spots.length);
  // Park on the right, looking toward Gay on the apartment side.
  const [a,b] = blockPoint(1,0), [c,d] = blockPoint(0,0);
  for (const [x,z,yaw] of spots.slice(0, 15)) {
    const side = (x-c)*(b-d) - (z-d)*(a-c);
    const along = Math.sin(yaw)*(a-c) + Math.cos(yaw)*(b-d);
    assert.ok(side > 27.4 ? along < 0 : along > 0);
  }
  for (const {x,z} of cars.all) {
    assert.ok(!W.inTraffic(x,z));
    assert.ok(W.surfAt(x,z) - W.walkAt(x,z) < 1.8);
    assert.ok(trees.every(([u,v]) => Math.hypot(u-x,v-z) > 1.6));
  }
});

test('Williams grille admits sightlines up the ramp and blocks pedestrian entry', () => {
  const d = 106, [x, z] = place(356.2, d);
  const ray = y => new T.Raycaster(new T.Vector3(x, y, z), new T.Vector3(-.78622, 0, .61795).normalize())
    .intersectObject(mesh)[0].distance;
  assert.ok(Math.abs(ray(29.351 + 8 * .061) - 6.4) < .02);
  const through = ray(29.351 + 8.5 * .061);
  assert.ok(through > 12 && through < 14);
  const [a, b] = place(356.2 - 6.4 / .3048, 98), [c, e] = place(356.2 - 6.4 / .3048, 119.25);
  assert.ok(FENCES.some(([u, v, w, t]) => Math.hypot(u - a, v - b, w - c, t - e) < .015));
});

test('the alley gate has open pickets above the latch and a short walk leaf', () => {
  const gate = new Geo();
  williamsWalk(gate, W);
  const alley = new T.Mesh(gate.done(), mesh.material);
  const y = W.groundAt(...place(356.2, 123.32));
  const blocked = (d, h) => {
    const [x,z] = place(356.2 + 1, d);
    const ray = new T.Raycaster(new T.Vector3(x,y+h,z), new T.Vector3(-.78622,0,.61795).normalize(), 0, .61);
    return ray.intersectObject(alley).length > 0;
  };
  assert.ok(blocked(128, 1.7), 'latch stile');
  assert.ok(blocked(124.066, 1.7), 'first picket');
  assert.ok(!blocked(124.27, 1.7), 'open beside the first picket');
  assert.ok(blocked(124.27, 2.155), 'level top rail');
  assert.ok(!blocked(130, 3), 'no pitched infill above either leaf');
  const [a, b] = place(356.2, 123.32), [c, e] = place(356.2, 137.16);
  assert.ok(FENCES.some(([u,v,w,t]) => Math.hypot(u-a,v-b,w-c,t-e)<.015));
});

test('the two walk segments on Williams follow the rendered apron to the sill', () => {
  const [decks] = regasWalk(W);
  const [lower, upper] = decks.slice(-2);
  assert.deepEqual(lower.slice(3,6), upper.slice(0,3));
  assert.equal(upper[1], 28.957);
  assert.equal(upper[4], 29.296);
  for (const row of [lower, upper]) {
    assert.ok(DECKS.some(deck => row.every((v,i) => Math.abs(v - deck[i]) < .0051)));
    for (const t of [.1,.5,.9]) {
      const [x,y,z] = row.slice(0,3).map((a,i) => a + (row[i+3]-a)*t);
      const down = new T.Raycaster(new T.Vector3(x,y+.35,z), new T.Vector3(0,-1,0));
      assert.ok(Math.abs(down.intersectObject(mesh)[0].point.y-y)<.005);
    }
  }
});

test('b0 covers both market doors with the plain-color exception', () => {
  const boxes = BLOCKS.find(b => b.id === 'b0').exactColors
    .filter(area => area.node === 'regas_square')
    .map(({min,max}) => new T.Box3(new T.Vector3(...min), new T.Vector3(...max)));
  const centre = new T.Vector3(), v = new T.Vector3(), color = new T.Color();
  const kept = {};
  for (let i = 0; i < g.p.length; i += 9) {
    centre.set(0,0,0);
    for (let j = 0; j < 9; j += 3) centre.add(v.fromArray(g.p, i+j));
    centre.divideScalar(3);
    if (!boxes.some(box => box.containsPoint(centre))) continue;
    const hex = color.fromArray(g.c,i).getHexString();
    kept[hex] = (kept[hex] || 0) + 1;
  }
  // Glass, dark seams, silver frames and push bars, and both pulls.
  assert.deepEqual(kept, { '4a3d2c': 4, '26282a': 6, cad0ce: 128, c3c7c8: 24 });
});
