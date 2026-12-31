// Church Street United Methodist at Henley. The center of the nave is
// v=1.08. The north entrance was rebuilt after the 2016 laser survey.
import * as T from 'three';
import { Geo, mix, propMat } from './common.js';
import { poly } from './church.js';
import { solid, rect } from './market.js';
import { roofColor } from './roofColor.js';
import { paintSign, signArrow } from './signs.js';

const X = -19.5, Z = 356, A = .421, C = Math.cos(A), S = Math.sin(A), Q = Math.PI / 2;
const point = (x, y, v) => [X + x * C + v * S, y, Z - x * S + v * C];
const at = (x, v) => [X + x * C + v * S, Z - x * S + v * C];
const sides = [-1, 1], trim = '#d5c6ae', ashlar = '#c9b697', slate = '#706b60';
const iron = '#292d30', dark = '#26262a', copper = '#454849', stone = G => G.set(ashlar, .92, 0, 0, 13);
const dressed = G => G.set(trim, .8, 0, 0, 5);
const ironwork = G => G.set(iron, .5, .41);
const lanterns = [[17.72, 35.74, -28.44], [17, 35.23, -42.2]];
export const METHODIST_LAMPS = [...lanterns, [35.03, 40.49, -24]].map(p => point(...p));

// The paired lancets of the tower are open. Smaller stone surrounds on
// the walls use the same pointed head over a recessed pane or oak door.
function outline(x, y, w, h) {
  const r = w / 2, a = y + h - r * 1.5;
  const path = [[x - r, y], [x + r, y]];
  for (let i = -5; i <= 5; i++) {
    const t = 1 - Math.abs(i) / 5;
    path.push([x - Math.sign(i) * r * (1 - t * t), a + r * 1.5 * (1.35 * t - .35 * t * t)]);
  }
  return path;
}

function lancet(G, x, y, w, h, kind = 'window') {
  const opening = outline(x, y, w, h), pad = Math.min(.25, w * .123);
  if (kind !== 'open') {
    if (kind === 'oak') G.set('#653424', .66);
    else G.set('#323442', .32, .32, -.081);
    G.tri(...[opening[0], opening[1], opening[2]].map(p => [...p, .042]));
    for (let k = 2; k + 1 < opening.length; k++)
      G.tri(...[opening[0], opening[k], opening[k + 1]].map(p => [...p, .042]));
  }
  const ring = (a, b, z, d) => {
    const outer = outline(x, y, w + 2 * a, h + a * 1.38);
    const inner = outline(x, y, w + 2 * b, h + b * 1.38);
    for (let i = 1; i < outer.length; i++)
      G.quad([...outer[i], z], [...outer[i - 1], z], [...inner[i - 1], d], [...inner[i], d]);
  };
  dressed(G); ring(0, pad * .63, .04, .19);
  G.set('#816f59'); ring(pad * .63, pad * .73, .19, .125);
  dressed(G); ring(pad * .73, pad, .125, .18);
  G.set('#645849'); ring(pad, pad, .18, 0);
  const head = y + h - w * .75;
  if (kind === 'oak') {
    G.set('#39201b').box(x, (y + head) / 2, .074, .084, head - y, .092);
    for (let j = 0; j < 2; j++) G.box(x, head - j * 1.25, .066, w, .097, .088);
    for (const d of sides) G.set('#a68950', .44, .55).box(x + d * .14, y + .92, .134, .043, .36, .071);
    return;
  }
  dressed(G).box(x, (y + head) / 2, 0, w * .082, head - y, .29)
    .box(x, y + .04, .04, w + pad * 2, .105, .28);
  for (const d of sides) G.bar([x, head, .1], [x + w * .39 * d, head + w * .35, .1], .056, 4, 1, true);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    G.tor(x + w * .147 * Math.sin(a), head + w * (.286 + .161 * Math.cos(a)), .11,
      w * .134, w * .024, 3, 7, 0);
  }
}

function casement(G, x, y, w, h, n = 2) {
  G.set('#333334', .37, .28, -.085).quad([x - w / 2, y, .04], [x + w / 2, y, .04],
    [x + w / 2, y + h, .04], [x - w / 2, y + h, .04]);
  dressed(G);
  for (let j = 0; j <= n; j++) G.box(x + w * (j / n - .5), y + h / 2, .071, .089, h, .12);
  for (const f of [0, .67, 1]) G.box(x, y + f * h, .081, w + .21, .109, .14);
}

