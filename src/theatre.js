// Gay Street runs along local z. The blade is on the last pier of the Burwell,
// south of the marquee. All the lettering is drawn here, in both directions.
import * as T from 'three';
import { Geo } from './common.js';
import { paintSign } from './signs.js';

const green = '#102e27', wine = '#68292b', trim = '#A47749', ivory = '#e4dac2';
function painted(w, h, draw) {
  const material = paintSign(w, h, green, draw, `
      float lamp = smoothstep(.22,.88,diffuseColor.g);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.78,.48) * (lamp*(.08+3.8*uNight) + .32*uNight);`, 2.4);
  material.userData.bakeNight = true; // the bulbs far outshine the letters
  return material;
}

function bulbs(p, path, spacing, size) {
  p.save(); p.lineCap = 'round'; p.lineWidth = size; p.strokeStyle = '#fff1c1';
  p.setLineDash([.1, spacing]); p.stroke(path); p.restore();
}

// Heavy flared strokes with two rows of bulb sockets inside the channel letters.
function blade(p) {
  const strokes = {
    T: 'M-51 -45 H51 M0 -45 V54',
    E: 'M48 -45 H-41 V45 H48 M-41 0 H34',
    N: 'M-42 55 V-49 L42 49 V-55',
    S: 'M43 -34 C23 -56 -42 -53 -42 -24 C-42 9 43 -13 43 24 C43 55 -24 54 -47 32'
  };
  for (let i = 0; i < 9; i++) {
    const path = new Path2D(strokes['TENNESSEE'[i]]);
    p.save(); p.translate(128, 126 + i * 224.5); p.scale(1.09, 1.38);
    p.strokeStyle = '#13221c'; p.lineWidth = 28; p.lineJoin = 'bevel';
    p.translate(3, 4); p.stroke(path); p.translate(-3, -4);
    p.strokeStyle = ivory; p.lineWidth = 24; p.stroke(path);
    p.strokeStyle = '#b09a75'; p.lineWidth = 13; p.setLineDash([1.8, 7]); p.stroke(path);
    bulbs(p, path, 8.7, 4.5);
    p.restore();
  }
  const rim = new Path2D();
  rim.rect(9, 7, 238, 2034);
  p.lineWidth = 16; p.strokeStyle = trim; p.stroke(rim);
  bulbs(p, rim, 11, 4.2);
}

function lettering(p, text, x, y, width, height) {
  p.save(); p.translate(x, y); p.font = 'bold 100px Georgia, serif';
  p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillStyle = ivory;
  p.scale(width / p.measureText(text).width, height / 70); p.fillText(text, 0, 4);
  p.restore();
}

function board(p, front) {
  const frame = new Path2D();
  frame.rect(14, 13, 996, 230);
  p.strokeStyle = wine; p.lineWidth = 25; p.stroke(frame);
  bulbs(p, frame, 16, 6);
  if (front) {
    lettering(p, 'KNOXVILLE’S GRAND ENTERTAINMENT PALACE', 512, 90, 936, 43);
    lettering(p, 'THE STATE THEATRE OF TENNESSEE', 512, 168, 690, 33);
    p.fillStyle = trim;
    for (const x of [55, 869]) p.fillRect(x, 161, 100, 6);
  } else {
    lettering(p, 'THE STATE THEATRE', 512, 88, 807, 55);
    lettering(p, 'OF TENNESSEE', 512, 170, 660, 55);
  }
}

