// A solid wall and the four planes from its edges to the eye bound a
// volume hidden from view. Use only opaque spans measured in the mesh's
// own coordinates. In particular, don't bridge the gap over a street.
import * as T from 'three';
import { facadeVisibility } from './facadeVisibility.js';

function wall([x, z, u, v, lo, hi], mesh, combined) {
  const matrix = mesh.matrixWorld;
  const point = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(matrix);
  const p = [point(x, lo, z), point(x, hi, z), point(u, hi, v), point(u, lo, v)];
  // A nonfinite plane makes every corner comparison false, so one
  // malformed span can hide the pavement and every sign in town.
  if (!p.every(q => Number.isFinite(q.lengthSq())) || hi <= lo || (x === u && z === v)) {
    throw new RangeError('Invalid solid wall coordinates');
  }
  // A bend can hide a building even when neither panel covers it alone.
  // Project both sides of upright, double-sided panels. Tilted walls
  // still need their own planes.
  const [start, top, , end] = p;
  const { material, userData } = mesh;
  const upright = start.x === top.x && start.z === top.z && start.y === end.y && start.y < top.y;
  const opaque = material.side === T.DoubleSide && !material.transparent &&
    !material.alphaTest && !material.alphaHash && !material.transmission;
  if (upright && (userData.combineWalls || opaque)) {
    combined.add([[start.x, start.z, end.x, end.z, start.y, top.y]], mesh);
    // Short stair panels only need the combined test. Keep the individual
    // planes for long walls that can cross the camera's near plane.
    if (userData.combineWalls) return;
  }
  const middle = p[0].clone().lerp(p[2], .5);
  const depth = new T.Plane().setFromCoplanarPoints(p[0], p[1], p[2]);
  const planes = [...p.map(() => new T.Plane()), depth];
  const clipped = p.map(q => q.clone()), centre = new T.Vector3();
  return (eye, near, active) => {
    if (eye.distanceToSquared(middle) > 120 ** 2 || Math.abs(depth.distanceToPoint(eye)) < 2) return;
    if (!mesh.visible || !mesh.layers.isEnabled(0) || !material.visible) return;
    // A near-clipped facade can expose objects behind it. Keep only
    // the full-height span at least 20 cm in front of the near plane.
    const a = Math.min(near.distanceToPoint(p[0]), near.distanceToPoint(p[1]));
    const b = Math.min(near.distanceToPoint(p[2]), near.distanceToPoint(p[3]));
    if (Math.max(a, b) <= .2) return;
    const left = a < .2 ? (.2 - a) / (b - a) : 0;
    const right = b < .2 ? (.2 - b) / (a - b) : 0;
    if (left + right > .99) return;
    clipped[0].lerpVectors(p[0], p[3], left);
    clipped[1].lerpVectors(p[1], p[2], left);
    clipped[2].lerpVectors(p[2], p[1], right);
    clipped[3].lerpVectors(p[3], p[0], right);
    centre.lerpVectors(clipped[0], clipped[2], .5);
    if (depth.distanceToPoint(eye) > 0) depth.negate();
    for (let i = 0; i < 4; i++) {
      const side = planes[i].setFromCoplanarPoints(eye, clipped[i], clipped[(i + 1) % 4]);
      if (side.distanceToPoint(centre) < 0) side.negate();
    }
    active.push(planes);
  };
}

function behind({ min, max }, planes) {
  // Only the nearest corner of the box to each plane needs testing.
  for (const { normal: n, constant } of planes) {
    if (constant + n.x * (n.x < 0 ? max.x : min.x) +
        n.y * (n.y < 0 ? max.y : min.y) + n.z * (n.z < 0 ? max.z : min.z) <= 0) return false;
  }
  return true;
}

// Extend the camera frustum toward the sun. A caster outside this
// volume can't shadow a visible point. Keep the planes facing the
// light and span each silhouette edge with a plane parallel to the rays.
function shadowVolume() {
  const direction = new T.Vector3(), dot = new Float64Array(6);
  const edges = Array.from({ length: 12 }, () => new T.Plane()), limits = [];
  function update({ planes }, sun) {
    direction.subVectors(sun.position, sun.target.position).normalize();
    limits.length = 0;
    let count = 0;
    for (let i = 0; i < 6; i++) {
      const a = planes[i];
      dot[i] = a.normal.dot(direction);
      if (dot[i] >= 0) limits.push(a);
      // Three stores opposite planes in pairs. Only adjoining planes
      // of opposite sign have an edge on the silhouette.
      for (let j = 0; j < (i & ~1); j++) {
        if (dot[i] * dot[j] >= 0) continue;
        const b = planes[j], edge = edges[count++];
        const u = Math.abs(dot[j]), v = Math.abs(dot[i]);
        edge.normal.copy(a.normal).multiplyScalar(u).addScaledVector(b.normal, v);
        edge.constant = u * a.constant + v * b.constant;
        limits.push(edge.normalize());
      }
    }
  }
  const corner = new T.Vector3();
  function intersects({ min, max }) {
    for (const plane of limits) {
      const n = plane.normal;
      corner.set(n.x > 0 ? max.x : min.x, n.y > 0 ? max.y : min.y, n.z > 0 ? max.z : min.z);
      // Allow for the normal bias and the filter's texel footprint.
      if (plane.distanceToPoint(corner) < -2) return false;
    }
    return true;
  }
  return { update, intersects };
}

