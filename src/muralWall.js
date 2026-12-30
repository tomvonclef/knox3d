// The brick wall by the tracks at South Central that carries Curtis Glover's
// mural of a cyclist, with what stands in front of it. Read off the owner's
// December 28, 2026 photographs IMG_8369 and IMG_8370, which were taken from
// one spot at two zooms. The wall is the track side of map part 371, and its
// ends are surveyed. Heights, windows and the cabinet are measured from the
// photographs. The depth of the roof box and the backs are estimates.
//
// The painting is in centralMural.js. It is the artist's work, not CC0.
//
// Local x runs along the wall from its left end as seen from the tracks, y is
// up, and z points out of the wall, toward the tracks.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { shade, street } from './crossover.js';
import { mirrorGlass } from './reflections.js';
import { rect, solid } from './market.js';
import { poly } from './church.js';
import { paintSign } from './signs.js';
import { MURAL, cyclistMural } from './centralMural.js';
import { cornerPoint as A } from './depotPlan.js';

const TURN = 38.2 * Math.PI / 180 + Math.PI, ORIGIN = A(15.5, 78.35), FRONT = .2, TOP = 33.15, WOOD = '#7e7868', STEEL = '#827e79';
export const MURAL_WALL = { width: 23.4, top: TOP, foot: TOP - MURAL.height / 100 };
// Window openings in centimeters from the top left corner: x0, x1, y0, y1.
export const WINDOWS = [[215, 411, 210, 430], [505, 701, 210, 429], [985, 1172, 212, 428], [1263, 1449, 212, 424], [1721, 1896, 205, 418], [1988, 2167, 199, 417]];
const at = (s, t) => [15.5 - s, 78.35 - t], hole = ([a, b, c, d]) => [a / 100, TOP - d / 100, b / 100, TOP - c / 100];

function wall(g) {
  const { width: w, foot } = MURAL_WALL, s = rect(0, 24.2, w, TOP - .14); for (const q of WINDOWS) s.holes.push(rect(...hole(q)));
  g.set('#3a2a27', .92, 0, 0, 16); solid(g, s, -.3, .3 + FRONT);
  // The paint runs on down into the grass.
  g.set('#212b28', .9, 0, 0, 16).box(w / 2, foot - .5, FRONT + .004, w, 1, .012);
  // Clay coping, with a pale collar over every joint.
  g.set('#77736c', .85, 0, 0, 15).box(w / 2, TOP - .07, -.05, w + .06, .14, .58); g.set('#a8a7a1', .85); for (let x = .32; x < w; x += .61) g.box(x, TOP - .03, -.05, .08, .13, .61);
  for (const [i, q] of WINDOWS.entries()) {
    const [x0, y0, x1, y1] = hole(q), x = (x0 + x1) / 2, y = (y0 + y1) / 2, b = x1 - x0, h = y1 - y0, sky = i > 3;
    g.set(sky ? '#565d63' : '#262a2d', .1, .5).box(x, y, .03, b, h, .012); g.set('#14171a', .6, .2);
    for (const e of [x0 + .04, x1 - .04]) g.box(e, y, .07, .08, h, .07); g.box(x, y0 + .035, .07, b, .07, .07).box(x, y1 - .05, .07, b, .1, .07);
    for (let k = 1; k < 5; k++) g.box(x0 + b * k / 5, y, .062, .055, h, .05); for (let k = 1; k < 4; k++) g.box(x, y0 + h * k / 4, .062, b, .055, .05);
  }
  // Strip lights inside the third window.
  g.set('#fff6e2', .5, 0, -1.6); for (const [x, y, l] of [[10.62, 30.9, 1.05], [11.27, 30.35, .85]]) g.box(x, y, .042, l, .035, .01);
  // Step under the painted-over door, and the box beside the first dog's chin.
  g.set('#7d7f7b', .9, 0, 0, 15).box(10.38, 25.12, .5, 1.4, .3, .62); g.set('#cdbda9', .8).box(7.6, 26.92, .24, .28, .23, .09);
}

