import { CylinderGeometry, Mesh, MeshStandardMaterial } from 'three';
import { DRUM } from './kaoDrum.js';
import { BOX, FRAME, TERRACE, local, site } from './kaoGround.js';
import { BRICK } from './kaoWalls.js';
import { paintSign } from './signs.js';

// Everything round the foot of the Min H. Kao building: the University of
// Tennessee sign and its lantern piers, the entrance steps, the planted bank
// above Cumberland Avenue and the walls that hold it. Heights and places are
// from 2016 USGS returns, looks from photographs in references/university.md.
const STONE = ['#c9bda5', .85], CAP = ['#cfc5b0', .8], SOIL = ['#3a2a20', 1, 0, 0, 5], TAU = Math.PI * 2;
const rad = d => d * Math.PI / 180;
// Bearings are clockwise from grid north about the drum's center.
export const SIGN = { bearing: 40.5, half: 28, r: 10.4, top: 13.05, text: 'THE UNIVERSITY OF TENNESSEE' };
export const PIERS = [[-382.6, 399.2], [-373.3, 406.4]];
export const FRONT = { r: 13.45, top: 10.85, from: 12, to: 72 };
export const around = (r, t) => [DRUM.x + r * Math.sin(rad(t)), DRUM.z - r * Math.cos(rad(t))];
export { TERRACE, local, site };

// A curved slab between two radii.
function arc(g, r0, r1, y0, y1, t0, t1) {
  const n = Math.max(2, Math.ceil((t1 - t0) / 4)), P = (r, k, y) => {
    const [x, z] = around(r, t0 + (t1 - t0) * k / n);
    return [x, y, z];
  };
  for (let k = 0; k < n; k++) {
    g.quad(P(r1, k, y0), P(r1, k, y1), P(r1, k + 1, y1), P(r1, k + 1, y0));
    g.quad(P(r0, k + 1, y0), P(r0, k + 1, y1), P(r0, k, y1), P(r0, k, y0));
    g.quad(P(r1, k, y1), P(r0, k, y1), P(r0, k + 1, y1), P(r1, k + 1, y1));
  }
  g.quad(P(r0, 0, y0), P(r0, 0, y1), P(r1, 0, y1), P(r1, 0, y0));
  g.quad(P(r1, n, y0), P(r1, n, y1), P(r0, n, y1), P(r0, n, y0));
}

function pier(g, [x, z]) {
  g.push(x, 0, z, 0, Math.atan2(x - DRUM.x, z - DRUM.z));
  // brick shaft with a notch at each corner
  g.set(...BRICK).box(0, 11.45, 0, 2.05, 4.1, 1.65).box(0, 11.45, 0, 1.65, 4.1, 2.05);
  g.set(...STONE).box(0, 11.2, 0, 2.12, .2, 1.7).box(0, 11.2, 0, 1.7, .2, 2.12);
  g.box(0, 13.52, 0, 2.2, .14, 2.2);
  g.set(...BRICK).box(0, 13.72, 0, 1.95, .28, 1.95);
  g.set(...STONE).box(0, 13.92, 0, 2.3, .16, 2.3);
  // lantern: a small window on every face, under a stepped cap
  g.set(...BRICK).box(0, 14.25, 0, 1.5, .52, 1.5);
  for (let k = 0; k < 4; k++) {
    g.push(0, 14.25, 0, 0, k * TAU / 4);
    g.set('#55616a', .2, .1, .12).box(0, 0, .755, .62, .46, .03);
    g.set('#dfe2df', .6);
    for (const s of [-1, 0, 1]) g.box(s * .3, 0, .78, .05, .5, .05).box(0, s * .23, .78, .65, .05, .05);
    g.set(...STONE).box(.92, -.12, .92, .38, .28, .38);
    g.pop();
  }
  g.set(...CAP).box(0, 14.56, 0, 1.86, .12, 1.86).box(0, 14.67, 0, 1.5, .11, 1.5).box(0, 14.77, 0, 1.05, .1, 1.05);
  g.pop();
}

