// Embassy Suites at 507 Gay. The 2016 scan predates the conversion, but the
// south wall, shafts and vertical fins still line up in the 2025 views.
// The pool and the structures on its deck come from the later aerial.
import * as T from 'three';
import { Geo, rng } from './common.js';
import { face, lit, shade } from './crossover.js';
import { radius, curtainPosts } from './radius.js';
import sections from './roofSections.json' with { type: 'json' };
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const [X, Z, A] = sections.embassy.frame;
const W = 38.08, E = 82.19, N = -102.82, S = -79.97, PARK = -73.07;
const LOW = 43.46, LEDGE = 51.86, HIGH = sections.embassy.deck;
const STRIP = '#363132', STONE = '#a69c87', CORE = '#826851', TOP = '#bdb9aa';
const IRON = '#353638', FASCIA = '#535254', PANEL = '#999893';
const LEFT = 46.78, RIGHT = 73.47;
const COURT_EAST = 70.97, COURT_SOUTH = -94.21, DOORS = 68.64, SCREEN = -94.39;
function box(G, u, v, a, b, y, h) {
  G.box((u + v) / 2, (h + y) / 2, (a + b) / 2, v - u, h - y, b - a);
}
function panel(G, x, y, w, h, z) {
  G.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]);
}

function lobby(G, grade, random) {
  box(G.set(IRON), W, E, N, PARK, 33.32, LOW);
  // Corner entrances sit under the two arms of a continuous canopy.
  for (const [a, b, bays, door] of [
    [[E, PARK], [E, N], 10, 5], [[E, N], [W, N], 15, 2],
    [[W, N], [W, PARK], 10, 4], [[W, PARK], [E, PARK], 15, 11],
  ]) face(G, a, b, (L, at) => {
    const w = L / bays;
    for (let i = 0; i < bays; i++) {
      const x = w * (i + .5), y = grade(...at(x, .28)) - .12;
      G.set(shade('#314047', .75 + random() * .54), .21, .39, -.068);
      for (const d of [-1, 1]) {
        panel(G, x + d * w / 4, (y + 38.38) / 2, w / 2 - .088, 38.38 - y, .043);
        panel(G, x + d * w / 4, 40.54, w / 2 - .094, 4.1, .045);
      }
      if (i === door) {
        G.set('#ad9571', .31, .64);
        for (const d of [-1, 1]) G.box(x + d * .15, y + 1.39, .155, .043, .91, .116);
        G.set(FASCIA).box(x, y + 3, .1, w, .2, .26);
      }
      if (i % 2 === 0) G.set('#73655a', .66, .16).box(i * w, 38.82, .06, .29, 8.14, .25);
    }
  });
  G.set(FASCIA, .57, .19);
  box(G, W - .36, E, -106.02, N, 42.22, 43.61);
  box(G, E, 87.89, -106.02, PARK, 42.22, 43.61);
  G.set('#bfbab1', .81, .13);
  box(G, W - .42, E, -106.13, -105.88, 43.41, 43.7);
  box(G, E, 88, -106.13, -105.88, 43.41, 43.7);
  box(G, 87.82, 88, -105.88, PARK, 43.41, 43.7);
  // Keep the pier clear of the twin globes measured at v=-82.43.
  for (const [u, v, n, x, z] of [[87.61, -73.76, 5, 0, -7.62], [41, -105.67, 6, 7.52, 0]]) {
    for (let i = 0; i < n; i++) {
      const a = u + i * x, b = v + i * z, y = grade(a, b) - .2;
      G.set('#747575', .42, .48).cyl(a, (y + 42.25) / 2, b, .13, 42.25 - y, 8);
      G.set(STONE, .71).cyl(a, y + .5, b, .19, 1, 8);
      G.set('#d4c59b', .48, .1, -.54).box(a + (x ? 0 : -2.16), 42.19, b + (x ? 1.2 : 0), .33, .066, .33);
    }
  }
}

