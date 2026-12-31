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
  // Keep the old sampling surface for the seeded draw. Moving a single
  // obstructed boat must not change every subsequent group.
  const surface = (x,z) => x>-196 && x<-36 && z>700 && z<860 ? W.bankSeedSurface(x,z) : W.surfAt(x,z);
  let count = 0;
  for (let row = 0; row < 3 && count < 26; row++) for (let z = 765; z < 1004 && count < 26; z += 16) {
    let shore = -260;
    while (shore < 0 && W.groundAt(shore, z) > -4) shore++;
    const x = shore + 10 + row * 14 + r() * 2, k = r() * 3 | 0, scale = (.92 + r() * .25) * [1, .79, 1.15][k];
    const radius = 5.6 * scale + .64;
    // The boathouse projects over deep water beyond the shoreline.
    if ([0, 1, 2, 3, 4, 5, 6, 7].some(i => surface(x + radius * Math.cos(i * Math.PI / 4), z + radius * Math.sin(i * Math.PI / 4)) > 1)) continue;
    if (used.some(([xx, zz, h]) => Math.hypot(x - xx, z - zz) < h + radius)) continue;
    const a = (z < 805 ? -.79 : z < 910 ? -.46 : -.29) + (r() < .5 ? Math.PI : 0);
    used.push([x, z, radius]);
    const phase = r() * 6.28;
    // Keep both seeded reservations and all their random draws.
    // Four photographed hulls in scenery.js occupy these berths.
    if ((z===765 && Math.abs(x+97.6)<.5) || (z===781 && Math.abs(x+106.1)<.5)) {
      count++;
      continue;
    }
    // The first small craft sat across the landing beside the boathouse.
    // Use the berth between the end of the lower walk and the cruiser.
    if (k===1 && z===781 && Math.abs(x+120)<.5)
      berths[k].push([-132.1,804.65,-.57594,scale,phase]);
    // One more runabout crossed the outboard transom. Give it
    // room between the moving boats downstream of the raft.
    else if (k===1 && z===797 && Math.abs(x+106.6)<.5)
      berths[k].push([-116,803,Math.PI-.57594,scale,phase]);
    else berths[k].push([x,z,a,scale,phase]);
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

// The cruiser in open water west of the rail bridge, H16. Stations run
// from the swimming platform to the bow in the October 2025 aerial.
export function midriverCruiser() {
  const g = new Geo(), white = '#f5f3e9', glass = '#483f30', rail = '#b8bab7';
  const hull = [
    [-8.45,2.04,.78],[-7.85,2.39,.94],[-6.5,2.56,1.15],[-2,2.6,1.21],
    [1,2.58,1.34],[3,2.47,1.47],[5,2.04,1.62],[6,1.69,1.71],
    [7,1.12,1.8],[8.1,.065,1.94]
  ];
  let prev;
  for (const [u,w,h] of hull) {
    const keel = u - Math.max(0,u-3)*.33;
    const row = [[0,-1,keel],[-w*.8,-.31,keel],[-w,h-.14,u],[-w,h,u],
      [w,h,u],[w,h-.14,u],[w*.8,-.31,keel]];
    if (prev) for (let i=0; i<row.length; i++) {
      const j = (i+1)%row.length;
      g.set(i===2 || i===4 ? rail : white,.48).quad(prev[i],row[i],row[j],prev[j]);
    }
    if (!prev || u===hull.at(-1)[0]) {
      g.set(white,.48);
      for (let i=1; i<row.length-1; i++) {
        if (prev) g.tri(row[0],row[i+1],row[i]);
        else g.tri(row[0],row[i],row[i+1]);
      }
    }
    prev = row;
  }
  // The raised foredeck carries a dark hatch. The curved windshield
  // wraps around the forward end of the cabin behind it.
  g.set(white,.46).box(0,1.52,1.43,3.45,.67,5.6)
    .box(0,1.52,-3.13,4.38,1.04,5.34)
    .box(0,1.32,-6.05,4.29,.64,.55);
  g.set('#b6aa92',.75,0,0,3).box(0,1.19,-7,3.35,.07,1.3);
  g.set(white,.48).box(0,1.48,-6.34,2.85,.45,.3);
  g.set(glass,.24,.27).box(0,1.89,1.92,1.07,.08,1.49);
  const rim = [[-2.09,-5.58],[-2.09,-1.48],[-1.56,-.96],[-.8,-.62],[0,-.48],
    [.8,-.62],[1.56,-.96],[2.09,-1.48],[2.09,-5.58]];
  const top = ([x,u]) => [x,3.04,u];
  const foot = ([x,u]) => [1.05*x,1.84,u>-2 ? u+.8 : u-.1];
  for (let i=0; i<rim.length; i++) {
    const a=rim[i], b=rim[(i+1)%rim.length];
    g.set(glass,.22,.34).quad(foot(b),top(b),top(a),foot(a));
    g.set(white,.42).bar(foot(a),top(a),.071).tri([0,3.04,-3],top(a),top(b));
  }
  for (const side of [-1,1]) {
    g.set(glass,.24,.27).box(side*.78,3.09,-3.14,.78,.1,1.66);
    g.set(white,.45).box(side*1.87,1.31,-7.08,.34,.51,1.28);
    g.set(rail,.36,.66);
    let last;
    for (const [u,w,h] of hull.slice(3)) {
      const p = [w*side,h+.67,u];
      g.bar([w*side,h,u],p,.031);
      if (last) g.bar(last,p,.032);
      last=p;
    }
  }
  return g;
}

// The small open boat west of the railway (G16). Both ends stay broad
// in the October 2025 frame. The light aft bench spans the darker well.
export function openRiverBoat() {
  const g=new Geo(), white='#f2efe7', rim='#c4c8c5';
  g.set('#9f9384',.8).box(0,.45,.17,2.57,.2,6.08);
  g.set('#a88d70',.91).box(0,.56,.23,1.53,.045,5.75);
  for (const side of [-1,1]) {
    const x=side*.93;
    // Two rounded ends stand proud of the deck at the bow and stern.
    g.set(rim,.43,.32).cyl(x,.07,-.05,.385,6.44,12,1,Math.PI/2);
    g.cyl(x,.15,3.34,.38,.63,12,.38,Math.PI/2+.28);
    g.set(white,.61).box(1.22*side,.83,.17,.13,.71,5.85);
    g.set(rim,.41,.36).box(1.22*side,1.2,.17,.16,.055,5.94);
    for (const [z,len] of [[-1.01,1.44],[1.96,2.0]]) {
      g.set(white,.73).box(.88*side,.78,z,.6,.46,len);
      g.set('#ddd7c9',.78).box(1.11*side,1.09,z,.14,.25,len);
    }
    g.set(white,.64).box(.84*side,.68,3.13,.88,.23,.47);
    g.set('#c7c4bb',.62).box(.91*side,.55,-3.17,.72,.15,.52);
  }
  g.set(white,.68).box(0,.83,-1.94,2.35,.55,.73).box(0,1.16,-2.25,2.35,.32,.17);
  g.set('#c7bdad',.71).box(-.59,.82,.48,.86,.48,.63);
  g.set(white,.61).box(-.59,1.09,.48,.89,.09,.66);
  g.set('#647a7c',.31,.38).box(-.59,1.22,.73,.71,.22,.06,-.21);
  return g;
}
