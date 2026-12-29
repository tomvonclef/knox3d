// The cast-iron storefronts on the east side of S Central. Keep the mapped
// blocks (including the wings behind the balcony) and their roofs in city.js.
// Here x runs south and z points out into the street.
import * as T from 'three';
import { Geo, propMat, rng } from './common.js';
import { shade } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { teeth } from './church.js';
import { paintSign } from './signs.js';

const angle = .67 - Math.PI / 2 - Math.atan(.421), c = Math.cos(angle), s = Math.sin(angle);
const world = (u, v) => [207.4 + u * c + v * s, -855.6 - u * s + v * c];
const first = 14.76, joint = 28.29, end = 43.19, corner = 50.26, last = 57.67;
const front = -7.38, pillars = [28.94, 33.81, 36.79, 41.49];
const curb = x => -5.74 - .021 * (x - joint);
const steel = '#202023', frame = '#302623', stone = '#cdbda7', sage = '#65746b';
const metal = (g, col = steel) => g.set(col, .52, .36);
const red = (g, col) => g.set(col, .92, 0, 0, 16);
const pale = g => g.set(stone, .86, 0, 0, 15);

// The street's architectural bays continue past the lot lines. Each
// panel reaches back under the coping but the glass stays ahead of the
// underlying shell, even at the north end where the sidewalk is widest.
function panel(g, r, a, b, top, color, draw) {
  const wall = rect(a, 21.29, b, top);
  const light = (x, y, w, h, nx, ny, paint = frame) => {
    wall.holes.push(hole(x, y, w, h));
    glazed(g, r, x, y + h / 2, w, h, nx, ny, { frame: paint, z: -.114, blind: .048, on: .19 });
  };
  draw(light);
  red(g, color); solid(g, wall, -.207, .207);
  metal(g, '#76695d').box((a + b) / 2, top + .043, -.482, b - a, .084, 1.096);
  for (const x of [a + .066, b - .066]) red(g, color).box(x, (top + 21.39) / 2, -.531, .126, top - 21.39, .942);
}

function display(g, light, x, w, floor, top, color, door = false) {
  const low = floor + (door ? .036 : .564), span = top - floor;
  const count = Math.max(1, Math.round(w / 1.41));
  light(x, low, w, top - low - .086, count, 1, frame);
  metal(g, color);
  if (!door) {
    g.box(x, floor + .272, .005, w, .58, .16);
    g.box(x, floor + .534, .082, w + .085, .134, .19);
    for (const k of [-1, 1]) g.box(x + k * w / 4, floor + .254, .097, w * .46, .298, .064);
  } else {
    g.box(x, floor + .23, -.048, w, .394, .121);
    metal(g, '#ab8961').box(x + w * .24, floor + 1.12, .076, .058, .524, .146);
  }
  metal(g, frame).box(x, top - 1.083, -.07, w, .128, .14);
  for (const k of [-1, 1]) metal(g, color).box(x + k * (w + .166) / 2, floor + span / 2, .035, .204, span, .283);
}

function hanna(g, r) {
  const w = joint - first, x = (joint + first) / 2, gold = '#bb7124';
  panel(g, r, first, joint, 31.806, '#904b35', light => {
    for (const [u, width] of [[17.42, 1.98], [21.13, 1.073], [24.81, 2.02]]) {
      light(u, 27.96, width, 2.184, width > 1.9 ? 2 : 1, 2);
      pale(g).box(u, 27.888, .028, width + .174, .137, .251).box(u, 30.29, .024, width + .224, .277, .244);
      metal(g);
      for (const y of [28.009, 28.805]) g.box(u, y, .148, width + .14, .046, .042);
      teeth(g, u - width / 2, u + width / 2, 28.415, .141, .115, .022, .788, .026);
    }
    display(g, light, 17.68, 4.774, 22.568, 26.893, gold);
    display(g, light, 21.278, 1.51, 22.485, 26.893, gold, true);
    display(g, light, 24.177, 3.341, 22.389, 26.893, gold);
    display(g, light, 26.914, 1.196, 22.332, 26.893, gold, true);
  });
  metal(g, gold).box(x, 26.812, .108, w, .15, .293);
  metal(g).box(x, 26.951, .097, w, .149, .356).box(x, 27.174, .047, w, .12, .22);
  metal(g, '#365146').box(x, 30.945, .093, w, .441, .381).box(x, 31.412, .274, w + .092, .118, .653);
  metal(g, '#7b7461'); teeth(g, first, joint, 31.268, .244, .555, .105, .225, .585);
  g.box(x, 31.513, .254, w + .093, .078, .699);
}