// Stepped buttresses and four octagonal turrets, one carrying the lantern.
function tower(G) {
  const radius = 3.71;
  G.push(.42, 0, 1.08);
  stone(G).box(0, 43.06, 0, 7.44, 24.16, 7.44);
  G.set('#534939').box(0, 55.07, 0, 7.59, .19, 7.59);
  G.set(dark).box(0, 59.82, 0, 3.74, 9.54, 3.74);
  for (let i = 0; i < 4; i++) {
    G.push(0, 0, 0, 0, i * Q).push(0, 0, radius);
    const belfry = rect(-radius, 55.13, radius, 65.1);
    for (const d of sides) {
      const x = 1.43 * d;
      belfry.holes.push(new T.Path(outline(x, 55.56, 2.27, 6.44).map(p => new T.Vector2(...p))));
      lancet(G, x, 55.56, 2.27, 6.44, 'open');
      stone(G).box(1.01 * d, 45.72, .13, 1.83, 15.71, .28);
      dressed(G).box(1.63 * d, 46.01, .29, .13, 15.48, .174);
      for (let j = 0; j < 4; j++) dressed(G).box((.34 + .354 * j) * d, 53.63, .29, .16, .38, .159);
      G.set('#242321').box(d * .98, 48.23, .28, .32, .86, .06);
      const u = 3.23 * d;
      for (const [a, b, w, v] of [[34.1, 44.3, 1.32, 1.29], [44.3, 48.54, 1.24, 1.1],
        [48.54, 54.45, 1.16, .94], [54.45, 57.86, .97, .64], [57.86, 60.29, .92, .48]]) {
        stone(G).box(u, (a + b) / 2, v / 2 - .15, w, b - a, v);
        G.set(slate).box(u, b, v / 2 - .13, w + .061, .121, v + .091, .051);
      }
      for (const [a, b, z] of [[54.43, 1.13, .9], [60.3, .72, .44]]) {
        dressed(G);
        solid(G, poly([[u - .48, a], [u, a + b], [u + .48, a]]), z - .58, .63);
        for (const t of sides) G.set(slate).bar([u, a + b, z + .066], [u + .47 * t, a, z + .066], .079);
      }
      // Square merlons between the corner turrets.
      stone(G).box(d * 1.63, 65.73, -.19, .93, 1.34, .39);
      G.set(slate).box(d * 1.63, 66.42, -.19, .98, .096, .43);
    }
    stone(G); solid(G, belfry, -.47, .47);
    G.set('#665948').box(0, 63.56, -.05, 7.47, .21, .38);
    dressed(G).box(0, 55.33, .126, 5.64, .22, .42);
    stone(G).box(0, 65.78, -.18, .73, 1.37, .46);
    G.set('#857056').box(0, 63.89, .069, .24, 5.31, .19);
    G.pop().pop();
  }
  G.set('#584f43').box(0, 64.45, 0, 6.66, .14, 6.66);
  for (const x of sides) for (const z of sides) {
    const tall = x > 0 && z > 0;
    G.push(2.89 * x, 0, 2.89 * z);
    stone(G).cyl(0, 65.75, 0, 1.16, 3.55, 8);
    dressed(G).cyl(0, 67.58, 0, 1.18, .22, 8, .82);
    if (tall) {
      for (let i = 0; i < 8; i++) {
        const a = i * Q / 2;
        G.push(0, 0, 0, 0, a);
        dressed(G).box(0, 69.82, 1.12, .174, 4.83, .18);
        for (const d of sides) G.bar([0, 70.35, 1.12], [d * .42, 70.75, .94], .045);
        G.pop();
      }
      G.set(copper).cyl(0, 70.88, 0, 1.17, .23, 8).cyl(0, 71.74, 0, .92, 1.67, 8)
        .cyl(0, 72.53, 0, 1.14, .16, 8).dome(0, 72.6, 0, 1.03, 8, 4, .94)
        .sph(0, 73.78, 0, .16, 8, 4).cyl(0, 75.2, 0, .071, 3.47, 6, .15);
    }
    G.pop();
  }
  G.pop();
}

// Ridge along the long axis, slate planes over the stone gables.
function hall(G, x, v, length, width, eave, top, angle = 0) {
  const a = length / 2, b = width / 2;
  G.push(x, 0, v, 0, angle);
  stone(G).box(0, (eave + 21) / 2, 0, length, eave - 21, width);
  for (const d of sides) {
    const z = d * (b + .102);
    stone(G).tri([a * d, eave, b], [a * d, eave, -b], [a * d, top, 0]);
    G.set(slate, .85, 0, 0, 8).quad([-a, eave, z], [a, eave, z], [a, top, 0], [-a, top, 0]);
    G.set('#675a4b').box(0, eave, d * b, length + .1, .16, .31);
    for (const r of sides) dressed(G).bar([a * r, top, 0], [a * r, eave, z], .151, 4);
  }
  G.set(slate).box(0, top, 0, length, .12, .18).pop();
}

