// Business signs and logos round West Depot and Central, redrawn by eye from
// the owner's December 28, 2026 photographs (cameras in references/old-city/west-depot.md).
// The names and marks belong to their owners. They stand here only because the
// real buildings carry them.
//
// Every function takes a 2D canvas context and draws in the units it names, so
// a sign looks the same whatever fonts are installed. Plain small print is the
// exception and uses the font lists below.
export const HIGHWAY = '"Highway Gothic", "DIN Condensed", "Roboto Condensed", "Arial Narrow", sans-serif';
export const HUMANIST = '"Open Sans", "Myriad Pro", "Segoe UI", "Noto Sans", "Helvetica Neue", sans-serif';

const TAU = Math.PI * 2;
const fill = (p, ...rings) => { p.beginPath(); for (const r of rings) r.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); p.fill(); };
const at = (p, x, y, w, h, draw) => { p.save(); p.translate(x, y); p.scale(w, h); draw(p); p.restore(); };

// A smooth curve through points, as many short steps.
function curve(pts, n = 14) {
  const out = [], P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(pts.at(-1)); return out;
}
// Fill a pen stroke whose third number is the full width at each point.
export function pen(p, pts, n) {
  const c = curve(pts, n), L = [], R = [];
  c.forEach(([x, y, w], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l * w / 2, v = -(b[0] - a[0]) / l * w / 2;
    L.push([x + u, y + v]); R.unshift([x - u, y - v]);
  });
  fill(p, [...L, ...R]);
}

// ---- AH Construction Company: 360 wide, 216 high, and the lines below it.
// The wave stands in for both crossbars, with a gap of bare cloth on each side.
export function ahLogo(p, ink, cloth) {
  p.fillStyle = ink;
  fill(p, [[112, 6], [124, 0], [138, 30], [66, 196], [80, 205], [80, 212], [8, 212], [8, 205], [32, 197]]);
  fill(p, [[124, 0], [134, 0], [216, 190], [234, 205], [234, 212], [146, 212], [146, 205], [168, 196], [112, 60], [112, 30]]);
  for (const x of [232, 330]) {
    fill(p, [[x - 14, 18], [x + 14, 18], [x + 14, 196], [x - 14, 196]]);
    fill(p, [[x - 31, 0], [x + 31, 0], [x + 31, 7], [x + 14, 22], [x - 14, 22], [x - 31, 7]]);
    fill(p, [[x - 31, 212], [x + 31, 212], [x + 31, 205], [x + 14, 190], [x - 14, 190], [x - 31, 205]]);
  }
  const wave = (c, more) => {
    p.fillStyle = c;
    pen(p, [[14, 106, 1 + more], [46, 131, 11 + more], [100, 147, 17 + more], [160, 135, 18 + more], [215, 104, 18 + more], [270, 85, 18 + more], [318, 96, 14 + more], [357, 130, 1 + more]]);
    pen(p, [[30, 131, 1 + more], [66, 153, 8 + more], [112, 165, 10 + more], [168, 153, 10 + more], [222, 123, 10 + more], [272, 105, 10 + more], [312, 111, 7 + more], [343, 131, 1 + more]]);
  };
  wave(cloth, 11); wave(ink, 0);
}
export function ahBanner(p, ink, cloth) {
  ahLogo(p, ink, cloth); p.fillStyle = ink; p.textAlign = 'center'; p.textBaseline = 'middle';
  p.font = `600 29px ${HUMANIST}`; p.fillText('CONSTRUCTION COMPANY', 182, 231, 338);
  p.font = `600 27px ${HUMANIST}`; p.fillText('BALTIMORE   -   VIRGINIA BEACH', 182, 282, 356);
  p.font = '600 28px Quicksand, "Varela Round", "Century Gothic", Futura, "Trebuchet MS", sans-serif'; p.fillText('www.ahccompany.com', 182, 326, 304);
}

// ---- The Mill & Mine: raised black capitals, each in a box w wide and 1 high.
const S = .19;
const CAPS = {
  T: [.5, [[[0, 0], [.5, 0], [.5, .17], [.25 + S / 2, .17], [.25 + S / 2, 1], [.25 - S / 2, 1], [.25 - S / 2, .17], [0, .17]]]],
  H: [.56, [[[0, 0], [S, 0], [S, .41], [.56 - S, .41], [.56 - S, 0], [.56, 0], [.56, 1], [.56 - S, 1], [.56 - S, .58], [S, .58], [S, 1], [0, 1]]]],
  E: [.44, [[[0, 0], [.44, 0], [.44, .17], [S, .17], [S, .41], [.4, .41], [.4, .57], [S, .57], [S, .83], [.44, .83], [.44, 1], [0, 1]]]],
  M: [.72, [[[0, 0], [.17, 0], [.36, .47], [.55, 0], [.72, 0], [.72, 1], [.72 - S, 1], [.72 - S, .42], [.4, .75], [.32, .75], [S, .42], [S, 1], [0, 1]]]],
  I: [S, [[[0, 0], [S, 0], [S, 1], [0, 1]]]],
  L: [.42, [[[0, 0], [S, 0], [S, .83], [.42, .83], [.42, 1], [0, 1]]]],
  N: [.54, [[[0, 0], [.17, 0], [.54 - S, .56], [.54 - S, 0], [.54, 0], [.54, 1], [.37, 1], [S, .44], [S, 1], [0, 1]]]],
};
// The face of a letter catches light along its upper left bevel.
function cap(p, ch, x, y, h, bevel) {
  const [w, rings] = CAPS[ch], k = h; p.save(); p.translate(x - w * k / 2, y - h / 2);
  const R = rings.map(r => r.map(([a, b]) => [a * k, b * k]));
  p.fillStyle = '#0b0d10'; fill(p, ...R);
  if (bevel) { p.save(); p.beginPath(); for (const r of R) r.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); p.clip(); p.lineJoin = 'miter'; p.lineWidth = bevel * 2; p.strokeStyle = '#3b4149'; p.translate(bevel * .55, bevel * .55); p.stroke(); p.translate(-bevel * 1.1, -bevel * 1.1); p.strokeStyle = '#000'; p.lineWidth = bevel * 1.2; p.stroke(); p.restore(); }
  p.restore();
}
// A flat ampersand with thick and thin strokes and a ball at its end, 1 high.
export function ampersand(p) {
  p.fillStyle = '#0b0d10';
  pen(p, [[.44, .1, .035], [.36, .03, .045], [.25, .1, .09], [.25, .26, .12], [.36, .46, .155], [.56, .72, .18], [.74, .9, .155], [.86, .97, .08], [.97, .93, .025]]);
  pen(p, [[.42, .04, .025], [.52, .1, .075], [.53, .23, .075], [.44, .36, .04], [.27, .48, .035], [.12, .6, .085], [.07, .76, .135], [.15, .91, .11], [.32, .97, .045], [.52, .9, .03], [.67, .76, .03], [.77, .6, .03], [.8, .52, .03]]);
  p.beginPath(); p.ellipse(.83, .55, .068, .062, 0, 0, TAU); p.fill();
}
// The blade: w wide, straight sides down to `foot`, then a point at `tip`.
export function millBlade(p, w, foot, tip) {
  const k = w * .042, d = w * .015, dots = [[k, k], [w - k, k], [w - k, foot - k * .4], [w / 2, tip - k * 1.35], [k, foot - k * .4]];
  p.strokeStyle = p.fillStyle = '#17191d'; p.lineWidth = w * .009; p.beginPath(); dots.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); p.stroke();
  for (const [x, y] of dots) { p.beginPath(); p.arc(x, y, d, 0, TAU); p.fill(); }
  const c = w / 2; for (const [ch, x] of [['T', -.135], ['H', .005], ['E', .148]]) cap(p, ch, c + x * w, w * .45, w * .205, 0);
  const rows = [['M', 1.05], ['I', 1.565], ['L', 2.08], ['L', 2.6], ['&', 3.2], ['M', 3.87], ['I', 4.385], ['N', 4.9], ['E', 5.42]], last = foot - w * .24, s = (last - w * 1.05) / (5.42 - 1.05) / w;
  for (const [ch, y] of rows) { const v = (1.05 + (y - 1.05) * s) * w; if (ch === '&') at(p, c - w * .15, v - w * .15, w * .3, w * .3, ampersand); else cap(p, ch, c, v, w * .345, w * .012); }
}

