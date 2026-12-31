// Miller's Building, 445 South Gay Street. This is one frontage over two
// roof structures. Local +u follows Gay south, +v follows Union west.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit, shade } from './crossover.js';
import { hole, rect, solid } from './market.js';
import { unionCabinets, unionSigns } from './unionSignals.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const N = -25.651, S = 12.837, F = 20.202, R = 57.195;
const red = '#954c37', pale = '#cfbda1', metal = '#383635', frame = '#d1d3cb';
const brick = (g, tint = red) => g.set(tint, .911, 0, 0, 16);
const stone = (g, tint = pale) => g.set(tint, .91, 0, 0, 15);
const panel = (g, x, y, w, h, z) => {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2;
  g.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z]);
};

// Three lights under a transom. Clear center lights on Gay reflect much
// more sky than the smaller sash on the south wall, which face a tower.
function sash(g, r, wall, x, sill, height, w, gay) {
  wall.holes.push(hole(x, sill, w, height));
  const mid = sill + height / 2;
  const col = gay ? (sill < 44 ? '#667679' : '#92b2bf') : '#525e60';
  const tint = shade(col, .758 + r() * .465);
  panel(g.set(tint, .142, .38, r() < .255 ? -.19 : 0), x, mid, w + .067, height + .058, -.498);
  g.set(frame, .48, .193);
  for (const s of [-1, 1]) {
    panel(g, x + s * (w / 2 - .052), mid, .104, height, -.461);
    panel(g, x + s * w * .227, mid, .104, height, -.455);
    panel(g, x, mid + s * (height / 2 - .047), w, .094, -.446);
    panel(g.set(metal), x + s * w * .37, mid - .181, w * .211, .062, -.457);
    g.set(frame, .48, .193);
    if (r() < .28) {
      panel(g.set('#abab9e', .767), x + s * w * .36, mid + .637, w * .209, .241, -.482);
      g.set(frame, .48, .193);
    }
  }
  panel(g, x, mid + height / 2 - .777, w - .102, .109, -.439);
  stone(g, '#a88e70').box(x, sill - .045, -.312, w + .136, .09, .459);
  stone(g, '#af9b80').box(x, sill + height + .167, -.253, w + .139, .309, .219);
  panel(stone(g, '#82705e'), x, sill + height + .085, w, .039, -.133);
  // Thin vertical inserts in the brick spandrels.
  for (const s of [-1, 1]) panel(stone(g), x + s * w * .235, sill + height + .628, .079, .678, -.268);
}

// Stone roundels with a raised center. Only the front is visible below
// the capitals and cornice.
function roundel(g, x, y, z, radius, tall = 1) {
  const point = (j, r, a) => [x + radius * r * Math.cos(j * Math.PI / 5), y + radius * r * tall * Math.sin(j * Math.PI / 5), z + a];
  const dark = '#9e876e';
  for (let i = 0; i < 10; i++) {
    stone(g, dark).tri([x, y, z + .047], point(i, .53, .01), point(i + 1, .53, .01));
    stone(g).quad(point(i, .53, .01), point(i, 1, 0), point(i + 1, 1, 0), point(i + 1, .53, .01));
  }
}