function nave(G) {
  hall(G, -19.38, 1.08, 33.8, 13.25, 49.85, 54);
  hall(G, -41.44, 1.08, 10.32, 12.9, 48.41, 52.49);
  for (const d of sides) {
    const turn = d > 0 ? 0 : Math.PI;
    G.push(-14.52, 0, 1.08 + d * 6.625, 0, turn);
    for (const t of [-1.5, -.5, .5, 1.5]) lancet(G, t * 5.23, 41.83, 1.36, 6.28);
    for (const t of [-2, -1, 0, 1, 2]) {
      stone(G).box(t * 5.23, 44.88, .17, .69, 9.86, .57);
      dressed(G).box(t * 5.23, 49.65, .21, .81, .15, .62);
    }
    // The aisle roofs step down below the clerestory.
    G.set(slate, .9, 0, 0, 8).quad([-10.4, 41.53, 0], [10.4, 41.53, 0],
      [10.4, 40.59, 2.69], [-10.4, 40.59, 2.69]);
    stone(G).box(0, 35.21, 1.28, 20.8, 10.77, 2.72);
    for (let j = -2; j < 3; j++) {
      G.push(j * 3.84, 0, 2.64); casement(G, 0, 37.64, 1.19, 2, 2); G.pop();
    }
    G.pop();
    // Projecting transept with grouped lancets.
    G.push(-29.43, 0, 1.08 + d * 9, 0, turn);
    stone(G).box(0, 38.01, 0, 10.46, 20.73, 5.67);
    G.set(slate).box(0, 48.39, 0, 10.62, .199, 5.7);
    G.push(0, 0, 2.87);
    stone(G); solid(G, poly([[-2.7, 48.36], [0, 49.48], [2.7, 48.36]]), -.58, .58);
    for (const t of sides) {
      dressed(G).bar([0, 49.48, 0], [2.79 * t, 48.29, 0], .128);
      stone(G).box(4.76 * t, 39.86, .19, 1.06, 17.06, .74);
      lancet(G, t * 1.35, 39.35, .87, 5.73);
    }
    lancet(G, 0, 39.35, 1.28, 7.21);
    G.pop().pop();
  }
  G.push(-46.61, 0, 1.08, 0, -Q);
  lancet(G, 0, 39.69, 2.38, 8.76);
  for (const d of sides) stone(G).box(d * 5.89, 39.47, .27, .91, 18.04, .95);
  stone(G).box(5.91, 49.42, .24, .87, 3.84, 1.3);
  G.pop();
}