function roof(g) {
  g.set('#4d352f', .92, 0, 0, 16).box(.4, 33.3, -.85, .76, 3.1, .76); g.set('#d3d1ca', .85, 0, 0, 15).box(.4, 34.9, -.85, .86, .09, .86).box(.35, 33.3, -.45, .62, .5, .06);
  // White box on the roof, its flat top carried on short brackets.
  g.set('#d2d3cf', .85, 0, 0, 15).box(13.7, 32.95, -4.8, 4.2, 3, 2.6).box(13.7, 34.53, -4.7, 4.65, .12, 3.2); g.set('#a9aaa6', .85); for (let i = 0; i < 7; i++) g.box(11.83 + i * .62, 34.37, -3.4, .08, .18, .22);
}

function cabinet(g, W) {
  const [s0, s1, t0, t1] = CABINET, [x0, z] = at(s0, t0), x1 = at(s1, 0)[0], x = (x0 + x1) / 2, w = x1 - x0, d = t1 - t0, floor = 25.1, eave = 28.02, m = z - d / 2, plate = (c, r = .42) => g.set(c, r, .55);
  plate(STEEL); solid(g, poly([[x0, floor], [x1, floor], [x1, eave], [x, eave + .28], [x0, eave]]), z - d, d);
  plate('#b5b5b0'); for (const e of [-1, 1]) g.box(x + e * w / 4, eave + .155, m, Math.hypot(w / 2, .28) + .05, .03, d + .12, 0, 0, -e * Math.atan2(.28, w / 2)); g.box(x, eave - .16, z + .012, w, .025, .02);
  for (const e of [-1, 1]) {
    const c = x + e * .47; plate('#75726e', .5).box(c, floor + 1.32, z + .008, .84, 2.36, .03); plate('#6b6a66').box(c, floor + 2.51, z + .012, .87, .02, .034); g.box(c + e * .43, floor + 1.32, z + .012, .02, 2.38, .034);
    plate('#c9c9c4', .3); for (const h of [.28, 1.32, 2.3]) g.box(c + e * .4, floor + h, z + .03, .16, .04, .02); g.set('#15161a', .5, .2).cyl(x + e * .07, floor + 1.5, z + .045, .04, .05, 12, 1, Math.PI / 2); plate('#c9c9c4', .3).box(x + e * .11, floor + 1.22, z + .035, .05, .16, .02).cyl(x + e * (w / 2 - .06), eave + .06, z - .1, .02, .16, 6);
  }
  g.set('#c9b93e', .5).box(x + .42, floor + 1.98, z + .027, .32, .24, .008); g.set('#1d1e1d', .6).box(x - .43, floor + 2.7, z + .006, .13, .055, .01); g.set('#d9d3a4', .5).box(x + .42, floor + 2.72, z + .006, .09, .05, .01);
  // Sheet-metal side and the blocks it stands on.
  plate('#a5a5a1'); for (let i = 0; i < 6; i++) g.box(x0 - .012, (floor + eave) / 2, z - .15 - i * .28, .025, eave - floor - .1, .04); g.set('#1b1b1a', .95).box(x, 24.98, m, w - .1, .26, d - .2); g.set('#6f6d67', .95, 0, 0, 15); for (const e of [-.9, -.28, .28, .9]) g.box(x + e, 24.95, z - .15, .26, .3, .3);
}