function arch(g, r, wall, x, w, gay) {
  const half = w / 2, bottom = 55.838, spring = gay ? 57.264 : 57.61;
  const top = spring + half;
  wall.holes.push(hole(x, bottom, w, top - bottom, 2));
  panel(g.set(gay ? '#89a8b6' : '#515553', .118, .427, r() < .173 ? -.151 : 0),
    x, (bottom + top) / 2, w + .054, top - bottom + .04, -.503);
  stone(g).box(x, bottom - .036, -.288, w + .133, .099, .368);
  // Recessed white half-round sash and a concentric brick hood with
  // a projecting lip. The segments match the through-opening in the wall.
  const p = (j, radius, z) => [x + Math.cos(j * Math.PI / 14) * radius, spring + Math.sin(j * Math.PI / 14) * radius, z];
  const hood = half + (gay ? .583 : .503);
  for (let i = 0; i < 14; i++) {
    const arc = (a, b, z, t) => g.quad(p(i, a, z), p(i, b, t), p(i + 1, b, t), p(i + 1, a, z));
    g.set(frame, .415, .224);
    arc(half * .464, half * .464 + .117, -.458, -.458);
    arc(half - .128, half, -.449, -.449);
    brick(g, i % 2 ? '#8c3e2c' : '#9f4d34');
    arc(half, hood, -.281, -.162);
    brick(g, '#793525');
    arc(hood - .117, hood - .117, -.161, .035);
    brick(g);
    arc(hood - .117, hood, .035, .035);
    arc(hood, hood, .035, -.319);
    // Infill behind each arch follows the extrados. The carved panel
    // at the front changes to plain buff masonry along Union.
    const a = p(i, hood, -.219), b = p(i + 1, hood, -.219);
    stone(g, gay ? '#c0a98a' : '#ab8667').quad(a, [a[0], 60.247, a[2]], [b[0], 60.247, b[2]], b);
  }
  g.set(frame, .399, .193);
  for (const s of [-1, 1]) {
    for (const a of [.234 * w + .042, half - .056]) {
      panel(g, x + s * a, (bottom + spring) / 2, .119, spring - bottom, -.452);
    }
    panel(g, x + s * w * .372, spring, w * .247, .106, -.431);
  }
  for (const i of [2.8, 5.6, 8.4, 11.2]) {
    const a = p(i, half * .522, -.446), b = p(i, half - .07, -.446);
    const dx = .064 * Math.sin(i * Math.PI / 14), dy = -.064 * Math.cos(i * Math.PI / 14);
    g.quad([a[0] - dx, a[1] - dy, a[2]], [a[0] + dx, a[1] + dy, a[2]],
      [b[0] + dx, b[1] + dy, b[2]], [b[0] - dx, b[1] - dy, b[2]]);
  }
  if (gay) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const c = x + side * (1.478 + j * .374), y = 59.87 - j * .224;
        roundel(g, c, y, -.154, .162);
      }
    }
  }
  stone(g).box(x, spring + hood + .022, -.067, .453, .682, .498);
  roundel(g, x, spring + hood - .101, .189, .196);
}

function pier(g, x, w, striped, gay) {
  const cap = gay ? 57.332 : 57.727;
  brick(g).box(x, (42.153 + cap) / 2, -.188, w, cap - 42.153, .469);
  stone(g).box(x, 42.432, -.052, w + .226, .431, .608)
    .box(x, 42.721, -.061, w + .107, .167, .532);
  if (striped) {
    for (let j = 0; j < 11; j++) {
      const y = 43.816 + j * 1.405;
      panel(stone(g), x, y, w + .012, .244, .057);
      panel(stone(g, '#b69d7d'), x, y, w - .097, .076, .063);
    }
  }
  const color = striped ? pale : '#c6b190';
  stone(g, color).box(x, cap - .189, -.029, w + .037, .476, .377)
    .box(x, cap + .116, .014, w + .332, .148, .442);
  for (const s of [-1, 1]) roundel(g, x + s * (w / 2 + .099), cap - .084, .249, .223);
  stone(g).box(x, (cap + 60.365) / 2, -.226, w * .869, 60.355 - cap, .248);
  if (striped) {
    brick(g).box(x, cap + .614, -.068, w * .64, 1.272, .186);
    stone(g).box(x, 59.414, -.037, w * .911, 1.471, .41);
  }
  roundel(g, x, 59.451, striped ? .179 : -.081, w * .423, 1.289);
}

