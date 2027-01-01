// The Andrew Johnson Building on Gay and Hill. Its stepped cornices, west
// recess and flat roofs are measured from the 2016 point cloud. The 2025
// street views show the name on the frieze over the south doors.
import * as T from 'three';
import { ATRIUM, back, balcony, CENTER, courtEnd, east, end, notch, opening, recess, service, street, strip, TURN, west } from './andrewJohnsonRoofs.js';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { paintSign } from './signs.js';

const BRICK = '#60272b', STONE = '#b2a896', LIGHT = '#c7c0b4', SASH = '#e2e0dc';
const BRONZE = '#393435', GLASS = '#414e5a', ROOF = '#706f6c';

export function andrewJohnson(W, add) {
  const G = new Geo(), random = rng(1929);
  // u runs east from the hotel entrance. v runs south, parallel to Gay.
  const brick = () => G.set(BRICK, .91, 0, 0, 16);
  const block = (u, r, v, b, lo, hi) => G.box((u + r) / 2, (lo + hi) / 2, (v + b) / 2, r - u, hi - lo, b - v);
  const slab = (u, r, v, b, y) => {
    G.set(ROOF, .91, 0, 0, 15);
    block(u, r, v, b, y - .12, y);
  };
  const panel = (x, y, w, h, z) => G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
  function sash(x, y, w, h, paired = false, z = 0) {
    G.set('#443530');
    panel(x, y, w + .12, h + .1, z + .035);
    G.set(SASH, .53, .17);
    panel(x, y, w, h, z + .066);
    const glow = random() < .27 ? -.15 : 0;
    G.set(shade(random() < .42 ? '#919b9c' : '#34465b', .76 + .49 * random()), .29, .25, glow);
    panel(x, y + .02, w - .15, h - .21, z + .09);
    G.set(SASH, .5, .2);
    panel(x, y + h * .095, w - .09, .072, z + .12);
    if (paired) panel(x, y, .11, h - .05, z + .132);
  }
  // Each projecting course extends to the outer corner at its start
  // and finishes flush at the end where the next wall takes over.
  const belt = (L, y, h, out, col = STONE) =>
    G.set(col, .86, 0, 0, col === BRICK ? 16 : 0).box((L - out) / 2, y, out / 2, L + out, h, out);
  function dentils(L, y, pitch, depth) {
    const n = Math.round(L / pitch);
    for (let i = 0; i < n; i++) G.set(LIGHT).box((i + .5) * L / n, y, depth / 2, .19, .17, depth);
  }
  function pediment(x) {
    G.set(LIGHT).box(x, 76.58, .12, 1.76, .17, .45);
    for (const s of [-1, 1]) {
      G.box(x + s * .44, 76.84, .16, 1.05, .12, .43, 0, 0, -.52 * s);
      G.box(x + s * .689, 75.59, .096, .12, 1.82, .28);
    }
    G.tri([x - .79, 76.63, .19], [x + .79, 76.63, .19], [x, 77.09, .19]);
    G.set('#443631');
    panel(x, 74.18, 1.22, .57, .07);
    G.set(LIGHT);
    for (let i = -3; i <= 3; i++) panel(x + i * .17, 74.18, .078, .57, .12);
  }

  // Ten identical hotel floors followed by two with carved window heads.
  // Each of the end walls has five single sashes. The paired sashes face
  // the street and continue around both returns in the recessed center.
  function towerFace(a, b, centers, paired, corner) {
    face(G, a, b, L => {
      belt(L, 44.05, .26, .5); belt(L, 43.75, .27, .22);
      if (paired) dentils(L, 43.79, .53, .38);
      for (const x of centers) {
        if (paired && corner) {
          G.set(STONE);
          panel(x, 42.18, 2.64, 2.16, .025);
          for (const d of [-.56, .56]) sash(x + d, 42.18, .95, 1.83);
        } else sash(x, 42.18, paired ? 2.05 : 1.16, 1.83, paired);
        for (let i = 0; i < 10; i++) {
          const y = 45.24 + 3.048 * i;
          sash(x, y, paired ? 1.65 : 1.14, 1.77, paired);
          if (i < 9) {
            G.set('#57332a');
            panel(x, y + 1.41, .43, .15, .05);
          }
        }
        sash(x, 75.66, 1.19, 1.72);
        pediment(x);
        sash(x, 78.61, 1.16, 1.74);
        G.set(STONE);
        panel(x, 79.68, .26, .27, .067);
      }
      if (corner) for (const side of [-1, 1]) {
        const x = side < 0 ? 0 : L;
        for (let i = 0; i < 6; i++) {
          const w = i % 2 ? .56 : .81;
          G.set(STONE).box(x - side * w / 2, 39.88 + i * .64, .041, w, .6, .17);
        }
        G.set('#66352c');
        for (let i = 0; i < 11; i++) panel(x - side * .4, 74.73 + .51 * i, .79, .053, .046);
      }
      belt(L, 73.81, .18, .18); belt(L, 74.53, .13, .15);
      belt(L, 80.85, .66, .18); belt(L, 81.3, .27, .47);
      belt(L, 81.53, .21, .32);
      dentils(L, 81.54, .71, .91);
      belt(L, 81.76, .27, .96); belt(L, 82.07, .37, 1.14, LIGHT);
    });
  }
  brick();
  block(recess, east, -end, end, 39.34, 81.26);
  slab(recess, east, -end, end, 81.38);
  for (const side of [-1, 1]) {
    const a = side < 0 ? -end : notch, b = side < 0 ? -notch : end;
    brick();
    block(west, recess, a, b, 39.34, 81.26);
    slab(west, recess, a, b, 81.38);
    towerFace([west, a], [west, b], [2.87, 7.83], true, true);
    towerFace([side < 0 ? east : west, side * end], [side < 0 ? west : east, side * end],
      [3.17, 6.98, 10.79, 14.6, 18.41], false, true);
    towerFace([side < 0 ? west : recess, side * notch], [side < 0 ? recess : west, side * notch], [2.62], true, false);
  }
  towerFace([recess, -notch], [recess, notch], [-7.08, -3.54, 0, 3.54, 7.08].map(v => v + notch), true, false);
  // East elevation toward the service court and its tall square chimney.
  face(G, [east, end], [east, -end], L => {
    belt(L, 81.77, .9, .05, BRICK);
    for (const v of [-17.2, -12.45, -6.1, -3.29, -.49, 2.33, 9.35, 12.1, 17.08]) {
      for (let i = 0; i < 13; i++) sash(end - v, 42.19 + 3.048 * i, 1.14, 1.77);
    }
  });

  // Setback two-story crown. A shallower return at the back steps clear
  // of the circular panels on its two short ends.
  brick();
  block(recess, 2.78, -12.87, 12.87, 81.38, 89.23);
  block(2.78, east, -9.71, 9.71, 81.38, 89.23);
  slab(recess, 2.78, -12.87, 12.87, 89.35);
  slab(2.78, east, -9.71, 9.71, 89.35);
  function crown(L) {
    belt(L, 89.46, 1.8, .09, BRICK);
    belt(L, 90.32, .13, .17);
    belt(L, 89.15, .32, .69);
    belt(L, 88.82, .18, .41);
    dentils(L, 88.91, .56, .54);
  }
  face(G, [recess, -12.87], [recess, 12.87], L => {
    crown(L);
    for (let i = 0; i < 7; i++) {
      const x = L / 2 + 3.61 * (i - 3);
      for (const y of [83.99, 86.74]) sash(x, y, 1.71, 1.72, true);
    }
    for (let i = 0; i < 8; i++) {
      const x = L / 2 + 3.61 * (i - 3.5);
      brick().box(x, 85.52, .066, .44, 6.1, .24);
      G.set(STONE).box(x, 88.52, .14, .69, .25, .46);
    }
  });
  for (const side of [-1, 1]) {
    face(G, [side < 0 ? 2.78 : recess, side * 12.87], [side < 0 ? recess : 2.78, side * 12.87], L => {
      crown(L);
      for (let i = 0; i < 4; i++) {
        const x = .68 + (L - 1.36) * i / 3;
        brick().box(x, 85.48, .06, .45, 6.19, .19);
        G.set(STONE).box(x, 88.46, .12, .85, .24, .45);
      }
      for (const x of [L / 2, L / 2 + 3.32 * side]) G.set(LIGHT).cyl(x, 87.05, .09, .66, .2, 14, 1, Math.PI / 2)
        .set('#998467').cyl(x, 87.05, .19, .55, .093, 14, 1, Math.PI / 2);
    });
    face(G, [side < 0 ? east : 2.78, side * 9.71], [side < 0 ? 2.78 : east, side * 9.71], L => {
      crown(L);
      for (const h of [83.79, 86.63]) sash(L / 2, h, 1.16, 1.82);
    });
    face(G, [2.78, side < 0 ? -9.71 : 12.87], [2.78, side < 0 ? -12.87 : 9.71], crown);
  }
  face(G, [east, 9.71], [east, -9.71], L => {
    belt(L, 89.77, 1.1, .09, BRICK);
    belt(L, 90.32, .13, .17);
    for (const v of [9.27, 2.33, -.49, -3.29, -6.1]) for (const y of [83.81, 86.85]) sash(9.71 - v, y, 1.14, 1.77);
  });
  brick();
  // The big radio truss in the 2010 bridge view and 2016 survey has
  // disappeared in the 2025 street view and October aerial.
  block(-3.82, east - .05, -9.55, -2.44, 89.35, 94.33);
  block(east - .1, 9.44, 5.11, 7.11, 30, 95.48);
  slab(-3.94, east + .12, -9.68, -2.32, 94.45);
  slab(east - .21, 9.52, 5.04, 7.2, 95.6);
  face(G, [-3.82, -2.44], [east, -2.44], L => {
    sash(L - 2.78, 92.43, 1.16, 1.42);
    G.set('#696f71', .62, .31).box(2.51, 91.2, .11, 1.64, 3.65, .24);
  });

  // Base of the hotel. The projecting ballroom is fronted by five
  // round-headed windows. Its balustrade returns to the brick wings.
  brick();
  block(street, east, -end, end, 25, 39.22);
  slab(street, east, -end, end, 39.34);
  G.set(STONE, .84, 0, 0, 15);
  block(street - .04, east + .05, -end - .045, end + .045, 24.8, 34.11);
  block(balcony, recess, -opening, opening, 27, 40.24);
  slab(balcony, recess, -opening, opening, 40.36);
  function rustication(L) {
    G.set('#90836f');
    for (let i = 0; i < 12; i++) {
      const y = 33.18 - i * .47;
      panel(L / 2, y, L, .03, .063);
      for (let x = i % 2 ? .78 : 1.56; x < L; x += 1.56) panel(x, y - .235, .025, .46, .064);
    }
    belt(L, 33.34, .18, .19);
    belt(L, 34.03, .11, .13);
  }
  function balusters(L) {
    const bays = Math.round(L / 3.6);
    G.set(STONE).box(L / 2, 40.41, .02, L, .21, .35).box(L / 2, 41.23, .02, L, .18, .39);
    for (let i = 0; i <= bays; i++) {
      const p = i * L / bays;
      G.box(p, 40.81, .02, .34, 1.01, .37).box(p, 41.32, .02, .42, .12, .44);
      if (i < bays) for (let j = 1; j < 10; j++) {
        const x = p + j * L / (bays * 10);
        G.cyl(x, 40.83, 0, .092, .7, 5, .73, 0, 0, 0, true);
      }
    }
  }
  function arched(x, y, w, h, full) {
    const r = w / 2, spring = y + h, pt = (i, rad, z) => {
      const a = Math.PI * i / 12;
      return [x + Math.cos(a) * rad, spring + Math.sin(a) * rad, z];
    };
    G.set(LIGHT);
    panel(x, y + h / 2, w + .25, h + .04, .113);
    G.set(GLASS, .14, .49, random() < .17 ? -.1 : 0);
    panel(x, y + h / 2, w, h, .14);
    for (let i = 0; i < 12; i++) {
      G.set(GLASS, .14, .48).tri([x, spring, .14], pt(i, r, .14), pt(i + 1, r, .14));
      G.set(LIGHT).quad(pt(i, r, .17), pt(i, r + .14, .17), pt(i + 1, r + .14, .17), pt(i + 1, r, .17));
      if (full) G.set(SASH).quad(pt(i, r * .5, .186), pt(i, r * .56, .186), pt(i + 1, r * .56, .186), pt(i + 1, r * .5, .186));
    }
    G.set(LIGHT).box(x, spring, .17, w + .4, .125, .18).box(x, spring + r + .1, .174, .21, .26, .14);
    if (!full) return;
    for (const i of [3, 6, 9]) G.bar(pt(i, r * .56, .193), pt(i, r, .193), .025, 4);
    for (let i = -3; i <= 3; i++) panel(x + i * w / 8, y + h / 2, Math.abs(i) === 2 ? .092 : .032, h, .18);
    for (let i = 1; i < 6; i++) panel(x, y + i * h / 6, w, .037, .204);
  }
  face(G, [balcony, -opening], [balcony, opening], L => {
    rustication(L);
    belt(L, 39.83, .45, .31);
    belt(L, 40.16, .18, .43);
    for (let i = 0; i <= 5; i++) {
      const x = .3 + (L - .6) * i / 5;
      G.set(STONE).box(x, 36.69, .11, .37, 5.17, .33)
        .box(x, 39.36, .15, .59, .25, .47).box(x, 34.29, .13, .48, .24, .36);
      if (i < 5) arched(x + (L - .6) / 10, 34.2, 1.98, 3.57, true);
    }
    for (const sign of [-1, 1]) {
      G.set('#42494a', .19, .47);
      panel(L / 2 + sign * 6.69, 31.43, 2.32, 2.66, .109);
      G.set(BRONZE, .43, .4);
      panel(L / 2 + sign * 4.05, 32.06, .87, 1.39, .103);
    }
    balusters(L);
  });
  for (const side of [-1, 1]) {
    face(G, [side < 0 ? west : balcony, side * opening], [side < 0 ? balcony : west, side * opening], balusters);
    const first = side < 0 ? -end : opening;
    face(G, [street, first], [street, first + end - opening], L => {
      rustication(L);
      for (const v of [11.52, 16.34]) {
        const x = side * v - first;
        G.set('#514239');
        panel(x, 36.19, 2, 3.86, .041);
        G.set(STONE);
        panel(x, 36.19, 1.93, 3.8, .07);
        G.set(GLASS, .18, .43);
        panel(x, 36.19, 1.68, 3.56, .099);
        G.set('#899393', .57);
        panel(x, 36.51, 1.59, 2.91, .118);
      }
      belt(L, 38.62, .17, .08);
      belt(L, 39.43, .17, .16);
      for (let i = 0; i < 3; i++) {
        const x = side * (10.92 + 3.21 * i) - first;
        if (side > 0 && i === 2) continue;
        G.set(side < 0 ? '#7e8b8b' : '#293235', .19, .5);
        panel(x, 31.27, 2.46, 2.76, .094);
        if (side > 0 && i === 1) {
          G.set(BRONZE);
          panel(x, 30.84, 2.4, 3.55, .12);
          G.set('#465461', .18, .55);
          panel(x, 30.94, 2.05, 3.07, .148);
          G.set(BRONZE, .4, .4);
          panel(x, 31.73, 2.18, .13, .17);
          panel(x, 30.55, .092, 2.41, .17);
          G.set('#b7a374', .31, .6);
          for (const dx of [-.14, .14]) panel(x + dx, 30.19, .047, .5, .2);
        }
      }
    });
  }
  face(G, [street, end], [east, end], L => {
    rustication(L);
    for (const u of [-16, -10.86, -7.05, -3.24, .57, 4.38]) {
      sash(u - street, 36.13, 1.69, 3.65, false, .035);
      G.set(GLASS, .2, .42);
      panel(u - street, 30.91, 2.06, 3.04, .094);
    }
  });
  entrance(G, W);
  atrium(G);
  // Service wing facing Hill Avenue and the rear court behind it.
  brick();
  block(east, back, service, end, 23.1, 39.29);
  slab(east, back, service, end, 39.41);
  face(G, [east, end], [back, end], L => {
    belt(L, 39.86, 1.03, .09, BRICK);
    belt(L, 33.61, .16, .17);
    for (let i = 0; i < 4; i++) {
      const x = L * (i + .5) / 4;
      arched(x, 33.73, 1.67, 2.66, false);
      G.set(STONE).cyl(x, 38.82, .04, .41, .12, 10, 1, Math.PI / 2);
      for (const j of [-1, 1]) sash(x + j * .59, 31.45, .98, 1.67);
    }
  });
  brick();
  block(east, strip, -end, service, 23.07, 36.54);
  slab(east, strip, -end, service, 36.66);
  G.set('#aca698', .9, 0, 0, 15);
  block(strip, back, courtEnd, service, 23.42, 30.27);
  for (const v of [-5.45, -1.04]) {
    G.roofUnit(() => {
      G.set('#909594', .7, .23).box(19.35, 33.39, v, 3.52, 6.29, 4.13);
      G.set('#4f5759', .65, .29).box(21.12, 32.83, v, .09, 3.22, 3.74).cyl(19.35, 36.59, v, 1.34, .16, 11);
    });
  }

  const m = add(G, CENTER[0], 0, CENTER[1], TURN);
  m.name = 'andrew_johnson_building'; m.material = lit();
  // The rectangular core continues through the base up to the first setback.
  m.userData.solidWalls = [
    [recess, -end, recess, end, 25, 81.26], [east, -end, east, end, 25, 81.26],
    [recess, -end, east, -end, 25, 81.26], [recess, end, east, end, 25, 81.26]
  ];
  signs(m);
}