function bladeCase(G, sheet) {
  const x = -.77, z = 5.54, y = 51, face = painted(256, 2048, blade);
  G.push(x, y, z);
  const crown = [[-1.26, 7.1], [-1.3, 4.38], [-1.08, 4.09], [-1.08, -4.2], [-1.3, -4.5],
    [-1.3, -7.32], [-.84, -7.34], [-.44, -7.54], [0, -7.85], [.44, -7.54], [.84, -7.34],
    [1.3, -7.32], [1.3, -4.5], [1.08, -4.2], [1.08, 4.09], [1.3, 4.38], [1.26, 7.1],
    [.96, 7.31], [.83, 7.58], [.39, 7.77], [0, 8.04], [-.39, 7.77], [-.83, 7.58], [-.96, 7.31]];
  G.set(wine, .51, .2).plate(crown, 1.14, .04);
  for (const h of [-6, -1, 5.5]) {
    G.set('#393634', .64, .41).box(1.56, h, 0, .98, .17, .4)
      .bar([1.28, h, 0], [1.98, h + .85, 0], .06);
  }
  for (const s of [-1, 1]) {
    sheet(face, 'tennessee_blade', 2.04, 14.22, x, y, z + s * .61, s < 0 ? Math.PI : 0);
    G.set(trim, .44, .4);
    for (let i = 0; i < crown.length; i++)
      G.bar([...crown[i], s * .57], [...crown[(i + 1) % crown.length], s * .57], .082);
    for (const j of [-1, 1]) {
      for (const h of [4.48, -4.64])
        G.tor(j * 1.14, h, s * .604, .103, .041, 5, 12, 0);
      for (const h of [7.26, 7.52])
        G.bar([0, h + .27, s * .603], [j * .76, h, s * .603], .052);
    }
  }
  G.pop();
}

// The returns of the canopy are angled toward traffic. The changing programme is
// omitted. Both boards carry wording from the permanent sign over the entrance.
function marquee(G, sheet) {
  const center = painted(1024, 256, p => board(p, true));
  const side = painted(1024, 256, p => board(p, false));
  const name = painted(512, 128, p => lettering(p, 'TENNESSEE', 256, 64, 478, 91));
  const corners = [[1.18, -5.16], [-1.82, -2.88], [-1.82, 3.04], [1.18, 5.14]];
  G.set('#807363', .76).plate(corners, .42, .035, 0, 39.39, 0, Math.PI / 2);
  for (let i = 1; i < corners.length; i++) {
    const [ax, az] = corners[i - 1], [bx, bz] = corners[i], x = (ax + bx) / 2, z = (az + bz) / 2,
      w = Math.hypot(bx - ax, bz - az), a = Math.atan2(az - bz, bx - ax), front = i === 2;
    const panel = (m, label, width, height, y) => sheet(m, label, width, height, x + Math.sin(a) * .157, y, z + Math.cos(a) * .157, a);
    panel(front ? center : side, 'tennessee_marquee', w - .15, 1.04, 39.99);
    G.push(x, 0, z, 0, a).set(wine, .57, .24).box(0, 39.94, 0, w, 1.37, .25)
      .set(trim, .56, .35).box(0, 39.28, 0, w + .08, .13, .37).box(0, 40.61, 0, w, .08, .32);
    const r = w * .445, top = front ? 41.65 : 41.93;
    G.set(green, .5).plate([[-r, 40.6], [-r, 40.81], [-.59 * r, 41.27], [-.25 * r, 41.41],
      [0, top], [.25 * r, 41.41], [.59 * r, 41.27], [r, 40.81], [r, 40.6]], .23, .03);
    for (const s of [-1, 1]) {
      G.set(wine, .46, .26).tor(s * (front ? 1.87 : .91), 40.96, .128, .26, .083, 6, 18, 0)
        .bar([s * r, 40.76, .12], [s * .59 * r, 41.29, .12], .069)
        .bar([s * .59 * r, 41.29, .12], [0, top, .12], .072);
    }
    if (front) panel(name, 'tennessee_crest', 2.84, .57, 41);
    else G.set(trim, .47, .32).tor(0, 41.13, .144, .385, .06, 6, 20, 0);
    G.set('#ffe19e', .69, 0, .75);
    // Small lamps on the curls and the crest of each reader board.
    for (const s of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        const t = Math.PI * j / 6;
        G.sph(s * (front ? 1.87 : .91) + .26 * Math.cos(t), 40.96 + .26 * Math.sin(t), .207, .027, 5, 3);
      }
      for (let j = 1; j <= 8; j++) {
        const t = j / 8;
        G.sph(s * r * (.59 + .41 * t), 41.29 - .53 * t, .19, .027, 5, 3);
      }
    }
    G.set('#fff1bf', .7, 0, .95);
    const n = Math.round(w / .125);
    for (let j = 0; j < n; j++) G.cyl(w * ((j + .5) / n - .5), 39.17, .07, .041, .09, 6);
    G.pop();
  }
  for (let i = 0; i < 6; i++)
    G.set('#ecd39f', .74, 0, .73).box(.91 - i * .46, 39.15, .05, .31, .06, 8.92 - i * .65);
}