// ---- Monkey's Bar. The monogram hangs a tall B from the last leg of the M.
// 288 by 512, white vinyl.
export function monkeysMonogram(p) {
  p.fillStyle = '#efeee9';
  for (const s of [[[66, 262, 11], [74, 160, 10], [83, 56, 6]], [[82, 56, 8], [106, 150, 13], [133, 246, 7]], [[132, 246, 6], [154, 150, 8.5], [176, 58, 6]], [[176, 56, 12], [182, 170, 12], [187, 300, 12], [188, 408, 12]]]) pen(p, s, 10);
  pen(p, [[184, 252, 7], [206, 247, 9], [227, 266, 13], [227, 298, 13], [208, 321, 8], [187, 326, 5]]);
  pen(p, [[187, 326, 5], [212, 326, 8], [235, 349, 14], [235, 380, 14], [214, 403, 9], [186, 408, 7]]);
  handCaps(p, "MONKEY'S BAR", 13, 442, 262, 47, 5.4, '#efeee9');
}
// Tall narrow capitals written by hand, for the line under the monogram.
const HAND = {
  M: [1.15, [[0, 1], [.16, 0], [.52, .98], [.92, .02], [1.12, 1]]], O: [.8, [[.38, 0], [.08, .3], [.04, .66], [.36, 1], [.68, .68], [.7, .3], [.4, 0]]], N: [.82, [[.04, 1], [.06, 0], [.72, 1], [.74, 0]]],
  K: [.74, [[.06, 0], [.06, 1]], [[.68, 0], [.08, .52], [.7, 1]]], E: [.6, [[.56, 0], [.06, .02], [.06, 1], [.58, .98]], [[.06, .5], [.48, .48]]], Y: [.74, [[.02, 0], [.36, .48]], [[.7, 0], [.36, .48], [.34, 1]]],
  "'": [.26, [[.16, 0], [.1, .2]]], S: [.56, [[.5, .08], [.26, 0], [.08, .18], [.2, .42], [.42, .6], [.48, .82], [.26, 1], [.04, .92]]], ' ': [.42], B: [.66, [[.06, 0], [.06, 1]], [[.06, .02], [.46, .12], [.42, .4], [.08, .48]], [[.08, .48], [.56, .6], [.54, .9], [.06, 1]]],
  A: [.76, [[0, 1], [.36, 0], [.72, 1]], [[.14, .66], [.6, .64]]], R: [.7, [[.06, 0], [.06, 1]], [[.06, .02], [.52, .12], [.48, .42], [.08, .52]], [[.24, .5], [.66, 1]]],
};
const SOFT = new Set(['O', 'S']);
export function handCaps(p, text, x, y, w, h, line, color) {
  const gap = .3, total = [...text].reduce((s, c) => s + HAND[c][0] + gap, -gap), k = w / total; p.strokeStyle = color; p.lineWidth = line; p.lineCap = 'round'; p.lineJoin = 'miter'; p.miterLimit = 8;
  for (const c of text) { const [adv, ...strokes] = HAND[c]; for (const s of strokes) { const q = (SOFT.has(c) ? curve(s, 8) : s).map(([a, b]) => [x + a * k, y + b * h]); p.beginPath(); q.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); p.stroke(); } x += (adv + gap) * k; }
}
// Round seal on both doors, 330 across: a dog in one white line on olive.
export function monkeysSeal(p) {
  p.fillStyle = '#7b7b5d'; p.beginPath(); p.arc(0, 0, 165, 0, TAU); p.fill();
  p.strokeStyle = '#e9e8df'; p.lineWidth = 2.5; p.beginPath(); p.arc(0, 0, 164, 0, TAU); p.stroke(); p.lineCap = p.lineJoin = 'round'; p.lineWidth = 6.5;
  for (const s of [
    [[-109, -29], [-116, -30], [-113, -42], [-122, -39], [-126, -24], [-121, 2], [-110, 21], [-86, 30], [-62, 45], [-50, 66], [-46, 101]],
    [[-122, -39], [-96, -48], [-73, -56], [-56, -76], [-34, -83], [-2, -83], [24, -75], [36, -60], [38, -36], [42, -24], [35, -6], [16, 10], [-2, 24], [-20, 27], [-33, 15], [-35, -4], [-28, -18], [-23, -38], [-12, -57], [4, -65], [15, -58], [12, -50]],
    [[48, -5], [58, 18], [74, 34], [101, 55]],
  ]) { const c = curve(s, 8); p.beginPath(); c.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.stroke(); }
  p.fillStyle = '#e4e3da'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = '46px Optima, "Gill Sans", "Gill Sans MT", Candara, sans-serif';
  const ring = (text, r, from, to, flip) => [...text].forEach((c, i) => { const a = from + (to - from) * i / (text.length - 1); p.save(); p.rotate(a); p.translate(0, flip ? r : -r); p.fillText(c, 0, 0); p.restore(); });
  ring('MONKEY’S', 196, -1.14, .37, false); ring('BAR', 200, -.34, -.86, true);
}