// A three-bay green awning at sidewalk level, supported by four white posts.
function entrance(G, W) {
  G.set(BRONZE).box(-18.89, 31.36, 0, .2, 3.65, 5.08);
  for (const v of [-1.53, 0, 1.53]) {
    G.set('#253038', .15, .59, -.12).box(-19, 31.36, v, .06, 3.16, 1.42);
    G.set('#b9aa81', .32, .57).box(-19.08, 30.86, v - .57, .052, .59, .043);
  }
  for (const v of [-2.34, -.78, .78, 2.34]) {
    G.set(LIGHT, .54, .19).cyl(-21.04, 31.06, v, .1, 3.4, 8, .75)
      .cyl(-21.04, 29.76, v, .22, .68, 8, .72).cyl(-21.04, 32.48, v, .19, .21, 8, .78);
  }
  // The pair of three-globe standards flanking the canopy, and the
  // unflagged mast over the south doorway in April 2025.
  for (const v of [-7.84, 7.84]) {
    const u = -21.16;
    const y = W.groundAt(440 + u * Math.cos(.426) + v * Math.sin(.426),
      170.15 - u * Math.sin(.426) + v * Math.cos(.426));
    G.set('#e8e5e2', .48, .25).cyl(u, y + 2.11, v, .067, 4.39, 8, .87)
      .cyl(u, y + .28, v, .2, .66, 8, .48).cyl(u, y + .05, v, .32, .19, 8);
    for (const sign of [-1, 1]) {
      G.bar([u, y + 3.63, v], [u, y + 3.92, v + sign * .46], .04)
        .bar([u, y + 3.92, v + sign * .46], [u, y + 3.63, v + sign * .64], .04);
    }
    for (const d of [-.64, 0, .64]) {
      G.set('#ebe9dc', .43, .1, -.78).sph(u, y + (d ? 3.53 : 4.35), v + d, .22, 8, 5);
    }
  }
  G.set('#adb2b9', .44, .4).cyl(-18.53, 39.76, 13.75, .081, 9.03, 7, .58);
  for (const y of [35.52, 38.62]) G.box(-18.35, y, 13.75, .52, .16, .21);
  for (const [v, w, h] of [[0, 1.75, 34.04], [-1.64, 1.51, 33.56], [1.64, 1.51, 33.56]]) {
    const P = (i, side) => [-20.36 - 1.09 * Math.sin(i * Math.PI / 12),
      32.63 + (h - 32.63) * Math.cos(i * Math.PI / 12), v + side * w / 2];
    G.set('#164036', .8).box(-19.51, (32.63 + h) / 2, v, 1.73, h - 32.63, w);
    for (let i = 0; i < 6; i++) {
      G.quad(P(i, -1), P(i + 1, -1), P(i + 1, 1), P(i, 1));
      for (const side of [-1, 1]) G.tri([-20.36, 32.63, v + side * w / 2], P(i, side), P(i + 1, side));
    }
    G.box(-20.92, 32.56, v, 1.12, .15, w);
  }
}

