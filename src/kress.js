// S. H. Kress & Co., 417 South Gay Street. Front coordinates follow
// the street north from the party wall with Miller’s, z toward Gay.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { hole, rect, solid } from './market.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const S = -49.282, N = -70.964, F = 20.276, rear = 57.221;
const width = S - N, half = width / 2, depth = rear - F;
const ivory = '#ded4c1', light = '#eee5d3', buff = '#beb29c', joint = '#998b7a';
const metal = '#242322';
const clay = (g, c = ivory) => g.set(c, .762, .038, 0, 15);
const panel = (g, x, y, w, h, z) => {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
  g.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z]);
};

// Small faceted pieces of glazed tile. A four-pointed central motif
// and shallow returns pick up the light across the spandrels.
function diamond(g, x, y, z, w, h) {
  const a = [x - w / 2, y, z], b = [x, y - h / 2, z];
  const c = [x + w / 2, y, z], d = [x, y + h / 2, z], p = [x, y, z + .082];
  clay(g, buff).tri(a, b, p);
  clay(g, '#cfc3ad').tri(b, c, p);
  clay(g, light).tri(c, d, p);
  clay(g).tri(d, a, p);
}

function ornament(g, x, y, w, central) {
  const h = .927;
  panel(clay(g, buff), x, y, w + .049, h, .017);
  panel(clay(g), x, y, w - .091, h - .081, .024);
  for (const t of [-1, 1]) {
    const u = x + t * (w / 2 - .107);
    panel(clay(g, light), u, y, .098, h - .019, .039);
    for (const s of [-1, 1]) {
      diamond(g, u, y + s * .287, .045, .124, .157);
      const a = [x + t * .351, y + s * .358, .038];
      const b = [x + t * .176, y + s * .148, .078];
      const c = [x, y + s * .453, .045];
      const d = [x + t * .43, y, .045];
      clay(g, joint).tri(a, b, c);
      clay(g, light).tri(a, b, d);
    }
  }
  const point = (i, s, z) => {
    const a = i * Math.PI / 4, r = (i % 2 ? .237 : .433) * s;
    return [x + r * Math.cos(a), y + r * Math.sin(a), z];
  };
  for (let j = 0; j < 8; j++) {
    clay(g, '#a1927f').quad(point(j, 1, .042), point(j + 1, 1, .042),
      point(j + 1, .871, .088), point(j, .871, .088));
    clay(g, light).quad(point(j, .871, .088), point(j + 1, .871, .088),
      point(j + 1, .633, .088), point(j, .633, .088));
  }
  diamond(g, x, y, .052, .433, .433);
  if (central) {
    for (const s of [-1, 1]) diamond(g, x + s * .596, y, .042, .243, .463);
  }
  clay(g, light).box(x, y - .493, .019, w + .077, .068, .153);
}

function upperWindows(g, r, wall) {
  // The three central openings are noticeably wider on both stories.
  const runs = [[3.757, 1.807, 1.224], [half, 2.393, 1.737], [width - 3.757, 1.807, 1.224]];
  for (const [group, pitch, w] of runs) {
    for (const dx of [-pitch, 0, pitch]) {
      const x = group + dx;
      for (const [sill, high] of [[42.324, 2.349], [45.989, 2.446]]) {
        wall.holes.push(hole(x, sill, w, high));
        const upper = sill > 45, mid = sill + high / 2;
        panel(g.set(metal), x, mid, w + .041, high + .043, -.294);
        const glass = upper ? '#4d6474' : '#3a484e';
        for (const s of [-1, 1]) {
          const u = mid + s * high / 4;
          panel(g.set(shade(glass, .804 + r() * .438), .138, .431, r() < .12 ? -.136 : 0),
            x, u, w - .136, high / 2 - .104, -.269);
        }
        if (r() < .28) {
          panel(g.set('#928976', .719), x, sill + high - .21, w - .152, .299, -.255);
        }
        clay(g, buff).box(x, sill - .049, -.021, w + .122, .091, .356);
        clay(g).box(x, sill + high + .091, -.038, w + .084, .174, .194);
        for (const s of [-1, 1]) panel(clay(g, joint), x + s * w * .248, sill + high + .091, .017, .168, .068);
      }
      ornament(g, x, 45.378, w + .157, w > 1.5);
    }
    // Short fluted posts separate the sash pairs. A tile capital is
    // centered just above the lintel.
    for (const dx of [-pitch / 2, pitch / 2]) {
      const x = group + dx;
      clay(g).box(x, 45.512, -.063, .374, 6.338, .237);
      for (let i = 1; i <= 11; i++) {
        panel(clay(g, joint), x, 42.319 + i * .547, .376, .014, .061);
      }
      diamond(g, x, 48.731, .068, .314, .246);
    }
  }
}