// ---- The Jaguar Room: swollen capitals with slits for counters, 1 high.
const oval = (p, w) => { p.beginPath(); p.ellipse(w / 2, .5, w / 2, .5, 0, 0, TAU); p.fill(); };
const slit = (p, x, y, w, h) => { p.save(); p.globalCompositeOperation = 'destination-out'; p.beginPath(); p.ellipse(x, y, w / 2, h / 2, 0, 0, TAU); p.fill(); p.restore(); };
const nick = (p, ...ring) => { p.save(); p.globalCompositeOperation = 'destination-out'; fill(p, ring); p.restore(); };
const DECO = {
  T: [.56, p => fill(p, [[0, 0], [.56, 0], [.56, .3], [.42, .34], [.44, 1], [.12, 1], [.14, .34], [0, .3]])],
  H: [.58, p => { fill(p, [[.02, 0], [.56, 0], [.58, 1], [0, 1]]); nick(p, [.25, 0], [.33, 0], [.32, .36], [.26, .36]); nick(p, [.25, 1], [.33, 1], [.32, .62], [.26, .62]); }],
  E: [.52, p => { fill(p, [[0, 0], [.49, 0], [.5, .24], [.5, .74], [.52, 1], [0, 1]]); nick(p, [.52, .27], [.3, .3], [.3, .36], [.52, .4]); nick(p, [.54, .6], [.3, .63], [.3, .69], [.54, .73]); }],
  J: [.5, p => { p.beginPath(); p.moveTo(.18, 0); p.lineTo(.5, 0); p.lineTo(.5, .72); p.quadraticCurveTo(.48, 1.02, .22, 1); p.quadraticCurveTo(.02, .98, 0, .74); p.lineTo(.16, .72); p.quadraticCurveTo(.19, .8, .22, .72); p.closePath(); p.fill(); }],
  A: [.66, p => { fill(p, [[.18, 0], [.48, 0], [.66, 1], [.4, 1], [.38, .84], [.28, .84], [.26, 1], [0, 1]]); slit(p, .33, .5, .07, .26); }],
  C: [.58, p => { oval(p, .58); slit(p, .32, .5, .1, .42); nick(p, [.34, .45], [.6, .41], [.6, .56], [.34, .53]); }],
  G: [.6, p => { oval(p, .6); slit(p, .32, .48, .1, .42); nick(p, [.34, .36], [.62, .3], [.62, .46], [.34, .43]); }],
  O: [.6, p => { oval(p, .6); slit(p, .3, .5, .085, .46); }],
  U: [.58, p => { p.beginPath(); p.moveTo(0, 0); p.lineTo(.58, 0); p.lineTo(.58, .66); p.quadraticCurveTo(.56, 1, .29, 1); p.quadraticCurveTo(.02, 1, 0, .66); p.closePath(); p.fill(); nick(p, [.25, 0], [.33, 0], [.31, .64], [.27, .64]); }],
  R: [.6, p => { p.beginPath(); p.moveTo(0, 0); p.lineTo(.34, 0); p.quadraticCurveTo(.58, .04, .57, .3); p.quadraticCurveTo(.56, .48, .46, .54); p.lineTo(.6, 1); p.lineTo(0, 1); p.closePath(); p.fill(); slit(p, .3, .3, .075, .22); nick(p, [.26, 1], [.33, 1], [.3, .64], [.27, .64]); }],
  M: [.74, p => { fill(p, [[.04, 0], [.7, 0], [.74, 1], [0, 1]]); nick(p, [.31, 0], [.43, 0], [.37, .26]); nick(p, [.22, 1], [.28, 1], [.26, .42]); nick(p, [.46, 1], [.52, 1], [.48, .42]); }],
  L: [.5, p => fill(p, [[.02, 0], [.32, 0], [.31, .68], [.5, .66], [.5, 1], [0, 1]])],
  S: [.54, p => { p.beginPath(); p.roundRect(0, 0, .54, 1, .2); p.fill(); nick(p, [.56, .3], [.24, .29], [.24, .36], [.56, .42]); nick(p, [-.02, .6], [.3, .64], [.3, .71], [-.02, .72]); }],
};
DECO['Ó'] = [.6, p => { DECO.O[1](p); fill(p, [[.26, -.06], [.36, -.32], [.48, -.28], [.34, -.04]]); }];
// Letters go on their own sheet first, since their counters are cut out.
// `width` spreads the letters to fill it.
export function decoCaps(p, text, x, y, h, color, width, word = .5) {
  const solid = [...text].reduce((s, c) => s + (c === ' ' ? word : DECO[c][0]), 0), gaps = [...text].filter(c => c !== ' ').length - 1, space = (width / h - solid) / gaps, c = document.createElement('canvas'), k = h * 2; c.width = Math.ceil(k * text.length); c.height = Math.ceil(k * 1.5); const q = c.getContext('2d'); q.fillStyle = color; let u = 0;
  for (const ch of text) { if (ch === ' ') { u += word; continue; } const [w, draw] = DECO[ch]; at(q, u * k, k * .36, k, k, draw); u += w + space; }
  const w = (u - space) * h, X = x - w / 2, Y = y - h / 2 - h * .36; p.save(); p.shadowColor = 'rgba(20,4,6,.75)'; p.shadowBlur = h * .05; p.shadowOffsetX = h * .05; p.shadowOffsetY = h * .06; p.drawImage(c, X, Y, c.width / 2, c.height / 2); p.restore(); return w;
}
// Walking cat, head to the right, 100 long and 54 high.
export function jaguar(p) {
  p.fillStyle = p.strokeStyle = '#1b1416'; p.beginPath(); p.moveTo(14, 20); p.bezierCurveTo(24, 8, 44, 11, 60, 9); p.bezierCurveTo(70, 3, 76, 2, 80, 3); p.lineTo(83, 0); p.lineTo(86, 4); p.bezierCurveTo(95, 6, 99, 12, 98, 17); p.bezierCurveTo(95, 21, 88, 20, 84, 22); p.bezierCurveTo(82, 27, 80, 29, 79, 32); p.lineTo(86, 50); p.lineTo(90, 53); p.lineTo(78, 53); p.lineTo(70, 34); p.lineTo(62, 32); p.lineTo(60, 50); p.lineTo(63, 53); p.lineTo(52, 53); p.lineTo(53, 33); p.bezierCurveTo(46, 34, 40, 33, 36, 32); p.lineTo(38, 41); p.lineTo(35, 50); p.lineTo(38, 53); p.lineTo(28, 53); p.lineTo(28, 40); p.lineTo(24, 34); p.lineTo(16, 42); p.lineTo(17, 50); p.lineTo(20, 53); p.lineTo(9, 53); p.lineTo(8, 40); p.bezierCurveTo(12, 34, 11, 26, 14, 20); p.closePath(); p.fill();
  p.lineCap = 'round'; pen(p, [[16, 20, 5], [4, 22, 4], [-3, 14, 3.5], [2, 6, 3.5], [8, 6, 3]], 8);
}

