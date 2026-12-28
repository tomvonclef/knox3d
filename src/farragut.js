// The Farragut Hotel (now Hyatt Place). Same street axes as the Burwell. The
// Clinch wing grew eastwards, repeating the light court in the 1919 plan.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { paintSign } from './signs.js';
import { lit } from './crossover.js';

const BRICK = '#5d352d', IVORY = '#ded5c4', IRON = '#262328', GLASS = '#28313c';
const bays = [-44.66, -40.36, -36.94, -35.34, -32.09, -27.86];
export function farragut(add) {
  const G = new Geo(), r = rng(1919), walls = [];
  const base = 31, top = 68.05;
  // Local +z outward in each elevation.
  const panel = (a, b, y, h, z = 0) => G.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z]);
  function window(x, y, w, h) {
    const a = x - w / 2, b = x + w / 2;
    G.set('#271f1c'); panel(a, b, y, h, .037);
    G.set('#907e6d'); panel(a + .05, b - .05, y + .055, h - .11, .054);
    const glow = r() < .33 ? -.14 : 0;
    G.set(r() < .5 ? '#526171' : '#3a4957', .18, .51, glow); panel(a + .105, b - .105, y + .11, h - .22, .068);
    if (r() < .38) {
      const drop = (h - .24) * (.27 + r() * .72);
      G.set('#969998', .3, .26, glow); panel(a + .105, b - .105, y + h - .11 - drop, drop, .084);
    }
  }
  function street(a, b, centers) {
    const width = b - a, mid = (a + b) / 2;
    G.set(IVORY); panel(a, b, base, 45.25 - base); panel(a, b, 59.72, 6.98);
    G.set(BRICK, .9, 0, 0, 16); panel(a, b, 45.25, 14.47); panel(a, b, 66.7, top - 66.7);
    G.recordWall(walls, a, 0, b, 0, base, top);
    for (const [y, h, depth] of [[41.86, .08, .09], [45.1, .21, .14], [45.31, .13, .26], [59.77, .15, .14], [66.41, .31, .19], [66.68, .17, .33]]) {
      G.set(IVORY).box(mid, y, 0, width + depth * 2, h, depth * 2);
    }
    for (let i = 0; i <= centers.length; i++) {
      const l = i ? centers[i - 1] + .99 : a + .42, u = i < centers.length ? centers[i] - .99 : b - .42;
      if (u > l) { G.set(BRICK, .86, 0, 0, 16); panel(l, u, 42.17, 2.35, .03); panel(l, u, 60.09, 5.72, .03); }
    }
    for (const x of centers) {
      window(x, 42.29, 1.33, 2.15);
      for (let i = 0; i < 7; i++) {
        const y = i < 5 ? 45.6 + 2.91 * i : 60.1 + (i - 5) * 2.92;
        window(x, y, 1.32, 1.99);
        if (i < 5) G.set(IVORY).box(x, y - .04, .05, 1.47, .1, .19);
      }
      G.set(IRON, .45, .38).box(x, 62.94, .19, 1.59, .14, .43).box(x, 63.59, .39, 1.59, .048, .048);
      for (let i = -4; i <= 4; i++) { const c = x + i * .19; panel(c - .017, c + .017, 63, .6, .391); }
    }
  }
  G.push(2.76, 0, 0, 0, -Math.PI / 2);
  street(-47, -25.4, bays);
  // The carved name tablet, flag staffs and blade above the entrance.
  G.set(IVORY).box(-36.13, 48.19, .11, 4.7, .94, .27);
  for (const x of [-38.51, -33.75]) {
    G.box(x, 47.91, .19, .67, 1.71, .38).cyl(x, 48.18, .35, .57, .18, 10, 1, Math.PI / 2);
    G.set('#baa889').cyl(x, 48.18, .45, .42, .06, 10, 1, Math.PI / 2);
    G.set(IRON).bar([x, 48.68, .22], [x, 51.1, 3.41], .05, 6);
    const flag = (a, b) => [x - b * (.21 + .21 * a + .12 * Math.sin(6 * a)), 51.03 - .95 * a - b * (1.63 - .19 * a), 3.32 - 1.25 * a + b * (.04 + .45 * a)];
    const rows = x < -36 ? 13 : 1;
    for (let i = 0; i < rows; i++) for (let j = 0; j < 5; j++) {
      const a = j / 5, b = i / rows, c = a + .2, d = (i + 1) / rows;
      G.set(rows > 1 && j < 2 && i < 7 ? '#30446b' : i % 2 ? IVORY : '#a44447');
      G.quad(flag(a, b), flag(c, b), flag(c, d), flag(a, d));
    }
    G.set(IVORY);
  }
  G.set('#352727').box(-42.57, 50.32, .88, .23, 7.97, 1.09);
  for (const y of [46.59, 50.28, 53.86]) G.set(IRON).box(-42.57, y, .18, .14, .13, .57);
  // Street glazing and the suspended dark metal canopy. The scan places
  // its leading edge at x just below zero and its two tiers at 38.7 and 39.1.
  G.set(GLASS, .14, .37, -.08); panel(-46.1, -26.29, 34, 6.41, .055);
  for (let i = 0; i <= 16; i++) {
    const x = -46.1 + i * 1.238;
    G.set(IRON).box(x, 37.18, .13, .093, 6.5, .16);
    if (i > 0 && i < 16 && i % 4 === 0) G.set('#504743').box(x, 37.72, .18, .37, 5.47, .4);
  }
  G.set(IRON).box(-36.2, 39.01, .14, 19.85, .15, .17);
  for (const x of [-38.16, -35.75, -33.15, -31.88, -28.34]) {
    G.set(IRON).bar([x, 41.86, .09], [x, 39.11, 3.15], .036, 5).cyl(x, 41.86, .11, .11, .13, 8, 1, Math.PI / 2);
  }
  G.set(IRON, .55, .4).box(-36.74, 38.94, 1.58, 17.22, .27, 3.19).box(-36.74, 39.15, 3.16, 17.36, .12, .26);
  for (let x = -45.05; x < -28.2; x += .49) {
    G.set('#574e46').box(x, 38.83, 3.19, .1, .46, .16);
    G.set('#ffeac7', .49, .1, -.24).box(x, 38.78, 2.91, .21, .08, .21);
  }
  G.set(IRON).box(-46.51, 39.19, .42, .12, .15, .84).cyl(-46.51, 39.19, .69, .35, .15, 20, 1, 0, 0, Math.PI / 2);
  G.pop();

  G.push(0, 0, -25.4);
  const south = [4.97, 7.38, 11.49, 14.64, 17.65, 20.64, 23.74, 26.82, 30.01, 33.1, 36.2, 39.52, 42.85, 46, 49.12, 52.24, 55.39, 58.51, 60.72];
  street(2.76, 62.85, south);
  for (const x of south) {
    G.set('#382c27'); panel(x - .94, x + .94, 34, 6.36, .03);
    G.set(GLASS, .21, .28, -.08); panel(x - .85, x + .85, 34.1, 6.13, .06);
    G.set(IRON).box(x, 39.11, .1, 1.89, .1, .14);
  }
  G.pop();

  // Three wings separated by two courts. Project the long edges of the
  // existing footprint into the measured facade planes, keeping the roof rooms.
  for (const [x, z, yaw, width] of [[62.85, -25.4, Math.PI / 2, 21.6], [62.85, -47, Math.PI, 14.96],
    [47.89, -47, -Math.PI / 2, 8.46], [47.89, -38.54, Math.PI, 7.53], [40.36, -38.54, Math.PI / 2, 8.46],
    [40.36, -47, Math.PI, 14.92], [25.44, -47, -Math.PI / 2, 8.46], [25.44, -38.54, Math.PI, 7.56],
    [17.88, -38.54, Math.PI / 2, 8.46], [17.88, -47, Math.PI, 15.12]]) {
    G.push(x, 0, z, 0, yaw);
    G.set(BRICK, .93, 0, 0, 16); panel(0, width, base, top - base);
    // The east wall and each wing end have their own continuous face.
    if (width >= 14) G.recordWall(walls, 0, 0, width, 0, base, top);
    for (let c = 2.04; c < width - 1.34; c += 3.62) for (let i = 0; i < 7; i++) {
      const y = 45.6 + i * 2.91;
      G.set('#cbc4b5'); panel(c - .64, c + .64, y, 1.98, .04);
      G.set('#435360', .2, .46, r() < .2 ? -.11 : 0); panel(c - .56, c + .56, y + .08, 1.82, .067);
    }
    G.set(IVORY).box(width / 2, 66.7, 0, width, .3, .35);
    G.pop();
  }
  const roof = (a, b, l, d) => G.set('#766f68').quad([a, 66.66, l], [a, 66.66, d], [b, 66.66, d], [b, 66.66, l]);
  roof(2.76, 62.85, -38.54, -25.4);
  for (const [a, b] of [[2.76, 17.88], [25.44, 40.36], [47.89, 62.85]]) roof(a, b, -47, -38.54);
  const hotel = add(G, 271.2, 0, -152.4, Math.atan2(.4075, .9132));
  hotel.name = 'farragut_hotel'; hotel.material = lit();
  hotel.userData.solidWalls = walls;
  signs(hotel);
}

