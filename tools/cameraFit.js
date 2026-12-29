// Reprojection refinement from a nearby tools/photo.mjs view. Map lengths in meters.
import { Euler, Quaternion, Raycaster, Vector3, MathUtils } from 'three';

const rad = MathUtils.DEG2RAD;
const vector = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
const inFrame = (v, size) => vector(v, 2) && v.every((x, i) => x >= 0 && x <= size[i]);

export function parseInput({ camera, size, photoSize = size, points, fitFov = false }) {
  const [view, time = '0', fov = '55', roll = '0', ...rest] = String(camera).split('@');
  const pose = view.split(',').map(Number);
  if (!vector(pose, 6) || view.split(',').some(x => !x.trim()) || rest.length ||
      !Number.isFinite(+time) || !Number.isFinite(+roll) || !(+fov > 0 && +fov < 180))
    throw Error('Expected x,y,z,tx,ty,tz@time@verticalFov@roll');
  for (const s of [size, photoSize])
    if (!vector(s, 2) || !s.every(n => Number.isInteger(n) && n > 0)) throw Error('Expected positive integer [width,height]');
  if (typeof fitFov !== 'boolean' || !Array.isArray(points)) throw Error('Expected points array and optional fitFov boolean');
  points = points.map(({ name, render, world, photo, check = false, weight = 1 }, i) => {
    name ||= 'point ' + (i + 1);
    if (!inFrame(photo, photoSize) || (world === undefined ? !inFrame(render, size) : !vector(world, 3)) ||
        typeof check !== 'boolean' || !Number.isFinite(weight) || weight <= 0)
      throw Error(name + ': check the pixel coordinates, world point, check flag and weight');
    return { name, render, photo, world, check, weight };
  });
  if (points.filter(p => !p.check).length < (fitFov ? 6 : 4)) throw Error('Need at least four fit points, six when fitting FOV');
  return { view, pose, time: +time, fov: +fov, roll: +roll, size, photoSize, points, fitFov };
}

// Run once at the initial pose. Re-picking at every iteration would slide the
// landmarks along the facade as the eye moved.
export function pickPoints(scene, camera, { points, size: [w, h] }) {
  const meshes = [], ray = new Raycaster();
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  ray.layers.mask = camera.layers.mask;
  scene.traverseVisible(o => { if (o.isMesh && o.material?.visible !== false) meshes.push(o); });
  return points.map(p => {
    if (p.world) return p;
    const [u, v] = p.render;
    ray.setFromCamera({ x: 2 * u / w - 1, y: 1 - 2 * v / h }, camera);
    // The clip planes limit axial depth, whereas ray distances are radial.
    const cosine = ray.ray.direction.dot(camera.getWorldDirection(new Vector3()));
    ray.near = camera.near / cosine;
    ray.far = camera.far / cosine;
    const hit = ray.intersectObjects(meshes, false).find(h => h.object.material[h.face?.materialIndex]?.visible !== false);
    if (!hit) throw Error(p.name + ': no mesh at ' + p.render + '. Supply world coordinates or choose a solid surface.');
    const mesh = hit.object;
    const mat = Array.isArray(mesh.material) ? mesh.material[hit.face.materialIndex] : mesh.material;
    return { ...p, world: hit.point.toArray(), mesh: mesh.name || mesh.parent?.name || mesh.type,
      distance: hit.distance, verifySurface: !!(mat.transparent || mat.alphaTest || mat.isShaderMaterial) };
  });
}

// Partial pivoting on a small column-scaled normal matrix, with optional damping.
function solve(matrix, rhs, damping) {
  const rows = matrix.map((row, i) => {
    const a = [...row, rhs[i]];
    a[i] += damping;
    return a;
  });
  const n = rows.length;
  for (let i = 0; i < n; ++i) {
    let best = i;
    for (let j = i + 1; j < n; ++j) if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
    [rows[i], rows[best]] = [rows[best], rows[i]];
    const pivot = rows[i][i];
    if (Math.abs(pivot) < 1e-10) return null;
    for (let k = i; k <= n; ++k) rows[i][k] /= pivot;
    for (let j = 0; j < n; ++j) if (j !== i) {
      const m = rows[j][i];
      for (let k = i; k <= n; ++k) rows[j][k] -= m * rows[i][k];
    }
  }
  return rows.map(row => row[n]);
}

function stats(errors) {
  if (!errors.length) return null;
  errors.sort((a, b) => a - b);
  const i = Math.floor(errors.length / 2);
  return { count: errors.length, median: (errors[i] + errors[errors.length - i - 1]) / 2, max: errors.at(-1) };
}

// Find a broad triangle of controls. The rest should extend away from its
// plane, even if the wall itself is oblique enough to span many depths.
function nearPlane(points) {
  const origin = new Vector3(...points[0].world);
  const offsets = points.map(p => new Vector3(...p.world).sub(origin));
  const longest = vectors => vectors.reduce((a, b) => a.lengthSq() > b.lengthSq() ? a : b);
  const edge = longest(offsets), span = edge.length();
  const normal = longest(offsets.map(v => v.clone().cross(edge)));
  if (normal.length() <= 1e-7 * span * span) throw Error('Degenerate landmark layout. Choose noncollinear fit points.');
  normal.normalize();
  return offsets.every(v => Math.abs(v.dot(normal)) < .01 * span);
}