function tower(G, random, WORLD) {
  // Two floors return toward the park below the setbacks. The core between
  // them projects nearly seven meters beyond the two upper window walls.
  const concrete = () => G.set(STONE, .89, 0, 0, 15);
  box(concrete(), W, E, N, S, LOW, 88.78);
  box(G.set(CORE, .91, 0, 0, 16), LEFT, RIGHT, S, PARK, LOW, HIGH);
  for (const [a, b] of [[W, LEFT], [RIGHT, E]]) {
    box(concrete(), a, b, S, PARK, LOW, LEDGE);
    box(G.set(TOP), a, b, S, PARK, LEDGE, LEDGE + .12);
    box(G.set(STONE), a, b, PARK - .33, PARK + .22, LEDGE, LEDGE + .57);
  }
  // Three dark strips at each end face the park. On Gay, the two narrow
  // strips either side flank six regular bays at just over 3 m centers.
  function windows(a, b, bays, first, last, narrow = false) {
    face(G, a, b, L => {
      const low = first ? LEDGE : LOW, top = last < 12 ? LEDGE - .23 : 90.16;
      const width = narrow ? (L - 4.58) / 6 : L / bays;
      for (let k = 0; k < bays; k++) {
        const end = narrow && (k === 0 || k === bays - 1);
        const u = end ? (k ? L - 1.35 : 1.35) : narrow ? 2.29 + (k - .5) * width : (k + .5) * width;
        const w = end ? .98 : width - .91;
        G.set(STRIP, .59, .22).box(u, (low + top) / 2, .007, w, top - low, .077);
        for (let j = first; j < last; j++) {
          const y = 89 - (11 - j) * 3.96, sash = end ? .74 : 1.37;
          G.set('#c5c1ba', .46, .28);
          panel(G, u, y, sash, 1.87, .077);
          G.set(shade('#344454', .68 + random() * .79), .2, .43, random() < .15 ? -.12 : 0);
          panel(G, u, y, sash - .18, 1.68, .099);
        }
        if (k) {
          const x = narrow && k === bays - 1 ? L - 2.26 : u - width / 2;
          concrete().box(x, (low + top) / 2, .146, .82, top - low, .38);
        }
      }
      if (last < 12) return;
      const y = 90.14;
      for (let k = 0; k < bays; k++) {
        const w = L / bays;
        G.set('#8d8272', .79, .11, 0, 15).box(w * (k + .5), y + 1.32, .22, w - .047, 2.64, .48);
      }
      G.set(IRON).box(L / 2, y, .19, L, .14, .62);
    });
  }
  windows([E, S], [E, N], 8, 0, 12, true);
  windows([W, N], [W, S], 8, 0, 12, true);
  windows([E, N], [W, N], 15, 0, 12);
  for (const [a, b] of [[W, LEFT], [RIGHT, E]]) {
    windows([a, S], [b, S], 3, 2, 12);
    windows([a, PARK], [b, PARK], 3, 0, 2);
  }
  windows([W, S], [W, PARK], 2, 0, 2);
  windows([E, PARK], [E, S], 2, 0, 2);
  // Mechanical shaft and the receivers on its park face.
  G.set('#4a3831', .9, 0, 0, 16);
  box(G, ...sections.embassy.shaft, 92.55, 99.42);
  const [l, r, n, f] = sections.embassy.shaft;
  box(G.set(roofColor(WORLD, 896, 1850), .9), l + .04, r - .04, n + .04, f - .04, 99.42, 99.47);
  G.set(PANEL, .61, .23);
  // The pool elevation has a dark brick parapet with a thin cap.
  box(G.set('#483831', .9, 0, 0, 16), 67.36, 67.57, -84.23, PARK + .05, 99.41, 100.10);
  G.set('#444347').box(67.48, 100.13, -78.6, .26, .075, 11.28);
  G.set(PANEL, .61, .23).box(52.92, 99.77, -78.6, .23, .78, 11.28);
  for (const z of [-84.15, PARK - .04]) G.box(60.2, 99.77, z, 14.35, .78, .21);
  for (const [a, b] of [[46.85, 52.68], [67.7, 73.39]]) box(G, a, b, S, PARK, HIGH, 95.46);
  for (const x of [65.14, 66.29]) G.set('#c6c6be').box(x, 97.67, PARK + .31, .48, 2.28, .31);
  G.set('#2a2b2b').box(63.29, 95.13, PARK + .13, 1.02, .85, .18);
}