// ---- White Lily Flats: heavy condensed capitals, cracked like old paint,
// and an ear of wheat on each side. 900 wide, 380 high.
const HEAVY = {
  W: [1, [[0, 0], [.3, 0], [.36, .56], [.4, 0], [.6, 0], [.64, .56], [.7, 0], [1, 0], [.82, 1], [.56, 1], [.5, .52], [.44, 1], [.18, 1]]], H: [.62, [[0, 0], [.25, 0], [.25, .37], [.37, .37], [.37, 0], [.62, 0], [.62, 1], [.37, 1], [.37, .6], [.25, .6], [.25, 1], [0, 1]]], I: [.27, [[0, 0], [.27, 0], [.27, 1], [0, 1]]],
  T: [.6, [[0, 0], [.6, 0], [.6, .23], [.43, .23], [.43, 1], [.17, 1], [.17, .23], [0, .23]]], E: [.48, [[0, 0], [.47, 0], [.47, .22], [.25, .22], [.25, .38], [.43, .38], [.43, .59], [.25, .59], [.25, .78], [.48, .78], [.48, 1], [0, 1]]], L: [.46, [[0, 0], [.25, 0], [.25, .78], [.46, .78], [.46, 1], [0, 1]]], Y: [.64, [[0, 0], [.27, 0], [.33, .33], [.39, 0], [.64, 0], [.45, .62], [.45, 1], [.19, 1], [.19, .62]]],
};
const WIDE = {
  F: [.84, [[.04, 0], [.84, 0], [.84, .26], [.36, .26], [.36, .42], [.76, .42], [.76, .66], [.36, .66], [.36, 1], [.04, 1]]], L: [.78, [[.04, 0], [.36, 0], [.36, .74], [.78, .74], [.78, 1], [.04, 1]]], A: [1, [[.32, 0], [.68, 0], [1, 1], [.68, 1], [.63, .84], [.37, .84], [.32, 1], [0, 1]], [[.44, .62], [.56, .62], [.5, .36]]], T: [.86, [[0, 0], [.86, 0], [.86, .27], [.59, .27], [.59, 1], [.27, 1], [.27, .27], [0, .27]]],
  S: [.86, [[.12, 0], [.86, 0], [.86, .27], [.38, .27], [.38, .37], [.76, .37], [.86, .47], [.86, .88], [.74, 1], [.02, 1], [.02, .73], [.52, .73], [.52, .62], [.12, .62], [.02, .52], [.02, .1]]],
};
const row = (p, set, text, x, y, h, gap, word) => { for (const c of text) { if (c === ' ') { x += word * h; continue; } const [w, ...rings] = set[c]; p.beginPath(); for (const r of rings) { r.forEach(([a, b], i) => i ? p.lineTo(x + a * h, y + b * h) : p.moveTo(x + a * h, y + b * h)); p.closePath(); } p.fill('evenodd'); x += (w + gap) * h; } return x; };
export function whiteLily(p, crack = '#7d8284') {
  p.fillStyle = '#eef0ef'; const h = 205; p.save(); p.scale(.795, 1); row(p, HEAVY, 'WHITE LILY', 5, 4, h, .055, .2); p.restore();
  p.strokeStyle = crack; p.lineWidth = 2.2; p.lineJoin = 'round';
  for (const s of [[[36, 120], [58, 96], [50, 70], [66, 40]], [[56, 210], [60, 150], [84, 132]], [[132, 150], [166, 120], [190, 128]], [[242, 60], [262, 112], [300, 104], [330, 70]], [[262, 112], [250, 170]], [[372, 8], [382, 80], [370, 130], [386, 205]], [[424, 40], [470, 22], [520, 44]], [[470, 22], [482, 4]], [[546, 60], [532, 130], [540, 190]], [[676, 20], [690, 90], [678, 150]], [[742, 40], [752, 120], [738, 190]], [[806, 20], [818, 90], [830, 150]]]) { p.beginPath(); s.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.stroke(); }
  p.fillStyle = '#eef0ef'; p.save(); p.translate(330, 0); p.scale(.76, 1); row(p, WIDE, 'FLATS', 0, 262, 80, .07, 0); p.restore();
  for (const e of [-1, 1]) { p.save(); p.translate(460 + e * 160, 304); p.scale(e, 1); pen(p, [[0, -4, 3], [24, 4, 4.5], [50, 2, 5]], 8); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { p.save(); p.translate(50 + i * 13, 2 - i * 1.2); p.rotate(s * .5 - .08); p.beginPath(); p.ellipse(11, 0, 12, 4.8, 0, 0, TAU); p.fill(); p.restore(); } p.beginPath(); p.ellipse(176, -9, 11, 4.6, -.08, 0, TAU); p.fill(); p.restore(); }
}

// ---- Coca-Cola in its Spencerian script: 730 wide, 260 high.
export function cocaCola(p) {
  // First C, whose tail runs back under the whole word.
  pen(p, [[176, 56, 9], [180, 34, 15], [164, 18, 17], [136, 28, 21], [96, 72, 28], [66, 128, 34], [58, 176, 33], [78, 205, 25], [112, 206, 15], [150, 184, 7], [168, 164, 4]], 16);
  fill(p, [...curve([[60, 170], [52, 200], [66, 232], [106, 236], [164, 214], [222, 198], [274, 200], [318, 214], [372, 236]], 10), ...curve([[372, 236], [330, 228], [300, 236], [278, 247], [254, 234], [216, 224], [172, 236], [112, 254], [60, 250], [30, 222], [30, 190], [44, 158]], 10)]);
  const o = (x, y, k = 1) => { pen(p, [[x + 34 * k, y + 6, 6], [x + 20 * k, y + 14, 15], [x + 6 * k, y + 52, 19], [x + 8 * k, y + 86, 15], [x + 22 * k, y + 92, 8], [x + 40 * k, y + 68, 13], [x + 50 * k, y + 32, 15], [x + 44 * k, y + 8, 9], [x + 32 * k, y + 5, 5]], 12); pen(p, [[x + 46 * k, y + 20, 4], [x + 62 * k, y + 24, 6], [x + 78 * k, y + 10, 3]], 8); };
  const a = (x, y, tail = 1) => { pen(p, [[x + 52, y + 12, 6], [x + 36, y + 8, 12], [x + 14, y + 38, 19], [x + 8, y + 74, 19], [x + 20, y + 91, 11], [x + 40, y + 70, 7], [x + 58, y + 34, 5]], 12); pen(p, [[x + 72, y + 2, 11], [x + 58, y + 44, 18], [x + 50, y + 80, 18], [x + 62, y + 92, 11], [x + 80, y + 78, 5], [x + 98 * tail, y + 52, 3]], 12); };
  o(118, 106); pen(p, [[250, 124, 13], [252, 108, 13], [236, 104, 10], [214, 128, 17], [202, 168, 20], [212, 194, 13], [234, 188, 6], [258, 160, 3]], 12); a(258, 102);
  p.beginPath(); p.ellipse(366, 116, 15, 8.5, -.36, 0, TAU); p.fill();
  // Second C. Its upper stroke goes on through the loop of the l.
  pen(p, [[508, 62, 10], [512, 38, 16], [494, 20, 18], [464, 32, 22], [424, 78, 29], [396, 136, 34], [392, 188, 32], [414, 218, 23], [450, 212, 13], [484, 180, 6], [500, 158, 3]], 16);
  fill(p, [...curve([[494, 14], [530, 6], [572, 22], [612, 34], [656, 24], [704, 2]], 10), ...curve([[704, 2], [676, 34], [634, 52], [594, 46], [556, 30], [520, 24], [494, 26]], 10)]);
  o(486, 116); pen(p, [[574, 128, 4], [606, 82, 7], [628, 34, 9], [622, 12, 9], [604, 24, 13], [582, 82, 19], [562, 152, 21], [560, 198, 18], [576, 209, 11], [600, 188, 5]], 14); a(606, 114);
}
const slabCaps = (p, text, x, y, w, size) => { p.font = `900 ${size}px "Rockwell", "Roboto Slab", "Clarendon", Georgia, serif`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(text, x, y, w); };
// The painted wall sign: 800 by 368, with its cream line.
export function cokeSign(p) {
  p.fillStyle = '#7e2529'; p.fillRect(0, 0, 800, 368); p.strokeStyle = '#ddd3c2'; p.lineWidth = 9; p.strokeRect(6, 6, 788, 356); p.fillStyle = '#e4ded4';
  slabCaps(p, 'ENJOY', 304, 64, 132, 40); at(p, 26, 48, .985, .84, cocaCola); slabCaps(p, 'DELICIOUS', 199, 303, 266, 46); slabCaps(p, 'AND', 374, 308, 62, 32); slabCaps(p, 'REFRESHING', 570, 303, 324, 46);
}

