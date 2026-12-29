import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Box3, Plane, Ray, Triangle, Vector3 } from 'three';
import { facadeVisibility } from '../src/facadeVisibility.js';
import { drawHedgeRow, hedgeLevels, hedgeRow } from '../src/hedgeRow.js';

const city = JSON.parse(gunzipSync(readFileSync(new URL('../public/data/city.dat', import.meta.url))));
const triangles = [], walls = [];
const quad = (a, b, c, d, color, style, uv, flip) => {
  for (const t of [[a,b,c], [a,c,d]]) {
    const tri = new Triangle(...t.map(p => new Vector3(...p)));
    if (flip(tri.getNormal(new Vector3()).toArray())) [tri.a, tri.c] = [tri.c, tri.a];
    triangles.push({ tri, style });
  }
};
drawHedgeRow(quad, walls, 26.1, 2, [], [], [.5, .48, .44]);
function firstHit(origin, dir, style) {
  const ray = new Ray(origin, dir), p = new Vector3();
  let near = Infinity;
  for (const { tri: { a, b, c }, style: id } of triangles) {
    if (id === style && ray.intersectTriangle(a, b, c, true, p)) near = Math.min(near, origin.distanceTo(p));
  }
  return near;
}

test('the Hedge row has six distinct ridges and a matching surface grid', () => {
  assert.deepEqual(city.parts.filter(hedgeRow), [city.parts[823]]);
  const surf = new Float32Array(1024 * 1024);
  hedgeLevels({ city, surf });
  const levels = new Set(), faces = new Set();
  for (const { tri, style } of triangles) {
    assert.ok(tri.getArea() > .001);
    const key = [tri.a, tri.b, tri.c].map(p => p.toArray().join()).sort().join('/');
    assert.ok(!faces.has(key));
    faces.add(key);
    if (style === 21) levels.add(Math.max(tri.a.y, tri.b.y, tri.c.y));
  }
  assert.deepEqual([...levels], [37.05, 37.65, 38.27, 38.85, 39.46, 40.3]);
  let count = 0;
  for (let x = -921; x <= -895; x += 2) for (let z = -101; z <= -57; z += 2) {
    const y = surf[(z + 1023) / 2 * 1024 + (x + 1023) / 2];
    const hit = firstHit(new Vector3(x, 60, z), new Vector3(0, -1, 0), 21);
    if (!y) assert.equal(hit, Infinity);
    else {
      assert.ok(Math.abs(60 - hit - y) < .00001);
      count++;
    }
  }
  assert.ok(count > 80);
});

test('each Hedge occluder faces out and ends below its own eaves', () => {
  assert.equal(walls.length, 14);
  const visibility = facadeVisibility();
  visibility.add(walls);
  for (const [x, z, u, v, lo, hi] of walls) {
    const outward = new Vector3(v - z, 0, x - u).normalize();
    const dir = outward.clone().negate();
    for (const t of [.01, .5, .99]) for (const y of [lo, hi]) {
      const eye = new Vector3(x + (u-x)*t, y, z + (v-z)*t).addScaledVector(outward, 5);
      assert.ok(Math.abs(firstHit(eye, dir, 2) - 5) < .00001);
    }
    const eye = new Vector3((x + u) / 2, hi, (z + v) / 2).addScaledVector(outward, 5);
    visibility.update(eye, new Plane(dir, -eye.dot(dir) - .1));
    const point = eye.clone().addScaledVector(dir, 6);
    point.y -= .5;
    assert.ok(visibility.hides(new Box3(point, point)));
    point.y = 44;
    assert.ok(!visibility.hides(new Box3(point, point)));
  }
});