function cornice(g, centers, length, gay) {
  const x = length / 2;
  stone(g, '#a48868').box(x, 60.211, -.087, length + .091, .181, .602);
  stone(g, pale).box(x, 60.517, -.017, length + .257, .46, .758)
    .box(x, 60.812, .012, length + .437, .148, .931);
  // Cross-braced attic panels below a cantilevered metal cornice.
  for (const c of centers) {
    const count = gay ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const t = c + (i - (count - 1) / 2) * 2.197;
      panel(g.set(frame), t, 61.411, 1.635, 1.004, -.265);
      panel(g.set('#22242a'), t, 61.411, 1.532, .894, -.252);
      g.set(frame);
      panel(g, t, 61.411, .053, .894, -.219);
      for (const s of [-1, 1]) {
        const u = t + s * .379;
        for (const a of [-1, 1]) {
          const l = 61.411 - a * .448, r = 61.411 + a * .448;
          g.quad([u - .376, l - .034, -.235], [u + .376, r - .034, -.235],
            [u + .376, r + .034, -.235], [u - .376, l + .034, -.235]);
        }
      }
    }
  }
  // Butt joint at the intersection, so the two outboard aprons
  // meet without coplanar overlap.
  const beam = (y, d, h, tint) => {
    const l = gay ? -d : 0, r = gay ? length : length - .317;
    g.set(tint, .627, .334).box((l + r) / 2, y, (d - .317) / 2, r - l, h, d + .317);
  };
  beam(62.008, .184, .211, metal);
  beam(62.296, 1.049, .384, '#282524');
  beam(62.556, 1.095, .153, '#48433e');
  beam(62.699, 1.149, .136, '#9f9180');
  const n = Math.round(length / .614);
  for (let j = 0; j < n; j++) {
    const u = (j + .43) * length / n;
    if (j % 4 === 1) {
      g.set('#71665a', .58, .226).box(u, 62.347, 1.071, .211, .399, .151);
    } else {
      g.set('#141516').tri([u - .088, 62.196, 1.058], [u + .088, 62.196, 1.058], [u, 62.421, 1.058]);
    }
  }
}

function upper(g, r, length, gay) {
  const count = gay ? 6 : 8;
  const pitch = gay ? 6.398 : 4.408, w = gay ? 3.792 : 2.353;
  const centers = Array.from({ length: count }, (_, i) => length / 2 + (i + .5 - count / 2) * pitch);
  const wall = rect(.011, 42.193, length - .014, 62.684);
  for (const x of centers) {
    for (const [y, h] of [[42.594, 3.172], [47.034, 3.138], [51.42, 3.144]]) {
      sash(g, r, wall, x, y, h, w, gay);
    }
    arch(g, r, wall, x, w, gay);
  }
  brick(g);
  solid(g, wall, -.673, .388);
  for (let i = 0; i <= count; i++) {
    const striped = !i || i === count || (gay && i === 3);
    const width = striped ? (gay ? 1.252 : 1.073) : gay ? .979 : .694;
    const x = i === 0 ? width / 2 : i === count ? length - width / 2 : centers[i] - pitch / 2;
    pier(g, x, width, striped, gay);
  }
  stone(g, '#c6ac8b').box(length / 2, 59.801, -.232, length, .698, .139);
  cornice(g, centers, length, gay);
}

function awning(g, x, w, cruze) {
  const left = x - w / 2, right = x + w / 2;
  const rim = cruze ? '#812326' : '#112e63';
  const canvas = cruze ? '#b74847' : '#16498a';
  const n = Math.round(w / .417);
  for (let i = 0; i < n; i++) {
    const l = left + w * i / n, r = left + w * (i + 1) / n;
    g.set(i % 2 ? canvas : shade(canvas, .947)).quad([l, 38.196, 1.119], [r, 38.196, 1.119],
      [r, 39.014, -.147], [l, 39.014, -.147]);
  }
  g.set(rim).box(x, 38.106, 1.089, w, .19, .064);
  for (const end of [left, right]) {
    g.tri([end, 38.026, 1.105], [end, 38.026, -.16], [end, 39.017, -.16]);
  }
}

