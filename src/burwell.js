// The Burwell Building, over the Tennessee Theatre entrance. In the sign's frame x runs
// up Clinch, z south along Gay. Wall planes, roof steps and penthouses from the 2016 scan.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { paintSign } from './signs.js';
import { lit } from './crossover.js';
import { roofColor } from './roofColor.js';

const BUFF = '#bfb39f', STONE = '#b1a597', TRIM = '#d1c6b5', COPPER = '#769088', BRONZE = '#382d26';
export function burwell(W, add) {
  southNeighbor(add);
  const G = new Geo(), R = rng(1907);
  // In each elevation +z points out of the building. Leave real holes for the
  // windows so the reveals catch sunlight and the glass sits back in the shadows.
  const panel = (a, b, y, h, z = 0) => G.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z]);
  function opening(a, b, y, h, depth) {
    const l = [a, y, 0], r = [b, y, 0], t = [b, y + h, 0], u = [a, y + h, 0];
    const back = p => [p[0], p[1], -depth];
    G.set('#918571');
    for (const [p, q] of [[l, r], [r, t], [t, u], [u, l]]) G.quad(p, q, back(q), back(p));
  }
  const brick = () => G.set(BUFF, .86, 0, 0, 23);
  function sash(a, b, y, h, shade) {
    G.set('#cdcbc0'); panel(a, b, y, h, -.23);
    G.set('#222425'); panel(a + .065, b - .065, y + .06, h - .12, -.219);
    const glow = R() < .28 ? -.14 : 0;
    G.set(R() < .5 ? '#273441' : '#354357', .14, .55, glow); panel(a + .1, b - .1, y + .1, h - .2, -.207);
    if (shade) {
      G.set(R() < .5 ? '#97a0a8' : '#7c8894', .32, .24, glow);
      panel(a + .1, b - .1, y + h - .1 - shade, shade, -.195);
    }
  }
  function elevation(a, b, bays, front) {
    const pier = (l, r, y, h) => {
      brick(); panel(l, r, y, h);
      if (y < 43) for (let i = 0; i < 4; i++) {
        G.set('#7b7064'); panel(l, r, 43.22 + .62 * i, .038, .015);
      }
    };
    let y0 = 42.35;
    for (let i = 0; i < 9; i++) {
      const y = i === 0 ? 42.89 : 46.62 + (i - 1) * 3.45, h = i === 0 ? 2.55 : 2.23;
      brick(); panel(a, b, y0, y - y0);
      let left = a;
      for (const x of bays) {
        const pair = !front && x > a + 3 && x < b - 3, w = pair ? 2.56 : 1.48, l = x - w / 2, r = x + w / 2;
        pier(left, l, y, h);
        opening(l, r, y, h, .23);
        const shade = R() < .36 ? (h - .2) * (.28 + .72 * R()) : 0;
        if (pair) { sash(l, x, y, h, shade); sash(x, r, y, h, shade); }
        else sash(l, r, y, h, shade);
        G.set(STONE).box(x, y - .046, 0, w + .2, .092, .23);
        if (i) G.set(TRIM).box(x, y + h + .13, 0, .16, .26, .08);
        left = r;
      }
      pier(left, b, y, h);
      y0 = y + h;
    }
    brick(); panel(a, b, y0, 75.75 - y0);
    // The band above the rusticated base runs around both streets. The deeper,
    // bracketed cornice returns only as far as the first bay on Clinch.
    const band = (y, h, d, col, end = a) => G.set(col).box((end + b) / 2, y, 0, b - end + d * 2, h, d * 2);
    for (const y of [42.18, 46.25, 70.34]) {
      band(y - .13, .15, .13, STONE); band(y, .11, .26, TRIM); band(y + .11, .11, .19, STONE);
    }
    const end = front ? a : -5.65;
    band(73.95, .18, .21, TRIM, end); band(74.28, .5, .29, COPPER, end);
    band(74.67, .3, .81, COPPER, end); band(74.97, .31, .69, '#96a7a0', end);
    band(75.21, .16, .84, COPPER, end);
    for (let x = end + .21; x < b; x += .49) G.set('#a2b2aa').box(x, 74.36, .45, .24, .32, .45);
    for (const x of front ? [-15, -12.05, -9.07, -6.04, -5.4, -2.37, .36, 3.07, 5.7] : [-5.1, -1.68]) {
      G.set(TRIM).box(x, 73.29, .095, .4, 1.15, .21).box(x, 72.74, .16, .47, .12, .3);
      G.set(COPPER).bar([x, 73.02, .2], [x, 74.52, .72], .145, 6, 1.4).box(x, 73.98, .32, .55, .2, .59);
    }
  }

  G.push(1.12, 0, 0, 0, -Math.PI / 2);
  elevation(-15.5, 6.15, [-13.54, -10.55, -7.62, -3.71, -1.03, 1.72, 4.46], true);
  // Three double doors north of the marquee. The theatre itself fills the opening
  // between -4.45 and 4.8, from the pavement to the canopy soffit at 39.55.
  brick(); panel(-15.5, 6.15, 41.63, .72); panel(-4.45, 4.8, 39.55, 2.08);
  for (const [a, b] of [[-15.5, -14.14], [-11.77, -11.07], [-8.7, -8], [-5.63, -4.45], [4.8, 6.15]]) {
    brick(); panel(a, b, 33, 8.63);
    const x = (a + b) / 2, w = b - a;
    G.set(STONE).box(x, 34.94, 0, w, 2.72, .23).box(x, 36.36, 0, w, .13, .32).box(x, 41.49, 0, w, .28, .37);
    if (w < 1) {
      G.set(TRIM).box(x, 38.85, .08, .4, 4.86, .12);
      for (let y = 36.76; y < 41.3; y += .38) G.set(STONE).box(x, y, .147, .23, .23, .05, 0, 0, Math.PI / 4);
    }
  }
  for (const a of [-14.14, -11.07, -8]) {
    const b = a + 2.37, x = a + 1.185;
    opening(a, b, 33, 8.63, .46);
    G.set('#503421'); panel(a, b, 33, 8.63, -.46);
    G.set('#152029', .19, .26, -.12);
    for (const c of [x - .55, x + .55]) {
      panel(c - .47, c + .47, 36.55, 2.3, -.43); panel(c - .47, c + .47, 39.71, 1.86, -.43);
      G.set('#926942', .27, .61).box(c + (c < x ? .31 : -.31), 36.79, -.38, .044, .47, .085);
      G.set('#152029', .19, .26, -.12);
    }
    G.set(STONE).box(x, 39.27, -.22, 2.37, .74, .5).set(TRIM).box(x, 38.94, -.11, 2.37, .1, .43);
    for (const c of [x - .69, x, x + .69]) G.set(TRIM).cyl(c, 39.32, .049, .2, .053, 8, 1, Math.PI / 2);
  }
  G.pop();

  G.push(0, 0, -15.5, 0, Math.PI);
  const bays = [-31.44, -27.55, -23.51, -19.47, -15.43, -11.39, -7.35, -3.44];
  elevation(-33.3, -1.12, bays, false);
  brick(); panel(-33.3, -1.12, 33, 3.85); panel(-33.3, -1.12, 41.37, .98);
  G.set(STONE).box(-17.21, 34.8, 0, 32.18, 3.1, .24);
  let left = -33.3;
  for (const x of bays) {
    brick(); panel(left, x - 1.08, 36.85, 4.52);
    opening(x - 1.08, x + 1.08, 36.85, 4.52, .27);
    G.set('#17242a', .22, .29, -.04); panel(x - 1.08, x + 1.08, 36.85, 4.52, -.27);
    G.set(BRONZE).box(x, 39.11, -.23, .09, 4.52, .11).box(x, 40.03, -.22, 2.16, .13, .12);
    G.set(STONE).box(x, 36.75, 0, 2.43, .2, .35);
    for (let i = -2; i <= 2; i++) {
      const h = .35 + .08 * i * i;
      G.box(x + i * .432, 41.39 - h / 2, -.055, .432, h, .49);
    }
    left = x + 1.08;
  }
  brick(); panel(left, -1.12, 36.85, 4.52);
  G.pop();

  // Plainer return walls around the light well. Step the roof back twice.
  for (const [x, z, yaw, width] of [[1.12, 6.15, 0, 14.23], [15.35, 6.15, Math.PI / 2, 9.05],
    [15.35, -2.9, 0, 6.65], [22, -2.9, Math.PI / 2, 2.7], [22, -5.6, 0, 11.3], [33.3, -5.6, Math.PI / 2, 9.9]]) {
    G.push(x, 0, z, 0, yaw);
    G.set('#8c5441', .9, 0, 0, 16); panel(0, width, 33, 42.75);
    for (let y = 50.07; y < 72; y += 3.45) for (let c = 2; c < width - 1; c += 3) {
      G.set('#cbc0a9'); panel(c - .61, c + .61, y, 2.2, .024);
      G.set('#273441', .18, .36, R() < .24 ? -.14 : 0); panel(c - .53, c + .53, y + .08, 2.04, .047);
    }
    G.set(STONE).box(width / 2, 75.61, -.13, width, .28, .31);
    G.pop();
  }
  for (const [a, b, z] of [[1.12, 15.35, 6.15], [15.35, 22, -2.9], [22, 33.3, -5.6]]) {
    G.set(roofColor(W, 25), .96).quad([a, 75.2, -15.5], [a, 75.2, z], [b, 75.2, z], [b, 75.2, -15.5]);
  }
  for (const [x, z, w, d, h] of [[13.2, -8.2, 7.6, 6.6, 3.35], [20.5, -11.65, 5, 4.1, 3]]) {
    G.set('#83796b', .9, 0, 0, 16).box(x, 75.2 + h / 2, z, w, h, d);
    G.set('#9d9b92').box(x, 75.2 + h, z, w + .24, .12, d + .24);
  }
  // Matching hanging signs on the pub corner, one over each street.
  const pub = [[.33, -14.83, 0], [1.79, -16.3, Math.PI / 2]];
  for (const [x, z, yaw] of pub) {
    G.push(x, 39.74, z, 0, yaw);
    G.set('#25211e', .53, .33).cyl(0, 0, 0, .49, .09, 24, 1, Math.PI / 2);
    G.box(.13, .66, 0, 1.55, .04, .05).box(.23, .55, 0, .027, .26, .04).box(-.23, .55, 0, .027, .26, .04);
    G.tor(.19, .8, 0, .14, .018, 4, 12, 0);
    G.pop();
  }
  const m = add(G, 271.2, 0, -152.4, Math.atan2(.4075, .9132));
  m.name = 'burwell_building'; m.material = lit();
  const face = paintSign(192, 192, '#201e1b', p => {
    p.fillStyle = p.strokeStyle = '#c4a36b'; p.lineWidth = 4;
    p.beginPath(); p.arc(96, 96, 92, 0, 2 * Math.PI); p.stroke();
    p.font = '37px Georgia, serif'; p.fillText('clancy’s', 96, 94);
    p.font = '12px Georgia, serif'; p.fillText('TAVERN', 96, 126);
  }, .4);
  const disc = new T.CircleGeometry(.47, 24);
  for (const [x, z, yaw] of pub) for (const s of [-1, 1]) {
    const sign = new T.Mesh(disc, face);
    sign.position.set(x + s * .054 * Math.sin(yaw), 39.74, z + s * .054 * Math.cos(yaw));
    sign.rotation.y = yaw + (s < 0 ? Math.PI : 0); sign.name = 'clancys'; m.add(sign);
  }
}

