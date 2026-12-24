// The block between Church Avenue, Henley, Cumberland and Locust: the flats finished in 2023, after the LiDAR was flown, and the old state supreme court beside them.
// The flats' outline is traced on the 2025 aerial and their Henley bays are read from a 2024 photograph; floor levels are the ones filed with the city. The court is measured on the LiDAR.
import { Geo, rng, clamp } from './common.js';
import { face, shade, roofTop, plank, lit } from './crossover.js';
const FLATS = [[-1.6, 67.1], [-76.6, 100.6], [-49.2, 161.8], [-41.5, 158.4], [-42.2, 156.7], [-30.9, 150.9], [-34.2, 138.7], [-16.2, 131], [-9, 124.9], [-5.2, 123.5], [19.5, 113]], STEP = [-51.2, 89.2];
const YARD = [[-15.9, 96.6], [-10.9, 98.4], [-6.8, 107.3], [-9.1, 113.6], [-36.6, 125.9], [-41.6, 124.4], [-46.6, 114.1], [-44.8, 109.4]], FL = [27.55, 30.6, 33.86, 37.12, 40.37, 43.64, 46.9, 50.14, 53.2], HI = 54.25, LO = 51.15;
const WHITE = '#dedacd', TAUPE = '#857b70', DARK = '#2f2d2c', STEEL = '#b9b8b2';
const low = (W, at, L) => { let m = 1e9; for (let i = 0; i <= 8; i++) m = Math.min(m, W.groundAt(...at(L * i / 8, 1))); return m - .7; };