function lobby(g, x, w, base) {
  const mid = (38.53 + base) / 2;
  stone(g, '#a28d78').box(x, mid, -2.978, w + .056, 38.53 - base, .174);
  stone(g, '#b2a28f').box(x, base - .106, -1.547, w + .077, .214, 2.981)
    .box(x, 38.472, -1.474, w + .099, .168, 2.943);
  g.set('#2a2724').box(x, base + 1.304, -2.824, 1.949, 2.624, .122);
  for (const s of [-1, 1]) {
    stone(g, '#b1a592').box(x + s * (w / 2 + .044), mid, -1.528, .181, 38.549 - base, 2.936);
    panel(g.set('#424e4d', .146, .338), x + s * .474, base + 1.324, .842, 2.24, -2.758);
  }
  for (const q of [-1, 0, 1]) {
    const a = x + q * (w / 2 - .091);
    g.set('#342824', .497, .354).bar([a, base + .797, -.151], [a, base + 1.056, -1.93], .032, 6);
    for (const z of [-.257, -1.807]) {
      g.bar([a, base, z], [a, base + .766 - z * .149, z], .027, 6, 1, true);
    }
  }
}

function shops(g, length, gay) {
  const n = gay ? 6 : 8, pitch = gay ? 6.396 : 4.408;
  const wall = rect(0, 33.447, length, 40.982);
  const light = '#c5bdb0';
  for (let i = 0; i < n; i++) {
    // The first Gay jamb shifts inward to make room for the two
    // building plaques. Its opposite jamb still lines up with the pier.
    const setback = gay && i === 0 ? .697 : 0;
    const x = length / 2 + (i + .5 - n / 2) * pitch + setback / 2;
    const w = gay ? 4.726 - setback : 2.854;
    const cruze = gay && (i === 3 || i === 4);
    const open = gay && (i === 1 || i === 4);
    const base = gay ? 35.151 : 35.152 + (length - x) * .017;
    const bottom = open ? base : 36.108, top = 40.925;
    wall.holes.push(hole(x, bottom, w, top - bottom));
    if (open) lobby(g, x, w, base);
    const low = open ? 38.421 : bottom;
    panel(g.set('#16171b'), x, (top + low) / 2, w + .079, top - low + .021, -.327);
    for (let j = 0; j < 3; j++) {
      const t = x + (j - 1) * w / 3;
      panel(g.set(j % 2 ? '#333f42' : '#293842', .134, .437), t, 39.908, w / 3 - .077, 1.937, -.316);
      panel(g.set('#2b2d2c'), t, 40.187, w / 3 - .052, .058, -.304);
      if (open) continue;
      panel(g.set(cruze ? '#535453' : '#344349', .14, .423), t, 37.494, w / 3 - .078, 2.61, -.314);
      panel(g.set('#5f625f', .207, .397), t - w * .111, 37.491, w * .023, 2.571, -.306);
      if (cruze) {
        panel(g.set('#b2a792', .57), t, 36.398, w / 3 - .152, .255, -.308);
        panel(g.set('#d9b179', .5, 0, -.42), t, 37.699, .119, .074, -.305);
      }
    }
    if (!open) stone(g, '#887763').box(x, bottom - .054, -.091, w + .043, .112, .451);
    if (cruze && !open) {
      g.set('#db3230', .21, .063, -.347).tor(x, 37.022, -.211, .435, .039, 5, 14, 0);
      g.set('#5d5145', .626).box(x, 36.405, -.178, 1.053, .219, .081);
    }
    awning(g, x, w + .145, cruze);
  }
  stone(g, light);
  solid(g, wall, -.689, .701);
  for (let i = 0; i <= n; i++) {
    const edge = !i || i === n;
    const x = !i ? .488 : i === n ? length - .488 : length / 2 + (i - n / 2) * pitch;
    const w = edge ? .857 : 1.378;
    stone(g, '#b6ac9e').box(x, 35.102, -.023, w, 1.465, .156);
    stone(g, '#dfd6c7').box(x, 40.581, .032, w + .064, .662, .153);
    for (const s of [-1, 1]) {
      const u = x + s * w * .196;
      panel(stone(g, '#9a8c77'), u, 40.553, .179, .182, .111);
      stone(g).box(u, 40.544, .114, .124, .126, .053, 0, 0, Math.PI / 4);
    }
  }
  brick(g).box(length / 2, 41.559, -.173, length, 1.154, .495);
  stone(g, '#816953').box(length / 2, 42.061, -.028, length + .056, .178, .439);
  stone(g, '#d8cdb6').box(length / 2, 42.245, .061, length + .329, .215, .632);
}