const piers = [.53, 6.937, width - 6.937, width - .53];
function crown(g) {
  const lo = 49.179;
  for (const y of [49.319, 49.864, 50.409]) {
    panel(clay(g, joint), half, y, width, .016, .013);
    for (let n = 1; n < 17; n++) {
      const x = (n + (y > 49.5 && y < 50 ? -.5 : 0)) * width / 17;
      panel(clay(g, '#ad9d88'), x, y - .259, .012, .501, .013);
    }
  }
  clay(g, buff).box(half, 48.806, -.017, width, .133, .228);
  for (let i = 0; i < 37; i++) {
    clay(g, light).box((i + .5) * width / 37, 48.926, .053, .391, .157, .189);
  }
  clay(g).box(half, lo, .024, width + .133, .198, .339);
  for (const [x, a, y] of [[piers[1], piers[2], 50.69], [0, piers[1], 50.38], [piers[2], width, 50.38]]) {
    clay(g).box((a + x) / 2, (50.472 + y) / 2, -.16, a - x, Math.abs(y - 50.472) + .084, .424);
    clay(g, buff).box((a + x) / 2, y + .025, -.087, a - x + .036, .101, .467);
    clay(g, light).box((a + x) / 2, y + .137, -.066, a - x + .067, .123, .571);
  }
  for (const s of [-1, 1]) {
    diamond(g, half + s * 2.204, 49.94, .023, .673, .42);
    diamond(g, half + s * 6.944, 49.826, .022, .441, .673);
  }
  for (const [i, x] of piers.entries()) {
    const outer = i === 0 || i === 3, w = outer ? .474 : .661;
    clay(g, '#dbd0be').box(x, 46.701, -.035, w, 8.764, .378);
    clay(g).box(x, 49.267, .062, w + .173, .332, .332);
    clay(g, light).box(x, 51.128, .051, w + .197, .174, .343);
    for (let j = 1; j < 16; j++) {
      panel(clay(g, joint), x, 42.29 + .554 * j, w, .016, .162);
    }
    diamond(g, x, 50.497, .163, w * .706, .878);
    for (const s of [-1, 1]) {
      const q = x + s * .566;
      if (q < .175 || q > width - .175) continue;
      clay(g).box(q, 50.104, .005, .462, 1.564, .143);
      diamond(g, q, 50.125, .091, .351, .827);
    }
  }
  // The central raised cap follows a low ogee rather than a gable.
  const p = (i, d, z) => [half + (i - 8) * .178, 51.146 + .239 * (1 - Math.cos(i * Math.PI / 8)) + d, z];
  for (let i = 0; i < 16; i++) {
    const a = p(i, 0, .073), b = p(i + 1, 0, .073);
    clay(g).quad([a[0], 50.46, .073], [b[0], 50.46, .073], b, a);
    const c = p(i, 0, -.397), d = p(i + 1, 0, -.397);
    clay(g, buff).quad(c, a, b, d);
    clay(g).quad([d[0], 50.46, -.397], [c[0], 50.46, -.397], c, d);
    if (i === 0) g.quad([a[0], 50.46, -.397], [a[0], 50.46, .073], a, c);
    if (i === 15) g.quad([b[0], 50.46, .073], [b[0], 50.46, -.397], d, b);
    clay(g, light).quad(p(i, -.082, .088), p(i + 1, -.082, .088), p(i + 1, .012, .088), p(i, .012, .088));
    g.quad(p(i, -.171, .087), p(i + 1, -.171, .087), p(i + 1, -.126, .087), p(i, -.126, .087));
  }
  diamond(g, half, 51.009, .106, .527, .637);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) diamond(g, half + s * (.453 + j * .305), 51.031 - .097 * j, .091, .268, .296);
  }
  clay(g, ivory).box(half, 49.967, .069, 3.479, 1.193, .137);
}