export function fitCamera({ pose, time, fov, roll, photoSize: [w, h], points, fitFov }) {
  const eye = new Vector3().fromArray(pose), aim = new Vector3().fromArray(pose, 3).sub(eye);
  const horizontal = Math.hypot(aim.x, aim.z);
  if (horizontal < 1e-8) throw Error('Start from a view with a nonvertical sightline');
  const initial = [...eye, Math.atan2(aim.x, -aim.z), Math.atan2(aim.y, horizontal), roll * rad];
  const focal = h / (2 * Math.tan(fov * rad / 2));
  if (fitFov) initial.push(Math.log(focal));
  const scale = 1280 / w, delta = 3;
  const controls = points.filter(p => !p.check);
  if (points.some(p => !p.world)) throw Error('Resolve render points against the starting camera first');
  const planar = nearPlane(controls);
  const rotation = a => new Quaternion().setFromEuler(new Euler(a[4], -a[3], a[5], 'YXZ'));
  function project(a, list) {
    if (Math.abs(a[4]) >= Math.PI / 2) return null;
    const inverse = rotation(a).invert(), origin = new Vector3().fromArray(a);
    const f = fitFov ? Math.exp(a[6]) : focal, residual = [];
    for (const p of list) {
      const v = new Vector3().fromArray(p.world).sub(origin).applyQuaternion(inverse);
      if (v.z >= -1e-6) return null;
      residual.push((w / 2 - f * v.x / v.z - p.photo[0]) * scale,
        (h / 2 + f * v.y / v.z - p.photo[1]) * scale);
    }
    return residual;
  }
  const loss = r => controls.reduce((sum, p, i) => {
    const d = Math.hypot(r[2 * i], r[2 * i + 1]);
    return sum + p.weight * 2 * d * d / (Math.hypot(1, d / delta) + 1);
  }, 0);
  const before = project(initial, points);
  if (!before) throw Error('A landmark is behind the starting camera');
  let a = initial, r = project(a, controls), cost = loss(r), damping = .001, converged = false, iterations = 0;
  // Levenberg-Marquardt with a soft-L1 weight for each pair of pixel residuals.
  while (iterations < 100) {
    iterations++;
    const columns = a.map((value, j) => {
      const step = j < 3 ? 1e-5 : 1e-6, trial = a.slice();
      trial[j] = value + step;
      const shifted = project(trial, controls);
      if (!shifted) throw Error('Unstable projection. Check the starting view and depths.');
      return shifted.map((v, i) => (v - r[i]) / step);
    });
    const weights = controls.flatMap((p, i) => {
      const weight = p.weight / Math.hypot(1, r[2 * i] / delta, r[2 * i + 1] / delta);
      return [weight, weight];
    });
    const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i] * weights[i], 0);
    const norms = columns.map(c => Math.sqrt(dot(c, c)));
    const J = columns.map((c, j) => c.map(x => x / (norms[j] || 1)));
    const matrix = J.map(u => J.map(v => dot(u, v))), rhs = J.map(u => -dot(u, r));
    if (!solve(matrix, rhs, 0)) throw Error('Degenerate landmark layout. Spread points across the frame and in depth or fix the FOV.');
    const step = solve(matrix, rhs, damping);
    const trial = a.map((v, j) => v + step[j] / norms[j]);
    const next = project(trial, controls), nextCost = next ? loss(next) : Infinity;
    if (nextCost < cost) {
      converged = cost - nextCost < 1e-10 * (1 + cost);
      a = trial; r = next; cost = nextCost;
      damping = Math.max(1e-10, damping / 3);
    } else {
      converged = Math.max(...rhs.map(Math.abs)) < 1e-6;
      damping *= 10;
    }
    if (converged || damping > 1e10) break;
  }
  const after = project(a, points);
  if (!after) throw Error('A check point is behind the fitted camera. Inspect the matches.');
  const result = points.map((p, i) => {
    const residual = arr => arr.slice(2 * i, 2 * i + 2);
    return { ...p, before: Math.hypot(...residual(before)), after: Math.hypot(...residual(after)),
      offsetPx: residual(after).map(x => x / scale) };
  });
  function summary(check) {
    const group = result.filter(p => p.check === check);
    return { before: stats(group.map(p => p.before)), after: stats(group.map(p => p.after)) };
  }
  const fit = summary(false), check = summary(true), warnings = [];
  if (planar) warnings.push('Fit points are nearly coplanar. Add a landmark off this plane to check the pose and lens.');
  if (!converged) warnings.push('Solver stalled or reached the iteration limit. Check the starting pose and matches.');
  if (!check.after) warnings.push('No independent check points.');
  else if (check.after.max > check.before.max || check.after.median > check.before.median)
    warnings.push('Held-out error increased. Inspect the matches before adopting this camera.');
  if (check.after?.max > 3) warnings.push('At least one check point misses by more than 3 pixels at width 1280.');
  if (points.some(p => p.verifySurface)) warnings.push('Check ray hits on transparent, cutout or shader surfaces.');
  const position = new Vector3().fromArray(a);
  const target = new Vector3(0, 0, -aim.length()).applyQuaternion(rotation(a)).add(position);
  const direction = target.clone().sub(position).normalize();
  const depths = controls.map(p => new Vector3(...p.world).sub(position).dot(direction));
  if (Math.max(...depths) < 1.1 * Math.min(...depths))
    warnings.push('Little depth variation. Include nearer and farther controls, especially when estimating FOV.');
  const degrees = fitFov ? 2 * Math.atan(h / (2 * Math.exp(a[6]))) / rad : fov;
  const round = x => +x.toFixed(9);
  const camera = [[...position, ...target].map(round).join(','), time, round(degrees), round(a[5] / rad)].join('@');
  return { camera, size: [w, h], converged, iterations, warnings,
    errorUnits: 'pixels at width 1280, offsetPx is projected minus observed in photo pixels', fit, check, points: result };
}