// The narrow three-story neighbor immediately behind the blade. Its street
// parapet is two meters above the roof. The 2019 photo shows four round arches.
function southNeighbor(add) {
  const G = new Geo(), red = '#985444', sash = '#333334';
  G.set(red, .88, 0, 0, 16).box(23.23, 39.26, 11.49, 41.26, 14.48, 10.72);
  G.set('#807c74', .91).box(22.48, 46.51, 11.49, 42.76, .1, 10.72);
  G.set('#696561', .82).box(19.62, 48.42, 10.51, 3.25, 3.74, 4.8).box(24.46, 47.25, 12.93, 2.9, 1.41, 1.96);
  G.set('#aca8a1').box(19.62, 50.3, 10.51, 3.43, .12, 4.96);
  G.push(1.07, 0, 0, 0, -Math.PI / 2);
  G.set(red, .89, 0, 0, 16).box(11.49, 42.73, -.77, 10.72, 7.54, 1.54).box(11.49, 47.48, -.26, 10.72, 2.02, .52);
  G.set('#cdb8a3').box(11.49, 48.52, -.2, 10.87, .13, .78).box(11.49, 47.62, -.02, 10.8, .09, .23);
  for (let i = 0; i < 20; i++) G.set('#a96951').box(6.42 + i * .53, 47.98, .045, .13, .48, .14);
  // Two shopfronts, the northern one set far back under its stone fascia.
  for (const x of [6.49, 11.56, 16.56]) {
    G.set(red, .9, 0, 0, 16).box(x, 35.45, -.77, .72, 7.3, 1.54);
    G.set(STONE).box(x, 35.51, -.52, .79, .52, 1.26);
  }
  for (const x of [9.03, 14.09]) {
    const d = x < 10 ? -1.48 : -.19;
    G.set('#bea994').box(x, 39.11, -.14, 4.39, .72, .34);
    G.set(sash).box(x, 36.99, d - .04, 4.4, 3.72, .1);
    for (let i = -1; i <= 1; i++) G.set('#2d3737', .17, .45, -.05).box(x + i * 1.41, 37.06, d + .02, 1.28, 3.12, .04);
    G.set(sash).box(x, 38.18, d + .07, 4.33, .09, .08);
  }
  const shutter = (x, y, w, h) => {
    G.set(sash).box(x, y + h / 2, .035, w, h, .09);
    G.set('#404952', .17, .43).box(x, y + h / 2, .091, w - .16, h - .16, .04);
    G.set(sash).box(x, y + h * .51, .113, w, .065, .05);
    G.set('#a19787').box(x, y - .081, .071, w + .22, .16, .23);
  };
  for (const x of [7.88, 11.49, 15.1]) shutter(x, 39.82, 1.62, 2.53);
  for (const x of [7.63, 10.2, 12.78, 15.35]) {
    const y = 45.78, point = (i, r, z) => [x + Math.cos(i * Math.PI / 12) * r, y + Math.sin(i * Math.PI / 12) * r, z];
    shutter(x, 43.52, 1.43, 2.26);
    for (let i = 0; i < 12; i++) {
      G.set('#404952', .15, .43).tri([x, y, .086], point(i, .64, .086), point(i + 1, .64, .086));
      G.set(sash).quad(point(i, .64, .114), point(i, .73, .114), point(i + 1, .73, .114), point(i + 1, .64, .114));
      G.set(i % 2 ? '#a9654e' : '#915544').quad(point(i, .73, .08), point(i, 1.04, .08), point(i + 1, 1.04, .08), point(i + 1, .73, .08));
    }
    G.set('#d4bda4').quad([x - .12, 46.51, .13], [x + .12, 46.51, .13], [x + .22, 47.14, .13], [x - .22, 47.14, .13]);
  }
  G.pop();
  const m = add(G, 271.2, 0, -152.4, Math.atan2(.4075, .9132));
  m.name = 'gay_street_four_arch_front'; m.material = lit();
}