// ---- Axle Logistics: a folded triangle and flared capitals, 620 by 200.
export function axle(p) {
  p.fillStyle = '#eef0ef'; fill(p, [[30, 176], [106, 18], [128, 62], [92, 142], [112, 142], [62, 176]]); fill(p, [[134, 74], [184, 176], [76, 176], [130, 142], [116, 112]]);
  p.textAlign = 'left'; p.textBaseline = 'alphabetic'; p.font = '900 128px Albertus, "Albertus MT", Optima, Candara, "Trebuchet MS", serif'; p.strokeStyle = '#eef0ef'; p.lineWidth = 3; p.fillText('AXLE', 196, 134, 372); p.strokeText('AXLE', 196, 134, 372);
  p.font = `800 42px ${HUMANIST}`; p.textAlign = 'center'; { let x = 200; for (const c of 'LOGISTICS') { const w = p.measureText(c).width; p.fillText(c, x + w / 2, 178); x += w + 14.5; } }
}

// ---- WillScot label on the wall-hung units, 400 by 170.
export function willscot(p) {
  p.fillStyle = '#14285a'; p.fillRect(0, 0, 400, 170); p.strokeStyle = p.fillStyle = '#f1f3f5'; p.lineWidth = 9; p.beginPath(); p.roundRect(44, 24, 312, 84, 5); p.stroke();
  p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = '800 57px "Montserrat", "Avenir Next", "Helvetica Neue", Arial, sans-serif'; p.fillText('WILLSCOT', 200, 69, 276); p.font = `800 24px ${HIGHWAY}`; p.fillText('800.782.1500  |  WILLSCOT.COM', 200, 141, 328);
}

// ---- City street blade, 1100 by 250: name, suffix over block number, and
// the sun over green hills and blue water.
export function streetBlade(p, name, suffix, block) {
  p.fillStyle = '#0c6a4b'; p.fillRect(0, 0, 1100, 250); p.strokeStyle = '#d7e2da'; p.lineWidth = 7; p.strokeRect(5, 5, 1090, 240);
  p.fillStyle = '#f0f3ee'; p.textBaseline = 'alphabetic'; p.textAlign = 'left'; p.font = `700 208px ${HIGHWAY}`; p.fillText(name, 36, 196, 560); const x = 36 + Math.min(560, p.measureText(name).width) + 34;
  p.textAlign = 'center'; p.font = `700 104px ${HIGHWAY}`; p.fillText(suffix, (x + 850) / 2, 112, 850 - x); p.fillText(block, (x + 850) / 2, 216, 850 - x);
  p.save(); p.translate(968, 128); p.fillStyle = p.strokeStyle = '#ee9a2e'; p.lineWidth = 7; p.lineCap = 'round'; p.beginPath(); p.arc(0, -8, 27, Math.PI, 0); p.fill(); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); p.beginPath(); p.moveTo(38 * Math.cos(a), -8 + 38 * Math.sin(a)); p.lineTo((i % 2 ? 58 : 72) * Math.cos(a), -8 + (i % 2 ? 58 : 72) * Math.sin(a)); p.stroke(); }
  p.fillStyle = '#8fc04a'; pen(p, [[-92, 34, 2], [-46, 18, 11], [4, 0, 9], [40, 4, 3]]); pen(p, [[-40, 34, 2], [6, 20, 12], [58, 14, 10], [96, 34, 2]]);
  p.fillStyle = '#4aa3df'; for (const [y, w] of [[46, 88], [64, 66], [80, 40]]) pen(p, [[-w, y, 2], [-w / 2, y - 7, 8], [0, y + 3, 8], [w / 2, y - 6, 8], [w, y + 2, 2]]);
  p.restore();
}

// ---- Sterchi's, on the north wall over the tracks, 1100 by 560.
export function sterchis(p) {
  p.fillStyle = '#e9e7df'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.strokeStyle = '#e9e7df'; p.lineWidth = 5; p.lineJoin = 'round'; p.font = '900 268px "Friz Quadrata", Optima, Albertus, Candara, serif'; p.fillText('STERCHI’S', 550, 232, 960); p.strokeText('STERCHI’S', 550, 232, 960);
  p.lineWidth = 2; p.font = '900 72px "Friz Quadrata", Optima, Albertus, Candara, serif'; p.fillText('THE SOUTH’S FINEST LOFT APARTMENTS', 550, 444, 1050); p.strokeText('THE SOUTH’S FINEST LOFT APARTMENTS', 550, 444, 1050);
}

// ---- Parking signs. The city's pay sign is 260 by 420.
const code = (p, x, y, s, n, seed) => { let k = seed; p.fillStyle = '#f2f2ee'; p.fillRect(x - s, y - s, (n + 2) * s, (n + 2) * s); p.fillStyle = '#17181b'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { k = k * 16807 % 2147483647; const eye = (i < 7 || i >= n - 7) && j < 7 || i < 7 && j >= n - 7; if (!eye && k % 100 < 48) p.fillRect(x + i * s, y + j * s, s, s); } for (const [a, b] of [[0, 0], [n - 7, 0], [0, n - 7]]) { p.fillRect(x + a * s, y + b * s, 7 * s, 7 * s); p.fillStyle = '#f2f2ee'; p.fillRect(x + (a + 1) * s, y + (b + 1) * s, 5 * s, 5 * s); p.fillStyle = '#17181b'; p.fillRect(x + (a + 2) * s, y + (b + 2) * s, 3 * s, 3 * s); } };
const parkLogo = (p, x, y, s) => { p.fillStyle = '#e9dfcc'; p.beginPath(); p.roundRect(x, y, s, s, s * .14); p.fill(); p.save(); p.translate(x, y); p.scale(s, s); p.beginPath(); p.roundRect(.06, .06, .88, .88, .1); p.clip(); p.fillStyle = '#c4662f'; p.fillRect(0, 0, 1, 1); p.fillStyle = '#2b2f55'; p.fillRect(0, 0, 1, .2); for (const [a, w, h] of [[.08, .1, .27], [.2, .08, .23], [.3, .12, .3], [.46, .06, .25], [.55, .1, .33], [.68, .08, .26], [.78, .14, .3]]) p.fillRect(a, 0, w, h);
  p.fillStyle = '#f4efe4'; p.beginPath(); p.rect(.14, .4, .13, .48); p.fill(); p.beginPath(); p.roundRect(.14, .4, .37, .31, [0, .15, .15, 0]); p.fill(); p.fillStyle = '#c4662f'; p.fillRect(.27, .5, .11, .1); p.fillStyle = '#f4efe4'; p.beginPath(); p.moveTo(.52, .74); p.lineTo(.58, .57); p.lineTo(.8, .57); p.lineTo(.87, .74); p.lineTo(.87, .86); p.lineTo(.52, .86); p.closePath(); p.fill(); p.fillStyle = '#c4662f'; p.fillRect(.61, .62, .17, .09); p.beginPath(); p.arc(.6, .86, .055, 0, 7); p.arc(.79, .86, .055, 0, 7); p.fill(); p.restore(); };