function stores(g, r, wall) {
  for (let i = 0; i < 3; i++) {
    const a = piers[i] + .307, b = piers[i + 1] - .307, x = (a + b) / 2, w = b - a;
    const base = 35.446 + i * .051;
    wall.holes.push(hole(x, base, w, 40.784 - base));
    g.set(metal).box(x, (40.782 + base) / 2, -.461, w + .034, 40.809 - base, .173);
    for (let j = 0; j < 8; j++) {
      const c = a + w * (j + .5) / 8;
      panel(g.set(shade('#363d40', .877 + r() * .254), .149, .452), c, 39.994, w / 8 - .099, 1.087, -.362);
    }
    for (let j = 0; j < 4; j++) {
      const c = a + w * (j + .5) / 4;
      const mid = (base + 39.034) / 2, h = 39.034 - base;
      const door = j === 1 || j === 2;
      const tint = door ? '#273237' : '#39474c';
      panel(g.set(shade(tint, .913 + r() * .246), .129, .431), c, mid, w / 4 - .089, h - .343, -.363);
      panel(g.set('#212222'), c, 38.111, w / 4 - .063, .102, -.347);
      if (door) {
        g.set('#a59678', .38, .563).box(c + (j === 1 ? .411 : -.411), base + 1.038, -.288, .054, .31, .138);
      } else {
        panel(g.set('#706a5d'), c, base + .496, w / 4 - .124, .187, -.339);
        for (const s of [-1, 1]) {
          panel(g.set('#cda775', .353, .141, -.345), c + s * .354, base + 2.071, .064, .104, -.322);
        }
      }
    }
    g.set('#262321', .627, .291).box(x, 39.157, -.079, w + .142, .359, .548)
      .box(x, base + .082, -.082, w + .079, .164, .537);
    g.set('#393530', .624, .334).box(x, 39.339, .024, w + .264, .127, .649);
  }
  for (const x of piers) {
    clay(g).box(x, 37.961, -.023, .551, 5.721, .261);
    panel(clay(g, joint), x, 37.521, .015, 4.378, .119);
    for (let j = 0; j < 8; j++) panel(g, x, 35.928 + j * .561, .556, .014, .117);
    clay(g).box(x, 39.958, .051, .61, .982, .341);
    diamond(g, x, 40.144, .241, .457, .409);
    g.set(metal).box(x, 35.476, .018, .652, .641, .251);
  }
  for (const y of [40.774, 42.182]) {
    clay(g, light).box(half, y, .018, width + .025, .159, .432);
    clay(g, buff).box(half, y - .119, -.024, width, .078, .237);
  }
  g.set(metal).box(half, 41.466, .018, width - 1.259, 1.088, .136);
}

// Two projecting sign cases are visible in the 2025 approaches to
// Union. Only their silhouettes and colors can be resolved at this angle.
function blades(g) {
  g.push(6.938, 40.441, 1.317, 0, Math.PI / 2);
  g.set('#27231d', .612, .357).cyl(0, 0, 0, .652, .168, 20, 1, Math.PI / 2)
    .box(.837, .374, 0, .954, .067, .074);
  for (const s of [-1, 1]) {
    g.set('#a28555', .468, .413).tor(0, 0, .086 * s, .553, .031, 4, 18, 0);
  }
  g.pop();
  g.push(width - 6.917, 39.918, 1.498, 0, Math.PI / 2);
  g.set(metal, .58, .341).box(0, 0, 0, 1.267, 1.247, .197)
    .box(.825, .456, 0, 1.378, .086, .109)
    .box(.825, -.383, 0, 1.378, .086, .103);
  g.set('#138a86', .513, .146, -.562).box(0, .105, 0, 1.139, .901, .223);
  g.set('#bd3936', .452, .187, -.556).box(0, -.452, 0, 1.139, .191, .212);
  g.pop();
}