function poles(g, W) {
  const ground = (x, z) => { const p = A(15.5 - x, 78.35 - z); return W.groundAt(...p) - .3; }, post = (x, z, r, top, lean = 0, tip = .8) => { const y = ground(x, z); g.bar([x, y, z], [x + lean, top, z], r, 9, tip); };
  const lamp = (x, y, z, tx, ty) => { g.set('#a4a8a8', .4, .5).bar([x, y - .12, z], [x + (tx - x) * .45, ty - .08, z], .028, 6); g.set('#b9bcbb', .4, .4).box((x + tx) / 2 - Math.sign(x - tx) * .3, ty, z, Math.abs(tx - x) * .72, .1, .26, 0, 0, Math.atan2(y - ty, x - tx) * .4); };
  g.set(WOOD, .95, 0, 0, 3); post(...at(-4.1, 77.1), .15, 35.75); post(...at(-7.98, 77.75), .18, 33.2, 0, .95); post(...at(-8.6, 78.15), .12, 35.25, 0, .75); g.set('#33291f', .95, 0, 0, 3); post(...at(10.6, 66.5), .17, 38.2, .5, .72);
  { const [x, z] = at(-4.1, 77.1); lamp(x, 35.35, z, x - 1.2, 35.44); } { const [x, z] = at(10.6, 66.5); lamp(x + .3, 31.9, z, x - .55, 32.9); }
  // Meter, boxes and conduit on the thick post at the corner.
  const [x, z] = at(-7.98, 77.75); g.set('#7f827f', .5, .4).cyl(x, 29, z + .19, .028, 7.6, 7).box(x, 27.35, z + .22, .3, .42, .16).cyl(x, 27.36, z + .31, .1, .06, 14, 1, Math.PI / 2).box(x, 26.74, z + .22, .4, .46, .16); const [u, v] = at(-8.6, 78.15); g.box(u - .18, 26.65, v + .16, .26, .68, .14).box(u - .18, 27.3, v + .16, .18, .3, .12).cyl(u - .2, 28.6, v + .14, .03, 7, 7);
  // Cables: from the pole across the wall, and up to the two others.
  const [px, pz] = at(10.3, 66.5), [gx, gz] = at(-16.7, 78.73), [cx, cz] = at(-7.98, 77.75), [ox, oz] = at(-8.6, 78.15), [mx, mz] = at(-4.1, 77.1), wire = (r, ...q) => { g.set('#141516', .7); const n = 14, B = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c, P = t => [0, 1, 2].map(i => B(q[0][i], q[1][i], q[2][i], t)); for (let i = 0; i < n; i++) g.bar(P(i / n), P((i + 1) / n), r, 4, 1, true); };
  wire(.022, [px, 31.75, pz], [10.8, 29.7, 6], [cx, 30.15, cz]); wire(.014, [px, 32.3, pz], [12.6, 30.4, 6], [ox, 34.7, oz]); wire(.014, [px, 32.5, pz], [11.7, 31.9, 6], [mx, 35.2, mz]);
  // On to the gray pole at the sidewalk.
  const mid = (a, b, h) => [(a[0] + b[0]) / 2, h, (a[1] + b[1]) / 2]; for (const [y, h, e] of [[30.15, 30.5, 32.1], [31.2, 31.3, 33.1], [31.05, 31.2, 32.9]]) wire(.02, [cx, y, cz], mid([cx, cz], [gx, gz], h), [gx, e, gz]);
}

// Dry winter grass along the foot of the wall.
function verge(g, W) {
  const r = rng(8370), y = (x, z) => W.groundAt(...A(15.5 - x, 78.35 - z)), cols = ['#5c5a3b', '#454b33', '#726949', '#38412e', '#837755'];
  const edge = x => 1.15 + .35 * Math.sin(x * 1.3) + .25 * Math.sin(x * 3.1); for (let x = 0; x < 23; x += 1) { const p = (u, z, h) => [u, y(u, z) + h, z]; g.set(shade('#5f5b41', .85 + r() * .3), .98, 0, 0, 36).quad(p(x, FRONT, .14), p(x, edge(x), .065), p(x + 1, edge(x + 1), .065), p(x + 1, FRONT, .14)); }
  for (let i = 0; i < 2200; i++) { const x = r() * 23.3, z = .1 + r() ** 1.6 * edge(x), b = y(x, z) + .1 * (1 - z), tall = x > 16 && x < 18.6 || x > 20.9 ? .5 : .2, h = tall * (.4 + r()), a = r() * Math.PI, w = .018 + r() * .02, l = (r() - .5) * h * .8, m = (r() - .4) * h * .5, c = Math.cos(a) * w, s = Math.sin(a) * w; g.set(shade(tall > .3 && i % 3 ? '#3a4a30' : cols[i % 5], .75 + r() * .5), .95).tri([x - c, b, z - s], [x + c, b, z + s], [x + l, b + h, z + m]); }
}