// a wall from y0 to y1 with rows of openings: each row [bottom, top, [[left, right, how much of the opening the sill fills]]]
function holed(G, L, y0, y1, rows, paint, d = .3) {
  const strip = (a, b) => { if (b - a > .01) { paint(); G.box(L / 2, (a + b) / 2, -d / 2, L, b - a, d); } }; let y = y0;
  for (const [a, b, spans] of rows) { strip(y, a); let x = 0; for (const [l, r, s] of [...spans.sort((p, q) => p[0] - q[0]), [L, L, 0]]) { if (l - x > .01) { paint(); G.box((x + l) / 2, (a + b) / 2, -d / 2, l - x, b - a, d); } if (s) { paint(); G.box((l + r) / 2, a + s / 2, -d / 2, r - l, s, d); } x = r; } y = b; } strip(y, y1);
}
// a window or a glass door set back in its opening: a dark frame, nx by ny panes, now and then a blind; some are lit at night
export function glazed(G, r, x, y, w, h, nx, ny, { z = -.17, frame = DARK, sill = 0, blind = .3, cloth = '#cfcabb', on: often = .3 } = {}) {
  G.set(frame, .5, .3).box(x, y, z - .03, w, h, .05); const on = r() < often ? -.2 : 0, pw = w / nx, ph = h / ny, k = r(), c = on ? '#574b3a' : k < .55 ? '#2a3234' : k < .85 ? '#414d50' : '#5e6a6b', pane = (x0, x1, y0, y1, z) => G.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const X = x + (i + .5) * pw - w / 2, Y = y + (j + .5) * ph - h / 2; G.set(shade(c, .85 + r() * .3), .1 + r() * .08, .5, on); pane(X - pw / 2 + .045, X + pw / 2 - .045, Y - ph / 2 + .045, Y + ph / 2 - .045, z + .015); }
  if (r() < blind) { const b = h * (.25 + r() * .6); for (let i = 0; i < nx; i++) { G.set(cloth, .9, 0, on * .6); pane(x + i * pw - w / 2 + .05, x + (i + 1) * pw - w / 2 - .05, y + h / 2 - .05 - b, y + h / 2 - .05, z + .035); } } if (sill) G.set(sill, .8).box(x, y - h / 2 - .03, -.03, w + .12, .07, .16);
}
// a steel balcony with its floor at y; `x0` and `x1` may run past the wall's end to turn a corner, and `ends` says which sides need a rail
function balcony(G, r, x0, x1, y, d = 1.5, ends = [1, 1]) {
  const L = x1 - x0, m = Math.max(2, Math.round(L / 1.5)); G.set(shade('#cbc7bb', .92 + r() * .1), .75, 0, 0, 5).box((x0 + x1) / 2, y - .13, d / 2, L, .24, d).set('#8d8980', .9).box((x0 + x1) / 2, y + .002, d / 2, L - .12, .03, d - .12); G.set(STEEL, .45, .5);
  for (let i = 0; i <= m; i++) G.box(x0 + .04 + (L - .08) * i / m, y + .55, d - .05, .05, 1.1, .05); for (let k = 0; k < 6; k++) { const h = y + .16 + k * .183, t = k === 5 ? .055 : .022; G.box((x0 + x1) / 2, h, d - .05, L, t, t); [x0 + .04, x1 - .04].forEach((x, e) => { if (ends[e]) G.box(x, h, d / 2, t, t, d); }); }
  if (r() < .45) { const x = x0 + .7 + r() * (L - 1.6), c = ['#3b4a3e', '#6a4a35', '#2f3e52', '#8a8a84'][(r() * 4) | 0]; G.set(c, .85).box(x, y + .42, d * .45, .5, .06, .5).box(x, y + .72, d * .45 - .24, .5, .56, .05); for (const s of [-.2, .2]) G.box(x + s, y + .21, d * .45, .05, .4, .46); } else if (r() < .3) { const x = x0 + .5 + r() * (L - 1); G.set('#7d5a43', .9).cyl(x, y + .2, d - .4, .17, .38, 8, 1.2).set('#4f6b36', .95).sph(x, y + .62, d - .4, .3, 7, 5, 1.2); }
}
const K = { n: [.95, 1], w: [1.85, 2], W: [2.5, 3], D: [1.9, 2], d: [2.1, 2], S: [2, 2], c: [2.3, 2] }, SILL = .72, HEAD = 2.42;
// one outside wall of the flats: floors lo to top above a brick base; `bays` are [kind, metres from a]. n, w and W are windows, D a glazed door, d a door with a balcony on every other floor, S a door in a darker strip, c a corner flat's door
function flat(G, W, r, a, b, lo, top, bays, base) {
  face(G, a, b, (L, at) => { const F = FL[lo], P = top === 8 ? HI : LO, spans = (k) => bays.map(([t, x], i) => { const deck = t === 'd' ? (i + k) & 1 && k > lo : t === 'S' || t === 'c' ? k > lo : t === 'D', w = K[t === 'd' && !deck ? 'w' : t][0]; return [x - w / 2, x + w / 2, deck ? 0 : SILL, t, x, w, deck]; });
    const floors = []; for (let k = lo; k < top; k++) floors.push([FL[k] + .04, FL[k] + HEAD, spans(k)]);
    holed(G, L, F, P, floors, () => G.set(shade(WHITE, .955 + r() * .06), .88, 0, 0, 5));
    floors.forEach(([y, , q], i) => { const k = lo + i; for (const [, , s, t, x, w, deck] of q) { glazed(G, r, x, y + (s + HEAD - .04) / 2, w, HEAD - .04 - s, K[t][1], 1, { sill: s ? '#c4bfb2' : 0 }); if (t === 'S') { for (const e of [-1, 1]) G.set('#8b857b', .85, 0, 0, 5).box(x + e * (w / 2 + .32), y + 1.5, .015, .62, FL[k + 1] - FL[k], .04); G.box(x, y + (HEAD + FL[k + 1] - FL[k]) / 2, .015, w, FL[k + 1] - FL[k] - HEAD, .04); } if (deck && t !== 'c' && t !== 'D') balcony(G, r, x - 1.65, x + 1.65, y); }
      G.set('#c9c4b6', .85, 0, 0, 5).box(L / 2, FL[k] - .02, .012, L, .1, .05).set('#a9a497', .9).box(L / 2, FL[k] + 2.72, .004, L, .025, .012); });
    G.set('#ebe7dc', .7, 0, 0, 5).box(L / 2, P - .12, .1, L + .5, .3, .5).box(L / 2, P - .42, .04, L + .1, .16, .22); if (base) foot(G, W, r, L, at, F, base); });
}
// the brick base: a bay every 4.6 m that steps down with the pavement. s: a shopfront, p: timber boarding with a window, g: a garage door, o: an open parking bay, b: blank
function foot(G, W, r, L, at, top, kinds) {
  const m = kinds.length, w = L / m, y0 = low(W, at, L), brick = () => G.set(shade(TAUPE, .9 + r() * .14), .92, 0, 0, 16);
  for (let i = 0; i < m; i++) { const x = (i + .5) * w, g = Math.max(W.groundAt(...at(x - w * .4, .5)), W.groundAt(...at(x + w * .4, .5))) + .06, t = kinds[i], ow = w - 1.1, oh = Math.min(t === 'g' ? 3.1 : 2.95, top - g - .7), hole = t === 'b' ? [] : [[x - ow / 2, x + ow / 2, t === 'o' ? 1 : 0]], room = top - g - oh; G.push(x - w / 2, 0, 0); const X = w / 2;
    holed(G, w, y0, top, hole.length ? [[g, g + oh, hole.map(h => [h[0] - x + X, h[1] - x + X, h[2]])]] : [], brick, .34);
    if (t === 's') { glazed(G, r, X, g + oh / 2 + .2, ow, oh - .4, 3, 1, { z: -.22, blind: 0 }); G.set('#4a4440', .8, 0, 0, 5).box(X, g + .2, -.2, ow, .4, .1); if (i % 3 === 1) glazed(G, r, X, g + 1.2, 1.1, 2.35, 1, 1, { z: -.16, blind: 0 }); }
    else if (t === 'p') { G.set(shade('#93683f', .9 + r() * .2), .75, 0, 0, 3).box(X, g + oh / 2, -.2, ow, oh, .1); glazed(G, r, X + ow * .16, g + 1.75, ow * .5, 1.7, 2, 1, { z: -.12, blind: .5 }); }
    else if (t === 'g') { G.set('#8f8d86', .6, .3).box(X, g + oh / 2, -.26, ow, oh, .06); for (let j = 1; j < 7; j++) G.set('#6b6a65', .7, .3).box(X, g + oh * j / 7, -.225, ow, .03, .02); }
    else if (t === 'o') { G.set('#141414', 1).box(X, g + oh / 2, -.3, ow, oh, .04); for (let j = 0; j < 3; j++) G.set(STEEL, .5, .5).box(X, g + 1.12 + j * .16, -.1, ow, .03, .03); }
    if (t === 's' || t === 'p') { G.set('#3a3836', .5, .5, 0, 5).box(X, g + oh + .18, .62, ow + .5, .12, 1.3).set('#8a623d', .75, 0, 0, 3).box(X, g + oh + .1, .62, ow + .4, .04, 1.2); for (const e of [-1, 1]) G.set('#3a3836', .5, .5).bar([X + e * ow * .42, g + oh + .24, 1.2], [X + e * ow * .42, g + oh + .95, .02], .025, 4); }
    if (room > 2.7 && t !== 'o') { const n = Math.max(1, Math.round(w / 2.6)); for (let j = 0; j < n; j++) glazed(G, r, (j + .5) * w / n, top - 1.3, 1.5, 1.45, 2, 1, { z: .035, sill: '#a29a8d' }); }
    G.pop(); }
  G.set('#cdc8bb', .8, 0, 0, 5).box(L / 2, top - .12, .05, L + .1, .34, .3);
}
function flats(G, W) {
  const r = rng(700), [P0, P1, P2, P3, P4, P5, P6, P7, P8, P9, P10] = FLATS, two = (L, m) => Array.from({ length: m }, (_, i) => ['w', L * (i + .5) / m]);
  flat(G, W, r, P0, STEP, 3, 8, [['c', 2.6], ['w', 7.6], ['w', 11.1], ['d', 14.7], ['w', 18.1], ['d', 21.6], ['w', 25], ['w', 28.8], ['d', 32.4], ['w', 35.9], ['d', 39.4], ['w', 42.7], ['S', 46.3], ['w', 49.8], ['n', 52.6]], 'sppssgggsspp'.split(''));
  flat(G, W, r, STEP, P1, 2, 7, [['S', 1.9], ['w', 5.4], ['d', 9], ['d', 12.8], ['w', 16.4], ['w', 19.8], ['c', 25.1]], 'bggsss'.split(''));
  flat(G, W, r, P1, P2, 2, 7, [['c', 2.6], ['n', 7.4], ['w', 10.3], ['S', 13.9], ['w', 17], ['d', 20.7], ['w', 24.4], ['d', 28], ['w', 31.7], ['D', 35.4], ['w', 39], ['d', 42.6], ['w', 46.4], ['d', 50], ['S', 53.4], ['w', 56.8], ['w', 60.2], ['c', 64.4]], 'sspppssssssppb'.split(''));
  flat(G, W, r, P2, P3, 2, 7, [['c', 2.6], ['n', 6.6]], ['s', 'b']); flat(G, W, r, P3, P4, 2, 7, [], ['b']); flat(G, W, r, P4, P5, 2, 7, [['w', 3], ['w', 9.6]], ['b', 'o', 'o']); flat(G, W, r, P5, P6, 2, 7, [['w', 3], ['w', 9.4]], ['o', 'o', 'b']); flat(G, W, r, P6, P7, 2, 7, two(19.6, 5), ['b', 'o', 'o', 'o']); flat(G, W, r, P7, P8, 2, 7, two(9.4, 2), ['o', 'b']); flat(G, W, r, P8, P9, 2, 7, [['w', 2]], ['b']);
  flat(G, W, r, P9, P10, 3, 8, [['w', 2.4], ['w', 6.4], ['w', 11.6]], ['g', 'g', 'b', 'b', 'b']); flat(G, W, r, P10, P0, 3, 8, [['w', 2.4], ['w', 5.7], ['S', 9.2], ['w', 12.8], ['d', 16.3], ['w', 19.6], ['d', 23], ['w', 26.4], ['d', 29.9], ['w', 33.2], ['w', 36.4], ['d', 40], ['n', 43.2], ['c', 47.9]], 'bbpsspsspss'.split(''));
  // balconies that turn the three street corners, a pair of rails on each
  for (const [a, b, c, lo, top] of [[STEP, P1, P2, 2, 7], [P1, P2, P3, 2, 7], [P10, P0, STEP, 3, 8]]) for (let k = lo + 1; k < top; k++) { face(G, a, b, L => balcony(G, r, L - 5.2, L + 1.5, FL[k] + .04, 1.5, [1, 0])); face(G, b, c, () => balcony(G, r, 0, 5.2, FL[k] + .04, 1.5, [0, 1])); }
  // round the courtyard, and where the taller half steps up from the lower one
  for (let i = 0; i < 8; i++) { const a = YARD[i], b = YARD[(i + 1) % 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 3.5)), hi = i < 3 || i === 7; flat(G, W, r, a, b, 2, hi ? 8 : 7, Array.from({ length: m }, (_, j) => [L > 9 && j % 3 === 1 ? 'd' : 'w', L * (j + .5) / m])); }
  for (const [a, b] of [[STEP, YARD[7]], [YARD[3], P9]]) face(G, a, b, L => G.set(shade(WHITE, .97), .88, 0, 0, 5).box(L / 2, (LO - 1 + HI) / 2, -.15, L, HI - LO + 1, .3).set('#ebe7dc', .7, 0, 0, 5).box(L / 2, HI - .12, .04, L, .3, .4));
  const cap = (Q, y) => { roofTop(G, Q, y, '#d3d3cd'); }; cap([P0, STEP, YARD[7], YARD[0], YARD[1], YARD[2], YARD[3], P9, P10], HI - .85); cap([STEP, P1, P2, P3, P4, P5, P6, P7, P8, P9, YARD[3], YARD[4], YARD[5], YARD[6], YARD[7]], LO - .85);
  // on the white roofs: racks of condensers, one to a flat, set out as the aerial shows them, and the stair heads
  const ry = Math.atan2(33.5, 75); for (const [a, b, n, y] of [[[-39, 89], [-4, 73.6], 9, HI], [[-35, 93.4], [-7, 81], 7, HI], [[1.4, 81], [9.4, 103], 5, HI], [[-4.4, 87.4], [3.4, 104], 4, HI], [[4, 111], [14, 108.4], 3, HI], [[-65.4, 106], [-45, 151.6], 10, LO], [[-57.6, 109], [-44, 139.6], 6, LO], [[-36.4, 134.6], [-15, 125.4], 5, LO], [[-62, 101.4], [-52, 97], 3, LO], [[-42.4, 153], [-36, 149.6], 2, LO]]) for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, m = 3 + ((r() * 4) | 0); G.push(a[0] + (b[0] - a[0]) * t, y - .85, a[1] + (b[1] - a[1]) * t, 0, ry + (r() < .3 ? Math.PI / 2 : 0));
    const cols = (m + 1) >> 1;
    G.set('#77756f', .8).box(0, .16, 0, cols * 1.15 + .1, .08, 1.9);
    for (let j = 0; j < m; j++) {
      const x = ((j >> 1) - (cols - 1) / 2) * 1.15, z = j & 1 ? .5 : -.5, h = .75 + r() * .2;
      G.roofUnit(() => {
        G.set(shade('#9a9c97', .85 + r() * .25), .6, .3).box(x, .2 + h / 2, z, .78, h, .78)
          .set('#33383a', .7, .3).cyl(x, .21 + h, z, .3, .04, 8);
      });
    }
    G.pop();
  }
  for (const [x, z, y] of [[-49.4, 95, HI], [-50, 149, LO], [-66, 101.5, LO], [2.6, 76, HI]]) G.push(x, y - .85, z, 0, ry).set('#c9c6bb', .85, 0, 0, 5).box(0, 1.25, 0, 3.4, 2.5, 2.6).set('#4b4a47', .6, .3).box(1.72, 1.1, 0, .04, 2.05, .95).set('#a5a49e', .7).box(0, 2.54, 0, 3.6, .1, 2.8).pop();
  // the courtyard on the garage roof: paving, a pool, a hot tub, beds and loungers
  { roofTop(G, YARD, 33.9, '#8f8a81'); G.push(-20.6, 33.9, 107.8, 0, ry); G.set('#d6d2c6', .8).box(0, .06, 0, 11.6, .14, 5.4).set('#3f9fb4', .06, .1, -.12).box(0, .1, 0, 10.6, .1, 4.4); for (let i = 0; i < 9; i++) G.set('#e6e3da', .8).box(-5 + i * 1.25, .32, -3.9, .62, .12, 1.7).box(-5 + i * 1.25, .56, -4.6, .62, .5, .1, -.5); G.set('#7f7466', .85, 0, 0, 3).box(-15.6, .3, .6, 4.4, .6, 4.2).set('#357f92', .06, .1, -.12).box(-15.6, .62, .6, 2.6, .06, 2.4);
    for (const [x, z, w, d] of [[-9.4, -.6, 2, 5.4], [8, 1, 1.5, 5], [-4, 4.9, 9, 1.3], [-20.4, 1, 1.4, 6]]) { G.set('#6b665e', .9, 0, 0, 5).box(x, .3, z, w, .6, d); for (let i = 0, n = Math.round(w * d / 1.4); i < n; i++) G.set(shade('#53703a', .7 + r() * .6), .95).sph(x + (r() - .5) * (w - .5), .7 + r() * .2, z + (r() - .5) * (d - .5), .35 + r() * .25, 6, 5, .9); } G.pop(); }
}