const bar = (p, x, y, w, c) => { p.fillStyle = c; p.fillRect(x, y, w, 3.4); };
export function payToPark(p, zone = '354602') {
  p.fillStyle = '#262b66'; p.fillRect(0, 0, 260, 372); p.strokeStyle = '#8d7a86'; p.lineWidth = 3; p.beginPath(); p.roundRect(4, 4, 252, 364, 12); p.stroke(); parkLogo(p, 24, 26, 66);
  p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillStyle = '#ecedf4'; p.font = `800 23px ${HUMANIST}`; p.fillText('2 Hour Limit', 184, 32, 120); p.fillStyle = '#d08a3c'; p.fillRect(124, 48, 122, 52); p.fillStyle = '#241d38'; p.font = `900 37px ${HUMANIST}`; p.fillText(zone, 185, 77, 116);
  p.fillStyle = '#7b7fa8'; p.fillRect(14, 109, 232, 1.5); p.fillRect(129.5, 112, 1.5, 60);
  for (const [x, rows] of [[71, [['Paid Parking', '#ecedf4'], ['Monday – Saturday', '#ecedf4'], ['(8am to 10pm)', '#c98a86']]], [190, [['Free Parking', '#ecedf4'], ['Monday – Saturday', '#ecedf4'], ['(10pm to 8am)', '#86a9b4'], ['All Day Sunday', '#ecedf4']]]]) rows.forEach(([t, c], i) => { p.fillStyle = c; p.font = `800 ${i ? 12.5 : 15}px ${HUMANIST}`; p.fillText(t, x, 121 + i * 15.5, 112); });
  p.fillStyle = '#e8e9e6'; p.beginPath(); p.roundRect(12, 180, 236, 152, 9); p.fill(); p.fillStyle = '#16171d'; p.font = `900 27px ${HUMANIST}`; p.fillText('WAYS TO PAY', 130, 201, 172); p.textAlign = 'left'; p.fillStyle = '#9a9c9c'; for (const y of [222, 254, 288]) p.fillRect(26, y, 88, 1.2); p.fillRect(134, 236, 1.2, 88);
  p.fillStyle = '#16171d'; p.font = `800 13.5px ${HUMANIST}`; p.fillText('ParkMobile App', 28, 239, 92); p.fillText('Scan QR Code', 28, 272, 86); p.fillText('Text “Park”', 28, 302, 70); p.fillText('to', 28, 319, 16); bar(p, 45, 317, 44, '#3a3c44'); code(p, 154, 234, 3.7, 21, 611);
  for (const [x, w] of [[22, 58], [172, 64]]) { bar(p, x, 344, w, '#8f93bd'); bar(p, x, 352, w * 1.1, '#8f93bd'); }
}
// Yellow notice wired to the same posts, 240 by 340.
export function temporaryNoParking(p) {
  p.fillStyle = '#d6cf45'; p.fillRect(0, 0, 240, 340); p.fillStyle = '#e4e3dc'; p.fillRect(8, 170, 224, 104); p.strokeStyle = '#1b1b17'; p.lineWidth = 4; p.beginPath(); p.roundRect(5, 5, 230, 330, 9); p.stroke(); parkLogo(p, 32, 18, 66);
  p.strokeStyle = '#6b2a1c'; p.fillStyle = '#1b1b17'; p.lineWidth = 6; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `900 48px ${HUMANIST}`; p.fillText('P', 172, 54); p.beginPath(); p.arc(172, 51, 34, 0, TAU); p.moveTo(148, 27); p.lineTo(196, 75); p.stroke();
  p.font = `900 31px ${HIGHWAY}`; p.fillText('TEMPORARY', 120, 102, 206); p.fillText('NO', 120, 127); p.fillText('PARKING', 120, 153, 160); p.font = `800 14px ${HIGHWAY}`; p.fillStyle = '#4a4a46'; p.fillText('START', 120, 180); p.fillText('END', 120, 224); bar(p, 62, 191, 116, '#66655f'); bar(p, 62, 235, 116, '#66655f');
  p.fillStyle = '#1b1b17'; p.font = `800 19px ${HIGHWAY}`; p.fillText('12:00AM', 120, 208); p.fillText('11:59PM', 120, 250); p.font = `800 17px ${HIGHWAY}`; p.fillText('PERMIT #26-440', 120, 266, 150);
  p.fillStyle = '#b8202c'; for (const e of [-1, 1]) fill(p, [[120 + e * 108, 218], [120 + e * 84, 202], [120 + e * 84, 212], [120 + e * 40, 212], [120 + e * 40, 224], [120 + e * 84, 224], [120 + e * 84, 234]]); p.fillStyle = '#1b1b17'; p.font = `900 21px ${HIGHWAY}`; for (const [t, y] of [['AUTHORIZED', 285], ['VEHICLES ONLY', 304], ['TOW AWAY ZONE', 323]]) p.fillText(t, 120, y, 170);
}

// ---- The Old City pennant, 120 by 445, read from the top down.
export function oldCity(p) {
  p.save(); p.translate(58, 34); p.rotate(Math.PI / 2); p.fillStyle = '#ddd2c8'; p.textAlign = 'left'; p.textBaseline = 'middle'; p.font = '300 43px "Trajan Pro", "Palatino Linotype", Palatino, Georgia, serif'; p.fillText('THE OLD CITY', 0, 0, 205); p.restore();
  p.fillStyle = '#b56a70'; for (const e of [-1, 1]) for (const [y, s] of [[344, .9], [392, .75]]) { p.save(); p.translate(60, y); p.scale(e * s, s); pen(p, [[0, -20, 2], [22, -26, 4], [36, -10, 4.5], [28, 8, 4], [14, 4, 3.5], [16, -6, 3]]); pen(p, [[0, 24, 2], [12, 12, 3.5], [30, 20, 3.5], [24, 32, 2.5]]); p.restore(); } pen(p, [[60, 316, 1], [60, 358, 4], [60, 420, 1]]);
}

