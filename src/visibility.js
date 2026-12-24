// A solid wall and the four planes from its edges to the eye bound a
// volume hidden from view. Use only opaque spans measured in the mesh's
// own coordinates. In particular, don't bridge the gap over a street.
import * as T from 'three';

function wall([x, z, u, v, lo, hi], matrix) {
  const point = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(matrix);
  const p = [point(x, lo, z), point(x, hi, z), point(u, hi, v), point(u, lo, v)];
  const middle = p[0].clone().lerp(p[2], .5);
  const depth = new T.Plane().setFromCoplanarPoints(p[0], p[1], p[2]);
  const planes = [...p.map(() => new T.Plane()), depth];
  return (eye, near, active) => {
    // Skip edge-on, distant and near-clipped walls. A clipped face can
    // reveal a sliver of the object even if all eight corners are behind it.
    if (eye.distanceToSquared(middle) > 120 ** 2 || Math.abs(depth.distanceToPoint(eye)) < 2 ||
        p.some(q => near.distanceToPoint(q) < .2)) return;
    if (depth.distanceToPoint(eye) > 0) depth.negate();
    for (let i = 0; i < 4; i++) {
      const side = planes[i].setFromCoplanarPoints(eye, p[i], p[(i + 1) % 4]);
      if (side.distanceToPoint(middle) < 0) side.negate();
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

export function hideBehindWalls(scene, sun, city, landmarks) {
  const walls = [], objects = [], active = [], hidden = [];
  for (const root of [city, landmarks]) {
    root.updateMatrixWorld(true);
    root.traverse(m => {
      if (!m.isMesh || !m.layers.isEnabled(0) || !m.frustumCulled) return;
      for (const row of m.userData.solidWalls || []) walls.push(wall(row, m.matrixWorld));
      // Only the city and stationary landmarks. The boats, moving cars,
      // and empty instances populated just for the shadow pass stay out.
      if (m.isInstancedMesh && (!m.count || root === landmarks)) return;
      const g = m.geometry;
      if (m.isInstancedMesh && !m.boundingBox) m.computeBoundingBox();
      if (!g.boundingBox) g.computeBoundingBox();
      const box = (m.boundingBox || g.boundingBox).clone().applyMatrix4(m.matrixWorld);
      // Include tree crown variation and wind displacement in the shader.
      box.expandByScalar(g.attributes.aLeaf ? 9 : 1);
      if (!box.isEmpty()) objects.push({ m, box });
    });
  }

  const near = new T.Plane(), projection = new T.Matrix4(), view = new T.Frustum();
  scene.onBeforeRender = (renderer, scene, camera) => {
    near.setFromNormalAndCoplanarPoint(camera.getWorldDirection(near.normal), camera.position);
    near.constant -= camera.near;
    active.length = 0;
    for (const update of walls) update(camera.position, near, active);
    if (!active.length) return;
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    sun.shadow.updateMatrices(sun);
    const shadows = sun.shadow.getFrustum();
    for (const { m, box } of objects) {
      if (!m.visible || !m.layers.isEnabled(0) || m.castShadow && shadows.intersectsBox(box)) continue;
      if (view.intersectsBox(box) && !active.some(planes => behind(box, planes))) continue;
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