// The old state supreme court of 1954, flats itself since: a wing of pink Tennessee marble with a tall portico on Locust Street, and a tower of buff brick towards Henley.
// Local x runs east along Cumberland from the tower's north-west corner, z south.
const CO = [-32, 152], CR = .412, BUFF = '#c9ad78', LIME = '#cfc8b8', G1 = 29.4, TW = [29.4, 33, 36.4, 40.2, 43.7, 47.2];
function court(G, W) {
  const r = rng(1954), c = Math.cos(CR), s = Math.sin(CR), g = (x, z) => W.groundAt(CO[0] + x * c + z * s, CO[1] - x * s + z * c), stone = () => G.set('#d6c2b6', .5, 0, 0, 4.4), brick = () => G.set(shade(BUFF, .93 + r() * .12), .92, 0, 0, 16), granite = () => G.set(shade('#5d3f3a', .9 + r() * .15), .45, 0, 0, 15);
  G.push(CO[0], 0, CO[1], 0, CR);
  // a wall between two local points: brick or marble floors above a granite foot. cols: [centre, width], rows: [sill, height]
  const wall = (a, b, y0, y1, paint, cols, rows, { nx = 4, ny = 2, foot = 0, sill = LIME, after } = {}) => face(G, a, b, (L, at) => { let lo = y0; if (foot) { lo = 1e9; for (let i = 0; i <= 8; i++) lo = Math.min(lo, g(...at(L * i / 8, .6))); lo -= .7; granite(); G.box(L / 2, (lo + y0) / 2, -.12, L + .06, y0 - lo, .42).set(LIME, .8, 0, 0, 5).box(L / 2, y0 - .06, .06, L + .06, .14, .34); }
    holed(G, L, y0, y1, rows.map(([sl, h]) => [sl, sl + h, cols.map(([x, w]) => [x - w / 2, x + w / 2, 0])]), paint); for (const [sl, h] of rows) for (const [x, w] of cols) glazed(G, r, x, sl + h / 2, w, h, w > 1.6 ? nx : 2, ny, { sill }); if (after) after(L, at, lo); });
  const five = TW.slice(0, 5).map(y => [y + .95, 2.05]), top = 47.7, coping = L => G.set(LIME, .8, 0, 0, 5).box(L / 2, top, -.1, L + .2, .16, .5);
  wall([0, 0], [0, 21.2], G1, top, brick, [[2.7, 3.3], [7.7, 3.3], [12.7, 3.3], [17.9, 3.3]], five, { foot: 1, after: (L, at, lo) => { coping(L); // the entrance on Henley, under a canopy
    for (const x of [2.7, 7.7, 17.9]) { const y = Math.max(g(...at(x, .6)) + .9, G1 - 2.3); if (G1 - y > .9) glazed(G, r, x, (y + G1 - .3) / 2, 2.7, G1 - .3 - y, 3, 1, { z: .12 }); } const y = g(...at(12.7, .6)); G.set('#2b2f31', .4, .4).box(12.7, y + 1.35, .12, 3.4, 2.7, .1); for (const e of [-1, 0, 1]) G.set('#4d5a5e', .1, .5, -.25).box(12.7 + e * 1.1, y + 1.3, .18, .98, 2.4, .02); G.set('#8b8a85', .5, .4, 0, 5).box(12.7, y + 2.95, .9, 4.6, .3, 1.9); } });
  const S6 = [...Array(6)].map((_, i) => [2.44 + i * 4.883, 3.9]); wall([0, 21.2], [29.3, 21.2], G1, top, brick, S6, five, { foot: 1, after: (L, at) => { coping(L); for (let i = 0; i <= 6; i++) G.set('#57534f', .8, 0, 0, 15).box(clamp(i * L / 6, .2, L - .2), (G1 + top) / 2, .1, .4, top - G1, .42); for (let i = 0; i < 6; i++) { const x = S6[i][0], y = Math.max(g(...at(x, .6)) + .5, G1 - 2.2); if (G1 - y > 1) glazed(G, r, x, (y + G1 - .3) / 2, 3.2, G1 - .3 - y, 4, 1, { z: .12 }); } } });
  wall([29.3, 21.2], [29.3, 4.6], 36.8, top, brick, [[8.2, 1.3], [11, 1.3], [13.8, 1.3]], [[41.1, 1.9], [44.6, 1.9]], { after: coping }); wall([29.3, 4.6], [20.6, 4.6], G1, top, brick, [[4.4, 1.3]], five.slice(2), { foot: 1, after: coping }); wall([20.6, 4.6], [20.6, 5.8], G1, top, brick, [], [], { foot: 1 }); wall([20.6, 5.8], [15, 5.8], G1, top, brick, [[2.8, 3.4]], five, { foot: 1, after: coping }); wall([15, 5.8], [15, 0], G1, top, brick, [[2.9, 3.2]], five, { foot: 1, after: coping });
  wall([15, 0], [0, 0], G1, top, brick, [[4, 1.1], [10.8, 1.1]], five, { foot: 1, after: coping }); roofTop(G, [[0, 0], [15, 0], [15, 5.8], [20.6, 5.8], [20.6, 4.6], [29.3, 4.6], [29.3, 21.2], [0, 21.2]], 47.25, '#c9c9c3');
  // the storey added on its roof: white walls and glass, a canopy that slants across the terrace, and the old lift house in brick
  { const Y = 47.25, T2 = 51.6; face(G, [8, 10.4], [20.4, 10.4], L => { brick(); G.box(L / 2, (Y + T2) / 2, -.15, L, T2 - Y, .3); }); brick(); G.box(14.2, (Y + T2) / 2, 5.6, 12.4, T2 - Y, 9.4).set('#c2c2bc', .8).box(14.2, T2 + .05, 5.6, 12.7, .14, 9.7); const wh = () => G.set(shade('#d9d5c9', .95 + r() * .07), .6, .1, 0, 5); wh(); G.box(4, (Y + T2) / 2, 6.6, 7.9, T2 - Y, 12.4); G.push(.05, 0, .4, 0, -Math.PI / 2); for (const x of [3, 9.4]) glazed(G, r, x, Y + 1.9, 3.3, 2.5, 3, 1, { z: .05 }); G.pop();
    const A = [-.3, 52.3, 12.2], B = [29.4, 52.3, 16.9], C2 = [29.4, 52.3, 21.4], D = [-.3, 52.3, 18.6]; wh(); plank(G, A, B, C2, D, 1.15); for (const [x, z, w, d] of [[.25, 12.7, .9, .9], [.25, 18.1, .9, .9], [28.9, 17.3, .8, .8], [28.9, 20.9, .8, .8], [14.6, 20, .3, .3]]) { wh(); G.box(x, (Y + 51.3) / 2, z, w, 51.3 - Y, d); }
    for (let i = 0; i < 12; i++) glazed(G, r, 1.8 + i * 2.2, Y + 1.95, 2.15, 3.7, 1, 1, { z: 13.6 + i * .33, blind: 0 }); G.set('#8d8b84', .8, 0, 0, 3).box(14.6, Y + .06, 19.4, 28.6, .06, 3.2); for (let k = 0; k < 4; k++) G.set('#4a4a48', .5, .5).box(14.6, top + .25 + k * .2, 21, 28.8, .03, .03); }
  // the marble wing: seven tall bays on two floors along Cumberland, under a broad stone eave
  const eave = L => G.set(LIME, .75, 0, 0, 5).box(L / 2, 36.95, .28, L + 1.1, .42, 1.25), two = [[G1 + .75, 2.35], [33.25, 2.55]], S7 = [...Array(7)].map((_, i) => [2.35 + i * 4.5, 3.75]);
  wall([29.3, 21.2], [61, 21.2], G1, 36.8, stone, S7, two, { foot: 1, after: eave }); wall([61, 21.2], [61, 11], G1 + 2.2, 36.8, stone, [[8, 1.9]], [[33.4, 2.3]], { nx: 2, foot: 1, after: eave }); wall([61, 2.5], [61, -7.5], G1 + 2.2, 36.8, stone, [[2, 1.9]], [[33.4, 2.3]], { nx: 2, foot: 1, after: eave });
  wall([61, -7.5], [37.5, -7.5], G1 + 1.5, 36.8, stone, [...Array(5)].map((_, i) => [2.4 + i * 4.68, 3.75]), [[33.25, 2.55]], { foot: 1, after: eave }); wall([37.5, -7.5], [28.3, -7.5], G1, 39.2, brick, [...Array(5)].map((_, i) => [1.1 + i * 1.75, 1.05]), [[33.2, 1.7], [36.2, 1.7]], { foot: 1 }); wall([28.3, -7.5], [28.3, 4.6], G1, 39.2, brick, [[3, 1.1], [6, 1.1], [9, 1.1]], [[33.2, 1.7], [36.2, 1.7]], { foot: 1 });
  wall([37.5, 4.6], [37.5, -7.5], 36.8, 39.2, brick, [], []); wall([28.3, 4.6], [37.5, 4.6], 36.8, 39.2, brick, [], []); roofTop(G, [[28.3, -7.5], [37.5, -7.5], [37.5, 4.6], [28.3, 4.6]], 39.1, '#cfcfc9'); roofTop(G, [[29.3, 4.6], [37.5, 4.6], [37.5, -7.5], [61, -7.5], [61, 21.2], [29.3, 21.2]], 37.12, '#a9a79f');
  // the courtroom standing up through its roof, with a terrace either side
  const Q = [[37.5, 0], [53, 0], [53, 12], [37.5, 12]]; wall(Q[1], Q[0], 37, 41.4, stone, [[3.1, 3.6], [7.75, 3.6], [12.4, 3.6]], [[37.5, 2.3]]); wall(Q[3], Q[2], 37, 41.4, stone, [[3.1, 3.6], [7.75, 3.6], [12.4, 3.6]], [[37.5, 2.3]]); wall(Q[0], Q[3], 37, 41.4, stone, [], []); wall(Q[2], Q[1], 37, 41.4, stone, [], []); roofTop(G, Q, 41.3, '#d6d6d0'); G.set(LIME, .8, 0, 0, 5).box(45.25, 41.42, 0, 15.9, .16, .5).box(45.25, 41.42, 12, 15.9, .16, .5).box(37.5, 41.42, 6, .5, .16, 12).box(53, 41.42, 6, .5, .16, 12);
  for (let i = 0; i < 4; i++) G.set('#a3a59f', .6, .3, 0, 5).box(41 + i * 2.6, 41.9, 6 + (i & 1) * 1.6, 1.7, 1.1, 1.1); for (const [x, z, w] of [[49, -5.6, 21], [45, 18.9, 21]]) { G.set('#4c6236', 1, 0, 0, 14).box(x, 37.17, z, w, .1, 2.8).set('#8d8880', .85, 0, 0, 5).box(x, 37.2, z + 1.5, w, .2, .14).box(x, 37.2, z - 1.5, w, .2, .14); }
  // the portico: four marble piers from the steps to a deep head, dark glass behind
  { const x = 61.6, X = 53; stone(); G.box((x + X) / 2, 38.35, 6.75, x - X, 1.5, 8.5); for (const z of [2.9, 10.6]) { stone(); G.box((x + X) / 2, 34.6, z, x - X, 8, .8); } for (const z of [5.35, 8.05]) { stone(); G.box(x - .45, 34.4, z, .9, 6.9, .42); } const y = g(x + 1, 6.75); G.set('#1d2122', .2, .4, -.1).box(x - 1.9, (y + 37.6) / 2, 6.75, .12, 37.6 - y, 7.2); for (let i = 0; i < 6; i++) G.set('#7e8583', .4, .5).box(x - 1.82, (y + 37.6) / 2, 3.6 + i * 1.26, .06, 37.6 - y, .07); for (const h of [2.5, 4.6]) G.box(x - 1.82, y + h, 6.75, .06, .1, 7.2); roofTop(G, [[X, 2.5], [x, 2.5], [x, 11], [X, 11]], 39.12, '#cfcfc9');
    for (let i = 0; i < 4; i++) G.set(LIME, .8, 0, 0, 15).box(x + .9 + i * .36, g(x + 1.4 + i * .36, 6.75) + .34 - i * .1, 6.75, .4, .5, 7.6); for (const [z, w] of [[-1.6, 5.4], [15.4, 7.4]]) { const n = Math.ceil(w / 1.8); for (let i = 0; i < n; i++) { const zz = z - w / 2 + (i + .5) * w / n, h = g(x + 2.2, zz); granite(); G.box(x + 2.2, h + .25, zz, .4, 1.6, w / n + .02).set(LIME, .8, 0, 0, 5).box(x + 2.2, h + 1.09, zz, .52, .1, w / n + .02); } } }
  G.pop();
}
// walls the street signs may use, as crossoverFronts gives them
export const blockFronts = W => { const w = (a, b) => [CO[0] + a * Math.cos(CR) + b * Math.sin(CR), CO[1] - a * Math.sin(CR) + b * Math.cos(CR)]; return [[FLATS[1], FLATS[2], LO], [STEP, FLATS[1], LO], [FLATS[10], FLATS[0], HI], [w(0, 21.2), w(29.3, 21.2), 47.7], [w(0, 0), w(0, 21.2), 47.7]].map(([a, b, top]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, at = f => [a[0] + dx * L * f, a[1] + dz * L * f, -dz, dx], [x, z] = at(.5), y = W.groundAt(x - dz, z + dx); return { x, z, nx: -dz, nz: dx, L, y, H: top - y, g0: 4.2, sid: 3, seed: 11, st: 3, at, lk: {} }; }); };
export function courtBlock(W, add) { for (const f of [flats, court]) { const G = new Geo(); f(G, W); const m = add(G, 0, 0, 0); m.material = lit(); m.name = f === flats ? 'church_and_henley_flats' : 'old_state_supreme_court'; } }