function portico(G) {
  // Facing Henley. The recessed porch sits below the tower, with two
  // lower wings and a row of open arches toward West Hill.
  G.push(6.15, 0, 1.08, 0, Q);
  dressed(G).box(0, 38.35, -.91, 6.52, 7.12, 1.8);
  lancet(G, 0, 35.84, 3.56, 4.34, 'oak');
  for (let j = 0; j < 3; j++) dressed(G).box(0, 41.99 + .149 * j, -.56, 4.9 - j * .41, .15, 1.13);
  for (const d of sides) {
    const x = d * 2.91;
    dressed(G).box(x, 38.72, -.065, .91, 6.92, .76);
    G.set(slate); solid(G, poly([[x - .52, 42.1], [x, 42.7], [x + .52, 42.1]]), -.54, .98);
    ironwork(G).box(d * 2.16, 38.05, .35, .04, .19, .72).box(d * 2.16, 37.79, .62, .27, .49, .27);
    stone(G).box(6.23 * d, 36.53, -4.59, 6.21, 10.09, 3.81);
    G.push(6.23 * d, 0, -2.68);
    lancet(G, 0, 36.57, .83, 1.93);
    G.set(slate).box(0, 41.61, -1.87, 6.33, .183, 4.02);
    G.pop();
  }
  G.pop();
  const gallery = rect(-7.98, 34.66, 7.98, 39.87);
  G.push(2.29, 0, 17.85, 0, Q);
  for (let k = -2; k <= 2; k++) {
    const x = k * 3.08;
    gallery.holes.push(new T.Path(outline(x, 35.34, 2.51, 3.95).map(p => new T.Vector2(...p))));
    lancet(G, x, 35.34, 2.51, 3.95, 'open');
  }
  for (const z of [-.49, -4.11]) {
    stone(G); solid(G, gallery, z, .49);
  }
  G.set(slate).box(0, 40, -2.08, 16.2, .25, 4.28);
  dressed(G).box(0, 35.15, -2.09, 16.05, .86, 4.31);
  G.pop();
  // The north extension on the 2025 orthophoto. The three pointed
  // doorways and the cross are visible from Main Street.
  G.push(2.53, 0, -15.03, 0, Q);
  stone(G).box(0, 35.26, -3.62, 10.94, 9.67, 7.23)
    .box(-5.97, 35.22, -3.7, 2.1, 9.67, 7.14);
  G.set('#645950').box(0, 40.11, -3.65, 11.01, .14, 7.45);
  for (const j of [-1, 0, 1]) {
    lancet(G, j * 3.36, 35.69, 2.53, 3.14, 'oak');
    if (j) {
      const x = j * 3.36;
      G.set('#442f27').bar([x, 36.76, .11], [x + .79, 38.2, .11], .073)
        .bar([x, 36.76, .11], [x - .79, 38.2, .11], .073);
      ironwork(G).box(j * 1.68, 38.36, .19, .23, .33, .43);
    }
  }
  G.pop();
  hall(G, -1, -23.99, 8.9, 7.74, 40.61, 42.16);
  G.push(3.46, 0, -23.99, 0, Q);
  casement(G, 0, 36.62, 1.81, 2.36, 3);
  dressed(G).box(0, 40.97, .15, .136, 1.43, .13).box(0, 41.27, .16, .77, .131, .15);
  for (const d of sides) stone(G).box(d * 3.58, 36.02, .101, .61, 9.64, .52);
  G.pop();
  G.push(-1.13, 0, -27.88, 0, Math.PI);
  casement(G, 0, 35.4, 1.32, 3.7);
  G.pop();
  // Lower, flat service wing behind the new entrance range.
  stone(G).box(-7.46, 33.86, -23.01, 4.28, 7.13, 9.7);
  G.set(slate).box(-7.46, 37.5, -23.01, 4.44, .2, 9.87);
}

// The classroom ranges have separate ridges, with a court between the
// church and West Hill. Fenestration on the rear ranges is approximate.
function school(G, roof) {
  hall(G, -21.4, 31.77, 49.5, 11.5, 41.95, 44.97);
  hall(G, -39.61, 18.08, 25.23, 11.82, 40.94, 44.93, Q);
  G.push(3.36, 0, 31.77, 0, Q);
  for (const y of [35.62, 39.24]) casement(G, 0, y, 3.23, 2.33, 5);
  for (const d of sides) stone(G).box(d * 4.38, 37.28, .15, .74, 9.62, .67);
  G.pop();
  hall(G, -18.53, 31.46, 13.41, 6.42, 44.51, 47.91, Q);
  hall(G, -95.48, 3.1, 67.39, 14.31, 36.65, 41.82);
  hall(G, -113.7, 21.76, 30.87, 23.28, 38.79, 46.16);
  stone(G).box(-70.06, 37.31, 21.74, 20.46, 12.24, 24.17)
    .box(-53, 36.18, 26.73, 14.94, 6.13, 14.88)
    .box(-29.73, 37.51, 19.13, 10.99, 13.8, 15.18);
  // White in the middle, with gray slopes around it. All drawn flat here.
  for (const [x, z, w, d, h, color = '#898178'] of [[-70.06, 21.74, 20.78, 24.54, 43.47, roof],
    [-53, 26.73, 15.2, 15.22, 39.31], [-29.73, 19.13, 11.12, 15.38, 44.48]])
    G.set(color, .94, 0, 0, 15).box(x, h, z, w, .25, d);
  stone(G).box(-54.33, 32.43, 7.87, 16.8, 8.45, 4.1);
  for (const [x, z, length, turn, n, top] of [[-21.4, 37.53, 48, 0, 12, 41.57],
    [-113.7, 33.41, 30, 0, 8, 37.95], [-70.06, 33.84, 19, 0, 5, 42.23],
    [-95.48, -4.07, 65, Math.PI, 17, 36.23], [-129.15, 21.76, 22, -Q, 6, 38.2]]) {
    G.push(x, 0, z, 0, turn);
    for (let i = 0; i < n; i++) {
      const a = (i + .5) * length / n - length / 2;
      if (x === -21.4 && Math.abs(a - 2.87) < 3.1) continue;
      for (const y of [top - 5.81, top - 2.36]) casement(G, a, y, 1.31, 1.96);
    }
    G.pop();
  }
}