// Painted faces use the same canvas path as the theatre sign, including in exports.
function signs(hotel) {
  function sign(name, mat, x, y, z, yaw, w, h) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z); mesh.rotation.y = yaw; mesh.name = name;
    mesh.receiveShadow = true;
    hotel.add(mesh);
  }
  const hyatt = paintSign(120, 900, '#251a1c', p => {
    const dots = ['#be7143', '#f5c847', '#8b3951', '#8877a9', '#e7e2cf', '#99b040', '#1988bb', '#8f7748', '#248d6c'];
    dots.forEach((c, i) => { p.fillStyle = c; p.beginPath(); p.arc(29 + i % 3 * 31, 27 + Math.floor(i / 3) * 31, 13, 0, Math.PI * 2); p.fill(); });
    p.font = '500 67px Arial, sans-serif'; p.fillStyle = '#f5f1e7';
    [...'HYATTPLACE'].forEach((ch, i) => p.fillText(ch, 60, 150 + 74 * i + (i > 4 ? 30 : 0)));
  }, 2.6);
  for (const s of [-1, 1]) sign('hyatt_place', hyatt, 1.88, 50.32, -42.57 + s * .135, s < 0 ? Math.PI : 0, 1.07, 7.96);
  const coffee = paintSign(960, 86, IVORY, p => {
    p.font = 'bold 86px Arial, sans-serif'; p.fillStyle = '#004333'; p.strokeStyle = '#004333'; p.lineWidth = 5;
    p.strokeText('STARBUCKS COFFEE', 480, 46, 942); p.fillText('STARBUCKS COFFEE', 480, 46, 942);
  }, .04);
  sign('starbucks_coffee', coffee, 2.69, 41.16, -42.04, -Math.PI / 2, 6.97, .66);
  const lounge = paintSign(768, 100, IVORY, p => {
    p.fillStyle = '#825535'; p.font = 'italic bold 90px Georgia, serif'; p.fillText('Five Thirty', 219, 51, 415);
    p.font = 'bold 55px Arial, sans-serif'; p.fillText('LOUNGE', 600, 53, 285);
  }, .04);
  sign('five_thirty_lounge', lounge, 2.69, 41.15, -29.64, -Math.PI / 2, 5.83, .78);
  const plaque = paintSign(448, 100, IVORY, p => {
    p.fillStyle = '#81715b'; p.font = '53px Georgia, serif'; p.fillText('FARRAGUT', 224, 51);
  }, .04);
  sign('farragut_tablet', plaque, 2.49, 48.19, -36.13, -Math.PI / 2, 3.68, .79);
}
