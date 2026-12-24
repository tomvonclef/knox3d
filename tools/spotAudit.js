// Browser-side checks for a single inspection. Distances are in city metres.
import { Box3, Matrix4, Vector3 } from 'three';
import { groupParts, within } from './parts.js';

// Match the two triangles in each four-metre terrain cell, including the
// diagonal. Bilinear groundAt can smooth over a sharp cut in a hillside.
export function terrainHeight(ground, x, z) {
  const u = (x + 1024) / 4, v = (z + 1024) / 4;
  if (u < 0 || u > 512 || v < 0 || v > 512) return null;
  const i = Math.min(511, Math.floor(u)), j = Math.min(511, Math.floor(v));
  const s = u - i, t = v - j, k = i + j * 513;
  return s + t <= 1
    ? (1 - s - t) * ground[k] + s * ground[k + 1] + t * ground[k + 513]
    : (s + t - 1) * ground[k + 514] + (1 - t) * ground[k + 1] + (1 - s) * ground[k + 513];
}

const round = v => Math.round(v * 1000) / 1000;
const point = p => p.toArray().map(round);

// A foundation skirt intentionally goes below grade. The facade shader
// measures height from the finished floor in aW.y, including local lifts.
export function grade(a, b, floor, roof, heightAt) {
  const dx = b.x - a.x, dz = b.z - a.z, length = Math.hypot(dx, dz);
  if (!length) return null;
  // Every crossing of a terrain edge is a possible extremum. On each
  // remaining interval both the wall base and the surface are linear.
  const cuts = new Set([0,1]);
  for (const [start,delta] of [[a.x,dx],[a.z,dz],[a.x+a.z,dx+dz]]) {
    const end = start+delta;
    for (let k = Math.ceil(Math.min(start,end)/4)*4; k < Math.max(start,end); k+=4) cuts.add((k-start)/delta);
  }
  let gap = -Infinity, clearance = Infinity;
  for (const t of cuts) {
    const h = heightAt(a.x + t * dx, a.z + t * dz);
    if (!Number.isFinite(h)) continue;
    gap = Math.max(gap, a.y + t * (b.y - a.y) - h);
    clearance = Math.min(clearance, roof - h);
  }
  const n = Math.ceil(length / 2);
  let samples = 0, buried = 0, high = -Infinity, low = Infinity;
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n;
    const h = heightAt(a.x + t * dx + .5 * dz / length, a.z + t * dz - .5 * dx / length);
    if (!Number.isFinite(h)) continue;
    samples++;
    if (h - floor > .6) buried++;
    high = Math.max(high, h);
    low = Math.min(low, h);
  }
  if (!samples || !Number.isFinite(gap)) return null;
  return { samples, buried, floor: round(floor), high: round(high), low: round(low),
    maxBurial: round(high - floor), maxAirGap: round(Math.max(0,gap)), minRoofClearance: round(clearance),
    review: gap > .08 || clearance < 1.8 };
}

export function auditMeshes(roots, ground, [x, z], radius = 64) {
  const area = new Box3(new Vector3(x-radius,-Infinity,z-radius), new Vector3(x+radius,Infinity,z+radius));
  const bounds = new Box3(), tri = new Box3(), matrix = new Matrix4();
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), u = new Vector3(), v = new Vector3();
  const result = { centre: [x,z], radius, meshes: 0, triangles: 0, nonfinite: 0, collapsed: 0,
    examples: [], walls: [], landmarks: [] };
  const heightAt = (x,z) => terrainHeight(ground,x,z);
  function scan(m) {
    if (!m.isMesh) return;
    const g = m.geometry, { position: p, aW, aS } = g.attributes;
    if (!p) return;
    if (!g.boundingBox) g.computeBoundingBox();
    // Landmark occluders mark opaque spans, which may start above a
    // plinth. Report them separately as locations for visual inspection.
    for (const [x,z,s,t,lo,hi] of m.userData.solidWalls || []) {
      a.set(x,lo,z).applyMatrix4(m.matrixWorld);
      c.set(s,lo,t).applyMatrix4(m.matrixWorld);
      b.set(x,hi,z).applyMatrix4(m.matrixWorld);
      if (!area.intersectsBox(bounds.setFromPoints([a,b,c]))) continue;
      const check = grade(a,c,a.y,b.y,heightAt);
      if (check) result.landmarks.push({ mesh:m.name, from:point(a), to:point(c),
        spanAboveGrade:check.maxAirGap, topClearance:check.minRoofClearance });
    }
    const index = i => g.index ? g.index.getX(i) : i;
    const count = g.index?.count ?? p.count;
    for (let j = 0; j < (m.isInstancedMesh ? m.count : 1); j++) {
      if (m.isInstancedMesh) { m.getMatrixAt(j, matrix); matrix.premultiply(m.matrixWorld); }
      else matrix.copy(m.matrixWorld);
      if (!bounds.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(area)) continue;
      result.meshes++;
      for (let i = 0; i + 2 < count; i += 3) {
        const id = index(i);
        a.fromBufferAttribute(p,id).applyMatrix4(matrix);
        b.fromBufferAttribute(p,index(i+1)).applyMatrix4(matrix);
        c.fromBufferAttribute(p,index(i+2)).applyMatrix4(matrix);
        if (!tri.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c).intersectsBox(area)) continue;
        result.triangles++;
        const size = u.subVectors(b,a).cross(v.subVectors(c,a)).lengthSq();
        const issue = !Number.isFinite(size) ? 'nonfinite' : size < 1e-16 ? 'collapsed' : null;
        if (issue) {
          result[issue]++;
          if (result.examples.length < 30) result.examples.push({ issue, mesh: m.name || m.parent?.name || g.type,
            triangle: i / 3, at: point(a) });
          continue;
        }
        // First triangle of a vertical exterior quad emitted by city.js.
        if (!aW || !aS || aS.getX(id) >= 8 || a.x !== b.x || a.z !== b.z ||
            b.y - a.y < 2 || a.y !== c.y || a.distanceTo(c) < 2) continue;
        const check = grade(a,c,a.y - aW.getY(id),b.y,heightAt);
        if (check) result.walls.push({ from: point(a), to: point(c), seed: aS.getY(id), ...check });
      }
    }
  }
  for (const root of roots) { root.updateMatrixWorld(true); root.traverse(scan); }
  return result;
}