// Each row is a straight run, uphill from the pavement, or a landing.
// The terrain rounds the noses of the steps. Keep the treads and the
// walkable surfaces on the same grade at the foot and at the landings.
const main = [[20.23, 33.35], [16.55, 34.42, 8], [14.55, 34.64], [11.04, 35.69, 8],
  [6.96, 35.69], [6.14, 35.98, 2]];
const north = [[18.11, 31.9], [16.15, 32.4, 4], [9.62, 32.4], [7.78, 33.07, 5], [4.06, 33.07]];
const turn = [[-29.12, 33.07], [-26.44, 33.07], [-19.71, 35.7, 17]];
const rise = (x, v) => [x, v, 35.7];
function approach(W, G) {
  const decks = [], fences = [];
  function flight([x, v, h], [u, z, k], width, n, rail) {
    const dx = u - x, dz = z - v, length = Math.hypot(dx, dz);
    const p = (f, r, y) => [x + dx * f - r * dz / length, y, v + dz * f + r * dx / length];
    const fence = (r, t) => {
      const [a, , b] = p(0, r, h), [c, , d] = p(1, r, k);
      fences.push([...at(a, b), ...at(c, d), h - .13, k - h + t]);
    };
    decks.push([...point(x, h, v), ...point(u, k, z), width]);
    const r = width / 2;
    if (G) {
      const count = n || 1;
      for (let j = 0; j < count; j++) {
        const a = j / count, b = (j + 1) / count;
        const y = mix(h, k, a), top = mix(h, k, b), q = n ? top : y;
        G.set(j % 2 ? '#938774' : '#9f9380', .89, 0, 0, 15);
        G.quad(p(a, -r, q), p(a, r, q), p(b, r, top), p(b, -r, top));
        if (n) {
          G.quad(p(a, -r, y), p(a, r, y), p(a, r, top), p(a, -r, top));
          for (const d of sides) G.tri(p(a, d * r, y), p(a, d * r, top), p(b, d * r, top));
        }
      }
      for (const d of sides) {
        const l = d * r;
        stone(G).quad(p(0, l, h), p(1, l, k), p(1, l, 30), p(0, l, 30));
      }
    }
    if (!rail) return;
    for (const d of sides) {
      const l = (r + .105) * d;
      fence(l, 1.22);
      if (!G) continue;
      const b = l + .215 * d;
      stone(G).quad(p(0, b, 30), p(1, b, 30), p(1, b, k + .17), p(0, b, h + .17));
      for (const f of [0, 1]) {
        const y = mix(h, k, f) + .17;
        G.quad(p(f, r * d, 30), p(f, b, 30), p(f, b, y), p(f, r * d, y));
      }
      dressed(G).quad(p(0, l - .15 * d, h + .17), p(1, l - .15 * d, k + .17), p(1, b, k + .17), p(0, b, h + .17));
      const posts = Math.ceil(length / 1.67);
      ironwork(G);
      for (let i = 0; i <= posts; i++) {
        const f = (i + .04) / (posts + .08), y = mix(h, k, f);
        G.bar(p(f, l, y + .16), p(f, l, y + .97), .029, 6);
      }
      G.bar(p(0, l, h + .97), p(1, l, k + .97), .038, 6);
    }
  }
  for (const route of [main, north, turn]) {
    const node = ([a, h]) => route === turn ? [5.36, a, h] : [a, route === main ? 1.08 : -30.18, h];
    for (let j = 1; j < route.length; j++) {
      const n = route[j][2];
      flight(node(route[j - 1]), node(route[j]), route === main ? 7.46 : 2.12, n, n >= 4);
    }
  }
  // The new terrace and the bank below it postdate the scan. The bank
  // descends to the measured ground, clear of the sidewalk on Henley.
  flight(rise(4.51, -19.71), rise(4.51, -8.21), 3.96);
  const east = 17.54, top = 6.49, v1 = -19.71, v2 = -8.21;
  const foot = v => W.groundAt(...at(east, v)) + .06;
  for (let i = 0; i < 7; i++) {
    const a = mix(v1, v2, i / 7), b = mix(v1, v2, (i + 1) / 7), v = (a + b) / 2;
    decks.push([...point(top, 35.7, v), ...point(east, foot(v), v), b - a]);
    if (G) G.set('#62743c', .96, 0, 0, 25).quad([top, 35.7, a], [top, 35.7, b], [east, foot(b), b], [east, foot(a), a])
      .quad([east, foot(a), a], [east, foot(b), b], [east, 31.44, b], [east, 31.44, a]);
  }
  for (const v of [v1, v2]) {
    if (G) G.set('#62743c', .96, 0, 0, 25).quad([top, 35.7, v], [east, foot(v), v], [east, 31.44, v], [top, 31.44, v]);
    fences.push([...at(top, v), ...at(east - 1.28, v), 32.4, 3.37]);
  }
  median(W, G, decks);
  return [decks, fences];
}