function drumFoot(g) {
  // stone band half way up the brick base
  g.set(...STONE).cyl(DRUM.x, 14.23, DRUM.z, DRUM.r + .05, .28, 64);
  const { bearing, half, r, top } = SIGN, a = bearing - half, b = bearing + half;
  // raised bed behind the sign, held by a brick wall that ends at the hill
  g.set(...SOIL); arc(g, DRUM.r - .3, r - .4, 9, 12.72, -40, 84);
  g.set(...BRICK); arc(g, r - .42, r - .06, 8.6, 12.8, -40, a); arc(g, r - .42, r - .06, 8.6, 12.8, b, 84);
  g.set(...CAP); arc(g, r - .48, r, 12.8, 12.92, -40, a); arc(g, r - .48, r, 12.8, 12.92, b, 84);
  g.set('#b9a183', .9, 0, 0, 16); arc(g, r - .45, r - .02, 8.6, 11.62, a, b);
  g.set(...STONE); arc(g, r - .5, r, 11.62, top, a, b);
  for (const p of PIERS) pier(g, p);
  // hedge bed in front, and the low wall that edges it
  g.set(...SOIL); arc(g, r - .1, FRONT.r - .3, 8.6, 10.5, FRONT.from, FRONT.to);
  g.set('#bfa88a', .9, 0, 0, 16); arc(g, FRONT.r - .34, FRONT.r, 8.4, FRONT.top - .12, FRONT.from, FRONT.to);
  g.set(...CAP); arc(g, FRONT.r - .4, FRONT.r + .06, FRONT.top - .12, FRONT.top, FRONT.from - .3, FRONT.to + .3);
}

// Entrance from Estabrook: eleven risers between brick cheeks, with posts.
export const STEPS = { top: 10.28, foot: 8.5, u0: 15.2, u1: 18.6, v0: -27.15, v1: -23.85, n: 11 };
const POSTS = [[21.2, -27.9], [21.2, -23.1], [21, -31.5], [21, -19.4]];
function wall(g, a, b, top, w = .42) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, y = Math.atan2(a[1] - b[1], b[0] - a[0]);
  g.set(...BRICK).box(x, (top + 7.4) / 2, z, L, top - 7.4, w, 0, y);
  g.set(...CAP).box(x, top + .06, z, L + .06, .12, w + .14, 0, y);
}
function entrance(g) {
  const { top, foot, u0, u1, v0, v1, n } = STEPS, v = (v0 + v1) / 2, w = v1 - v0;
  g.set('#aaa69c', .9, 0, 0, 15).box((8.4 + u0) / 2, top - .9, -25.4, u0 - 8.4, 1.8, 6.4);
  const run = (u1 - u0) / (n - 1), rise = (top - foot) / n;
  for (let k = 1; k < n; k++) {
    const y = top - k * rise;
    g.set('#b1ada3', .9).box(u0 + (k - .5) * run, y - .6, v, run, 1.2, w);
    g.set('#c4c0b5', .85).box(u0 + k * run - .03, y - .02, v, .07, .05, w);
  }
  wall(g, [14.4, v0 - .22], [21, v0 - .22], 11.3);
  wall(g, [14.4, v1 + .22], [21, v1 + .22], 11.3);
  wall(g, [21, -31.5], [21, -27.4], 11.25);
  wall(g, [21, -23.6], [21, -19.4], 11.25);
  g.set(...SOIL).box(18, 9.1, -29.6, 5.7, 1.9, 3.9).box(18, 8.85, -21.6, 5.7, 1.7, 3.8);
  for (const [u, z] of POSTS) {
    g.set(...BRICK).box(u, 9.6, z, 1.05, 4, 1.05);
    g.set(...CAP).box(u, 11.66, z, 1.25, .14, 1.25).box(u, 11.76, z, .95, .08, .95);
  }
  g.set('#33383a', .5, .5);
  for (const s of [v - .06, v0 + .25, v1 - .25]) {
    g.bar([u0 - .3, top + .92, s], [u1, foot + .98, s], .025, 6).bar([u1, foot + .98, s], [u1 + .35, foot + .98, s], .025, 6);
    for (const f of [0, .5, 1]) { const u = u0 + f * (u1 - u0), y = top - f * (top - foot); g.bar([u, y - .1, s], [u, y + .95, s], .022, 6); }
  }
  // doors at the foot of the glass tower
  g.set('#1f272c', .15, .1).box(11.95, 11.6, -25, .08, 2.6, 3.3);
  g.set('#a9adae', .5, .3);
  for (let k = 0; k <= 4; k++) g.box(12, 11.6, -26.6 + .8 * k, .07, 2.6, .07);
  g.box(12, 12.4, -25, .07, .07, 3.3).box(12.3, 13, -25, 1, .14, 3.8);
}