// Compare the same camera with and without the viewer's occlusion callbacks.
// Count connected changes so isolated antialiasing noise is distinguishable
// from a missing section of a roof, tree or sign.
export function changes(before, after, width, height, threshold = 12) {
  if (before.length !== width * height * 4 || after.length !== before.length) throw Error('Frame size mismatch');
  const mask = new Uint8Array(width * height);
  let changed = 0, significant = 0, largest = 0, bounds = null;
  for (let i = 0; i < mask.length; i++) {
    const k = i * 4;
    const delta = Math.max(...[0,1,2].map(j => Math.abs(before[k+j] - after[k+j])));
    if (delta) changed++;
    if (delta > threshold) { mask[i] = 1; significant++; }
  }
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    const stack = [i];
    let n = 0, minX = width, maxX = 0, minY = height, maxY = 0;
    while (stack.length) {
      const k = stack.pop();
      if (!mask[k]) continue;
      mask[k] = 0;
      n++;
      const x = k % width, y = Math.floor(k / width);
      minX = Math.min(x,minX); maxX = Math.max(x,maxX);
      minY = Math.min(y,minY); maxY = Math.max(y,maxY);
      if (x) stack.push(k-1);
      if (x+1 < width) stack.push(k+1);
      if (y) stack.push(k-width);
      if (y+1 < height) stack.push(k+width);
    }
    if (n > largest) { largest = n; bounds = [minX,minY,maxX,maxY]; }
  }
  return { changed, significant, largest, bounds, review: largest >= 12 || significant >= 60 };
}
// Distinguish elevated building parts from empty air, and lower storeys
// from actual rooflines. Require a matching wall edge, matching seed,
// vertical overlap and continuous coverage by adjoining footprints.
// Retain raw clearances for manual review, even on stacked buildings.
export function classifyContact(walls, city) {
  const { bySeed } = groupParts(city);
  for (const w of walls) {
    const [x,y,z] = w.from, [u,,v] = w.to;
    const same = (px,pz,a,b) => Math.hypot(px/10-a,pz/10-b) < .01;
    const match = bySeed.get(w.seed)?.flatMap(g => g.parts).find(({ p,ring }) => {
      if (Math.abs(p[1]/10-1.5-y) > .01) return false;
      for (let i=0,j=ring.length-2; i<ring.length; j=i,i+=2) {
        if (same(ring[i],ring[i+1],x,z) && same(ring[j],ring[j+1],u,v) ||
            same(ring[j],ring[j+1],x,z) && same(ring[i],ring[i+1],u,v)) return true;
      }
      return false;
    });
    if (!match) continue;
    w.part = match.i;
    const siblings = match.home.parts.filter(q => q !== match);
    const dx = u-x, dz = v-z, length = Math.hypot(dx,dz);
    // Probe just inside the wall. At 25 cm intervals even a doorway
    // between two podiums leaves the upper part marked for review.
    const supported = candidates => {
      if (!candidates.length) return false;
      const n = Math.ceil(length*4);
      for (let j=0; j<n; j++) {
        const t = (j+.5)/n, a = x+t*dx-.15*dz/length, b = z+t*dz+.15*dx/length;
        if (!candidates.some(({p}) => within(p[0][0],a,b) && !p[0].slice(1).some(r=>within(r,a,b)))) return false;
      }
      return true;
    };
    const top = match.p[2]/10;
    if (w.maxAirGap > .08) w.supported = supported(siblings.filter(({p})=>p[1]/10 < y && p[2]/10 >= y));
    if (w.minRoofClearance < 1.8) w.covered = supported(siblings.filter(({p})=>p[1]/10 <= top && p[2]/10 > top));
    w.review = Boolean((w.maxAirGap > .08 && !w.supported) || (w.minRoofClearance < 1.8 && !w.covered));
  }
}