// Precast concrete barriers between the road and the tracks.
const BARRIERS = [[[.6, 49.09], [-.6, 51.8]], [[-.7, 52.98], [-2.06, 55.34]]], CABINET = [-3.05, -5.13, 74.9, 76.6];
export function muralBarriers(g, W) {
  g.push(ORIGIN[0], 0, ORIGIN[1], 0, TURN);
  const side = [[-.3, 0], [.3, 0], [.3, .08], [.18, .33], [.085, .81], [-.085, .81], [-.18, .33], [-.3, .08]];
  for (const [a, b] of BARRIERS) {
    const p = at(...a), q = at(...b), h = u => { const s = a[0] + (b[0] - a[0]) * u, t = a[1] + (b[1] - a[1]) * u; return W.groundAt(...A(s, t)); }, L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    g.push((p[0] + q[0]) / 2, (h(0) + h(1)) / 2 + .02, (p[1] + q[1]) / 2, 0, Math.atan2(-(q[1] - p[1]), q[0] - p[0]) + Math.PI / 2, 0); g.push(0, 0, 0, Math.atan2(h(1) - h(0), L));
    if (a[1] > 52) { g.set('#77756c', .95, 0, 0, 15); solid(g, poly(side), -1.52, 1.17); solid(g, poly(side), .62, .9); g.set('#b9bfbd', .9, 0, 0, 15); solid(g, poly(side), -.35, .97); } else { g.set('#7f7c71', .95, 0, 0, 15); solid(g, poly(side), -1.52, 3.04); }
    g.set('#3a2d28', .8, .3); for (const e of [-1, 1]) for (const y of [.2, .58]) g.tor(0, y, e * 1.55, .05, .012, 5, 10, Math.PI / 2); g.pop(); g.pop();
  }
  g.pop();
}

// What stops a walker, for pipeline/2g_walk.mjs.
export function muralWalk() {
  const line = (a, b, h) => [...A(...a), ...A(...b), 24.6, h], [s0, s1, t0, t1] = CABINET;
  return [[], [...BARRIERS.map(([a, b]) => line(a, b, 1.1)), line([s0, t0], [s1, t0], 3.6), line([s1, t0], [s1, t1], 3.6), line([s1, t1], [s0, t1], 3.6), line([s0, t1], [s0, t0], 3.6)]];
}

export function muralWall(W, add) {
  const g = new Geo(); wall(g); roof(g); cabinet(g, W); poles(g, W); verge(g, W);
  const [x, z] = ORIGIN, mesh = add(g, x, 0, z, TURN), eye = A(3, 74.4); mesh.name = 'central_mural_wall'; mesh.material = street({ mirror: mirrorGlass([eye[0], 31, eye[1]], 45, .2) });
  // The painting, cut out round the windows.
  const s = rect(0, MURAL_WALL.foot, MURAL_WALL.width, TOP - .13); for (const q of WINDOWS) s.holes.push(rect(...hole(q)));
  const f = new T.ShapeGeometry(s), P = f.attributes.position, uv = f.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / MURAL_WALL.width, (P.getY(i) - MURAL_WALL.foot) / (MURAL.height / 100));
  const k = 1.4, paint = new T.Mesh(f, paintSign(MURAL.width * k, MURAL.height * k, '#2f62a8', p => { p.scale(k, k); cyclistMural(p); }, .04)); paint.name = 'central_cyclist_mural'; paint.position.z = FRONT + .008; paint.receiveShadow = true; mesh.add(paint);
}