// The north atrium slopes from a continuous flashing over the second
// floor down to the path toward Riverview Tower. The glass returns at
// both ends of the skylight follow the same pitch as the roof.
function atrium(G) {
  const left = west, right = east, count = 17, frame = '#528078';
  const P = (i, t) => [left + (right - left) * i / count, ATRIUM.top - ATRIUM.drop * t, -end - ATRIUM.out * t];
  for (let i = 0; i < count; i++) {
    G.set(i % 3 ? '#335766' : '#385e68', .14, .54, -.036)
      .quad(P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1));
  }
  G.set(frame, .51, .42);
  for (let i = 0; i <= count; i++) G.bar(P(i, 0), P(i, 1), .068, 4);
  for (let i = 0; i <= 8; i++) G.bar(P(0, i / 8), P(count, i / 8), .057, 4);
  for (const i of [0, count]) {
    const bottom = t => [P(i, t)[0], 26, P(i, t)[2]];
    G.set('#2c504e', .15, .55).quad(bottom(0), P(i, 0), P(i, 1), bottom(1));
    G.set(frame, .52, .44);
    for (let j = 0; j <= 6; j++) G.bar(bottom(j / 6), P(i, j / 6), .072, 4);
  }
  G.set('#374847', .37, .39).box((left + right) / 2, 29.1, -27.52, right - left, 6.39, .2);
}