// Raised strip between the two carriageways of Henley Street. The
// 2016 returns put the crown 15–22 cm above the roads. In the 2025
// aerial the grass ends just beyond the lamp, short of West Hill.
function median(W, G, decks) {
  function row(v) {
    const left = 30.35 + .077 * (v + 44), right = 33.81 + .013 * (v + 44);
    const u = (left + right) / 2, y = W.groundAt(...at(u, v)) + .155;
    return { v, u, y, w: right - left, p: [
      [left, y - .39, v], [left, y, v], [left + .18, y, v], [u, y + .04, v],
      [right - .18, y, v], [right, y, v], [right, y - .39, v]
    ] };
  }
  const curb = '#a59e92';
  let a = row(-44.32);
  for (let j = 1; j <= 14; j++) {
    const b = row(-44.32 + 1.97 * j);
    decks.push([...point(a.u, a.y + .02, a.v), ...point(b.u, b.y + .02, b.v), (a.w + b.w) / 2]);
    if (G) {
      for (let k = 0; k < 6; k++) {
        const lawn = (k === 2 || k === 3) && j > 1 && j < 14;
        G.set(lawn ? '#748045' : curb, .95, 0, 0, lawn ? 25 : 5)
          .quad(a.p[k], b.p[k], b.p[k + 1], a.p[k + 1]);
      }
      const end = (j === 1 ? a : j === 14 ? b : null)?.p;
      if (end) G.set(curb).quad(end[0], end[1], end[5], end[6]).tri(end[2], end[3], end[4]);
    }
    a = b;
  }
}

export function methodistWalk(W) {
  return approach(W, null);
}

// Mast arm fittings on short brackets facing the southbound lanes.
const turnSigns = [[29.16, 37.22, -49.66, .65, .81], [23.58, 37.58, -49.35, .69, .76]];
const signAngle = Math.PI - .11;

// Two curbside lanterns, the lamp in the median and the two arms over
// the Main Street intersection. The arms are visible in the laser data.
function furniture(G, W) {
  for (const [x, y, v] of lanterns) {
    const h = W.groundAt(...at(x, v));
    G.push(x, 0, v);
    dressed(G).cyl(0, h + .07, 0, .31, .24, 8);
    ironwork(G).cyl(0, h + .44, 0, .19, .55, 9, .44)
      .cyl(0, (y - .24 + h) / 2, 0, .08, y - h - .24, 9, .62)
      .cyl(0, y - .28, 0, .08, .19, 6, 1.8)
      .cyl(0, y + .245, 0, .26, .16, 6, .35).sph(0, y + .37, 0, .055, 6, 4);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      G.bar([.13 * Math.sin(a), y - .22, .13 * Math.cos(a)], [.216 * Math.sin(a), y + .21, .216 * Math.cos(a)], .019, 4);
    }
    G.set('#e1dcc7', .31, 0, -.76).cyl(0, y, 0, .133, .4, 6, 1.6);
    G.pop();
  }
  const y = W.groundAt(...at(33, -24));
  ironwork(G).cyl(33, (40.28 + y) / 2, -24, .086, 40.28 - y + .07, 9, .68)
    .bar([33, 40.28, -24], [35.03, 40.56, -24], .046, 6)
    .box(35.03, 40.57, -24, .58, .108, .27);
  G.set('#e5dcc8', .49, .06, -.84).box(35.03, 40.49, -24, .47, .078, .227);
  const metal = '#8d8980';
  G.set(metal, .5, .53).cyl(31.57, 34.06, -49.6, .173, 6.86, 9, .73)
    .bar([31.57, 37.28, -49.6], [30.54, 37.54, -63.52], .12, 8, .58)
    .bar([31.57, 37.28, -49.6], [21.86, 37.65, -48.78], .114, 8, .62);
  ironwork(G).cyl(31.57, 38.42, -49.6, .083, 2.19, 7).bar([31.57, 38.8, -49.6], [32.86, 39.25, -49.6], .042, 5);
  G.set('#d2cfc4').cyl(31.57, 39.53, -49.6, .12, .56, 8);
  function signal(x, v, y, angle) {
    G.push(x, y, v, 0, angle);
    ironwork(G).box(0, -.65, 0, .41, 1.16, .196).box(0, -.081, 0, .052, .26, .065);
    for (let j = 0; j < 3; j++) {
      ironwork(G).cyl(0, -.29 - j * .356, .24, .166, .32, 9, 1, Q, 0, 0, true);
      G.set(j ? '#2a2c2b' : '#ff4618', .37, .18, j ? 0 : .8)
        .cyl(0, -.29 - j * .356, .121, .151, .08, 10, 1, Q);
    }
    G.pop();
  }
  for (const x of [27.12, 25.33, 21.95]) {
    const v = -49.6 + (31.57 - x) * .085, y = 37.28 + (31.57 - x) * .038;
    ironwork(G).box(x, y, v - .21, .07, .073, .49).box(x, y - .14, v - .42, .09, 1.31, .07);
    signal(x, v - .42, y + .44, Math.PI);
  }
  for (const [x, y, v, w, h] of turnSigns) {
    const z = -49.6 + (31.57 - x) * .085;
    ironwork(G).box(x, y, (v + z) / 2, .076, .069, z - v);
    G.set('#bcb8ad').box(x, y, v, w, h, .036, 0, signAngle);
  }
  for (const v of [-57.54, -61.52]) signal(31.57 + (49.6 + v) * .074, v, 37.44, Q);
  // Back of the two pedestrian signals beside the lantern.
  ironwork(G).cyl(17.32, 32.78, -42.55, .039, 3.5, 7);
  for (const y of [33.83, 34.55]) G.box(17.32, y, -42.55, .49, .49, .29, 0, Q);
  // Bollards at the retaining cheeks and the foot of the tower.
  for (const [x, v, h] of [[16.24, -31.42, 32.53], [7.88, -31.42, 33.19],
    [6.61, -19.83, 35.82], [5.77, -6.21, W.groundAt(...at(5.77, -6.21))]]) {
    ironwork(G).cyl(x, h + .35, v, .116, .78, 7, .68).dome(x, h + .74, v, .091, 7, 3);
  }
}