// Pool outline, the L-shaped lounge and the separate service court follow
// the October 2025 aerial. The lounge height is estimated above the old deck.
function rooftop(G, glass) {
  G.set('#a49786', .89, 0, 0, 15);
  for (const [x, z, a, b] of [
    [W, E, N, -101.71], [W, 49.63, -101.71, COURT_SOUTH], [COURT_EAST, E, -101.71, COURT_SOUTH],
    [W, E, COURT_SOUTH, S],
  ]) box(G, x, z, a, b, 88.78, HIGH);
  G.set('#53595c', .52, .21);
  box(G, 50, 71, -102.54, -102.25, HIGH, 94.08);
  for (const [u, v, w, h] of [[56.2, -98, 6.9, 93.42], [68.2, -100.4, 4.37, 93.75]]) {
    G.roofUnit(() => {
      G.set('#686969', .58, .23).box(u, (h + 88.76) / 2, v, w, h - 88.76, 3.26);
      for (const d of [-1, 1]) G.set('#282c2e').cyl(u + d * w / 4, h, v, w * .175, .08, 12);
    });
  }
  G.set('#425058', .22, .31, -.086);
  box(G, 38.9, DOORS, SCREEN, -85.9, HIGH, 96.6);
  box(G, 38.9, 52.75, -85.9, -80.35, HIGH, 96.6);
  G.set(TOP, .9, 0, 0, 15);
  for (const rect of sections.embassy.lounge)
    box(G, ...rect, 96.45, sections.embassy.cap);
  for (const [u, v] of [[43.83, -84.32], [57.32, -87.45]]) {
    G.set(PANEL).box(u, 97.14, v, 2.86, .56, 2.14);
    G.set('#504843').box(u, 97.43, v, 2.44, .064, 1.78);
  }
  radius(G);
  radiusRails(G, glass);
}

// The transparent mesh has its own transform stack. Run the same face
// on each mesh so the glass meets the posts on all four edges.
export function radiusRails(G, glass) {
  const bar = [[DOORS, SCREEN], [72.58, SCREEN]];
  face(G, ...bar, L => {
    G.set('#594335').box(L / 2, HIGH + .48, 0, L, .96, .16);
    for (const y of [1, 3.31]) G.set('#a9aaad').box(L / 2, HIGH + y, 0, L, .09, .11);
    for (let i = 0; i <= 2; i++) G.box(i * L / 2, HIGH + 2.13, 0, .083, 2.35, .1);
  });
  face(glass, ...bar, L => panel(glass, L / 2, HIGH + 2.16, L, 2.27, 0));
  for (const [a, b] of [[[E, S], [E, N]], [[RIGHT, S], [E, S]], [[W, S], [LEFT, S]]]) {
    face(G, a, b, L => {
      G.set('#919899', .37, .47).box(L / 2, HIGH + 1.09, .034, L, .068, .086);
      const n = Math.ceil(L / 1.86);
      for (let i = 0; i <= n; i++) G.box(i * L / n, HIGH + .53, .034, .052, 1.1, .065);
      G.box(L / 2, HIGH + .072, .034, L, .144, .13);
      for (let i = 0; i <= n; i++) G.box(i * L / n, HIGH + .21, .034, .13, .39, .14);
    });
    face(glass, a, b, L => panel(glass, L / 2, HIGH + .58, L, .98, .034));
  }
}