function lowRoof(g) {
  const [u0, v0, u1, v1, top] = BOX, u = (u0 + u1) / 2, v = (v0 + v1) / 2;
  g.set(...BRICK).box(u, (8.5 + top) / 2, v, u1 - u0, top - 8.5, v1 - v0);
  g.set('#80908f', .8).box(u, top + .01, v, u1 - u0 - .5, .04, v1 - v0 - .3);
  g.set(...CAP).box(u, top + .14, v0 + .17, u1 - u0 + .1, .3, .42).box(u0 + .17, top + .14, v, .42, .3, v1 - v0);
}

// The capped wall along the bank, measured from the Cumberland curb.
const curb = (s, d) => { const c = 57 / Math.hypot(57, 14), k = 14 / Math.hypot(57, 14); return [-447 + s * c + d * k, 409 - s * k + d * c]; };
export const BANK = [2, 8, 14, 20, 26, 32, 38, 43].map(s => curb(s, 6.2));
function bankWall(g, W) {
  const y = BANK.map(([x, z]) => W.groundAt(x, z) + .4);
  for (let i = 0; i + 1 < BANK.length; i++) {
    const [ax, az] = BANK[i], [bx, bz] = BANK[i + 1], h = [0, 1].map(k => y[i + k]);
    const L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L * .2, nz = (bx - ax) / L * .2;
    const q = (x, z, s, yy) => [x + nx * s, yy, z + nz * s];
    g.set(...BRICK);
    g.quad(q(ax, az, -1, h[0] - 1.6), q(ax, az, -1, h[0]), q(bx, bz, -1, h[1]), q(bx, bz, -1, h[1] - 1.6));
    g.quad(q(bx, bz, 1, h[1] - 1.6), q(bx, bz, 1, h[1]), q(ax, az, 1, h[0]), q(ax, az, 1, h[0] - 1.6));
    g.set(...CAP).bar([ax, h[0], az], [bx, h[1], bz], .24);
  }
}

// Brick yard for the services beside Estabrook.
const YARD = [16.9, 8, 22.3, 15];
function services(g) {
  const [u0, v0, u1, v1] = YARD;
  wall(g, [u0, v0], [u1, v0], 12.3); wall(g, [u1, v0], [u1, v1], 12.3);
  wall(g, [u1, v1], [u0, v1], 12.3); wall(g, [u0, v1], [u0, v0], 12.3);
  g.set('#d5d7d2', .6, .1).box(19.6, 11, 10.6, 3.6, 3.4, 3.2).set('#7f8685', .6, .2).box(19.6, 10.8, 13.4, 2, 2.2, 1.1);
}

function terrace(g) {
  for (const [u0, v0, u1, v1, top] of TERRACE) {
    const u = (u0 + u1) / 2, v = (v0 + v1) / 2, w = u1 - u0, d = v1 - v0;
    if (top < 13) g.set('#aaa69c', .9, 0, 0, 15).box(u, top - 1, v, w, 2, d);
    else {
      g.set(...BRICK).box(u, top - 2.5, v, w, 5, d);
      g.set('#8b8d89', .9).box(u, top + .01, v, w - .5, .04, d - .5);
      g.set(...CAP);
      for (const s of [-1, 1]) g.box(u + s * (w / 2 - .14), top + .05, v, .34, .16, d + .06).box(u, top + .05, v + s * (d / 2 - .14), w - .3, .16, .34);
    }
  }
}

function lamp(g, [u, v], y) {
  g.set('#23292a', .5, .5).cyl(u, y + .25, v, .17, .5, 8).cyl(u, y + 2.1, v, .06, 3.9, 8);
  g.set('#e8e3d2', .5, 0, .5).cyl(u, y + 4.25, v, .2, .45, 8, .8).set('#23292a', .5, .5).cyl(u, y + 4.58, v, .27, .2, 8, .2);
}

// Guard rail over the bank, along the Middle Way walk.
export const RAIL = [[-447.5, 424.4], [-439, 424.5], [-430.5, 424.7], [-425.5, 428], [-419.5, 428.6]];
const railFoot = (W, x, z) => [x, Math.max(W.groundAt(x, z), 22.9), z];