const marquee = [11.61, 31.42, -44.34, 1.94], marker = [15.92, 34.22, 27.5, .68];
function boards(G, W) {
  G.push(...marquee.slice(0, 3), 0, marquee[3]);
  stone(G).box(0, 1.37, 0, 1.98, 2.82, .74)
    .box(0, .02, 0, 3.28, .62, 1.18);
  solid(G, poly([[-1, 2.75], [0, 3.29], [1, 2.75]]), -.38, .76);
  dressed(G).box(0, 1.41, .39, 1.15, 1.86, .21)
    .box(0, .38, 0, 3.38, .132, 1.24);
  G.set('#37342d').box(0, 1.42, .51, .899, 1.25, .071).pop();
  G.push(...marker.slice(0, 3), 0, marker[3]);
  for (const d of sides) dressed(G).box(2.36 * d, .51, 0, .31, 2.12, .26);
  for (const y of [.61, 1.16]) dressed(G).box(0, y, .19, 5.38, .432, .15);
  for (let i = -4; i <= 4; i++) G.set(i % 2 ? '#3b4b27' : '#364322')
    .sph(i * .65, .76, -.89, .88, 8, 5, 1.29);
  G.pop();
  const h = W.groundAt(...at(19.1, -23.44));
  ironwork(G).cyl(19.1, h + 1.39, -23.44, .063, 2.79, 7);
  G.set('#53595a', .62, .35).box(19.1, 34.41, -23.44, 1.08, .98, .063);
  for (const [x, v, r] of [[5.14, -4.62, .67], [5.3, 6.82, .77], [3.16, -10.19, .61], [3.43, -19.5, .65]]) {
    const h = v < -8.21 ? 35.7 : W.groundAt(...at(x, v));
    G.set('#20331b').sph(x, (h + 38.52) / 2, v, r, 8, 6, (38.67 - h) / (2 * r));
  }
}