function entrance(G) {
  const brass = ['#ac7f43', .39, .46, .19], dark = ['#1d2526', .15, .44, .17];
  G.set('#72523b', .7, 0, .2).box(2.65, 39.33, .16, 3.4, .37, 9.22);
  for (const s of [-1, 1]) G.box(2.68, 37.36, .16 + s * 4.61, 3.3, 4.08, .18);
  G.set('#826c57').box(2.4, 35.28, .16, 4.14, .56, 9.28);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 23; j++) {
    const x = .39 + .4 * i, z = .16 + .4 * (j - 11.5);
    G.set((i + j) % 2 ? '#924c31' : '#c29c77', .42, 0, .21)
      .quad([x, 35.59, z], [x, 35.59, z + .4], [x + .4, 35.59, z + .4], [x + .4, 35.59, z]);
  }
  G.set(...dark).box(4.23, 37.3, .16, .12, 4, 9.24);
  for (let i = -5; i <= 5; i++)
    G.set(...brass).box(4.14, 37.31, .16 + .89 * i, .13, 3.91, .095);
  for (const y of [35.61, 36.56, 38.16, 39.08]) G.box(4.13, y, .16, .17, .12, 9);
  // Freestanding box office with black stone base and glazed return windows.
  G.push(1.34, 0, .16).set('#242522', .34, .12, 0, 5).box(0, 35.87, 0, 1.5, 1.12, 1.58)
    .set(...dark).box(0, 37.1, 0, 1.42, 1.37, 1.49)
    .set(wine, .64).box(0, 37.76, 0, 1.47, .36, 1.55)
    .set(...brass).box(0, 36.44, 0, 1.62, .09, 1.68).box(0, 38, 0, 1.63, .19, 1.71);
  for (let i = 0; i < 12; i++) {
    const u = i * .13 - .715;
    G.set('#e1b453', .39, .31, .15).sph(-.82, 38, u, .035, 6, 4);
    for (const s of [-1, 1]) G.sph(u, 38, .858 * s, .035, 6, 4);
  }
  for (const s of [-1, 1]) {
    G.set(wine, .53, 0, .15).plate([[-.72, 37.68], [.72, 37.68], [.72, 37.24], [.58, 37.27],
      [.48, 37.48], [.23, 37.54], [0, 37.47], [-.23, 37.54], [-.48, 37.48], [-.58, 37.27],
      [-.72, 37.24]], .058, .01, 0, 0, .756 * s);
    for (const x of [-.55, .55]) G.set(...brass).tor(x, 37.63, .8 * s, .077, .016, 4, 12, 0);
  }
  for (const x of [-.72, .72]) for (const z of [-.76, .76])
    G.cyl(x, 37.34, z, .068, 1.84, 8).sph(x, 38.26, z, .08, 8, 5);
  G.pop();
}

export function theatre(parent, mat) {
  const group = new T.Group(), G = new Geo();
  group.name = 'tennessee_theatre'; group.position.set(271.2, 0, -152.4);
  group.rotation.y = Math.atan2(.4075, .9132);
  const sheet = (paint, label, w, h, x, y, z, a) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), paint);
    m.name = label; m.position.set(x, y, z); m.rotation.y = a;
    group.add(m);
  };
  bladeCase(G, sheet); marquee(G, sheet); entrance(G);
  const m = new T.Mesh(G.done(), mat);
  m.name = 'tennessee_theatre'; m.castShadow = m.receiveShadow = true;
  group.add(m); parent.add(group);
  return group;
}
