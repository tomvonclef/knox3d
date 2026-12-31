// East Summit Hill Drive. Stations increase east from Willow Avenue,
// positive offsets point toward Town View. The aerial shows a raised
// red strip running out to rounded noses on either side of each turn.
const c = 1 / Math.hypot(1, .1314), s = .1314 * c;
export const summitPoint = (u, v) => [590.2 + c * u + s * v, -781.55 - s * u + c * v];
export const summitIslands = [
  [[-104.14, 5.18], [-98, 4.33], [-91.24, 3.68], [-71.74, 1.88], [-54.94, 1.88],
    [-49.24, 1.28], [-40.84, -.52], [-35.14, -1.42], [-28.84, -1.87], [-10.24, -1.72]],
  [[13.76, -1.72], [37.16, -1.57], [43.16, -1.42], [50.06, -.52],
    [58.16, 1.28], [65.06, 1.88], [72.86, 2.03], [92.36, 2.18]],
  [[119.66, 2.18], [158.66, 2.18], [164.96, 2.18]]
];

// The third island continues beyond Town View as a grass mound, then
// narrows back to brick beside the next turn pocket. [station, north, south]
export const summitGardenRows = [
  [164.96,1.16,3.2], [172.16,.26,3.34], [176,-.48,3.35], [181,-1.48,3.45], [188,-2.0,3.45],
  [208,-2.0,3.55], [234,-1.92,3.62], [262,-1.83,3.76], [279,-1.72,3.8],
  [285,-1.66,3.5], [292,-1.55,2.55], [298,-1.46,1.22], [302,-1.38,.6],
  [310,-1.06,.82], [321,-.55,1.32], [335,.26,2.27], [349,1.38,3.2], [362,2.35,4.34]
];

export function summitMedians(g, W, garden = g) {
  const grey = '#b6aea1', edge = '#ded6c3', paver = '#a56654';
  // At five transects the red center sits 16–22 cm above the
  // flanking gutters. Follow the changing grade at meter intervals.
  function section(u, v, scale) {
    const sectionPoint = (offset, rise) => {
      const [x, z] = summitPoint(u, v + scale * offset);
      return [x, W.groundAt(x, z) + rise, z];
    };
    return [[-1.02, -.08], [-1.02, .047], [-.744, .065], [-.659, .207],
      [-.522, .214], [.522, .214], [.659, .207], [.744, .065], [1.02, .047], [1.02, -.08]]
      .map(([b, h]) => sectionPoint(b, h));
  }
  for (const [index, island] of summitIslands.entries()) {
    let last;
    function row(u, v, scale = 1) {
      const next = section(u, v, scale);
      if (last) {
        for (let i = 0; i < next.length - 1; i++) {
          const fill = i === 4 && scale > .8;
          const tint = fill ? paver : i === 3 || i === 5 ? edge : grey;
          g.set(tint, .91, 0, 0, fill ? 16 : 15).quad(last[i], last[i + 1], next[i + 1], next[i]);
        }
      }
      last = next;
    }
    function nose(a, b, d) {
      for (let j = 1; j <= 7; j++) {
        const t = (d < 0 ? 8 - j : j) * Math.PI / 14;
        row(a + d * Math.sin(t), b, Math.max(.001, Math.cos(t)));
      }
    }
    if (index) nose(...island[0], -1);
    row(...island[0]);
    for (let i = 1; i < island.length; i++) {
      const [a, b] = island[i - 1], [x, z] = island[i], n = Math.ceil(x - a);
      for (let j = 1; j <= n; j++) row(a + (x - a) * j / n, b + (z - b) * j / n);
    }
    if (index !== summitIslands.length - 1) nose(...island.at(-1), 1);
  }

  // Share the last brick section exactly. The terrain grid already
  // contains roughly half of the measured 60 cm rise through the grass.
  const seam = section(...summitIslands.at(-1).at(-1),1);
  let last = [...seam.slice(0,5),seam[4].map((x,i) => (x+seam[5][i])/2),...seam.slice(5)];
  function span(u,l,r,scale=1) {
    const v = (l+r)/2, w = (r-l)/2, grass = u>172.2 && u<297;
    const point = (offset,h) => {
      const [x,z] = summitPoint(u,v+offset*scale);
      return [x,W.groundAt(x,z)+h,z];
    };
    const crown = grass ? .21+.08*Math.min(1,(w-1)/1.65) : .214;
    const row = [[-w,-.08],[-w,.047],[.276-w,.065],[.361-w,.207],[.498-w,.214],
      [0,crown],[w-.498,.214],[w-.361,.207],[w-.276,.065],[w,.047],[w,-.08]]
      .map(([b,h]) => point(b,h));
    for (let i = 0; i < 10; i++) {
      const fill = (i===4 || i===5) && scale>.8;
      const color = fill ? grass ? '#667049' : paver : i===3 || i===6 ? edge : grey;
      garden.set(color,.91,0,0,fill ? grass ? 0 : 16 : 15)
        .quad(last[i],last[i+1],row[i+1],row[i]);
    }
    last = row;
  }
  for (let i = 1; i < summitGardenRows.length; i++) {
    const [u,l,r] = summitGardenRows[i-1], [b,p,q] = summitGardenRows[i];
    const n = Math.ceil(b-u);
    for (let j = 1; j <= n; j++) span(u+(b-u)*j/n,l+(p-l)*j/n,r+(q-r)*j/n);
  }
  const [u,l,r] = summitGardenRows.at(-1);
  for (let i = 1; i <= 7; i++) {
    const t = i*Math.PI/14;
    span(u+Math.sin(t),l,r,Math.max(.001,Math.cos(t)));
  }
}

