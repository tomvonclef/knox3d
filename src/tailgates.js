// Additional game-day canopies. The tents detected in the aerial photo
// stay in scenery.js. These fill clear sites around the stadium.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { roadIndex } from './street.js';

const MAX = 170, SCALE = 1.2;
const footprint = [-2.22, 0, 2.22].flatMap(x => [-2.22, 0, 2.22].map(z => [x, z]));
footprint.push([1.92, 3.12]); // the bin beside the table

export function tentSites(W) {
  const R = rng(139263311), used = [], roads = roadIndex(W);
  const { cars, tents } = W.cars, trees = W.trees;
  // Leave room for the whole roof. A clear center can still put a leg
  // through a wall, as at the river corner of Tickle Engineering.
  function clear(x, y, z, angle) {
    if (roads.edge(x, z) < 3.2) return false;
    if (Math.hypot(x + 247.06, z - 803.65) < 20) return false; // Tickle entrance lawn and retaining walls
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const [u, v] of footprint) {
      const a = x + c * u + s * v, b = z - s * u + c * v, h = W.groundAt(a, b);
      if (Math.abs(h - y) > .28 || W.surfAt(a, b) - h > 1.2 || !W.cost0[W.cell(a, b)]) return false;
    }
    const near = (a, b, radius) => (x - a) ** 2 + (z - b) ** 2 < radius ** 2;
    for (const [a, , b] of used) if (near(a, b, 8.5)) return false;
    for (let i = 0; i < tents.length; i += 3) if (near(tents[i], tents[i + 1], 6.6)) return false;
    for (let i = 0; i < cars.length; i += 6) if (near(cars[i] / 10, cars[i + 1] / 10, 6.6)) return false;
    for (let i = 0; i < W.nTrees; i++) if (near(trees.x[i] / 10, trees.z[i] / 10, 4.5)) return false;
    return true;
  }
  for (let i = 0; i < 4000 && used.length < MAX; i++) {
    const a = R() * 6.28, r = 150 + R() * 210, x = -431 + Math.cos(a) * r, z = 843 + Math.sin(a) * r * .9;
    if (Math.abs(z) > 1000 || Math.abs(x) > 1000) continue;
    const k = W.cost0[W.cell(x, z)], y = W.groundAt(x, z);
    // The new Claxton bay covers a former candidate and the old end
    // wall has receded. Keep the same orientation draws elsewhere.
    if (Math.hypot(x + 734.95, z - 851.84) < .05) { R(); continue; }
    if (Math.hypot(x + 726.13, z - 819.23) < .05) continue;
    if (!k || k < 12 || W.surfAt(x, z) - y > 1 || y < 2) continue;
    // Draw the original orientation before rejecting a site so later
    // candidates keep their positions and orientations.
    const angle = R() * 6.28;
    if (clear(x, y, z, angle)) used.push([x, y, z, angle]);
  }
  // Keep the Austin Peay entrance and side walk open. Filter after
  // choosing all the sites, preserving the placement elsewhere.
  // Also keep the flagstaff, the lawn and the paths at Ayres Hall clear.
  return used.filter(([x, , z]) => {
    if (Math.hypot(x + 583.3, z - 599.9) < .3 || Math.hypot(x + 565.5, z - 568.8) < .3) return false;
    // Leave Claxton’s entrance lawn and its approach clear.
    if (Math.hypot(x + 742.3, z - 837.1) < 12) return false;
    // Keep the sight line across Circle Drive to the Hesler entrance clear.
    if (Math.hypot(x + 547.46, z - 622.88) < .3) return false;
    const a = x + 511.5, b = z - 561;
    return Math.abs(.9035 * a - .4287 * b) > 48 ||
      Math.abs(.4287 * a + .9035 * b - 26) > 54;
  });
}

export function tailgates(W, material) {
  const G = new Geo(), sites = tentSites(W);
  G.set('#ff6a13', .8).cyl(0, 3.4, 0, 2.6, 1.3, 4, .06, 0, Math.PI / 4, 0);
  G.set('#f3eee2', .8, 0, 0, 1);
  for (const s of [-1, 1]) {
    G.box(0, 2.65, s * 1.83, 3.7, .35, .04).box(s * 1.83, 2.65, 0, .04, .35, 3.7);
  }
  G.set('#b9c0bd', .4, .8);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    G.bar([x * 1.75, -.26, z * 1.75], [x * 1.75, 2.8, z * 1.75], .05, 5);
    G.bar([x, -.26, z * .36], [x, .86, z * .36], .035, 4);
  }
  G.set('#f3eee2', .7).box(0, .9, 0, 2.4, .1, .9);
  G.set('#8a1c16', .3, .4).cyl(1.6, .36, 2.6, .5, 1.24, 10);
  const mesh = new T.InstancedMesh(G.done(), material, sites.length), M = new T.Matrix4(), size = new T.Vector3().setScalar(SCALE);
  sites.forEach(([x, y, z, angle], i) => {
    M.makeRotationY(angle).scale(size).setPosition(x, y, z);
    mesh.setMatrixAt(i, M);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