function back(g, W) {
  const brick = () => g.set('#94543f', .898, 0, 0, 16);
  brick().box(half, 41.907, -depth + .081, width, 15.124, .393);
  clay(g, '#a69b88').box(half, 49.544, -depth + .051, width + .081, .184, .486);
  for (const x of [.107, width - .063]) {
    brick().box(x, 42.063, -depth / 2, .441, 15.641, depth + .059);
    clay(g, '#a9937e').box(x, 49.962, -depth / 2, .477, .176, depth + .048);
  }
  g.push(half, 0, -depth - .123, 0, Math.PI);
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.894;
    for (const y of [41.457, 45.943]) {
      panel(g.set('#493d33'), x, y, 1.714, 2.342, .004);
      for (const s of [-1, 1]) panel(g.set('#3e4a4e', .137, .436), x + s * .376, y, .669, 2.114, .018);
      clay(g, '#957951').box(x, y - 1.174, .007, 1.791, .098, .211);
    }
    if (i % 2 === 0) {
      panel(g.set('#574c3f'), x, 37.591, 1.796, 2.609, .008);
      panel(g.set('#817566'), x, 37.593, 1.641, 2.469, .017);
    }
  }
  g.pop();
  g.set(roofColor(W, 480), .883, 0, 0, 5).quad([.018, 49.853, -.024], [width, 49.851, -.024],
    [width, 49.098, -depth], [.018, 49.104, -depth]);
  // Small central plant and three taller units at the high alley end.
  for (const [u, v, w, d, y] of [[-68.069, 35.773, 1.218, 1.383, 51.428],
    [-64.539, 31.653, 1.011, 1.111, 50.465], [-54.828, 31.944, 1.037, 1.154, 50.426],
    [-68.958, 54.87, 2.798, 4.367, 52.776], [-62.554, 56.4, 1.057, 1.634, 52.87],
    [-51.273, 54.816, 3.459, 4.449, 52.649]]) {
    const x = S - u, z = F - v;
    const masonry = y > 52;
    const draw = () => {
      if (masonry) brick();
      else g.set('#8c867c', .684, .216);
      g.box(x, (48.915 + y) / 2, z, w, y - 48.915, d);
      g.set('#ada596', .663, .185).box(x, y, z, w + .111, .105, d + .107);
    };
    if (masonry) draw();
    else g.roofUnit(draw);
  }
}

function lettering(mesh) {
  function sign(name, y, v, w, h, material) {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), material);
    sign.position.set(S - half, y, v);
    sign.name = name;
    sign.rotation.y = Math.PI;
    sign.receiveShadow = true;
    mesh.add(sign);
  }
  const band = paintSign(2056, 104, '#902a2b', p => {
    const text = 'S. H. KRESS & CO. 5 – 10 – 25 CENT STORE';
    p.font = '58px serif';
    // Set out the lettering with extra tracking across the long panel.
    const advance = c => c === ' ' ? .79 : c === '.' ? .498 : 1;
    const step = 1901 / [...text].reduce((sum, c) => sum + advance(c), 0);
    let x = 77;
    for (const c of text) {
      const w = advance(c) * step;
      p.fillStyle = '#4d191b';
      p.fillText(c, x + w / 2 + 1.5, 56);
      p.fillStyle = '#d2ac6a';
      p.fillText(c, x + w / 2, 54);
      x += w;
    }
  }, .052);
  sign('kress_cents', 41.466, F - .098, width - 1.383, .977, band);
  const name = paintSign(632, 204, '#ded4c1', p => {
    p.font = 'bold 163px serif';
    const word = 'KRESS';
    for (let i = 0; i < word.length; i++) {
      const x = 84 + 117 * i, y = 94 + 4.76 * (2 - i) ** 2;
      p.fillStyle = '#857965';
      p.fillText(word[i], x + 3, y + 5, 116);
      p.fillStyle = '#f1e8d7';
      p.fillText(word[i], x, y, 116);
    }
  }, 0);
  sign('kress_relief', 49.967, F - .148, 3.351, 1.077, name);
}

export function kress(W, add) {
  const g = new Geo(), r = rng(417);
  g.push(S, 0, F, 0, Math.PI);
  const wall = rect(0, 33.937, width, 50.461);
  stores(g, r, wall);
  upperWindows(g, r, wall);
  crown(g);
  clay(g);
  solid(g, wall, -.512, .512);
  blades(g);
  back(g, W);
  g.pop();
  const mesh = add(g, 215.3, 0, -282.8, -1.153);
  mesh.name = 'kress_gay_street';
  mesh.material = lit();
  lettering(mesh);
}