// Solid white lines open the eastbound turn pocket at Willow and the
// westbound pocket at Town View. Leave the middle of the junctions bare.
export function summitPaint(bar) {
  function line(a, b, u, v, width = .14) {
    bar(...summitPoint(a, b), ...summitPoint(u, v), width, null, 1);
  }
  function broken(a, b, n, drift = 0) {
    for (let j = 0; j < n; j++) {
      const x = a + j * 12.21, z = b + j * drift;
      line(x - 1.65, z, x + 1.65, z);
    }
  }
  broken(-72.98, -5.77, 6, -.024);
  broken(14.84, -5.93, 13, .018);
  broken(-73.73, 6.19, 6, .028);
  broken(-.34, 6.35, 8, .034);
  broken(114.22, 6.58, 5, .03);
  // Two through lanes in each direction beside the planted median.
  broken(174.1,-5.72,10,.052);
  broken(175.27,6.84,10,.069);
  // Beyond the taper the road bends south and a left lane opens.
  for (const [u,v] of [[297,-4.91],[309,-4.43],[321.5,-3.82],[333.6,-3.12],
    [346.1,-2.2],[358.4,-1.24],[297.23,7.62],[309.45,7.98],[321.66,8.5],
    [333.88,9.18],[346.1,10.08],[358.31,11.03]]) line(u-1.65,v-.1,u+1.65,v+.1);
  const turn = [[304,4.52],[314,4.86],[325,5.54],[335,6.15],[345,6.96],[355,7.91],[362,8.53]];
  for (let i = 1; i < turn.length; i++) line(...turn[i-1],...turn[i]);
  line(-28.96, 3.04, -10.18, 3.14);
  line(14.34, 3.14, 36.99, 3.25);
  line(68.9, -2.53, 92.46, -2.42);
  line(119.55, -2.36, 164.42, -2.33);
  line(-72.22, -2.71, -56.2, -2.84);
  // Stop bar just east of the large striped crossing at the west end.
  line(-104.14, -7.78, -102.68, 3.84, .54);
  // Town View mouth. Narrow, closely spaced bars run along the side street.
  for (let i = 0; i < 28; i++) {
    const u = 91.44 + i * .875;
    line(u, 11.34, u + .18, 14.04, .39);
  }
  line(106.2, 15.69, 112.76, 15.69, .43);
}

// The small splitter west of Willow has a low concrete apron and
// a red inset. A narrow right turn still fits between it and the grass.
export const splitterOutline = [[-9.65, -11.63], [-9.5, -12.22], [-4.04, -16.37], [-3.56, -16.24],
    [-3.02, -13.15], [-3.17, -11.28], [-3.86, -10.39], [-5.09, -9.82],
    [-8.27, -9.71], [-9.21, -10.04]];
export function willowSplitter(g, W) {
  const outline = splitterOutline;
  const at = (u, v, h) => {
    const [x, z] = summitPoint(u, v);
    return [x, W.groundAt(x, z) + h, z];
  };
  const centre = at(-5.89, -12.62, .163);
  const ring = outline.map(([u, v]) => [at(u, v, -.051), at(u, v, .134),
    at(.72 * u - 5.89 * .28, .72 * v - 12.62 * .28, .163)]);
  for (let i = 0; i < ring.length; i++) {
    const [a, b, c] = ring[i], [d, e, f] = ring[(i + 1) % ring.length];
    g.set('#c9bdab', .87, 0, 0, 15).quad(a, b, e, d).quad(b, c, f, e);
    g.set('#ae7159', .9, 0, 0, 16).tri(centre, f, c);
  }
}

// The long roof west of Willow is open below the deck. The 2016
// returns separate a flat center from a much higher perimeter. Three
// transverse ribs and two clipped corners are visible in the aerial.
const angle = .185, ca = Math.cos(angle), sa = Math.sin(angle);
export const supports = [5.02, 16.72, 28.13];
export const canopyPoint = (u, v) => [514 + ca * u + sa * v, -798.2 - sa * u + ca * v];

// The apron also defines the asphalt cutout in land.js.
export const apron = [[-3.2, -2.3], [36.8, -2.3], [36.8, 13.02], [-3.2, 13.02]];
export const canopyOutline = [[-.49, 1.32], [31.46, 1.32], [34.15, 4.03],
  [34.15, 9.42], [2.17, 9.42], [-.49, 6.78]];