function saloon(g, r) {
  panel(g, r, joint, end, 31.866, '#673328', light => {
    for (const x of [29.66, 33.164, 36.764, 40.247]) light(x, 26.98, 1.794, 2.476, 2, 1);
    const paint = '#8a322c';
    display(g, light, 29.12, 1.126, 22.311, 26.609, paint, true);
    display(g, light, 31.24, 2.356, 22.264, 26.609, paint);
    display(g, light, 33.53, 1.314, 22.23, 26.609, paint, true);
    display(g, light, 36.368, 3.381, 22.214, 26.609, paint);
    display(g, light, 39.235, 1.422, 22.15, 26.609, paint, true);
    display(g, light, 41.623, 2.339, 22.131, 26.609, paint);
  });
  // Weathered boards above the fabric hood, with narrow upright battens.
  const w = (end - joint) / 11;
  for (let j = 0; j < 11; j++) {
    const x = joint + j * w;
    g.set(shade('#534c45', .78 + .47 * r()), .94, 0, 0, 3).box(x + w / 2, 30.828, .034, w - .018, 1.312, .124);
    metal(g, '#897764').box(x, 30.843, .111, .057, 1.372, .057);
  }
}

function stores(g, r) {
  panel(g, r, end, corner, 31.954, '#934d38', light => {
    for (const x of [43.936, 45.765, 47.594, 49.423]) {
      light(x, 27.138, .883, 2.419, 1, 2, sage);
      metal(g, sage).box(x, 29.622, .031, 1.056, .111, .208);
    }
    display(g, light, 44.54, 1.908, 22.101, 26.114, sage);
    display(g, light, 46.681, 1.402, 22.08, 26.114, sage, true);
    display(g, light, 48.856, 1.997, 22.051, 26.114, sage);
  });
  const x = (end + corner) / 2, w = corner - end;
  pale(g).box(x, 26.253, .068, w, .192, .204);
  metal(g, sage).box(x, 26.394, .131, w + .052, .151, .335);
  red(g, '#773826');
  teeth(g, end, corner, 31.015, .021, .19, .113, .223, .164);
  g.box(x, 31.166, .037, w, .103, .217);
}

// The tall brick side is visible above the next roof. The coping and
// two projecting stacks use the measured offsets from the near corner.
function highSide(W, g) {
  const ring = W.city.parts[378][0][0];
  const [a, b, x, z] = [ring[0], ring[1], ring[6], ring[7]].map(n => n / 10);
  const u = (x - 207.4) * c - (z + 855.6) * s, v = (x - 207.4) * s + (z + 855.6) * c;
  const len = Math.hypot(x - a, z - b);
  g.push(u, 0, v, 0, Math.atan2(b - z, x - a) - angle);
  red(g, '#522d24').box(-len / 2, 34.02, .039, len, 4.374, .15);
  metal(g, '#6f6057').box(-len / 2, 36.213, -.073, len, .111, .433);
  for (const [x, y] of [[-6.77, 36.45], [-1.623, 36.8]]) {
    red(g, '#4e3029').box(x, (y + 35.18) / 2, -.465, .738, y - 35.18, .991);
    g.box(x, y - .04, -.465, .826, .096, 1.052);
  }
  metal(g, '#291e1c');
  teeth(g, -13.88, -1.03, 34.583, .11, .455, .109, .212, .054);
  g.pop();
}

function highFront(g, r) {
  const mid = (corner + last) / 2, w = last - corner;
  const blue = '#93a9ae', dark = '#452a25';
  panel(g, r, corner, last, 36.253, '#60372d', light => {
    for (const u of [mid - 1.876, mid, mid + 1.876]) {
      for (const y of [26.871, 30.862]) {
        light(u, y, 1.054, 2.951, 1, 2);
        pale(g).box(u, y - .087, .071, 1.251, .174, .231);
      }
    }
    display(g, light, mid - 2.121, 2.231, 21.95, 25.92, blue);
    display(g, light, mid, 1.194, 21.95, 25.92, blue, true);
    display(g, light, mid + 2.121, 2.231, 21.95, 25.92, blue);
  });
  for (const k of [-1, 1]) {
    const x = mid + k * (w / 2 - .303);
    red(g, dark).box(x, 30.932, .075, .517, 9.319, .274);
    g.box(x, 36.335, -.484, .595, .801, 1.311);
    pale(g).box(x, 35.35, .104, .643, .179, .392);
  }
  metal(g, blue).box(mid, 26.043, .1, w, .197, .332);
  for (const [y, h] of [[26.303, .314], [29.287, .165], [29.988, .321], [33.993, .365]]) {
    pale(g).box(mid, y, .102, w, h, .266);
  }
  red(g, '#522720');
  teeth(g, corner + .65, last - .65, 35.096, .117, .286, .157, .83, .266);
  for (const y of [34.684, 34.963, 35.265, 35.557]) g.box(mid, y, .135, w - .9, .081, .357);
  metal(g, '#534740');
  for (const [y, d] of [[35.835, .48], [36.007, .632], [36.193, .831]]) g.box(mid, y, .147, w + .096, .127, d);
}

