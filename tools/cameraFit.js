// Reprojection refinement from a nearby tools/photo.mjs view. Map lengths in meters.
import { Euler, Quaternion, Raycaster, Vector3, MathUtils } from 'three';

const rad = MathUtils.DEG2RAD;
const vector = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
const inFrame = (v, size) => vector(v, 2) && v.every((x, i) => x >= 0 && x <= size[i]);

export function parseInput({ camera, size, photoSize = size, points, fitFov = false, prior = {}, auto = false }) {
  const [view, time = '0', fov = '55', roll = '0', ...rest] = String(camera).split('@');
  const pose = view.split(',').map(Number);
  if (!vector(pose, 6) || view.split(',').some(x => !x.trim()) || rest.length ||
      !Number.isFinite(+time) || !Number.isFinite(+roll) || !Number.isFinite(+fov) || !(+fov > 0 && +fov < 180))
    throw Error('Expected x,y,z,tx,ty,tz@time@verticalFov@roll');
  for (const s of [size, photoSize])
    if (!vector(s, 2) || !s.every(n => Number.isInteger(n) && n > 0)) throw Error('Expected positive integer [width,height]');
  if (typeof fitFov !== 'boolean' || !Array.isArray(points)) throw Error('Expected points array and optional fitFov boolean');
  const positive = x => Number.isFinite(x) && x > 0;
  if (typeof auto !== 'boolean' || !prior || typeof prior !== 'object' || Array.isArray(prior) ||
      (prior.eyeSigma !== undefined && !(vector(prior.eyeSigma, 3) && prior.eyeSigma.every(positive))) ||
      (prior.logFocalSigma !== undefined && !positive(prior.logFocalSigma)))
    throw Error('Expected auto boolean, positive prior.eyeSigma [m,m,m] and positive prior.logFocalSigma');
  const groups = new Map();
  points = points.map(({ name, render, world, photo, check = false, weight = 1,
    group, normal, expectedMesh, distanceRange }, i) => {
    name ||= 'point ' + (i + 1);
    if (!inFrame(photo, photoSize) || (world === undefined ? !inFrame(render, size) : !vector(world, 3)) ||
        typeof check !== 'boolean' || !Number.isFinite(weight) || weight <= 0)
      throw Error(name + ': check the pixel coordinates, world point, check flag and weight');
    if (group !== undefined) {
      if (typeof group !== 'string' || !group.trim()) throw Error(name + ': invalid group');
      if (groups.has(group) && groups.get(group) !== check)
        throw Error(group + ': keep the entire group in either fit or check');
      groups.set(group, check);
    }
    if (normal !== undefined) {
      if (!vector(normal, 2) || !positive(Math.hypot(...normal))) throw Error(name + ': invalid line normal');
      const length = Math.hypot(...normal);
      normal = normal.map(n => n / length);
    }
    if (expectedMesh !== undefined && (typeof expectedMesh !== 'string' || !expectedMesh.trim()))
      throw Error(name + ': expectedMesh must name a mesh');
    if (distanceRange !== undefined && !(vector(distanceRange, 2) && distanceRange[0] >= 0 && distanceRange[1] > distanceRange[0]))
      throw Error(name + ': invalid distanceRange in meters');
    return { name, render, photo, world, check, weight, group, normal, expectedMesh, distanceRange };
  });
  if (points.filter(p => !p.check).length < (fitFov ? 6 : 4)) throw Error('Need at least four fit points, six when fitting FOV');
  return { view, pose, time: +time, fov: +fov, roll: +roll, size, photoSize, points, fitFov, prior, auto };
}