function signs(m) {
  const front = (name, material, v, y, w, h, offset) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material);
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(street - offset, y, v);
    mesh.name = name; mesh.receiveShadow = true; m.add(mesh);
  };
  const name = paintSign(928, 64, STONE, p => {
    p.font = 'bold 51px Georgia, serif'; p.fillStyle = '#453d34';
    p.fillText('ANDREW JOHNSON BUILDING', 464, 34, 864);
  }, 0);
  front('andrew_johnson_frieze', name, 14.21, 33.71, 9.76, .57, .092);
  // Bronze lettering above the circular seal on the former Hotel office.
  const office = paintSign(320, 384, '#343738', p => {
    p.fillStyle = '#ba9470'; p.strokeStyle = '#917962'; p.lineWidth = 2;
    p.font = 'bold 20px Georgia, serif';
    const phrase = 'KNOX COUNTY PROBATION';
    for (let i = 0; i < phrase.length; i++) {
      const a = (i / (phrase.length - 1) - .5) * 2.14;
      p.save(); p.translate(160 + 142 * Math.sin(a), 212 - 142 * Math.cos(a));
      p.rotate(a); p.fillText(phrase[i], 0, 0, 13); p.restore();
    }
    for (const r of [43, 48]) { p.beginPath(); p.arc(160, 194, r, 0, Math.PI * 2); p.stroke(); }
  }, 0);
  front('knox_county_probation', office, 17.43, 30.93, 2.23, 2.8, .11);
}