// This balcony is a little wider than the red storefront beneath it.
// The canopy slopes toward the curb, with a row of scallops along the hem.
function balcony(g) {
  const a = 28.035, b = 43.421, y = 26.886;
  const depth = x => curb(x) - front;
  const edge = (x, h, d = 0) => [x, h, depth(x) + d];
  metal(g);
  g.quad([a, y, .048], edge(a, y), edge(b, y), [b, y, .048]);
  g.quad([a, y - .246, .048], [b, y - .246, .048], edge(b, y - .246), edge(a, y - .246));
  g.quad(edge(a, y - .246), edge(b, y - .246), edge(b, y), edge(a, y));
  for (const x of [a, b]) {
    g.quad([x, y, .048], [x, y - .246, .048], edge(x, y - .246), edge(x, y));
    for (const h of [26.966, 27.931]) g.bar([x, h, .032], edge(x, h), .03, 6);
    for (let j = 1; j <= 10; j++) g.box(x, 27.45, j * depth(x) / 11, .021, .983, .021);
  }
  for (const x of pillars) {
    const z = depth(x), foot = 22.27 - .018 * (x - joint);
    g.box(x, foot + .326, z, .428, .926, .423);
    g.box(x, foot + .801, z, .482, .082, .474);
    g.cyl(x, (y + foot) / 2, z, .122, y - foot - .28, 9);
    g.cyl(x, 26.429, z, .145, .476, 9, 1.67);
    for (const k of [-1, 1]) {
      const x2 = x + 1.728 * k;
      if (x2 < a || x2 > b) continue;
      g.bar(edge(x, 24.8), edge(x2, 26.69), .097, 4);
      g.bar(edge(x, 25.42), edge(x2, 26.69), .054, 4);
    }
    g.bar(edge(x, 25.103), [x, 26.684, .056], .091, 4);
  }
  for (const h of [26.967, 27.09, 27.79, 27.936]) g.bar(edge(a, h), edge(b, h), .029, 6);
  for (let i = 0; i <= 96; i++) {
    const x = a + (b - a) * i / 96;
    if (i % 12 === 0) g.box(x, 28.246, depth(x), .064, 3.09, .074);
    else g.box(x, 27.444, depth(x), .022, .968, .022);
    if (i % 4 === 2) {
      for (const k of [-1, 1]) {
        g.bar(edge(x, 27.786), edge(x + k * .209, 27.432), .019, 4, 1, true);
        g.bar(edge(x + k * .209, 27.432), edge(x, 27.091), .019, 4, 1, true);
      }
    }
  }
  g.set('#27272a', .88, 0, 0, 14);
  const awning = x => edge(x, 29.76, .24);
  g.quad([a, 30.22, .132], awning(a), awning(b), [b, 30.22, .132]);
  g.quad(awning(a), edge(a, 29.59, .24), edge(b, 29.59, .24), awning(b));
  for (const x of [a, b]) g.tri([x, 30.22, .132], awning(x), [x, 29.76, .132]);
  const q = (b - a) / 89;
  for (let i = 0; i < 89; i++) {
    const x = a + i * q;
    g.tri(edge(x, 29.59, .24), edge(x + q / 2, 29.525, .24), edge(x + q, 29.59, .24));
  }
}

