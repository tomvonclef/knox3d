import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld } from '../src/world.js';
import { read } from '../src/read-node.js';
import { courtPoint as at, edge, street } from '../src/sterchiCourt.js';
import { FENCES, DECKS } from '../src/walk.js';

const W = await loadWorld(read);

test('Gay sidewalk ends at the wall and the court drains toward the lower lot', () => {
  for (let v = -25; v <= -12; v += .5) {
    assert.ok(W.walkAt(...at(edge - .55, v)) > 30.5);
    let last = 24;
    for (let u = edge + .55; u < 16; u += .25) {
      const p = at(u, v), h = W.groundAt(...p);
      assert.ok(Math.abs(h - last) < .1);
      assert.equal(W.walkAt(...p), h);
      last = h;
    }
  }
});

test('the street barrier and both galleries survive walk regeneration', () => {
  const [x,z] = at(edge, -26.8);
  assert.ok(FENCES.some(([a,b,,,y,h]) => Math.hypot(a-x,b-z)<.01 && y+h>32));
  const [u,v] = at(-19.6,-24.85);
  for (const level of [30.67,34.95])
    assert.ok(DECKS.some(([a,y,b]) => Math.hypot(a-u,b-v)<.01 && y===level));
});

test('false car detections stay out of the Sterchi court', () => {
  for (const p of [[43.2,-656.8],[36.8,-647.2],[40.2,-651.8],[34.2,-651.8],[61.8,-673.2],[57.2,-670.2]])
    assert.ok(W.parkingArtifact(...p));
  assert.ok(!W.parkingArtifact(67.5,-667.3));
});

test('the drawn terrain matches the walk on each side of the wall', async () => {
  const T = await import('three');
  const { cutCourt } = await import('../src/sterchiCourt.js');
  const g = new T.PlaneGeometry(32, 40, 8, 10).rotateX(-Math.PI/2).translate(36, 0, -648);
  const p = g.attributes.position;
  for (let i=0; i<p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, W.ground[(z+1024)/4*513+(x+1024)/4]);
  }
  cutCourt(g);
  const mesh = new T.Mesh(g);
  for (let v=-26; v< -11; v+=.2) for (const offset of [-.55,.55]) {
    const [x,z] = at(edge+offset,v);
    const ray = new T.Raycaster(new T.Vector3(x,40,z), new T.Vector3(0,-1,0));
    const [hit] = ray.intersectObject(mesh);
    assert.ok(hit && Math.abs(hit.point.y-W.walkAt(x,z)) < .01, `at ${x}, ${z}`);
  }
});

test('the sidewalk runs level along the buildings beside the court, with no gap', async () => {
  const T = await import('three');
  const { cutCourt } = await import('../src/sterchiCourt.js');
  const g = new T.PlaneGeometry(64, 80, 16, 20).rotateX(-Math.PI/2).translate(44, 0, -648);
  const p = g.attributes.position;
  for (let i=0; i<p.count; i++) p.setY(i, W.ground[(p.getZ(i)+1024)/4*513+(p.getX(i)+1024)/4]);
  cutCourt(g);
  const mesh = new T.Mesh(g);
  let last;
  for (let v=-36; v<11; v+=.2) for (const offset of [-3,-1.5,-.3]) {
    const [x,z] = at(edge+offset,v), y = W.walkAt(x,z);
    // The cut once stopped at the wall, and the walk in front of the lofts
    // fell 7 m toward the basement beside an open wedge.
    assert.ok(y > 30.1 && y < 31.6, `${y} at ${x}, ${z}`);
    if (offset === -.3) { assert.ok(last === undefined || Math.abs(y-last) < .03); last = y; }
    const [hit] = new T.Raycaster(new T.Vector3(x,40,z), new T.Vector3(0,-1,0)).intersectObject(mesh);
    assert.ok(hit && Math.abs(hit.point.y-y) < .01, `at ${x}, ${z}`);
    if (v > -10) assert.ok(W.surfAt(x,z) > y-.3, `surface at ${x}, ${z}`);
  }
});

test('the storefront and its door stand on the sidewalk', async () => {
  const T = await import('three'), { withoutBrowser } = await import('../tools/level.js');
  const lofts = await withoutBrowser(async () => {
    const { sterchi } = await import('../src/sterchi.js'), made = [];
    sterchi(W, (g, x, y, z, turn = 0) => {
      const m = new T.Mesh(g.done()); m.position.set(x,y,z); m.rotation.y = turn; m.updateMatrixWorld(); made.push(m); return m;
    });
    return made.find(m => m.name === 'sterchi_lofts');
  });
  // How far the front reaches past u = -20.11 at a height above the walk
  const [x0,z0] = at(0,0), [x1,z1] = at(1,0), east = new T.Vector3(x1-x0,0,z1-z0);
  const depth = (v, up) => {
    const [x,z] = at(-22,v), [hit] = new T.Raycaster(new T.Vector3(x,W.walkAt(x,z)+up,z), east).intersectObject(lofts);
    return 1.89-hit.distance;
  };
  const near = (v, up, reach) => assert.ok(Math.abs(depth(v,up)-reach) < .02, `${up} m up at v = ${v}`);
  for (const middle of [-6.3,.8,7.9]) {
    // A dark base about knee high, wherever along the slope you stand
    for (const v of [middle-2.5,middle-1.5,middle+1.5,middle+2.5]) {
      near(v,.05,.25); near(v,.35,.25); assert.ok(depth(v,.6) < .235);
    }
  }
  // The double door is about 2.4 m high and starts at the walk.
  for (const v of [.4,1.2]) {
    near(v,.1,.305); near(v,2.2,.305); assert.ok(depth(v,2.65) < .235);
  }
  assert.ok(Math.abs(street(.8)-W.walkAt(...at(-20.5,.8))) < .02);
});

test('no lawn grows on the sidewalk by the court', async () => {
  const { default: sharp } = await import('sharp');
  const raw = name => sharp(new URL(`../public/data/${name}.webp`, import.meta.url).pathname).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const land = await raw('land'), sheet = await raw('land-overlay'), { width: w, height: h } = sheet.info;
  for (let y=0; y<h; y+=33) for (let x=0; x<w; x+=32) {
    const [i,j,,used] = sheet.data.subarray((y*w+x)*4);
    if (used) for (let r=0; r<32; r++) sheet.data.copy(land.data, ((32*j+r)*land.info.width+32*i)*4, ((y+1+r)*w+x)*4, ((y+1+r)*w+x+32)*4);
  }
  // Blue counts up from 128 inside a lawn or bed.
  for (let v=-34; v<12; v+=.25) for (const u of [-23,-22,-21,-20.2]) {
    const [x,z] = at(u,v), k = Math.floor((z+1024)*2)*land.info.width+Math.floor((x+1024)*2);
    assert.ok(land.data[k*4+2] < 128, `lawn at ${x}, ${z}`);
  }
});

test('the closed gate and all five gallery posts block their full height', () => {
  function barrier(from, to, bottom, top) {
    const [x, z] = at(...from), [X, Z] = at(...to);
    return FENCES.some(([a, b, c, d, y, height]) =>
      Math.hypot(a - x, b - z) < .01 && Math.hypot(c - X, d - Z) < .01 &&
      y <= bottom && y + height >= top - .001);
  }
  assert.ok(barrier([edge, -25.69], [edge, -21.61], 30.9, 34));
  for (let k = 0; k < 5; k++) {
    const u = .35 - k * 4.9;
    assert.ok(barrier([u - .08, -23.4], [u + .08, -23.4], 23.1, 34.9));
  }
});