// Run once at the initial pose. Re-picking at every iteration would slide the
// landmarks along the facade as the eye moved.
export function pickPoints(scene, camera, { points, size: [w, h] }) {
  const meshes = [], ray = new Raycaster();
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  ray.layers.mask = camera.layers.mask;
  scene.traverseVisible(o => { if (o.isMesh && o.material?.visible !== false) meshes.push(o); });
  const forward = camera.getWorldDirection(new Vector3());
  function pick(u, v) {
    ray.setFromCamera({ x: 2 * u / w - 1, y: 1 - 2 * v / h }, camera);
    // Clip planes limit axial depth, whereas ray distances are radial.
    const cosine = ray.ray.direction.dot(forward);
    ray.near = camera.near / cosine;
    ray.far = camera.far / cosine;
    return ray.intersectObjects(meshes, false).find(h => (Array.isArray(h.object.material) ? h.object.material[h.face?.materialIndex] : h.object.material)?.visible !== false);
  }
  return points.map(p => {
    if (p.world) return p;
    const [u, v] = p.render;
    const hit = pick(u, v);
    if (!hit) throw Error(p.name + ': no mesh at ' + p.render + '. Supply world coordinates or choose a solid surface.');
    const mesh = hit.object;
    const mat = Array.isArray(mesh.material) ? mesh.material[hit.face.materialIndex] : mesh.material;
    const name = mesh.name || mesh.parent?.name || mesh.type;
    const range = p.distanceRange;
    if ((p.expectedMesh && p.expectedMesh !== name) || (range && (hit.distance < range[0] || hit.distance > range[1])))
      throw Error(p.name + ': first hit ' + name + ' at ' + hit.distance.toFixed(2) + ' m is outside the requested surface or distance. Inspect the click.');
    // A silhouette can hit another building even if both surfaces belong to
    // one batched mesh. Never silently replace the user's chosen ray.
    const depthEdge = [[u-1,v], [u+1,v], [u,v-1], [u,v+1]].some(([x,y]) => {
      if (x < 0 || x > w || y < 0 || y > h) return false;
      const adjacent = pick(x,y);
      return !adjacent || Math.abs(adjacent.distance - hit.distance) > Math.max(.25, .03 * hit.distance);
    });
    return { ...p, world: hit.point.toArray(), mesh: name, distance: hit.distance, depthEdge,
      verifySurface: !!(depthEdge || mat.transparent || mat.alphaTest || mat.isShaderMaterial) };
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
  return { count: errors.length, rms: Math.sqrt(errors.reduce((s, e) => s + e * e, 0) / errors.length), median: (errors[i] + errors[errors.length - i - 1]) / 2, max: errors.at(-1) };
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

const delta = 3; // pixels at width 1280
function projection({ pose, time, fov, roll, photoSize: [w, h], prior = {} }) {
  const eye = new Vector3().fromArray(pose), aim = new Vector3().fromArray(pose, 3).sub(eye);
  const horizontal = Math.hypot(aim.x, aim.z);
  if (horizontal < 1e-8) throw Error('Start from a view with a nonvertical sightline');
  const focal = h / (2 * Math.tan(fov * rad / 2));
  const initial = [...eye, Math.atan2(aim.x, -aim.z), Math.atan2(aim.y, horizontal), roll * rad, Math.log(focal)];
  const scale = 1280 / w;
  const rotation = a => new Quaternion().setFromEuler(new Euler(a[4], -a[3], a[5], 'YXZ'));
  const sigma = [...(prior.eyeSigma || [0,0,0]), 0,0,0, prior.logFocalSigma];
  function project(a, list, indices, columns) {
    if (Math.abs(a[4]) >= Math.PI / 2) return null;
    const inverse = rotation(a).invert(), origin = new Vector3().fromArray(a);
    const f = Math.exp(a[6]), residual = [];
    if (!(f > 0 && Number.isFinite(f))) return null;
    // Derivatives of Rz(-roll) Rx(-pitch) Ry(yaw) (world - eye).
    // Each angular derivative is a cross product in the camera frame.
    // Exact columns preserve rank when all observed edges are parallel.
    const axes = columns && [
      new Vector3(-1,0,0).applyQuaternion(inverse),
      new Vector3(0,-1,0).applyQuaternion(inverse),
      new Vector3(0,0,-1).applyQuaternion(inverse),
      new Vector3(0,1,0).applyQuaternion(inverse),
      new Vector3(-Math.cos(a[5]), Math.sin(a[5]), 0),
      new Vector3(0,0,-1)
    ];
    const push = (array, p, x, y) => {
      if (p.normal) {
        // Only displacement perpendicular to an observed edge is known.
        const [nx, ny] = p.normal, d = nx*x + ny*y;
        x = d*nx;
        y = d*ny;
      }
      array.push(x * scale, y * scale);
    };
    for (const p of list) {
      const v = new Vector3().fromArray(p.world).sub(origin).applyQuaternion(inverse);
      if (v.z >= -1e-6) return null;
      const x = -f * v.x / v.z, y = f * v.y / v.z;
      push(residual, p, w/2 + x - p.photo[0], h/2 + y - p.photo[1]);
      if (columns) indices.forEach((j,i) => {
        if (j === 6) return push(columns[i], p, x, y);
        const d = j < 3 ? axes[j] : axes[j].clone().cross(v);
        push(columns[i], p, (-f*d.x - x*d.z)/v.z, (f*d.y - y*d.z)/v.z);
      });
    }
    return residual;
  }
  function describe(a) {
    const position = new Vector3().fromArray(a);
    const target = new Vector3(0, 0, -aim.length()).applyQuaternion(rotation(a)).add(position);
    const degrees = 2 * Math.atan(h / (2 * Math.exp(a[6]))) / rad;
    const round = x => +x.toFixed(9);
    const camera = [[...position, ...target].map(round).join(','), time, round(degrees), round(a[5] / rad)].join('@');
    return { camera, eye: position.toArray(), shiftMeters: position.distanceTo(eye), verticalFov: degrees };
  }
  return { initial, project, scale, sigma, describe, rotation };
}

const variables = { start: [], rotation: [3,4,5], pose: [0,1,2,3,4,5], lens: [0,1,2,3,4,5,6] };
const distance = (r, i) => Math.hypot(r[2*i], r[2*i+1]);

// Each physical feature gets one vote, shared by its observations. A point
// without a group is its own feature, even when two labels happen to match.
function features(list) {
  const groups = new Map();
  for (const p of list) {
    const key = p.group ?? p;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  return [...groups.values()];
}

function optimize(model, mode, controls) {
  const { initial, sigma, project } = model, indices = variables[mode];
  if (!indices.length) return { a: initial, converged: true, iterations: 0 };
  const equations = controls.reduce((n,p) => n + (p.normal ? 1 : 2), 0);
  if (equations < indices.length || controls.length < (mode === 'lens' ? 6 : mode === 'pose' ? 4 : 2))
    throw Error('Too few independent constraints for ' + mode);
  const weights = new Map();
  for (const group of features(controls))
    for (const p of group) weights.set(p, p.weight / group.length);
  const penalty = j => sigma[j] ? (delta / sigma[j]) ** 2 : 0;
  function loss(a, r) {
    const data = controls.reduce((sum, p, i) => {
      const d = distance(r, i);
      return sum + weights.get(p) * 2 * d * d / (Math.hypot(1, d / delta) + 1);
    }, 0);
    return data + indices.reduce((s,j) => s + penalty(j) * (a[j]-initial[j]) ** 2, 0);
  }
  let a = initial, r = project(a, controls), cost = loss(a, r), damping = .001, converged = false, iterations = 0;
  while (iterations < 100) {
    iterations++;
    const columns = indices.map(() => []);
    project(a, controls, indices, columns);
    const robust = controls.map((p,i) => weights.get(p) / Math.hypot(1, distance(r,i) / delta));
    const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i] * robust[i >> 1], 0);
    const norms = columns.map(c => Math.sqrt(dot(c, c)) || 1);
    const J = columns.map((c, j) => c.map(x => x / norms[j]));
    const matrix = J.map(u => J.map(v => dot(u, v))), rhs = J.map(u => -dot(u, r));
    // A prior can stabilize a weak solve but should never conceal missing rank.
    if (!solve(matrix, rhs, 0)) throw Error('Degenerate landmark layout. Spread points across the frame and in depth or fix the FOV.');
    indices.forEach((j,i) => {
      matrix[i][i] += penalty(j) / norms[i] ** 2;
      rhs[i] -= penalty(j) * (a[j]-initial[j]) / norms[i];
    });
    const step = solve(matrix, rhs, damping);
    if (!step) {
      damping *= 10;
      if (damping > 1e10) break;
      continue;
    }
    const trial = a.slice();
    indices.forEach((j,i) => { trial[j] += step[i] / norms[i]; });
    const next = project(trial, controls), nextCost = next ? loss(trial, next) : Infinity;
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
  return { a, converged, iterations };
}

// Leave one entire feature out at a time. A long curb with many marks must
// neither validate itself nor displace independent near and distant targets.
function compare(model, controls, fitFov) {
  const groups = features(controls);
  if (groups.length < 4) throw Error('Auto selection needs at least four independent feature groups');
  const modes = ['start','rotation','pose'];
  if (fitFov) modes.push('lens');
  const candidates = [], fits = new Map();
  for (const mode of modes) {
    try {
      const fit = optimize(model, mode, controls);
      if (!fit.converged) throw Error('Did not converge on all controls');
      const pose = model.describe(fit.a);
      const folds = groups.map(group => {
        const label = group[0].group ?? group[0].name;
        const trial = optimize(model, mode, controls.filter(p => !group.includes(p)));
        const residual = model.project(trial.a, group);
        if (!trial.converged || !residual) throw Error('Unstable without ' + label);
        const meanPx = group.reduce((s,_,i) => s + distance(residual,i), 0) / group.length;
        const shiftMeters = Math.hypot(...pose.eye.map((x,j) => x - trial.a[j]));
        return { omitted: label, meanPx, shiftMeters, verticalFov: model.describe(trial.a).verticalFov };
      });
      const score = folds.reduce((s,f) => s + f.meanPx, 0) / folds.length;
      candidates.push({ mode, ...pose, score, folds });
      fits.set(mode, fit);
    } catch (error) {
      candidates.push({ mode, excluded: error.message });
    }
  }
  const valid = candidates.filter(c => Number.isFinite(c.score));
  const best = valid.reduce((a,b) => a.score <= b.score + 1e-5 ? a : b);
  // Report closely competing models. A one-standard-error rule that always
  // picked the simplest one suppressed real corrections with few far anchors.
  for (const c of valid) {
    const gap = c.score - best.score;
    const variance = c.folds.reduce((s,f,i) => s + (f.meanPx-best.folds[i].meanPx-gap)**2, 0) / (groups.length-1);
    c.pairedError = Math.sqrt(variance / groups.length);
    c.competitive = gap <= c.pairedError + 1e-5;
    c.worstShiftMeters = Math.max(...c.folds.map(f => f.shiftMeters));
  }
  return { ...fits.get(best.mode), mode: best.mode, candidates };
}

export function fitCamera(input, trialCamera) {
  const { points, photoSize, fitFov } = input;
  const auto = input.auto && trialCamera === undefined;
  const model = projection(input), controls = points.filter(p => !p.check);
  if (points.some(p => !p.world)) throw Error('Resolve render points against the starting camera first');
  const planar = nearPlane(controls);
  const before = model.project(model.initial, points);
  if (!before) throw Error('A landmark is behind the starting camera');
  const full = fitFov ? 'lens' : 'pose';
  let solution;
  if (trialCamera !== undefined) {
    // Keep the original picks. Only replace the camera used to project them.
    const trial = projection(parseInput({ ...input, camera: trialCamera }));
    solution = { a: trial.initial, mode: 'score', iterations: 0, converged: true };
  } else solution = auto ? compare(model, controls, fitFov) : optimize(model, full, controls);
  const { a, converged, iterations, mode = full, candidates } = solution;
  const after = model.project(a, points);
  if (!after) throw Error('A check point is behind the fitted camera. Inspect the matches.');
  const position = new Vector3().fromArray(a);
  const direction = new Vector3(0,0,-1).applyQuaternion(model.rotation(a));
  const result = points.map((p,i) => ({
    ...p, before: distance(before,i), after: distance(after,i),
    depthMeters: new Vector3(...p.world).sub(position).dot(direction),
    offsetPx: after.slice(2*i, 2*i+2).map(x => x / model.scale)
  }));
  function summary(check) {
    const group = result.filter(p => p.check === check);
    return { before: stats(group.map(p => p.before)), after: stats(group.map(p => p.after)) };
  }
  const fit = summary(false), check = summary(true), warnings = [];
  if (planar) warnings.push('Fit points are nearly coplanar. Add a landmark off this plane to check the pose and lens.');
  if (!converged) warnings.push('Solver stalled or reached the iteration limit. Check the starting pose and matches.');
  if (!check.after) warnings.push('No independent check points.');
  else if (check.after.max > check.before.max || check.after.median > check.before.median || check.after.rms > check.before.rms)
    warnings.push('Held-out error increased. Inspect the matches before adopting this camera.');
  if (check.after?.max > 3) warnings.push('At least one check point misses by more than 3 pixels at width 1280.');
  if (points.some(p => p.verifySurface)) warnings.push('Check ray hits near depth edges and on transparent, cutout or shader surfaces.');
  const depths = result.filter(p => !p.check).map(p => p.depthMeters);
  if (Math.max(...depths) < 1.1 * Math.min(...depths))
    warnings.push('Little depth variation. Include nearer and farther controls, especially when estimating FOV.');
  if (auto && candidates.some(c => c.mode !== mode && c.competitive))
    warnings.push('Several models have similar omitted-feature scores. Inspect the alternative eyes and lens values.');
  if (mode === 'start') warnings.push('No improvement over the starting camera on omitted features.');
  if (mode === 'rotation') warnings.push('Only aim and roll changed. Translation was not supported by omitted features.');
  if (auto && candidates.some(c => c.worstShiftMeters > .25))
    warnings.push('Omitting a single feature moves a candidate eye by over 25 cm. Check the largest fold shifts before adopting a camera.');
  if (auto && !candidates.some(c => c.mode === 'pose' && c.folds))
    warnings.push('Could not validate translation. Check the excluded candidates and add independent controls.');
  const description = model.describe(a);
  if (trialCamera !== undefined) description.camera = trialCamera;
  return { ...description, mode, candidates, size: photoSize, converged, iterations, warnings,
    errorUnits: 'pixels at width 1280, offsetPx is projected minus observed in photo pixels (normal component for edges)',
    fit, check, points: result };
}