// Two roof falls meet a party wall at the old store division. The tall
// enclosure and the lower service wing have independent surveyed extents.
function back(g, W) {
  const length = R - F;
  brick(g, '#864b39').box(N + .113, 48.755, (R + F) / 2, .391, 30.614, length)
    .box((N + S) / 2, 49.302, R - .034, S - N, 31.376, .371);
  stone(g, '#947e68').box((N + S) / 2, 65.201, R - .065, S - N + .082, .49, .526);
  for (const x of [-23.844, -19.28, -14.636, -10.068, -5.54, -.883, 3.713, 8.272, 12.396]) {
    brick(g, '#824433').box(x, 50.47, R + .119, .548, 28.845, .329);
  }
  for (const y of [41.76, 60.32, 64.77]) {
    brick(g, '#733b2a').box((N + S) / 2, y, R + .112, S - N, .187, .379);
  }
  stone(g, '#796954').box((N + S) / 2, 35.416, R + .132, S - N, 1.856, .421);
  // Short brick returns above the street cornice.
  brick(g, '#744533').box((S + N) / 2, 63.24, F + .248, S - N, 1.477, .387)
    .box(S - .089, 63.19, (F + R) / 2, .421, 1.263, R - F);
  const seam = -6.236;
  const roof = (u0, u1, y00, y10, y01, y11, seed) => {
    g.set(roofColor(W, seed), .887, 0, 0, 5).quad([u0, y00, F + .071], [u0, y01, R - .027],
      [u1, y11, R - .027], [u1, y10, F + .071]);
  };
  roof(N, seam, 64.035, 64.033, 62.713, 62.672, 850);
  roof(seam, S, 63.766, 63.707, 64.358, 63.696, 525);
  brick(g, '#8c5a42').box(seam, 63.511, (F + R) / 2, .711, 2.995, length - .197);
  g.set('#a69c8d').box(seam, 65.036, (F + R) / 2, .794, .132, length - .131);
  g.set('#b7ad9a').box((N + seam) / 2, 64.188, F + .264, seam - N, .482, .347);
  for (const [u, v, w, d, h] of [[-20.51, 38.726, 13.943, 18.16, 69.378],
    [-12.991, 54.511, 13.162, 5.362, 68.012], [-2.687, 54.547, 7.11, 3.474, 67.981]]) {
    brick(g, '#754f3f').box(u, (62.298 + h) / 2, v, w, h - 62.298, d);
    g.set(roofColor(W, 850), .749, .065, 0, 5).box(u, h, v, w + .101, .124, d + .109);
  }
  for (const [u, v, w, d, h] of [[-13.104, 33.018, 1.129, 4.428, 69.29],
    [-12.989, 43.214, 1.05, 3.715, 68.934], [-4.786, 50.1, 2.637, 2.819, 65.703],
    [4.654, 55.461, 3.106, 1.241, 65.517]]) {
    g.set('#86837b', .63, .204).box(u, (62.633 + h) / 2, v, w, h - 62.633, d);
  }
}

