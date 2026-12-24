// Game-day craft along the bank below Neyland Stadium. The other boats, picked
// out in the aerial photograph, stay at their own berths in scenery.js.
import * as T from 'three';
import { Geo, rng } from './common.js';

export function cruiser(kind, flag = true) {
  const G = new Geo(), open = kind === 1, tall = kind === 2;
  const paint = ['#ebe8de', '#334759', '#d5d9d3'][kind], trim = ['#dc661c', '#e5dbbd', '#27475a'][kind];
  const white = '#e4e1d6', chrome = '#acb5b2', glass = '#1a343c';
  const tube = (p, q, r = .035) => G.bar(p, q, r, 4, 1, true);
  // Cross sections from the transom to the stem. Flare the bow up from the waterline.
  const hull = [[-4.8, 1.32, .92], [-4.35, 1.58, .97], [-2, 1.65, 1], [.7, 1.65, 1.06], [2.4, 1.45, 1.14], [3.84, .98, 1.29], [4.75, .42, 1.45], [5.05, .055, 1.54]];
  let prev;
  for (const [z, w, y] of hull) {
    const bottom = z - Math.max(0, z - 1) * .22;
    const row = [[0, -.84, bottom], [-w * .8, -.28, bottom], [-w, y - .14, z], [-w, y, z], [w, y, z], [w, y - .14, z], [w * .8, -.28, bottom]];
    if (prev) for (let j = 0; j < row.length; j++) {
      const k = (j + 1) % row.length;
      G.set(j === 3 ? white : j === 2 || j === 4 ? trim : paint, .37, .08).quad(prev[j], row[j], row[k], prev[k]);
    }
    if (!prev || z === hull.at(-1)[0]) {
      G.set(paint, .4, .08);
      for (let i = 1; i < row.length - 1; i++) {
        if (prev) G.tri(row[0], row[i + 1], row[i]);
        else G.tri(row[0], row[i], row[i + 1]);
      }
    }
    prev = row;
  }
  // Aft cockpit and boarding step. The windshield rakes back beneath the canopy.
  G.set('#966e4d', .75, 0, 0, 3).box(0, .49, -5.03, 2.51, .14, .65);
  G.set('#c7bca9', .8).box(0, 1.17, -3.84, 2.43, .42, .83).box(0, 1.47, -4.13, 2.48, .55, .22);
  const front = open ? .84 : 1.92, back = open ? -.57 : -2.3;
  const low = open ? 1.35 : 1.65, high = open ? 2 : tall ? 2.68 : 2.42;
  G.set(white, .42).box(0, (low + .94) / 2, (front + back) / 2, 2.49, low - .94, front - back);
  G.set(glass, .14, .55).quad([-1.25, low, front], [1.25, low, front], [1.09, high, front - .64], [-1.09, high, front - .64]);
  if (!open) G.quad([1.25, low, back], [-1.25, low, back], [-1.09, high, back + .09], [1.09, high, back + .09]);
  for (const d of [-1, 1]) {
    const a = [d * 1.25, low, back], b = [d * 1.25, low, front], c = [d * 1.09, high, front - .64], e = [d * 1.09, high, back + .09];
    G.set(glass, .14, .55);
    if (d > 0) G.quad(b, a, e, c); else G.quad(a, b, c, e);
    G.set(white, .42); tube(a, e, .085); tube(b, c, .085);
    if (!open) tube([d * 1.25, low, -.35], [d * 1.09, high, -.45], .065);
    G.set(chrome, .35, .8);
    let last;
    for (const [z, w, y] of hull.slice(3)) {
      const p = [d * w, y + .46, z];
      tube([d * w, y, z], p, .024);
      if (last) tube(last, p, .027);
      last = p;
    }
  }
  if (!open) G.set(white, .38).box(0, high + .055, -.48, 2.58, .13, 3.97);
  if (open || tall) {
    const top = open ? 2.74 : 3.94;
    G.set(chrome, .38, .72);
    for (const d of [-1, 1]) for (const z of [-1.93, .28]) tube([d, open ? 1 : high, z], [d, top, z - .21], .041);
    G.set(tall ? white : '#d85e1b', .8).box(0, top, -1.07, 2.42, .095, 3.27);
  }
  if (!flag) return G;
  // A staff on the stern carries a short, folded signal flag.
  const h = tall ? 4.1 : 3.32;
  G.set(chrome, .44, .7); tube([1.18, .85, -4.29], [1.18, h, -4.29], .04);
  G.set('#ea701b', .88, 0, 0, open ? 0 : 1);
  const F = (i, y) => [1.18 + [0, .14, .06, .24][i], h - y - .05 * i, -4.29 - .41 * i];
  for (let i = 0; i < 3; i++) G.quad(F(i, .08), F(i + 1, .08), F(i + 1, .78), F(i, .78));
  return G;
}

export function flotilla(W, out, mat) {
  const r = rng(98), berths = [[], [], []], used = W.extra.boats.map(([x, z, , l]) => [x / 10, z / 10, l / 20 + 1]);
  // Raft in small groups beside the stadium, downstream of the railway.
  // Leave the navigation channel and the bridge openings clear.
  let count = 0;
  for (let row = 0; row < 3 && count < 26; row++) for (let z = 765; z < 1004 && count < 26; z += 16) {
    let shore = -260;
    while (shore < 0 && W.groundAt(shore, z) > -4) shore++;
    const x = shore + 10 + row * 14 + r() * 2, k = r() * 3 | 0, scale = (.92 + r() * .25) * [1, .79, 1.15][k];
    const radius = 5.6 * scale + .64;
    // The boathouse projects over deep water beyond the shoreline.
    if ([0, 1, 2, 3, 4, 5, 6, 7].some(i => W.surfAt(x + radius * Math.cos(i * Math.PI / 4), z + radius * Math.sin(i * Math.PI / 4)) > 1)) continue;
    if (used.some(([xx, zz, h]) => Math.hypot(x - xx, z - zz) < h + radius)) continue;
    const a = (z < 805 ? -.79 : z < 910 ? -.46 : -.29) + (r() < .5 ? Math.PI : 0);
    used.push([x, z, radius]);
    berths[k].push([x, z, a, scale, r() * 6.28]);
    count++;
  }
  for (const [k, boats] of berths.entries()) {
    if (!boats.length) continue;
    const mesh = new T.InstancedMesh(cruiser(k).done(), mat, boats.length);
    mesh.name = ['cabin_cruisers', 'runabouts', 'flybridge_cruisers'][k];
    mesh.castShadow = mesh.receiveShadow = true;
    out.g.add(mesh);
    const hull = new T.Object3D();
    const move = t => {
      boats.forEach(([x, z, a, scale, ph], i) => {
        const wave = t * 1.09 + ph;
        hull.position.set(x + .17 * Math.sin(.15 * t + ph), .07 * Math.sin(wave), z);
        hull.rotation.set(.009 * Math.cos(wave), a + .025 * Math.sin(.3 * t + ph), .019 * Math.sin(wave * .77), 'YXZ');
        hull.scale.setScalar(scale);
        hull.updateMatrix();
        mesh.setMatrixAt(i, hull.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    move(0);
    out.anim.push(move);
  }
}