// ---- Compressor panel by Atlas Copco, 520 by 300 on its yellow door.
export function atlasCopco(p) {
  p.fillStyle = '#c28e1c'; p.fillRect(0, 0, 520, 300); p.fillStyle = '#33373c'; p.beginPath(); p.roundRect(30, 74, 400, 190, 14); p.fill(); p.fillStyle = '#3a8fc0'; fill(p, [[430, 74], [492, 60], [492, 264], [430, 264]]);
  p.fillStyle = '#e8eaea'; p.fillRect(84, 112, 292, 16); p.fillRect(84, 206, 292, 16); p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = 'italic 700 66px "Bodoni 72", Georgia, "Times New Roman", serif'; p.fillText('Atlas Copco', 230, 168, 286); p.save(); p.translate(462, 164); p.rotate(-Math.PI / 2); p.font = `800 25px ${HIGHWAY}`; p.fillText('XAVS 1150 CD7', 0, 0, 170); p.restore();
  p.fillStyle = '#7b2030'; p.fillRect(196, 10, 126, 40); p.fillStyle = '#26282b'; p.fillRect(326, 10, 76, 40); p.fillStyle = '#eceae4'; p.font = `900 27px ${HUMANIST}`; p.fillText('STOWERS', 259, 31, 112); p.font = `900 15px ${HUMANIST}`; p.fillText('RENTALS', 364, 31, 66);
}
// Power T on orange, hung sideways, 120 by 200.
export function powerT(p) { p.fillStyle = '#e5761f'; p.fillRect(0, 0, 120, 200); p.save(); p.translate(62, 98); p.rotate(Math.PI / 2); p.scale(1.18, 1.18); p.fillStyle = '#f2f1ec'; fill(p, [[-46, -42], [46, -42], [46, -8], [32, -8], [28, -18], [15, -18], [15, 26], [24, 28], [24, 42], [-24, 42], [-24, 28], [-15, 26], [-15, -18], [-28, -18], [-32, -8], [-46, -8]]); p.restore(); }
// Small maker's plate molded into every water-filled barrier, 260 by 60.
export function barrierLabel(p) { p.fillStyle = '#aa4824'; p.fillRect(0, 0, 260, 90); p.strokeStyle = p.fillStyle = '#3a1a10'; p.lineWidth = 6; p.strokeRect(5, 5, 250, 58); p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `900 44px Eurostile, "Arial Black", ${HUMANIST}`; p.fillText('REMCON', 130, 36, 226); for (const [x, w] of [[8, 34], [48, 44], [98, 30], [134, 66], [206, 46]]) p.fillRect(x, 73, w, 7); }
// Rental tag wired to the mesh gates, 240 by 200: a name too small to read.
export function rentalTag(p) { p.fillStyle = '#1b2447'; p.fillRect(0, 0, 240, 200); p.fillStyle = '#dfe1e6'; for (let i = 0; i < 9; i++) p.fillRect(14 + i * 24, 22, 17, 32); p.fillRect(14, 150, 212, 34); p.fillRect(14, 96, 52, 46); p.strokeStyle = '#dfe1e6'; p.lineWidth = 7; p.beginPath(); p.roundRect(104, 82, 112, 48, 9); p.stroke(); p.fillRect(122, 99, 76, 14); p.fillStyle = '#1b2447'; for (let i = 0; i < 5; i++) p.fillRect(24 + i * 40, 161, 30, 11); }
// PRIVATE PROPERTY in two languages, 240 by 640.
export function trespassing(p) {
  p.fillStyle = '#e4e2dc'; p.fillRect(0, 0, 240, 640); p.strokeStyle = '#8c1f2e'; p.lineWidth = 5; p.beginPath(); p.roundRect(8, 8, 224, 624, 16); p.stroke(); p.textAlign = 'center'; p.textBaseline = 'middle';
  for (const [y, a, b, c, d] of [[18, 'PRIVATE', 'PROPERTY', 'NO TRESPASSING', ['Violators Will Be', 'Prosecuted']], [324, 'PROPIEDAD', 'PRIVADA', 'NO PASAR', ['Los Infractores', 'Serán Procesados']]]) {
    p.fillStyle = '#8c1f2e'; p.fillRect(18, y, 204, 92); p.fillStyle = '#e4e2dc'; p.font = `800 40px ${HIGHWAY}`; p.fillText(a, 120, y + 26, 178); p.fillText(b, 120, y + 68, 178);
    p.fillStyle = '#191919'; p.font = `800 34px ${HIGHWAY}`; p.fillText(c, 120, y + 128, 196); p.font = `600 28px ${HIGHWAY}`; d.forEach((t, i) => p.fillText(t, 120, y + 174 + i * 40, 190));
  }
}
// Paint-pen scrawls: 0 silver on the cloths, 384 by 448; 1 blue on the corner
// block, 256 by 80; 2 white by the gate, 256 by 96. Single strokes only.
export function scrawl(p, kind) {
  const line = (w, c, ...L) => { p.strokeStyle = c; p.lineWidth = w; p.lineCap = p.lineJoin = 'round'; for (const q of L) { p.beginPath(); p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 4) p.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]); p.stroke(); } };
  if (!kind) line(8, '#b4b7ba', [46, 58, 24, 84, 8, 132], [70, 70, 44, 104, 30, 152], [128, 84, 60, 150, 22, 268, 60, 246, 116, 214, 84, 262, 34, 350], [214, 30, 130, 44, 98, 112, 104, 156, 158, 122, 196, 60, 206, 34], [150, 52, 206, 0, 262, 44], [186, 50, 168, 150, 150, 236], [226, 116, 186, 126, 178, 210, 196, 268, 240, 212, 262, 146, 226, 116], [292, 170, 268, 262, 226, 352], [350, 126, 326, 232, 284, 384], [214, 308, 262, 296, 306, 262], [306, 350, 292, 388, 286, 398], [344, 296, 334, 352, 292, 440], [376, 300, 366, 340, 332, 392], [30, 362, 88, 430, 158, 432, 232, 418, 262, 360]);
  else if (kind === 1) line(8, '#22407e', [8, 14, 34, 10, 62, 16], [34, 14, 32, 34, 26, 50], [56, 32, 60, 44, 66, 50, 74, 40, 78, 30], [86, 50, 88, 50, 90, 50], [112, 12, 110, 44, 106, 70], [112, 14, 146, 12, 142, 30, 126, 38, 112, 40, 150, 40, 146, 60, 128, 72, 106, 70], [166, 14, 164, 44, 160, 74], [200, 18, 176, 36, 164, 46, 182, 58, 204, 66], [214, 26, 212, 50, 206, 74], [214, 28, 232, 26, 248, 34], [210, 50, 226, 48, 242, 52]);
  else line(6, '#d9cfc6', [8, 30, 26, 26, 44, 30], [28, 30, 30, 60, 10, 74], [58, 36, 44, 56, 58, 66, 78, 56, 64, 36], [104, 28, 84, 34, 92, 48, 112, 60, 86, 74], [122, 74, 126, 40, 130, 26, 142, 54, 150, 66, 156, 40, 160, 20], [178, 18, 174, 46, 172, 72], [206, 20, 186, 38, 176, 48, 192, 60, 210, 66], [240, 14, 236, 34, 232, 54], [226, 72, 228, 74, 230, 74], [20, 88, 120, 80, 214, 84]);
}
// CAT on an excavator's boom, 200 by 90.
export function cat(p) { p.fillStyle = '#1c1b19'; p.fillRect(0, 0, 200, 90); p.fillStyle = '#eceae4'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `900 74px ${HUMANIST}`; p.fillText('CAT', 100, 50, 168); p.fillStyle = '#e8b01e'; fill(p, [[78, 82], [101, 46], [124, 82]]); }
// Brown guide sign on the lantern at Regas Square, 200 by 245.
export function regasSquare(p) { p.fillStyle = '#4d2b20'; p.fillRect(0, 0, 200, 245); p.strokeStyle = '#ecebe5'; p.lineWidth = 5; p.beginPath(); p.roundRect(5, 5, 190, 235, 12); p.stroke(); p.fillStyle = '#f1f0ea'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `700 92px ${HIGHWAY}`; p.fillText('Regas', 100, 76, 158); p.fillText('Square', 100, 172, 172); }
// Orange diamond on a folding stand, 200 square, drawn upright on its corner.
export function roadWork(p) { p.fillStyle = '#e8621f'; p.fillRect(0, 0, 200, 200); p.strokeStyle = '#1b1a18'; p.lineWidth = 4; p.strokeRect(6, 6, 188, 188); p.translate(100, 100); p.rotate(Math.PI / 4); p.fillStyle = '#1b1a18'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `900 44px ${HIGHWAY}`; for (const [t, y] of [['ROAD', -44], ['WORK', 0], ['AHEAD', 44]]) p.fillText(t, 0, y + 2, 130); }
// The flagger symbol: a figure holding a stop paddle.
export function flagger(p) { p.fillStyle = '#e8621f'; p.fillRect(0, 0, 200, 200); p.strokeStyle = p.fillStyle = '#1b1a18'; p.lineWidth = 4; p.strokeRect(6, 6, 188, 188); p.translate(100, 100); p.rotate(Math.PI / 4); p.beginPath(); p.arc(4, -56, 11, 0, TAU); p.fill(); fill(p, [[-12, -42], [20, -42], [24, 6], [18, 62], [6, 62], [4, 12], [0, 62], [-12, 62], [-14, 6]]); p.lineCap = 'round'; p.lineWidth = 9; p.beginPath(); p.moveTo(-10, -36); p.lineTo(-30, -14); p.lineTo(-44, -30); p.moveTo(18, -36); p.lineTo(36, -6); p.stroke(); p.lineWidth = 4; p.beginPath(); p.moveTo(-44, 40); p.lineTo(-44, -44); p.stroke(); fill(p, Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [-44 + 17 * Math.cos(a), -54 + 17 * Math.sin(a)]; })); }
// The University of Tennessee's joined U and T, 300 by 275.
export function utLogo(p) { p.fillStyle = '#3f4345'; p.fillRect(0, 0, 300, 275); p.fillStyle = '#e07a35'; p.translate(38, 62);
  p.beginPath(); p.moveTo(0, 0); p.lineTo(74, 0); p.lineTo(74, 30); p.lineTo(60, 32); p.lineTo(60, 92); p.quadraticCurveTo(60, 112, 78, 112); p.quadraticCurveTo(97, 112, 97, 92); p.lineTo(97, 32); p.lineTo(84, 30); p.lineTo(84, 0); p.lineTo(224, 0); p.lineTo(224, 58); p.lineTo(196, 58); p.lineTo(190, 38); p.lineTo(170, 38); p.lineTo(170, 112); p.lineTo(186, 116); p.lineTo(186, 146); p.lineTo(116, 146); p.quadraticCurveTo(100, 154, 78, 154); p.quadraticCurveTo(16, 154, 16, 98); p.lineTo(16, 32); p.lineTo(0, 30); p.closePath(); p.fill(); p.fillStyle = '#3f4345'; fill(p, [[112, 38], [128, 38], [128, 110], [112, 110]]); }