// Blade projects from the pier separating the two red canopies. This
// simple cone silhouette and hand-set tenant name use no logo imagery.
const blade = [-12.893, 39.93, 18.965];
function signs(g) {
  g.set('#76543b', .675, .37).box(S - .649, 36.727, F - .013, 1.096, .632, .137)
    .box(S + .012, 36.727, F + .691, .135, .633, 1.113);
  g.push(...blade, 0, Math.PI / 2);
  for (const y of [-.619, .365]) {
    g.set('#882b28', .577, .276).box(-.829, y, 0, .968, .088, .105)
      .box(-1.199, y, 0, .109, .216, .249);
  }
  const shape = [[-.481, .254], [-.385, -.339], [-.079, -1.152], [.048, -1.151],
    [.391, -.316], [.481, .247], [.439, .585], [.338, .829], [.229, 1.09], [.133, 1.138],
    [.039, .927], [-.181, .821], [-.281, .613], [-.448, .442]];
  g.set('#f2d4b3').plate(shape, .149, .007);
  g.set('#b71326', .487, .075, -.224)
    .plate(shape.slice(5).concat([[-.398, .191]]), .163, .004, 0, .017, 0, 0, 0, 0, .904, .934);
  for (const side of [-1, 1]) {
    const z = side * .087;
    g.set('#8f643a').tri([-.296, -.343, z], [.292, -.343, z], [-.012, -1.104, z]);
    for (let j = 0; j < 4; j++) {
      const radius = .419 - j * .073, x = j * .037, y = .256 + .194 * j;
      const p = i => [x + radius * Math.cos(i * Math.PI / 6), y + .137 * Math.sin(i * Math.PI / 6), z + side * j * .009];
      g.set(j % 2 ? '#d21929' : '#df2934', .506, .082, -.378);
      for (let i = 0; i < 12; i++) g.tri([x, y, z + side * j * .009], p(i), p(i + 1));
    }
  }
  g.set('#492d2b').box(0, -.094, 0, .941, .533, .236);
  g.pop();
}

function lettering(mesh) {
  function add(name, u, y, v, yaw, w, h, material) {
    const sign = new T.Mesh(new T.PlaneGeometry(w, h), material);
    sign.position.set(u, y, v);
    sign.rotation.y = yaw;
    sign.receiveShadow = true;
    sign.name = name;
    mesh.add(sign);
  }
  const marker = paintSign(352, 195, '#725038', p => {
    p.fillStyle = '#261b13';
    p.font = 'bold 77px serif';
    p.fillText('MILLER’S', 176, 53, 328);
    p.fillText('BUILDING', 176, 143, 328);
  }, 0);
  add('millers_gay_plaque', S - .649, 36.727, F - .091, Math.PI, 1.086, .613, marker);
  add('millers_union_plaque', S + .089, 36.727, F + .691, Math.PI / 2, 1.099, .613, marker);
  const name = paintSign(336, 189, '#492d2b', p => {
    p.fillStyle = '#f9eee3';
    p.font = 'bold italic 90px serif';
    p.fillText('Cruze', 168, 48, 318);
    p.fillText('Farm', 168, 139, 319);
  }, .37);
  for (const s of [-1, 1]) {
    add('cruze_farm_' + s, blade[0] + s * .126, blade[1] - .094, blade[2], s * Math.PI / 2, .929, .526, name);
  }
}

export function millers(W, add) {
  const g = new Geo(), r = rng(445);
  for (const gay of [true, false]) {
    const length = gay ? S - N : R - F;
    g.push(S, 0, gay ? F : R, 0, gay ? Math.PI : Math.PI / 2);
    shops(g, length, gay);
    upper(g, r, length, gay);
    g.pop();
  }
  back(g, W);
  signs(g);
  const posts = unionCabinets(g, W, 'west');
  const mesh = add(g, 215.3, 0, -282.8, -1.153);
  mesh.name = 'millers_building';
  mesh.material = lit();
  lettering(mesh);
  unionSigns(mesh, posts, 'west');
}