// Used by walk mode to distinguish pavement in the shadow of the
// roof from a building interior. The concrete bases remain obstacles.
// Allow a margin for clients sampling a coarser roof raster.
export function belowForecourt(x, z, y, margin = 0) {
  if (y >= 40.1 || x < 511 || x > 553 || z < -808 || z > -785) return false;
  const u = (x - 514) * ca - (z + 798.2) * sa;
  const v = (x - 514) * sa + (z + 798.2) * ca;
  return canopyOutline.every(([a, b], i) => {
    const [e, f] = canopyOutline[(i + 1) % canopyOutline.length];
    return (u - a) * (f - b) <= (v - b) * (e - a) + margin * Math.hypot(e - a, f - b);
  });
}

export function forecourtBarriers(W) {
  return supports.flatMap(u => {
    const y = W.groundAt(...canopyPoint(u, 5.36));
    const base = [[u - .52, 2.905], [u + .52, 2.905], [u + .52, 7.815], [u - .52, 7.815]];
    return base.map((p, i) => [...canopyPoint(...p), ...canopyPoint(...base[(i + 1) % 4]), y, 1.62]);
  });
}

export function openForecourt(W) {
  // Preserve the part index and seed. The height pair and type describe
  // an overhead roof even in clients using only the basic footprints.
  const part = W.city.parts.find(([[ring]]) => ring[0] === 5140 && ring[1] === -7982);
  if (!part) return;
  part[1] = 405;
  part[2] = 420;
  part[3][0] = 8;
  // Reopen the 4 m cells occupied by the old solid block, keeping
  // the cell containing each column and its protective base closed.
  const bases = new Set(supports.map(u => W.cell(...canopyPoint(u, 5.36))));
  for (let z = -806; z <= -790; z += 4) {
    for (let x = 514; x <= 550; x += 4) {
      const k = W.cell(x, z);
      const u = (x - 514) * ca - (z + 798.2) * sa;
      const v = (x - 514) * sa + (z + 798.2) * ca;
      if (u < -2 || u > 36 || v < -2 || v > 11) continue;
      if (bases.has(k)) W.cost0[k] = 0;
      else if (!W.cost0[k]) {
        W.cost0[k] = 13;
        W.navH[k] = W.groundAt(x, z);
      }
    }
  }
}

export function forecourt(g, W) {
  const rim = 41.987, deck = 40.661;
  const outline = canopyOutline;
  const rust = '#955339', pale = '#e0dfd0', steel = '#aeaca0';
  g.push(514, 0, -798.2, 0, angle);
  for (let i = 0; i < outline.length; i++) {
    const [a, b] = outline[i], [x, z] = outline[(i + 1) % outline.length];
    const length = Math.hypot(x - a, z - b);
    g.set(pale, .73, .21).tri([16.72, deck, 5.36], [x, deck, z], [a, deck, b]);
    g.set('#a6a399', .74, .21).tri([16.72, 40.52, 5.36], [a, 40.52, b], [x, 40.52, z]);
    g.push((a + x) / 2, 0, (b + z) / 2, 0, Math.atan2(b - z, x - a));
    g.set('#c9b9a0', .63, .18).box(0, 41.21, 0, length, 1.45, .176);
    g.set(rust, .63, .25).box(0, rim - .057, 0, length + .036, .114, .269)
      .box(0, 40.548, 0, length + .017, .221, .219);
    for (let j = 1; j < length / 1.22; j++) {
      g.set('#a59682', .7, .16).box(j * 1.22 - length / 2, 41.26, -.094, .023, 1.19, .026);
    }
    g.pop();
  }
  for (const v of [4.05, 6.71]) {
    g.set('#ad895c', .64, .27).box(16.81, deck + .042, v, 34.43, .093, .21);
    g.set(steel, .56, .34).box(16.81, 40.407, v, 34.41, .228, .186);
  }
  for (const u of supports) {
    const h = W.groundAt(...canopyPoint(u, 5.36));
    g.set('#b39a74', .62, .26).box(u, deck + .073, 5.36, .203, .149, 7.99);
    g.set(steel, .54, .46).box(u, 40.276, 5.36, .338, .349, 7.991)
      .box(u, (40.29 + h) / 2, 5.36, .487, 40.29 - h, .48);
    g.set('#c8c1ae', .87, .02, 0, 15).box(u, h, 5.36, 1.04, .39, 4.91);
    for (const d of [-1, 1]) {
      g.set('#a19b8e', .56, .29).box(u, h + .81, 5.36 + 1.36 * d, .749, 1.276, .907);
      g.set(rust, .61, .293).box(u, h + 1.525, 5.36 + 1.36 * d, .796, .178, .936);
      g.set('#564f44', .34, .39).box(u, h + 1.225, 5.36 + 1.36 * d, .757, .27, .58);
      g.set('#c29850', .77, .1).cyl(u, h + .478, 5.36 + 2.194 * d, .079, 1.125, 8);
      for (const k of [-1, 1]) {
        g.set('#f3e3bf', .32, .25, -.436).box(u + 2.17 * k, 40.467, 5.36 + d * 2.416, .44, .115, .437);
      }
    }
  }
  g.pop();
}