export function kaoGrounds(g, W) {
  drumFoot(g);
  bankWall(g, W);
  g.push(FRAME[0], 0, FRAME[1], 0, FRAME[2]);
  entrance(g);
  lowRoof(g);
  services(g);
  terrace(g);
  for (const p of [[-34, 22], [-34, 5], [-34, -12]]) lamp(g, p, W.groundAt(...site(...p)));
  g.pop();
  g.set('#2b3032', .5, .5);
  for (let i = 0; i + 1 < RAIL.length; i++) {
    const [ax, az] = RAIL[i], [bx, bz] = RAIL[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.6);
    const P = t => railFoot(W, ax + (bx - ax) * t, az + (bz - az) * t);
    for (let k = 0; k < n; k++) {
      const a = P(k / n), b = P((k + 1) / n), up = (p, h) => [p[0], p[1] + h, p[2]];
      g.bar(up(a, -1), up(a, 1.05), .028).bar(up(a, 1.05), up(b, 1.05), .028).bar(up(a, .15), up(b, .15), .018);
      for (let j = 1; j < 10; j++) { const c = P((k + j / 10) / n); g.bar(up(c, .15), up(c, 1.05), .009, 3); }
    }
  }
}

// Incised capitals on the curved stone. The strip carries its own picture.
export function kaoSign() {
  const h = 1.3, wide = 2 * rad(SIGN.half) * (SIGN.r + .015), H = 160, w = Math.round(H * wide / h);
  const mat = paintSign(w, H, '#c9bda5', p => {
    const words = [...SIGN.text];
    p.font = '600 76px "Times New Roman", "Liberation Serif", serif';
    const gap = 7, W = words.map(c => p.measureText(c).width + gap), total = W.reduce((a, b) => a + b) - gap;
    const k = Math.min(1, w * .9 / total);
    p.save(); p.translate(w / 2, H * .5); p.scale(k, 1); p.textAlign = 'left';
    for (const [dx, dy, color] of [[1.6, 2, '#efe6d2'], [0, 0, '#6e614f']]) {
      let x = -total / 2;
      p.fillStyle = color;
      words.forEach((c, i) => { p.fillText(c, x + dx, dy); x += W[i]; });
    }
    p.restore();
    p.strokeStyle = '#a99c84'; p.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { p.beginPath(); p.moveTo(w * i / 6, 0); p.lineTo(w * i / 6, H); p.stroke(); }
  }, 0);
  // CylinderGeometry measures from +z toward +x, clockwise bearings run from -z
  const strip = r => new CylinderGeometry(r, r, h, 24, 1, true, Math.PI - rad(SIGN.bearing + SIGN.half), 2 * rad(SIGN.half));
  const m = new Mesh(strip(SIGN.r + .025), mat);
  m.position.set(DRUM.x, SIGN.top - .06 - h / 2, DRUM.z);
  m.receiveShadow = true;
  // A named stone backing owns the face, so that a block export keeps the
  // lettering with the wall and not with the drum's center.
  const back = new Mesh(strip(SIGN.r + .008), new MeshStandardMaterial({ color: '#c9bda5', roughness: .85 }));
  const [x, z] = around(SIGN.r, SIGN.bearing);
  back.name = 'kao_sign';
  back.position.copy(m.position);
  m.position.set(0, 0, 0);
  m.userData.exportAnchor = back.userData.exportAnchor = [x, z];
  back.add(m);
  return back;
}

