import test from 'node:test';
import { readFileSync } from 'node:fs';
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

test('auto recovers a translation and lens without consulting the checks', () => {
  const input = { ...example(true), auto: true };
  const result = fitCamera(parseInput(input));
  assert.equal(result.mode, 'lens');
  assert.ok(result.check.after.rms < 1e-5);
  assert.ok(result.eye.every((x,j) => Math.abs(x-eye[j]) < 1e-6));
  for (const p of input.points.filter(p => p.check)) p.photo = [30,30];
  const rerun = fitCamera(parseInput(input));
  assert.equal(result.camera, rerun.camera);
  assert.deepEqual(result.candidates, rerun.candidates);
  assert.ok(rerun.check.after.max > 100);
});

test('auto keeps a correct eye when only aim is wrong and keeps a correct initial view', () => {
  const input = { ...example(true), auto: true, camera: '20,5,-31,21.5,6.4,-13@2.93@63@1' };
  const fit = fitCamera(parseInput(input));
  assert.equal(fit.mode,'rotation');
  assert.equal(fit.shiftMeters,0);
  assert.ok(fit.fit.after.max < 1e-5);
  const next = fitCamera(parseInput({ ...input, camera: fit.camera }));
  assert.equal(next.mode,'start');
  assert.equal(next.shiftMeters,0);
});

test('edge constraints ignore motion along the observed line, including in validation', () => {
  const input = example();
  for (const [i,p] of input.points.entries()) {
    p.normal = i%2 ? [3,4] : [2,-1];
    const [x,y] = p.normal;
    p.photo[0] += y*20;
    p.photo[1] -= x*20;
  }
  const fit = fitCamera(parseInput(input));
  assert.ok(fit.eye.every((x,j) => Math.abs(x-eye[j]) < 1e-6));
  assert.ok(fit.check.after.max < 1e-5);
  for (const p of input.points) p.normal = [0,1];
  assert.throws(() => fitCamera(parseInput(input)), /Degenerate/);
});

test('repeated marks on one feature share its influence and leave together', () => {
  const input = { ...example(), auto: true };
  const noisy = input.points[0];
  noisy.group = 'north curb';
  noisy.photo[0] += 21;
  const first = fitCamera(parseInput(input));
  for (let i = 0; i < 16; ++i) input.points.push({ ...noisy });
  const repeated = fitCamera(parseInput(input));
  assert.equal(first.mode, repeated.mode);
  assert.ok(Math.abs(first.shiftMeters - repeated.shiftMeters) < 1e-6);
  for (const c of repeated.candidates) {
    const other = first.candidates.find(f => f.mode === c.mode);
    assert.ok(Math.abs(c.score - other.score) < 1e-5);
    assert.equal(c.folds.filter(f => f.omitted === noisy.group).length, 1);
  }
  input.points.at(-1).check = true;
  assert.throws(() => parseInput(input), /entire group/);
});

test('physical priors constrain the fitted parameters without appearing as extra points', () => {
  const input = example(true);
  input.prior = { eyeSigma: [.0001,.0001,.0001], logFocalSigma: .00001 };
  const fit = fitCamera(parseInput(input));
  assert.ok(fit.shiftMeters < .001);
  assert.ok(Math.abs(fit.verticalFov - 58) < .001);
  assert.equal(fit.fit.after.count + fit.check.after.count, input.points.length);
  assert.throws(() => parseInput({ ...input, prior: { eyeSigma: [.2,0,.1] } }), /Sigma/);
  input.points[0].normal = [0,0];
  assert.throws(() => parseInput(input), /normal/);
});

test('a click just outside a silhouette flags a depth discontinuity and rejects a wrong first hit', () => {
  const camera = new T.PerspectiveCamera(90, 1, .1, 100);
  const scene = new T.Scene();
  for (const z of [-3,-30]) {
    const m = new T.Mesh(new T.PlaneGeometry(10,10), new T.MeshBasicMaterial());
    m.position.set(z === -3 ? -5 : 0,0,z);
    m.name = z === -3 ? 'gable' : 'warehouse';
    scene.add(m);
  }
  const pick = p => pickPoints(scene,camera,{ size: [200,200], points: [{ render: [100.5,100], name:'tip', ...p }] })[0];
  const edge = pick({});
  assert.equal(edge.mesh,'warehouse');
  assert.equal(edge.depthEdge,true);
  assert.equal(edge.verifySurface,true);
  assert.equal(pick({render:[98,100],expectedMesh:'gable',distanceRange:[2,5]}).depthEdge,false);
  assert.throws(() => pick({ expectedMesh:'gable' }), /warehouse/);
  assert.throws(() => pick({ distanceRange:[2,5] }), /30.00 m/);
});

test('pickPoints handles both single-material and multi-material visibility cleanly', () => {
  const camera = new T.PerspectiveCamera(60, 1, .1, 100);
  const scene = new T.Scene();
  const frontGeo = new T.PlaneGeometry(4, 4);
  frontGeo.clearGroups();
  frontGeo.addGroup(0, 6, 0);
  const hiddenMulti = new T.Mesh(frontGeo, [new T.MeshBasicMaterial({ visible: false })]);
  hiddenMulti.position.z = -3;
  hiddenMulti.name = 'hidden_multi';
  const hiddenSingle = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ visible: false }));
  hiddenSingle.position.z = -4;
  hiddenSingle.name = 'hidden_single';
  const visibleSingle = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ visible: true }));
  visibleSingle.position.z = -6;
  visibleSingle.name = 'visible_single';
  scene.add(hiddenMulti, hiddenSingle, visibleSingle);

  const [hit] = pickPoints(scene, camera, { size: [100, 100], points: [{ render: [50, 50], name: 'center' }] });
  assert.equal(hit.mesh, 'visible_single');
  assert.equal(hit.world[2], -6);
});

test('scoring an external camera preserves the original observations and never refits', () => {
  const input = parseInput({ ...example(true), auto: true });
  const fitted = fitCamera(input);
  const trial = fitCamera(input, fitted.camera);
  assert.equal(trial.iterations,0);
  assert.equal(trial.mode,'score');
  assert.deepEqual(trial.check.before, fitted.check.before);
  assert.ok(trial.check.after.max < 1e-5);
  const original = fitCamera(input,example(true).camera);
  assert.deepEqual(original.check.before,original.check.after);
  const other = '20,5,-31,22,6,-13@2.5@63@-4';
  assert.equal(fitCamera(input, other).camera, other);
});

test('the Old City controls flag the unstable free lens at the pub', () => {
  for (const id of [8351,8376,8377,8378,8379,8405,8419]) {
    const fixture = new URL('../checks/camera-registration/' + id + '.json', import.meta.url);
    const raw = JSON.parse(readFileSync(fixture, 'utf8'));
    const input = parseInput(raw), selected = fitCamera(input);
    assert.ok(selected.converged && selected.check.after.count >= 3);
    const previous = fitCamera(input, raw.previousCamera);
    assert.ok(Number.isFinite(previous.check.after.rms));
    if (id === 8378) {
      const free = fitCamera({ ...input, auto: false });
      assert.ok(free.shiftMeters > 3);
      assert.equal(selected.shiftMeters, 0);
      assert.ok(selected.check.after.rms < free.check.after.rms / 2);
    }
  }
});