// The overhead arms point out along the curb. The pole beside the first
// shop and the middle one stand just clear of the balcony footings.
function lamps(W, g) {
  for (const x of [22.71, 38.23, 47.41]) {
    const z = curb(x) + .343, y = W.walkAt(...world(x, z));
    g.push(x, y, z - front);
    metal(g).lathe([[.153, -.107], [.153, .083], [.111, .116], [.103, .596], [.074, .674],
      [.062, .748], [.041, 3.934]], 10);
    // IMG_8406 shows a pink spiral on the three crooks past the corner.
    const spiral = t => [.075 * Math.cos(t), .67 + .052 * t, .075 * Math.sin(t)];
    g.set('#ff8caa', .59, 0, -.34);
    for (let j = 0; j < 80; j++) g.bar(spiral(j * Math.PI / 4), spiral((j + 1) * Math.PI / 4), .012, 4, 1, true);
    metal(g);
    const pt = t => [-.478 * (1 - Math.cos(t)), 3.934 + .571 * Math.sin(t), 0];
    for (let j = 0; j < 12; j++) g.bar(pt(Math.PI * j / 12), pt(Math.PI * (j + 1) / 12), .039, 6, 1, true);
    g.cyl(-.956, 3.79, 0, .093, .278, 10, .526);
    g.cyl(-.956, 3.598, 0, .279, .159, 12, .289);
    g.set('#d6c198', .29, .08, -.25).sph(-.956, 3.45, 0, .158, 10, 6, 1.15);
    g.pop();
  }
}

// Signs in both the 2010 and 2015 photographs. Lettering only, painted
// afresh on flat faces at each side of the projecting brackets.
const blades = [
  ['hannas_cafe', "HANNA'S CAFE", 25.63, 26.327, 1.603, .835, '#bc883c'],
  ['southbound', 'SOUTHBOUND', 33.89, 25.109, 1.375, .55, '#372d25'],
];
function hardware(g) {
  for (const [, , x, y, z, rad, col] of blades) {
    metal(g).box(x, y + rad + .081, (z + rad) / 2, .052, .083, z + rad);
    g.bar([x, y + rad + .373, .013], [x, y + rad + .068, z], .041, 6);
    g.cyl(x, y, z, rad, .114, 28, 1, 0, 0, Math.PI / 2);
    metal(g, col).cyl(x, y, z, rad - .071, .143, 28, 1, 0, 0, Math.PI / 2);
    metal(g).box(x, y - rad * .27, z, .174, rad * .548, rad * 2.19);
  }
}

function lettering(mesh) {
  for (const [name, text, x, y, z, rad] of blades) {
    const monogram = name === 'hannas_cafe' && paintSign(128, 160, '#bc883c', p => {
      p.fillStyle = '#282123'; p.font = 'bold 151px serif';
      p.fillText('H', 64, 84, 115);
    }, 0);
    const mat = paintSign(520, 120, '#252123', p => {
      p.strokeStyle = p.fillStyle = '#ded0b6';
      p.lineWidth = 5; p.strokeRect(3, 3, 514, 114);
      p.font = 'bold 79px serif'; p.fillText(text, 260, 63, 477);
    }, .04);
    for (const k of [-1, 1]) {
      const face = new T.Mesh(new T.PlaneGeometry(rad * 2.19, rad * .517), mat);
      face.name = name + (k < 0 ? '_north' : '_south');
      face.position.set(x + k * .091, y - rad * .27, z + front);
      face.rotation.y = k * Math.PI / 2; face.receiveShadow = true;
      mesh.add(face);
      if (monogram) {
        const letter = new T.Mesh(new T.PlaneGeometry(.445, .558), monogram);
        letter.name = face.name + '_initial';
        letter.position.set(x + k * .077, y + .291, z + front);
        letter.rotation.y = face.rotation.y; letter.receiveShadow = true;
        mesh.add(letter);
      }
    }
  }
}

export function southCentral(W, add) {
  const g = new Geo(), r = rng(102106);
  highSide(W, g);
  g.push(0, 0, front);
  hanna(g, r); saloon(g, r); stores(g, r); highFront(g, r);
  balcony(g); lamps(W, g); hardware(g);
  g.pop();
  const mesh = add(g, 207.4, 0, -855.6, angle);
  mesh.name = 'south_central_storefronts';
  // Warm spill on the shop windows fades below the upper sashes.
  mesh.material = propMat({ side: T.DoubleSide, fade: true, emis: `
    if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);
    if(uNight>0. && vOb.y<30.) {
      float d=min(abs(vOb.x-21.754),min(abs(vOb.x-37.274),abs(vOb.x-46.454)));
      float glass=1.-smoothstep(25.6,29.9,vOb.y);
      float pool=.23+.89*exp(-.097*d*d);
      vec2 bar=vOb.xy-vec2(28.8,24.9);
      totalEmissiveRadiance+=uNight*uNight*(diffuseColor.rgb+.029)*glass*
        (vec3(1.,.71,.43)*pool+vec3(2.3,.11,.06)*exp(-.36*dot(bar,bar)));
    }
  ` });
  lettering(mesh);
}

export function southCentralWalk() {
  return [[], pillars.map(x => [...world(x - .207, curb(x)), ...world(x + .207, curb(x)), 21.84, 4.91])];
}