function lettering(mesh) {
  const panel = (name, x, y, v, a, d, w, h, material) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
    m.name = name;
    m.position.set(x + Math.sin(a) * d, y, v + Math.cos(a) * d);
    m.rotation.y = a;
    m.receiveShadow = true;
    mesh.add(m);
  };
  const notice = paintSign(249, 338, '#211e19', p => {
    p.fillStyle = '#e0d9cb'; p.font = 'bold 26px sans-serif';
    const lines = ['ALL ARE', 'WELCOME', 'SUNDAY', 'WORSHIP', '8:30 AM', 'AND 11:00 AM', 'YOUTUBE AT', '11:00 AM'];
    lines.forEach((line, i) => p.fillText(line, 124.5, 38 + i * 37, 218));
  }, 0);
  const [x, y, v, a] = marquee;
  panel('church_street_services', x, y + 1.42, v, a, .553, .84, 1.14, notice);
  const name = paintSign(1024, 63, '#282023', p => {
    p.font = '48px Georgia, serif'; p.fillStyle = '#b79267';
    p.fillText('CHURCH STREET UNITED METHODIST CHURCH', 512, 32, 982);
  }, 0);
  panel('church_street_name', x, y + .115, v, a, .601, 3.17, .186, name);
  for (const [i, line] of ['CHURCH STREET', 'UNITED METHODIST CHURCH'].entries()) {
    const board = paintSign(1050, 86, trim, p => {
      p.font = 'bold 61px Georgia, serif'; p.fillStyle = '#242320'; p.fillText(line, 525, 43, 991);
    }, 0);
    panel('church_street_marker_' + i, marker[0], marker[1] + 1.16 - i * .55, marker[2], marker[3], .274, 5.37, .425, board);
  }
  const south = paintSign(296, 268, '#4f5454', p => {
    p.fillStyle = '#e8e5d8'; p.textAlign = 'left'; p.font = 'bold 38px sans-serif';
    p.fillText('South', 24, 51); p.fillText('Knoxville', 24, 94);
    signArrow(p, 51, 175, 83, 'up');
    p.beginPath(); p.moveTo(160, 268); p.quadraticCurveTo(247, 251, 296, 196); p.lineTo(296, 268); p.fill();
  }, 0);
  panel('south_knoxville', 19.1, 34.41, -23.44, Math.PI, .043, 1.09, 1, south);
  const yieldToPedestrians = paintSign(195, 243, '#e9e8e1', p => {
    p.fillStyle = '#edb82d'; p.fillRect(0, 0, 195, 65);
    p.font = 'bold 26px sans-serif'; p.fillStyle = '#282627'; p.fillText('VEHICLES', 97, 36);
    p.fillText('TO', 99, 149);
    p.lineWidth = 11; p.strokeStyle = '#a13129';
    p.beginPath(); p.moveTo(14, 110); p.lineTo(67, 110); p.lineTo(40, 173); p.closePath(); p.stroke();
    p.beginPath(); p.arc(151, 98, 12, 0, Math.PI * 2); p.fill();
    p.strokeStyle = p.fillStyle;
    for (const points of [[[146, 138], [164, 122], [174, 147]], [[128, 154], [151, 118], [151, 155]],
      [[131, 197], [151, 152], [175, 194]]]) {
      p.beginPath(); for (const pt of points) p.lineTo(...pt); p.stroke();
    }
  }, 0);
  const noRightTurn = paintSign(207, 228, '#e9e8e1', p => {
    p.strokeStyle = '#252626'; p.lineWidth = 16; p.beginPath();
    p.moveTo(81, 172); p.lineTo(81, 93); p.lineTo(141, 93); p.stroke();
    p.fillStyle = p.strokeStyle; p.beginPath(); p.moveTo(127, 67); p.lineTo(127, 119); p.lineTo(166, 93); p.fill();
    p.strokeStyle = '#ad2924'; p.lineWidth = 14; p.beginPath();
    p.arc(103, 114, 90, 0, 2 * Math.PI); p.moveTo(40, 51); p.lineTo(166, 177); p.stroke();
  }, 0);
  turnSigns.forEach(([u, h, z, w, d], i) =>
    panel(i ? 'no_right_turn' : 'yield_to_pedestrians', u, h, z, signAngle, .025, w, d, i ? noRightTurn : yieldToPedestrians));
}

// What changes the colors here after paint(). Listed in ownPaint.js, so that games can draw it up close too.
export const METHODIST_PAINT = `
      if (vM.w == 13.) diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb, .38);
      if (vM.w == 25.) {
        vec2 p = vOb.xz + vOb.y * .38;
        float sharp = 1. - smoothstep(.017,.08,length(fwidth(p)));
        float grass = .52 + .74*fbm(p*.96) + .22*vn(p*4.1);
        diffuseColor.rgb *= grass * mix(1.,.64+.72*vn(p*33.),sharp);
      }`;

export function methodist(W, add) {
  const G = new Geo();
  tower(G);
  nave(G);
  portico(G);
  school(G, roofColor(W, 834, -673));
  approach(W, G);
  furniture(G, W);
  boards(G, W);
  const mesh = add(G, X, 0, Z, A);
  // Finer courses than the large blocks used on bridge piers. Scaling
  // only the pattern coordinates keeps the trims and roof tiles intact.
  mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    scaled: { 13: [3.2, 4.2, 3.2] },
    color: METHODIST_PAINT,
    emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);'
  });
  mesh.name = 'church_street_united_methodist';
  lettering(mesh);
}