export function hideBehindWalls(scene, sun, city, landmarks) {
  const casters = shadowVolume(), facades = facadeVisibility(), identity = new T.Matrix4();
  const combined = facadeVisibility(120);
  const walls = [], objects = [], active = [], hidden = [];
  for (const root of [city, landmarks]) {
    root.updateMatrixWorld(true);
    root.traverse(m => {
      if (!m.isMesh || !m.layers.isEnabled(0) || !m.frustumCulled) return;
      // Generated city tiles store their facade spans in world coordinates.
      if (m.userData.facadeWalls && m.matrixWorld.equals(identity)) facades.add(m.userData.facadeWalls);
      for (const row of m.userData.solidWalls || []) {
        const update = wall(row, m, combined);
        if (update) walls.push(update);
      }
      // Only the city and stationary landmarks. The boats, moving cars,
      // and empty instances populated just for the shadow pass stay out.
      if (m.isInstancedMesh && (!m.count || root === landmarks)) return;
      const g = m.geometry;
      trimDraws(m);
      if (m.isInstancedMesh && !m.boundingBox) m.computeBoundingBox();
      if (!g.boundingBox) g.computeBoundingBox();
      const box = (m.boundingBox || g.boundingBox).clone().applyMatrix4(m.matrixWorld);
      // Include tree crown variation and wind displacement in the shader.
      box.expandByScalar(g.attributes.aLeaf ? 9 : 1);
      if (!box.isEmpty()) objects.push({ m, box });
    });
  }

  const eye = new T.Vector3(), near = new T.Plane(), projection = new T.Matrix4(), view = new T.Frustum();
  function occluded(box) {
    if (facades.hides(box) || active.some(planes => behind(box, planes))) return true;
    // Keep meshes that cross the frame edge. In multisampled views,
    // skipping them can change a few pixels along the edge.
    return combined.hides(box) && !view.planes.some(plane => box.intersectsPlane(plane));
  }
  scene.onBeforeRender = (renderer, scene, camera) => {
    camera.getWorldDirection(near.normal);
    eye.setFromMatrixPosition(camera.matrixWorld); // Cube faces inherit their position.
    near.setFromNormalAndCoplanarPoint(near.normal, eye);
    near.constant -= camera.near;
    facades.update(eye, near);
    combined.update(eye, near);
    active.length = 0;
    for (const update of walls) update(eye, near, active);
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    casters.update(view, sun);
    sun.shadow.updateMatrices(sun);
    const shadows = sun.shadow.getFrustum();
    for (const { m, box } of objects) {
      if (!m.visible || !m.layers.isEnabled(0)) continue;
      if (view.intersectsBox(box) && !occluded(box)) continue;
      if (m.castShadow && shadows.intersectsBox(box) && casters.intersects(box)) continue;
      m.layers.disable(0);
      hidden.push(m);
    }
  };
  // Restore the camera layer after the draw. Keep sign back-face decisions,
  // the exporter's scene traversal and all shadow-only instances independent.
  scene.onAfterRender = () => {
    for (const m of hidden) m.layers.enable(0);
    hidden.length = 0;
  };
}

// Trim contiguous runs at either end of a large static mesh. Keep one draw,
// the original triangle order, and a separate frustum for each shadow pass.
export function trimDraws(mesh, stride = 384 * 3) {
  const g = mesh.geometry, index = g.index, p = g.attributes.position;
  const base = T.Object3D.prototype;
  if (mesh.onBeforeRender !== base.onBeforeRender || mesh.onAfterRender !== base.onAfterRender) return;
  if (!index || index.count < stride * 8 || mesh.isInstancedMesh || mesh.isSkinnedMesh ||
      g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity ||
      !mesh.material.isMeshStandardMaterial || mesh.material.transparent ||
      !(g.attributes.aM || g.attributes.aW || g.attributes.aD)) return;
  const boxes = [], point = new T.Vector3();
  for (let i = 0; i < index.count; i += stride) {
    const box = new T.Box3(), end = Math.min(index.count, i + stride);
    for (let j = i; j < end; j++) box.expandByPoint(point.fromBufferAttribute(p, index.getX(j)));
    boxes.push(box.expandByScalar(1));
  }
  const frustum = new T.Frustum(), projection = new T.Matrix4();
  function limit(camera) {
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld);
    frustum.setFromProjectionMatrix(projection);
    let first = 0, last = boxes.length - 1;
    while (first <= last && !frustum.intersectsBox(boxes[first])) first++;
    while (last > first && !frustum.intersectsBox(boxes[last])) last--;
    const start = first * stride, end = Math.min(index.count, (last + 1) * stride);
    g.setDrawRange(start, Math.max(0, end - start));
  }
  const restore = () => g.setDrawRange(0, Infinity);
  mesh.onBeforeRender = (renderer, scene, camera) => limit(camera);
  mesh.onAfterRender = restore;
  // Building tiles have a custom shadow range that omits facade details.
  if (mesh.onBeforeShadow === base.onBeforeShadow && mesh.onAfterShadow === base.onAfterShadow) {
    mesh.onBeforeShadow = (renderer, object, camera, shadowCamera) => limit(shadowCamera);
    mesh.onAfterShadow = restore;
  }
}