// Crowns measured in the 2016 returns: x, z, top, radius.
export const KAO_TREES = [
  [-442.8, 413.2, 19.6, 2.2], [-439.2, 416.8, 20.8, 1.8], [-437.2, 428.2, 26.4, 2.5], [-436.8, 421.2, 23.5, 1.8], [-435.8, 410.8, 19.9, 2.5],
  [-433.8, 417.8, 21.0, 1.6], [-433.2, 424.8, 25.5, 1.7], [-432.2, 429.8, 29.2, 2.0], [-431.2, 409.8, 18.9, 2.1], [-430.2, 413.2, 20.2, 2.4],
  [-427.8, 422.2, 23.6, 1.2], [-427.2, 427.2, 25.6, 1.6], [-426.2, 413.8, 20.2, 2.8], [-425.2, 407.2, 18.0, 2.0], [-425.2, 419.2, 22.4, 1.4],
  [-423.8, 411.8, 19.6, 2.4], [-423.2, 423.2, 24.6, 1.3], [-423.2, 426.8, 26.8, 1.2], [-421.2, 408.2, 18.4, 2.1], [-420.8, 419.8, 21.5, 1.1],
  [-420.2, 427.8, 27.2, 1.3], [-419.2, 405.8, 16.0, 1.6], [-418.8, 424.2, 26.6, 1.9], [-418.2, 412.8, 17.9, 1.2], [-417.2, 416.2, 21.2, 1.5],
  [-415.8, 410.2, 16.6, 1.1], [-415.2, 405.2, 15.6, 1.7], [-412.2, 404.2, 16.1, 1.6], [-412.2, 410.8, 17.1, 1.1], [-407.8, 403.8, 15.5, 1.3],
  [-407.8, 412.2, 18.1, 1.4], [-407.8, 449.2, 30.1, 2.2], [-406.2, 409.2, 16.3, 1.6], [-404.8, 402.2, 15.8, 1.6], [-403.8, 457.8, 30.3, 2.1],
  [-402.2, 407.8, 15.1, 2.1], [-399.8, 401.2, 16.5, 1.9], [-399.8, 458.2, 36.9, 4.5], [-398.2, 405.2, 15.1, 2.0], [-397.2, 471.8, 30.1, 1.7],
  [-395.2, 400.2, 16.5, 2.2], [-394.2, 455.2, 34.6, 4.5], [-389.2, 399.2, 15.2, 2.0], [-389.2, 454.2, 30.3, 4.0], [-386.2, 398.2, 15.4, 2.0],
  [-384.2, 451.8, 30.3, 4.1], [-384.2, 455.8, 22.0, 1.1], [-381.8, 467.2, 27.2, 2.7], [-376.8, 469.2, 22.8, 1.3], [-370.2, 408.8, 15.9, 2.2],
  [-362.8, 426.2, 13.3, 1.2], [-360.8, 414.8, 13.6, 1.9], [-359.2, 421.2, 13.8, 1.8], [-359.2, 434.2, 12.9, 1.1], [-355.2, 432.8, 13.9, 1.7],
  [-351.2, 438.2, 14.2, 1.8], [-347.2, 451.8, 14.5, 1.9], [-345.8, 458.2, 15.2, 1.9], [-343.2, 464.2, 15.7, 2.0]
];
// Crowns in trees.dat that these replace. One of them is the glass tower.
export const kaoTree = (x, z) => { const [u, v] = local(x, z); return u > (v < -12 ? -55 : -36) && u < 27 && v > -62 && v < 33; };

// Low planting on the bank, round the sign and along the east wall.
export function kaoShrubs(W) {
  const o = [], h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const put = (x, z, r, y) => { const g = y ?? W.groundAt(x, z); o.push([x, z, g + r * (.95 + .5 * h(x, z)), r, g]); };
  for (let i = 0; i < 25; i++) for (let j = 0; j < 9; j++) {
    const s = 1 + i * 2.35 + h(i, j) * 1.5, d = 3 + j * 2.25 + h(j, i) * 1.4, [x, z] = curb(s, d), [u, v] = local(x, z);
    if (Math.abs(d - 6.2) < .9 || v > -40.6 && u > -32 || u > BOX[0] - .8 && v > BOX[1] - .8 && u < BOX[2] + 1) continue;
    if (Math.hypot(x - DRUM.x, z - DRUM.z) < 14.3 || z > 423.2 || x < -447.5) continue;
    if (d > 6.2 && h(i + 9, j) < .35) continue;
    put(x, z, d < 6.2 ? .8 + .35 * h(i, j + 5) : .5 + .45 * h(i, j + 7));
  }
  for (let t = 13.5; t < 71; t += 3.4) put(...around(12, t), .8, 10.45);
  for (let t = -34; t < 82; t += 6.5) if (Math.abs(t - 5.8) > 9 && Math.abs(t - 75.3) > 9) put(...around(8.7, t), .55, 12.3);
  for (let t = -36; t < 3; t += 5.2) put(...around(11.7, t), .8);
  for (let v = -18.5; v < 29; v += 1.7) put(...site(16.1, v), .62);
  for (const v of [-30.6, -29.1, -22.1, -20.6]) for (const u of [16.6, 18.4, 20]) put(...site(u, v), .55, v < -25 ? 10 : 9.65);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (h(i, j + 40) < .62) put(...site(-31.5 + i * 2.15 + h(i, j), 3.4 + j * 2.15 + h(j, i)), .42 + .3 * h(i, j));
  for (let v = -18.5; v < 1; v += 1.8) put(...site(-32.4, v), .55);
  return o;
}