// What shows of the billboard behind the lawn at 227, 780 by 305. The top and
// left are hidden from every photograph.
export function towBoard(p) { p.fillStyle = '#b3b5b1'; p.fillRect(0, 0, 780, 305); for (let i = 1; i < 6; i++) { p.fillStyle = 'rgba(90,92,90,.18)'; p.fillRect(i * 130, 0, 3, 305); } p.textAlign = 'left'; p.textBaseline = 'alphabetic'; p.font = `900 230px ${HIGHWAY}`; p.fillStyle = '#7f8280'; p.fillText('TOW', 34, 262, 380); p.fillStyle = '#e9eae6'; p.fillText('TOW', 26, 254, 380); p.font = 'italic 800 130px "Brush Script MT", "Segoe Script", "Snell Roundhand", cursive'; p.fillText('.com', 440, 178, 300); }
// Crane hire: slab capitals ALL in bare grey plate, 512 by 210.
export function all(p) {
  p.fillStyle = '#9da3a4'; const slab = (x, y, w, h) => p.fillRect(x, y, w, h);
  p.beginPath(); p.moveTo(62, 6); p.lineTo(124, 6); p.lineTo(166, 168); p.lineTo(182, 168); p.lineTo(182, 204); p.lineTo(98, 204); p.lineTo(98, 168); p.lineTo(112, 168); p.lineTo(106, 142); p.lineTo(74, 142); p.lineTo(68, 168); p.lineTo(82, 168); p.lineTo(82, 204); p.lineTo(4, 204); p.lineTo(4, 168); p.lineTo(20, 168); p.lineTo(54, 40); p.lineTo(40, 40); p.lineTo(40, 6); p.closePath(); p.moveTo(90, 58); p.lineTo(80, 112); p.lineTo(100, 112); p.closePath(); p.fill('evenodd');
  for (const x of [196, 356]) { slab(x, 6, 88, 36); slab(x + 20, 6, 48, 198); slab(x, 168, 148, 36); slab(x + 112, 118, 36, 86); }
}
// Potain's model plate on the jib, 560 by 470: a dark band over red.
export function mdt(p) { p.fillStyle = '#5d2025'; p.fillRect(0, 0, 560, 470); p.fillStyle = '#2f3b3a'; p.beginPath(); p.moveTo(0, 50); p.lineTo(560, 26); p.lineTo(560, 168); p.lineTo(0, 200); p.closePath(); p.fill(); p.fillStyle = '#8c3a34'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.save(); p.translate(250, 116); p.rotate(-.045); p.font = `italic 900 104px ${HUMANIST}`; p.fillText('MDT', 0, 0, 280); p.restore(); p.fillStyle = '#5b1d21'; for (const y of [286, 384]) p.fillRect(0, y, 560, 6); }
// POTAIN down the side of the cab, 96 by 480.
export function potain(p) { p.fillStyle = '#c9ccc9'; p.fillRect(0, 0, 96, 480); p.save(); p.translate(48, 240); p.rotate(-Math.PI / 2); p.fillStyle = '#22282a'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `900 78px ${HUMANIST}`; p.fillText('POTAIN', 0, 4, 440); p.restore(); }
// Names on the plant: the drilling contractor, 400 by 100, and two hirers.
export function keller(p) { p.fillStyle = '#24457e'; p.fillRect(0, 0, 400, 100); p.fillStyle = '#d9dde2'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `900 78px ${HUMANIST}`; p.fillText('KELLER', 200, 54, 370); }
export function sunbelt(p) { p.fillStyle = '#1f6b50'; p.fillRect(0, 0, 720, 88); p.fillStyle = '#d5dcd6'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `800 62px ${HUMANIST}`; p.fillText('SUNBELT RENTALS', 360, 47, 680); }
export function stowers(p) { p.fillStyle = '#7a1f22'; p.fillRect(0, 0, 480, 96); p.fillStyle = '#e2ddd2'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `italic 900 60px ${HUMANIST}`; p.fillText('STOWERS', 168, 50, 300); p.fillStyle = '#1b1b1a'; p.fillRect(330, 0, 150, 96); p.fillStyle = '#e2ddd2'; p.font = `800 30px ${HUMANIST}`; p.fillText('RENTAL', 405, 34, 130); p.fillText('SERVICES', 405, 66, 130); }
