// The Holston, viewed from Gay, Clinch and Krutch Park. Wall planes, balcony
// edges and the two cornices from the scan, openings from the 2025 photos.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { lit } from './crossover.js';
import { roofColor } from './roofColor.js';
import { paintSign } from './signs.js';

const BRICK = '#b7aa90', STONE = '#c4b9a6', HIGH = '#ded4be', DARK = '#252429', COPPER = '#4c605a';
// Bottom, height, projection and color of the copper cornice, then of the
// brick rooms on the roof: west, east, back and top. The survey's returns lie
// on their roofs, and the views in references/gay-street.md show the walls.
const CORNICE = [[87.04, .29, .52, COPPER], [87.5, .48, 1.44, '#414c49'], [87.94, .39, 1.56, COPPER], [88.26, .24, 1.3, '#758379']];
const DECK = 87.92, ROOMS = [[-36.36, -21.92, -34.3, 94.5, .53], [-41.72, -36.36, -35.2, 90.95, .25]];
export function holston(W, add) {
  const G = new Geo(), R = rng(531), walls = [];
  const base = 31, top = 88.13;
  const panel = (a, b, y, h, z = 0) => G.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z]);
  function fullWall(a, b) {
    panel(a, b, base, top - base);
    G.recordWall(walls, a, 0, b, 0, base, top);
  }
  const band = (a, b, y, h, d, col) => G.set(col).box((a + b) / 2, y, 0, b - a, h, 2 * d);
  function sash(x, y, w, h, dark = false) {
    G.set(DARK); panel(x - w / 2, x + w / 2, y, h, .045);
    const shade = dark ? '#1b2229' : R() < .47 ? '#384658' : '#586475';
    G.set(shade, .16, .52, R() < .23 ? -.13 : 0);
    panel(x - w / 2 + .086, x + w / 2 - .086, y + .1, h - .2, .066);
    G.set(DARK); panel(x - w / 2, x + w / 2, y + h * .67, .087, .083);
  }
  // The Gay Street shafts are fluted, with the back third buried in the wall.
  function shaft(x) {
    const at = (i, y) => {
      const a = i * Math.PI / 24, r = .43 - (y - 35.7) * .006 - (i & 1) * .016;
      return [x + r * Math.sin(a), y, .21 + r * Math.cos(a)];
    };
    for (let i = -17; i < 17; i++) {
      G.set(i & 1 ? STONE : '#b2a995').quad(at(i, 35.7), at(i + 1, 35.7), at(i + 1, 43.8), at(i, 43.8));
    }
    G.set(HIGH).cyl(x, 35.88, .21, .48, .19, 16, .91).cyl(x, 43.55, .21, .43, .23, 16);
  }
  // Eight regular floors, then three smaller ones above the green band.
  function street(a, b, windows, front) {
    G.set(BRICK, .85, 0, 0, 23); panel(a, b, 48.41, top - 48.41);
    G.set(STONE); panel(a, b, base, 48.41 - base);
    G.recordWall(walls, a, 0, b, 0, base, top);
    G.set('#958b7c');
    for (let y = 35.75; y < 48.3; y += .43) panel(a, b, y, .023, .022);
    for (let i = 0; i < 11; i++) for (const x of windows) {
      const y = i < 8 ? 48.94 + i * 3.45 : 76.92 + (i - 8) * 3.48;
      sash(x, y, 1.28, i === 10 ? 1.66 : 2.17);
      if (front) {
        G.set(STONE).box(x, y - .044, .081, 1.51, .088, .21);
        if (i > 0 && i < 8) {
          G.set('#8e806d'); panel(x - .46, x + .46, y - .45, .3, .039);
          G.set(BRICK); panel(x - .42, x + .42, y - .45, .23, .062);
        }
      }
    }
    for (const x of front ? [27.16, 30.34, 34.84, 38.15] : [-62.8, -59.06, -23.82, -19.8]) {
      G.set(BRICK, .85, 0, 0, 23).box(x, 67.81, .066, .48, 38.78, .21);
    }
    for (const [y, h, d, c] of [[44.48, .98, .21, STONE], [45.23, .31, .49, HIGH], [45.47, .17, .58, STONE],
      [48.3, .21, .31, HIGH], [48.5, .19, .23, STONE], [76.31, .24, .31, COPPER], [76.56, .19, .22, '#889083'],
      ...CORNICE]) {
      band(a - d, b + d, y, h, d, c);
    }
    for (let x = a + .46; x < b; x += .91) {
      G.set(COPPER).box(x, 87.03, .79, .23, .46, .69);
      G.set(HIGH).box(x, 45.06, .27, .37, .19, .34);
    }
    for (const x of front ? [28.84, 32.64, 36.44] : windows) {
      const center = front && x === 32.64, w = center ? 2.49 : 1.53;
      sash(x, 45.64, w, 2.47);
      sash(x, front ? 41.21 : 37.14, w, front ? 2.6 : 6.66, true);
      if (center) for (const y of [42.51, 46.87]) G.set(DARK).box(x, y, .09, .11, 2.45, .14);
      if (front && !center) {
        const door = x < 32;
        sash(x, door ? 35.69 : 37.32, 1.16, door ? 4.15 : 2.52, true);
        if (!door) sash(x, 35.8, 1.16, .92, true);
        G.set(HIGH).box(x, 39.91, .07, 1.47, .16, .22);
      }
    }
    const piers = front ? [27.32, 30.63, 34.65, 37.96] : [-62.37, -56.61, -51, -45.39, -39.78, -34.17, -28.56, -22.95, -19.6];
    for (const x of piers) {
      if (front) shaft(x); else G.set(STONE).cyl(x, 39.76, .21, .43, 8.15, 12, .88);
      G.set(HIGH).cyl(x, 35.71, .21, .53, .19, 12).box(x, 43.84, .23, 1.03, .24, .97);
      for (const s of [-1, 1]) G.cyl(x + s * .34, 43.65, .62, .17, .26, 8, 1, Math.PI / 2);
    }
  }
  // Gray membrane inside a low coping, two brick rooms flush with the park
  // wall and three banks of condensers on racks.
  function roof() {
    G.set(roofColor(W, 425), .9, 0, 0, 15).box(-41.25, DECK - .12, -32.665, 45.1, .24, 13.2);
    G.set(BRICK, .87, 0, 0, 23).box(-51.35, 88.17, -39.22, 19.26, .5, .3).box(-20.24, 88.17, -39.22, 3.36, .5, .3);
    G.set(STONE).box(-51.35, 88.46, -39.22, 19.26, .08, .36).box(-20.24, 88.46, -39.22, 3.36, .08, .36);
    // The cornice turns the corners onto the park side.
    for (const [a, b] of [[-63.94, -60.9], [-21.92, -18.56]]) for (const [y, h, d, c] of CORNICE)
      G.set(c).box((a + b) / 2, y, -39.37 - d / 2, b - a, h, d);
    for (const [l, r, back, y, lip] of ROOMS) {
      const top = y + lip, x = (l + r) / 2, z = (back - 39.37) / 2;
      const side = (a, b, c, d, foot = DECK - .1) => { G.set('#b7ab93', .87, 0, 0, 23).quad([a, foot, b], [c, foot, d], [c, top, d], [a, top, b]); };
      side(r, -39.37, l, -39.37, 88.13); side(l, back, r, back); side(r, back, r, -39.37); side(l, -39.37, l, back);
      G.set(roofColor(W, 425), .9, 0, 0, 15).box(x, y - .1, z, r - l - .3, .2, back + 39.07);
      // Inside faces of the parapet, and its thin metal cap.
      for (const [u, v, w, d] of [[x, back - .1, r - l, .2], [x, -39.27, r - l, .2], [l + .1, z, .2, back + 38.97], [r - .1, z, .2, back + 38.97]]) {
        G.set('#a99d86', .87).box(u, y + lip / 2 - .02, v, w - .02, lip, d - .02);
        G.set('#6d6a64', .6, .3).box(u, top + .025, v, w + .04, .05, d + .04);
      }
    }
    // A short block of the high room steps up another half meter.
    G.set('#b7ab93', .87, 0, 0, 23).box(-31.2, 95.27, -37.95, 2, 1.46, 2.86);
    G.set('#c9c4b8').box(-31.2, 96.03, -37.95, 2.08, .07, 2.94);
    G.push(0, 0, -39.37, 0, Math.PI);
    for (const [x, y] of [[24.75, 90.24], [26.95, 90.24], [26.95, 92.64], [29.08, 90.24], [34.45, 90.34], [37.23, 89.2], [39.94, 89.2]]) {
      sash(x, y, .94, 1.27, true);
      G.set(STONE).box(x, y - .05, .07, 1.12, .09, .16);
    }
    G.pop();
    // Ends along the roof, four rows across it, and how many in each row.
    for (const [a, b, v, rows, n] of [[-41.6, -24.4, -32.35, 4, 15], [-59.8, -53.2, -31.9, 4, 6], [-50.4, -46, -36.4, 3, 4]]) {
      G.set('#77797a', .5, .5);
      for (let j = 0; j < rows; j++) for (const s of [-.3, .3]) G.box((a + b) / 2, 88.42, v + j * 1.28 + s, b - a, .1, .07);
      for (let i = 0; i <= 3; i++) for (const z of [v - .3, v + (rows - 1) * 1.28 + .3]) G.box(a + .1 + i * (b - a - .2) / 3, (DECK + 88.4) / 2, z, .09, 88.4 - DECK, .09);
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) G.roofUnit(() => {
        const x = a + (i + .5) * (b - a) / n, z = v + j * 1.28, h = .82 + .28 * R();
        G.set(R() < .3 ? '#c9cac4' : '#9fa3a1', .6, .3).box(x, 88.47 + h / 2, z, .76, h, .76);
        G.set('#33373a', .6, .4).cyl(x, 88.48 + h, z, .3, .03, 8);
      });
    }
    G.set('#c9cac4', .5, .4).box(-47.2, 88.6, -37.9, 2.3, 1.2, 1.1).cyl(-61, 88.3, -34.2, .5, .7, 10);
  }
  G.push(-18.56, 0, 0, 0, Math.PI / 2);
  street(25.96, 39.37, [28.78, 31.78, 33.5, 36.5], true);
  G.set('#322925').box(32.64, 37.69, .086, 2.36, 4.23, .12);
  for (const x of [32.12, 33.16]) {
    G.set('#141c21', .21, .32, -.08); panel(x - .45, x + .45, 35.98, 3.26, .16);
    G.set('#b09055', .27, .69).box(x, 37.27, .22, .047, .54, .18);
  }
  G.set(STONE).tri([31.01, 40.19, .22], [34.27, 40.19, .22], [32.64, 40.86, .22]);
  G.set(HIGH).box(32.64, 40.07, .23, 3.26, .42, .62);
  for (const s of [-1, 1]) G.box(32.64 + s * .79, 40.56, .21, 1.87, .15, .56, 0, 0, -s * .34);
  G.pop();
  G.push(0, 0, -25.96);
  street(-63.94, -18.56, Array.from({ length: 15 }, (_, i) => -60.86 + i * 2.805), false);
  G.pop();

  // The three runs of balconies face Krutch Park. Thin flat pickets share one mesh with the wall.
  G.push(0, 0, -39.37, 0, Math.PI);
  G.set('#b7ab93', .87, 0, 0, 23); fullWall(18.56, 63.94);
  for (const x of [19.4, 31.9, 35, 48.85, 56.68, 63.12]) G.set(STONE).box(x, 66.87, .04, .39, 40, .26);
  for (const y of [48.41, 76.33, 87.7]) band(18.56, 63.94, y, .31, .24, STONE);
  for (let i = 0; i < 12; i++) {
    const y = 45.54 + 3.45 * i;
    for (const x of [21.97, 25.52, 27.69, 29.86, 36.66, 39.46, 42.26, 45.06, 47.86, 50.66, 53.46, 56.26, 60.29]) {
      const wide = x > 35 && x < 49;
      sash(x, y + .18, wide ? 1.86 : 1.15, 2.19);
    }
    for (const x of [21.97, 42.26, 60.29]) {
      if (x === 42.26 && i > 8) continue;
      const w = x === 42.26 ? 5.2 : 3.54;
      G.set(DARK, .53, .42).box(x, y, .86, w, .17, 1.79).box(x, y + 1.09, 1.72, w, .059, .055);
      for (const s of [-1, 1]) {
        const u = x + s * (w / 2 - .024);
        G.box(u, y + 1.09, .86, .049, .059, 1.72);
        for (let j = 0; j <= 6; j++) {
          const z = .08 + j * .27;
          G.quad([u, y, z], [u, y, z + .034], [u, y + 1.08, z + .034], [u, y + 1.08, z]);
        }
      }
      for (let u = x - w / 2; u < x + w / 2; u += .23) panel(u, u + .035, y, 1.08, 1.72);
    }
  }
  G.pop();

  G.push(-63.94, 0, 0, 0, -Math.PI / 2);
  G.set(BRICK, .89, 0, 0, 23); fullWall(-39.37, -25.96);
  for (const [y, h, d, c] of CORNICE) band(-39.37 - d, -25.96, y, h, d, c);
  for (let i = 0; i < 11; i++) for (const z of [-36.59, -33.5, -31.78, -28.7]) sash(z, 48.94 + i * 3.45, 1.31, 2.22);
  G.pop();
  roof();

  // Vida's projecting two-sided blade and the combined Vida / Vault wall panel.
  const x = -18.37, z = -39.71, bladeShape = [[-.42, 1.13], [0, 1.47], [.42, 1.13], [.42, -1.13], [0, -1.47], [-.42, -1.13]];
  G.set('#604637', .46, .42).plate(bladeShape, .21, .027, x, 41.73, z);
  for (const y of [40.92, 42.51]) G.box(x - .29, y, -39.46, .23, .23, .66);
  G.set('#222124').box(-22.94, 41.96, -39.47, 4.15, 4.04, .21);
  const m = add(G, 271.2, 0, -152.4, Math.atan2(.4075, .9132));
  m.name = 'holston'; m.material = lit();
  m.userData.solidWalls = walls;
  const blade = paintSign(176, 640, '#dfc59e', p => {
    p.strokeStyle = '#633d30'; p.lineWidth = 5; p.beginPath();
    for (const [a, b] of bladeShape) p.lineTo(88 + a * 186, 320 - b * 202);
    p.closePath(); p.stroke(); p.fillStyle = '#48251c';
    p.font = '93px Georgia, serif';
    [...'VIDA'].forEach((c, i) => p.fillText(c, 88, 130 + i * 96));
    p.font = 'bold 34px Georgia, serif'; p.fillText('VAULT', 88, 507, 125);
  }, 1.08);
  const face = new T.ShapeGeometry(new T.Shape(bladeShape.map(([u, v]) => new T.Vector2(u, v))));
  const uv = face.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + uv.getX(i) / .84, .5 + uv.getY(i) / 2.94);
  for (const s of [-1, 1]) {
    const sign = new T.Mesh(face, blade);
    sign.position.set(x, 41.73, z + s * .124); sign.rotation.y = s < 0 ? Math.PI : 0;
    sign.name = 'vida'; m.add(sign);
  }
  const board = paintSign(384, 400, '#211f20', p => {
    p.fillStyle = '#e4dac3'; p.font = 'italic bold 140px Georgia, serif'; p.fillText('Vida', 192, 108, 351);
    p.font = '26px Georgia, serif'; p.fillText('THE', 192, 229);
    p.font = '75px Georgia, serif'; p.fillText('V A U L T', 192, 286, 318);
    p.font = '19px Arial, sans-serif'; p.fillText('COCKTAIL LOUNGE', 192, 347);
  }, .28);
  const panelSign = new T.Mesh(new T.PlaneGeometry(4.1, 4), board);
  panelSign.position.set(-22.94, 41.96, -39.59); panelSign.rotation.y = Math.PI;
  panelSign.name = 'vida_and_the_vault'; m.add(panelSign);
}