export function kaoGroundWalk(W) {
  const { top, foot, u0, u1, v0, v1 } = STEPS, v = (v0 + v1) / 2, w = v1 - v0, P = (u, z, y) => { const [x, q] = site(u, z); return [x, y, q]; };
  const decks = [[...P(u1 + .1, v, foot), ...P(u0, v, top), w], [...P(u0, -25.4, top), ...P(12, -25.4, top), 6.2]], walls = [];
  const rail = (a, b, y, h) => walls.push([...a, ...b, y, h]);
  const sweep = (r, a, b, y, h) => { const n = Math.ceil((b - a) / 9); for (let k = 0; k < n; k++) rail(around(r, a + (b - a) * k / n), around(r, a + (b - a) * (k + 1) / n), y, h); };
  sweep(SIGN.r - .2, -40, 84, 9.4, 3.6);
  sweep(FRONT.r - .15, FRONT.from, FRONT.to, 9.4, 1.5);
  for (const [a, b] of [[[14.4, v0 - .22], [21, v0 - .22]], [[14.4, v1 + .22], [21, v1 + .22]], [[21, -31.5], [21, -27.4]], [[21, -23.6], [21, -19.4]]]) rail(site(...a), site(...b), 8.3, 3.1);
  const [a, b, c, d] = YARD;
  for (const [p, q] of [[[a, b], [c, b]], [[c, b], [c, d]], [[c, d], [a, d]], [[a, d], [a, b]]]) rail(site(...p), site(...q), 9.2, 3.2);
  for (let i = 0; i + 1 < BANK.length; i++) { const y = Math.min(W.groundAt(...BANK[i]), W.groundAt(...BANK[i + 1])); rail(BANK[i], BANK[i + 1], y - .3, 1.4 + Math.abs(W.groundAt(...BANK[i]) - W.groundAt(...BANK[i + 1]))); }
  // the terrace, with a barrier along its drop
  decks.push([...P(13.45, 34.7, 12.12), ...P(13.45, 73.4, 12.12), 2.8], [...P(17.9, 55.5, 12.12), ...P(17.9, 61.5, 12.12), 5.8],
    [...P(16.35, 34.7, 12.12), ...P(16.35, 36.9, 12.12), 2.9], [...P(17.9, 71.4, 12.12), ...P(17.9, 73.4, 12.12), 5.9]);
  for (const [p, q] of [[[14.9, 37], [14.9, 55.4]], [[20.9, 55.4], [20.9, 61.6]], [[14.9, 55.4], [20.9, 55.4]], [[14.9, 61.6], [21.9, 61.6]], [[21.9, 61.6], [21.9, 71.3]], [[14.9, 61.6], [14.9, 71.3]],
    [[14.9, 71.3], [21.9, 71.3]], [[20.9, 71.3], [20.9, 73.5]], [[15, 34.6], [17.8, 34.6]], [[17.8, 34.6], [17.8, 37]], [[17.8, 37], [14.9, 37]]]) rail(site(...p), site(...q), 10.8, 2.4);
  // the low roof by the drum, the middle handrail and the Middle Way guard rail
  const [e, f, k, l] = BOX;
  for (const [p, q] of [[[e, f], [k, f]], [[k, f], [k, l]], [[e, l], [e, f]]]) rail(site(...p), site(...q), 8.5, 5.2);
  rail(site(u0 - .3, v), site(u1 + .35, v), foot - .1, 2.8);
  for (let i = 0; i + 1 < RAIL.length; i++) {
    const y = [RAIL[i], RAIL[i + 1]].map(p => railFoot(W, ...p)[1]), low = Math.min(...y) - 1;
    rail(RAIL[i], RAIL[i + 1], low, Math.max(...y) + 1.05 - low);
  }
  return [decks, walls];
}