// The surface grid records the roof over the cabana. Give walkers the
// deck below it too, without bridging the opening to the service court.
export function embassyWalk() {
  const c = Math.cos(A), s = Math.sin(A);
  const plan = (u, v) => [X + u * c + v * s, Z - u * s + v * c];
  function deck(u0, u1, v0, v1) {
    const mid = (u0 + u1) / 2;
    const [x, z] = plan(mid, v0), [a, b] = plan(mid, v1);
    return [x, HIGH, z, a, HIGH, b, u1 - u0];
  }
  const wall = (u, v, a, b, h) => [...plan(u, v), ...plan(a, b), HIGH, h];
  return [
    [deck(COURT_EAST, E, N, S), deck(DOORS, COURT_EAST, COURT_SOUTH, S)],
    [
      wall(E, N, E, S, 1.12), wall(RIGHT, S, E, S, 1.12),
      wall(DOORS, SCREEN, 72.58, SCREEN, 3.35),
      wall(72.69, -101.71, 81.44, -101.71, 2.95),
      ...curtainPosts.map(u => wall(u - .18, -98.05, u + .18, -98.05, 2.85)),
      // South screen, ends of the shower recess and its north return.
      wall(70.43, -80.89, 79.1, -80.89, 2.86),
      wall(70.56, -81.13, 70.56, -83.45, 2.98),
      wall(70.56, -85.04, 70.56, -87.09, 2.98),
      wall(DOORS, -87.09, 70.56, -87.09, 2.98),
    ],
  ];
}

function blade(G) {
  // The green E clears the Holston in the long view from Gay. The trees
  // hide the lower letters, so the spelling uses the hotel's listed name.
  const u = 82.98, v = -79.69;
  G.set('#303a40', .57, .24).box(u, 51.02, v, 1.06, 8.16, .34)
    .box(u, 55.87, v, 1.37, 1.34, .4);
  for (const h of [47.48, 51.09, 54.59]) G.box(82.48, h, v - .24, 1.12, .112, .45);
  return mesh => {
    const lettering = paintSign(204, 1392, '#303a40', p => {
      p.font = 'bold 80px Georgia, serif'; p.fillStyle = '#f4f2e7';
      [...'EMBASSY SUITES'].forEach((c, i) => p.fillText(c, 102, 70 + i * 96));
    }, 1.04);
    const initial = paintSign(256, 256, '#126559', p => {
      p.strokeStyle = '#bcbfb5'; p.lineWidth = 6; p.strokeRect(8, 8, 240, 240);
      p.fillStyle = '#f3f2e9'; p.font = 'bold 237px Georgia, serif';
      p.fillText('E', 128, 139);
    }, 1.32);
    for (const s of [-1, 1]) {
      function sign(name, material, w, h, y, d) {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
        m.position.set(u, y, v + s * d);
        m.rotation.y = s < 0 ? Math.PI : 0;
        m.name = name + (s > 0 ? '_south' : '_north'); mesh.add(m);
      }
      sign('embassy_suites', lettering, 1.05, 8.14, 51.02, .186);
      sign('embassy_initial', initial, 1.35, 1.32, 55.87, .216);
    }
  };
}

export function embassy(WORLD, add) {
  const G = new Geo(), random = rng(507);
  const c = Math.cos(A), s = Math.sin(A);
  const grade = (u, v) => WORLD.groundAt(X + c * u + s * v, Z - s * u + c * v);
  lobby(G, grade, random);
  tower(G, random, WORLD);
  const panes = new Geo().set('#afcbd0');
  rooftop(G, panes);
  const paint = blade(G);
  const mesh = add(G, X, 0, Z, A);
  mesh.name = 'embassy_suites';
  mesh.material = lit();
  mesh.userData.solidWalls = [
    [W, PARK, E, PARK, 33.32, LEDGE], [E, N, W, N, 33.32, HIGH],
    [W, N, W, PARK, 33.32, LEDGE], [E, PARK, E, N, 33.32, LEDGE],
    [W, N, W, S, LEDGE, HIGH], [E, S, E, N, LEDGE, HIGH],
    [W, S, LEFT, S, LEDGE + .14, HIGH], [RIGHT, S, E, S, LEDGE + .14, HIGH],
    [LEFT, PARK, RIGHT, PARK, LEDGE, HIGH],
  ];
  // Keep the rails, posts and shoes in the opaque exported mesh. The
  // live viewer can also show the faint reflection on the clear panels.
  const glass = new T.Mesh(panes.done(), new T.MeshStandardMaterial({
    color: '#afcbd0', transparent: true, opacity: .15, roughness: .23,
    metalness: .32, depthWrite: false, side: T.DoubleSide,
  }));
  glass.name = 'radius_windbreak';
  mesh.add(glass);
  paint(mesh);
}
