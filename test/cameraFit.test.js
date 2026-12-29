import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { fitCamera, parseInput, pickPoints } from '../tools/cameraFit.js';

const eye = [20, 5, -31];
function example(fitFov = false) {
  // Independent projection using the same Three.js calls as the viewer.
  const camera = new T.PerspectiveCamera(63, .75, .8, 300);
  camera.position.set(...eye);
  camera.lookAt(22, 6, -13);
  camera.rotateZ(-.07);
  camera.updateMatrixWorld();
  const points = [];
  for (const z of [-22, -16, 10]) for (const x of [175, 450, 730]) for (const y of [120, 640, 1070]) {
    const ray = new T.Raycaster();
    ray.setFromCamera({ x: x / 450 - 1, y: 1 - y / 600 }, camera);
    const world = ray.ray.at((z - eye[2]) / ray.ray.direction.z, new T.Vector3()).toArray();
    points.push({ world, photo: [x, y], check: x === 450 && y !== 640 });
  }
  return { size: [450, 600], photoSize: [900, 1200], fitFov, points,
    camera: '20.3,5.15,-30.8,21.9,6.2,-13@2.93@' + (fitFov ? 58 : 63) + '@-1' };
}

for (const fitFov of [false, true]) test('recovers a rolled portrait camera with ' + (fitFov ? 'estimated' : 'known') + ' FOV', () => {
  const result = fitCamera(parseInput(example(fitFov)));
  assert.ok(result.converged);
  assert.ok(result.fit.before.median > 10);
  assert.ok(result.check.after.max < 1e-5);
  const [pose, time, fov, roll] = result.camera.split('@');
  assert.equal(+time, 2.93);
  assert.ok(Math.abs(+fov - 63) < 1e-6);
  assert.ok(Math.abs(+roll + .07 * T.MathUtils.RAD2DEG) < 1e-6);
  assert.ok(new T.Vector3(...pose.split(',').map(Number)).distanceTo(new T.Vector3(...eye)) < 1e-6);
  const rerun = fitCamera(parseInput({ ...example(fitFov), camera: result.camera }));
  assert.ok(rerun.fit.before.max < 1e-5);
});

test('check points have no influence and a large bad fit point has limited influence', () => {
  const input = example();
  const good = fitCamera(parseInput(input));
  input.points.find(p => p.check).photo[0] += 250;
  const badCheck = fitCamera(parseInput(input));
  assert.equal(badCheck.camera, good.camera);
  assert.ok(badCheck.check.after.max > 350);
  assert.ok(badCheck.warnings.some(s => s.includes('increased')));
  input.points[0].photo[0] += 500;
  const result = fitCamera(parseInput(input));
  assert.ok(result.fit.after.max > 700);
  assert.ok(result.check.after.median < 1);
});

test('rejects invalid clicks, insufficient or degenerate matches and points behind the camera', () => {
  const input = example();
  assert.throws(() => parseInput({ ...input, points: input.points.slice(0, 3) }), /four/);
  assert.throws(() => fitCamera(parseInput({ ...input, points: Array(8).fill(input.points[0]) })), /Degenerate/);
  input.points[0].world = [20, 5, -50];
  assert.throws(() => fitCamera(parseInput(input)), /behind/);
  input.points[0].photo = [-1, 5];
  assert.throws(() => parseInput(input), /pixel/);
});

test('picks the nearest visible surface, respects clipping, preserves explicit XYZ and reports misses', () => {
  const camera = new T.PerspectiveCamera(60, 2, .8, 50);
  const scene = new T.Scene();
  for (const z of [-.4, -2, -5, -10]) {
    const mesh = new T.Mesh(new T.PlaneGeometry(10, 6), new T.MeshBasicMaterial());
    mesh.position.z = z;
    mesh.visible = z !== -2;
    scene.add(mesh);
  }
  const input = { size: [400, 200], points: [{ render: [240, 125] }, { world: [3, 4, 5] }] };
  const [hit, known] = pickPoints(scene, camera, input);
  assert.equal(hit.world[2], -5);
  const ndc = new T.Vector3(...hit.world).project(camera);
  assert.ok(Math.abs(ndc.x - .2) < 1e-9 && Math.abs(ndc.y + .25) < 1e-9);
  assert.deepEqual(known.world, [3, 4, 5]);
  assert.throws(() => pickPoints(new T.Scene(), camera, input), /no mesh/);
});

test('flags a single oblique wall even when its corners differ in depth', () => {
  const input = example();
  input.points = input.points.filter(p => p.world[2] === -16);
  const result = fitCamera(parseInput(input));
  assert.ok(result.warnings.some(s => s.includes('coplanar')));
});
