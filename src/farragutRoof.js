// The roof of the Farragut Hotel (now Hyatt Place), in the hotel's own frame:
// x runs east along Clinch from Gay and -z toward the courts. The elevator
// heads, stacks and plant rooms come from the 2016 LiDAR. The lounge storey,
// its two terraces and the white plant are newer, so they come from aerials
// and one street photograph. See references/gay-street.md.
import { bricks, casing, COURT, DECK as deck, ducts, fans, glass, heads, housing, kiosk, PARAPET as parapet, parapets, posts as columns,
  PAVING, ROOF as roof, rooms, shafts, slabs, SOFFIT as soffit, tables, terraces, THICK, units, wings } from './farragutPlan.js';

const BRICK = '#5d352d', PALE = '#cfc8b8', IRON = '#262328', WHITE = '#dedfda';
// Edge of the lounge roof. Its south side overhangs the glass.
const edge = [[14.2, -26.4], [39.8, -26.4], [39.8, -38.5], [40.3, -38.5], [40.3, -46.95], [31.1, -46.95],
  [31.1, -45.9], [28.5, -45.9], [28.5, -38.5], [13, -38.5], [13, -33.3], [14.2, -33.3]];

export function farragutRoof(G) {
  const brick = () => G.set(BRICK, .9, 0, 0, 16);
  const flat = (a, b, n, s, y) => G.quad([a, y, s], [b, y, s], [b, y, n], [a, y, n]);
  const wall = (a, b, c, d, lo, hi) => G.quad([a, lo, b], [c, lo, d], [c, hi, d], [a, hi, b]);
  // An open-bottomed room, with a thin metal coping.
  function room(a, b, n, s, lo, hi) {
    brick();
    wall(a, s, b, s, lo, hi); wall(b, s, b, n, lo, hi); wall(b, n, a, n, lo, hi); wall(a, n, a, s, lo, hi);
    G.set('#96938b', .8, .1, 0, 5).box((a + b) / 2, hi, (n + s) / 2, b - a + .12, .1, s - n + .12);
  }

  // Membrane around the courts, and the parapet's inner face and coping.
  G.set('#b4b0a6', .93, 0, 0, 5);
  flat(2.76, 62.85, -38.54, -25.4, deck);
  for (const [a, b] of wings) flat(a, b, -47, -38.54, deck);
  for (const [a, b, c, d] of parapets) {
    const l = Math.hypot(c - a, d - b);
    const nx = (d - b) / l * THICK, nz = -(c - a) / l * THICK;
    G.set('#8a7a6c', .93); wall(a + nx, b + nz, c + nx, d + nz, deck, parapet);
    G.set(PALE, .8).box((a + c) / 2 + nx * .4, parapet + .03, (b + d) / 2 + nz * .4, Math.abs(c - a) + (d === b ? .1 : .46), .1, Math.abs(d - b) + (d === b ? .46 : .1));
  }

  // Lounge: glass toward Clinch and both terraces, brick toward the courts.
  G.set('#85857f', .92, 0, 0, 5);
  for (const [a, b, n, s] of slabs) flat(a, b, n, s, roof);
  G.set('#34322f', .8);
  flat(14.2, 39.8, -33.3, -26.4, soffit); flat(13, 15, -38.5, -33.3, soffit);
  edge.forEach(([a, b], i) => { const [c, d] = edge[(i + 1) % edge.length]; G.set('#a9aaa6', .5, .35); wall(a, b, c, d, soffit, roof); });
  for (const [a, b, c, d] of glass) {
    const l = Math.hypot(c - a, d - b), n = Math.round(l / 2.42);
    G.set('#2b343d', .16, .4, -.1); wall(a, b, c, d, deck, soffit);
    for (let i = 0; i <= n; i++) G.set(IRON, .5, .3).box(a + (c - a) * i / n, (deck + soffit) / 2, b + (d - b) * i / n, .1, soffit - deck, .1);
    G.box((a + c) / 2, 69.3, (b + d) / 2, Math.abs(c - a) + .08, .08, Math.abs(d - b) + .08);
  }
  // Posts hold the overhang above Clinch.
  for (const [x, z] of columns) G.set(IRON, .5, .3).box(x, (deck + soffit) / 2, z, .14, soffit - deck, .14);
  brick();
  for (const [a, b, c, d] of bricks) wall(a, b, c, d, deck, soffit);
  for (const [a, b, n, s, top] of heads) room(a, b, n, s, roof, top);
  for (const [a, b, n, s, top] of rooms) room(a, b, n, s, deck, top);
  // Flues climb the court wall beside the lounge.
  for (const [a, b, n, s, top] of shafts) room(a, b, n, s, COURT, top);

  // White plant: a three-fan unit, a tall casing, two smaller units and ducts.
  G.roofUnit(() => {
    G.set(WHITE, .6, .2).box(fans[0], 73.6, fans[1], fans[2], 1.3, fans[3]);
    for (const z of [-36.3, -34.55, -32.8]) G.set('#3b4045', .6, .3).cyl(33.4, 74.27, z, .68, .06, 12);
  });
  G.roofUnit(() => G.set(WHITE, .6, .2).box(casing[0], 72.1, casing[1], casing[2], 1.7, casing[3]));
  for (const [x, z, w, d] of units) G.roofUnit(() => {
    G.set(WHITE, .6, .2).box(x, 71.95, z, w, 1.4, d).set('#3b4045', .6, .3).cyl(x, 72.67, z, .6, .05, 12);
  });
  G.set('#cfd1cd', .45, .4);
  ducts.forEach(([x, z, w, d], i) => { const h = [.7, .66, .6][i]; G.box(x, [71.85, 71.83, 71.8][i], z, w, h, d); });
  for (let x = 19; x < 38; x += 4) G.set('#a3a6a2', .5, .4).box(x, 71.87, -29.2, .1, .8, 1.2).box(x, 71.38, -29.2, .1, .26, 1);

  // Two open terraces.
  terraces.forEach(([a, b, n, s], i) => { G.set(i < 2 ? '#b8ab98' : '#aeb0ac', .9); flat(a, b, n, s, PAVING); });
  G.set('#82857f', .9);
  for (let x = 44.5; x < 62; x += 3.5) G.box(x, deck + .07, -31.97, .06, .05, 12);
  for (let z = -36.5; z < -26; z += 3.5) G.box(51.65, deck + .065, z, 21.2, .05, .06);
  G.set('#6b5a4b', .85).box(kiosk[0], 68.3, kiosk[1], kiosk[2], 2.7, kiosk[3]).set(WHITE, .7).box(kiosk[0], 69.7, kiosk[1], 2.7, .12, 4.2);
  G.set('#8d8a82', .8).box(housing[0], 68.8, housing[1], housing[2], 3.7, housing[3]).set(WHITE, .7).box(housing[0], 70.7, housing[1], 5.7, .1, 3.3);
  for (const [x, z] of tables) {
    G.set(IRON, .5, .4).cyl(x, 68.15, z, .03, 2.3, 5);
    G.set('#e6e3d9', .85).cyl(x, 69.3, z, 1.15, .42, 8, .04, 0, 0, 0, true);
    G.set('#5b5048', .8).cyl(x, 67.72, z, .42, .05, 8);
  }
  // A string of lights on short posts behind the Gay Street parapet.
  const posts = [-26.1, -29, -33, -37, -41, -45.6];
  for (const z of posts) G.set(IRON, .5, .4).box(3.2, 68.5, z, .07, 2.1, .07);
  for (let i = 1; i < posts.length; i++) {
    const a = posts[i - 1], b = posts[i], m = (a + b) / 2;
    G.set(IRON, .6).bar([3.2, 69.5, a], [3.2, 69.3, m], .02, 3).bar([3.2, 69.3, m], [3.2, 69.5, b], .02, 3);
    for (const t of [.25, .5, .75]) G.set('#ffe7b8', .5, 0, -.5).box(3.2, 69.45 - .17 * (1 - Math.abs(t - .5) * 2) - .07, a + (b - a) * t, .07, .1, .07);
  }
}
