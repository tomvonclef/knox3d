import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import * as T from 'three';
import { Cars } from '../src/cars.js';
import { Geo } from '../src/common.js';
import { Tiles } from '../src/street.js';

test('Cars.crush reaches cars across multiple 16 m grid cells when radius exceeds 16 m', () => {
  const cars = Object.create(Cars.prototype);
  const farCar = { x: 25, y: 10, z: 0, a: 0, px: 0, rz: 0, s: 1, k: 0, dead: false, si: -1, slot: -1 };
  const outsideCar = { x: 40, y: 10, z: 0, a: 0, px: 0, rz: 0, s: 1, k: 0, dead: false, si: -1, slot: -1 };
  cars.grid = new Map([
    [`${farCar.x >> 4},${farCar.z >> 4}`, [farCar]],
    [`${outsideCar.x >> 4},${outsideCar.z >> 4}`, [outsideCar]],
  ]);
  cars.far = () => {};

  const hits = [];
  cars.crush(0, 0, 30, c => hits.push(c), 10);
  assert.deepEqual(hits, [farCar]);
  assert.equal(farCar.dead, true);
  assert.equal(outsideCar.dead, false);
});

test('Geo.bar skips zero-length segments without emitting degenerate geometry', () => {
  const g = new Geo().bar([1, 2, 3], [1, 2, 3], 0.2);
  assert.equal(g.p.length, 0);
  assert.equal(g.n.length, 0);

  g.bar([0, 0, 0], [0, 2, 0], 0.2);
  assert.ok(g.p.length > 0);
  assert.ok(g.n.every(Number.isFinite));
});

test('Tiles.build computes tile centers from this.ts rather than hardcoded 256', () => {
  const protos = { cube: () => new Geo().box(0, 0, 0, 1, 1, 1) };
  const tiles = new Tiles(protos, 512, {});
  tiles.put('cube', 600, 0, -100);
  const scene = new T.Scene();
  const list = [];
  tiles.build(new T.MeshBasicMaterial(), scene, list, false);

  assert.equal(list.length, 1);
  // Tile (1, -1) at 512 m has center (768, -256), not (384, -128).
  assert.equal(list[0].x, 768);
  assert.equal(list[0].z, -256);
});

test('CLI tools reject missing required arguments with a non-zero exit code', () => {
  for (const script of ['tools/photo.mjs', 'tools/check.mjs']) {
    assert.throws(
      () => execFileSync(process.execPath, [script], { stdio: 'pipe' }),
      err => err.status === 1 && /Usage:/.test(err.stderr.toString()),
    );
  }
});
