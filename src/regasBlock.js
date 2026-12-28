// The old restaurant at Magnolia and Gay and the service roofs behind
// Regas Square. Metres in the overhead frame described in regasSite.js.
import { Geo } from './common.js';
import { face, lit, roofTop } from './crossover.js';
import { blockAngle, blockPoint } from './regasSite.js';

const BRICK = '#874035', STONE = '#baa994', TRIM = '#6b6a5e', RED = '#69202a';

// Keep the GIS footprints and heights for navigation. Replace the stacked
// parts and the low shop together so they meet at a single party wall.
export function regasPart([[ring], , top, , seed]) {
  const x = ring[0];
  if (seed === 560 && (x === -1645 || x === -1639)) return 'historic';
  if (seed === 662 && (x === -1460 && top === 399 || x === -1220 && top === 349)) return 'historic';
  if (seed === 8 && x === -322 || seed === 133 && x === 130) return 'roof';
}

function plant(g, x, z, base, width, depth, h, fans) {
  g.roofUnit(() => {
    g.set('#8f9290', .65, .25).box(x, base + h/2, z, width, h, depth);
    g.set('#c0c1bc', .52, .4).box(x, base + h, z, width + .09, .086, depth + .09);
    const r = .34 * Math.min(width/fans, depth);
    for (let i = 0; i < fans; i++) {
      const u = x + ((i + .5)/fans - .5)*width;
      g.set('#37393b', .7, .2).cyl(u, base + h + .07, z, r, .065, 12);
      g.set('#888981', .5, .4).cyl(u, base + h + .12, z, r*.25, .04, 8);
    }
    g.set('#575d61', .7, .3);
    for (let i = 0; i < 4; i++) g.box(x, base + (.29 + i*.14)*h, z + depth/2, .76*width, h*.075, .045);
  });
}

// Broad white membrane, dark strip against Magnolia and three different
// heights of parapet. The mapped tops include the 1.1 m parapets.
function serviceRoofs(g) {
  const y = 33.7;
  g.set('#776f63', .9, 0, 0, 5).box(-25.6, y + .03, 54.6, 66.4, .06, 14.2);
  g.set('#504e4b', .95, 0, 0, 5).box(-10.1, y + .04, 65.9, 35.6, .08, 8.4);
  g.set('#aba9a1').box(-28.9, y + .39, 49.2, .31, .78, 40.5).box(-13, y + .38, 50.6, .32, .76, 39.7);
  g.box(-1.9, y + .36, 47.46, 21.3, .72, .26).box(-44.3, y + .34, 51, 30, .68, .24);
  g.set('#d0ccc0', .86, 0, 0, 15).box(-21, y + .54, 35.9, 14.3, 1.08, 10.5);
  g.set('#8b8881').box(-10.4, y + .96, 35.9, 4.3, 1.92, 10.6);
  plant(g, -6, 34, y, 2.6, 2, 1.2, 2);
  plant(g, -1, 35, y, 2.7, 2.1, 1.25, 2);
  plant(g, -5, 51, y + .06, 1.9, 1.6, 1, 1);
  plant(g, -4, 62, y + .08, 2.1, 1.7, .9, 1);
}

// Across Williams the roof has two long raised bays with equipment
// in a narrow channel between them. Its building is in block c0a.
function williamsRoof(g) {
  for (const x of [-94, -82]) {
    g.set('#cecdc8', .9, 0, 0, 15).box(x, 32.99, -.7, 8.65, 1.18, 35.5);
    g.set('#a29e94').box(x, 33.55, 5.9, 8.8, .23, .18);
  }
  for (const z of [-15, -9, -2, 4, 11]) plant(g, -88, z, 32.4, 1.6, 1.73, 1, 1);
  plant(g, -86.3, 20.7, 32.4, 2.4, 1.8, .9, 2);
}

// Draw the script as bends of channel, carried by a braced steel frame.
function regasSign(g) {
  g.push(63.3, 41.6, 60.2, 0, .69);
  for (let x = -6; x <= 6; x += 3) {
    g.set('#958e87', .6, .4).box(x, .85, 0, .07, 6.7, .07);
    g.bar([x, -2.5, -2.3], [x, 4, 0], .045);
  }
  for (const y of [1, 2, 3.1, 4]) g.box(0, y, 0, 12, .052, .06);
  g.box(-3, 5, 0, 6.06, .054, .06);
  for (const x of [-6,-3,0]) g.box(x, 4.6, 0, .064, 1.2, .07);
  // Cubic segments share endpoints, in metres in the sign plane.
  function line(x, y, ...arcs) {
    g.set(RED, .46, .23);
    for (const [u,v,a,b,p,q] of arcs) {
      let prev = [x,y,.11];
      for (let j = 1; j <= 10; j++) {
        const t = j/10, s = 1-t, interp = (w,h,k,l) => s*s*s*w + 3*s*s*t*h + 3*s*t*t*k + t*t*t*l;
        const next = [interp(x,u,a,p), interp(y,v,b,q), .11];
        g.bar(prev, next, .074, 5, 1, true);
        prev = next;
      }
      x = p; y = q;
    }
  }
  line(-5, 2.85, [-6.2,2.55,-6.5,.7,-4.9,1], [-3.1,1.3,-2.5,5,-.7,5.1]);
  line(-3.75,3.38, [-5.87,4.42,-1.7,5.4,-1.3,4.45], [-1.01,3.63,-2.25,3.11,-3.06,3.17],
    [-.4,3.8,-4.17,.45,-1.7,1.8]);
  line(-1.5,2.07, [1,3.22,-.28,3.95,-1.26,2.61], [-2.23,1.11,-.46,1.69,.38,2.85]);
  for (const x of [.95, 2.65]) line(x+.37,3.22, [x,3.6,x-1.53,1.55,x-.71,1.79], [x-.31,1.9,x+.19,2.83,x+.45,3.28]);
  line(1.4,3.28, [.88,2,-.61,-.68,-1.17,.23], [-1.4,.93,1,1.7,2.04,2.91]);
  line(3.15,3.37, [2.63,1.6,2.33,1.12,4.28,3.58], [4.5,3.28,3.95,1.16,3.36,1.98], [3.51,1.54,6.19,3.04,6.67,2.13]);
  g.pop();
}

// The glass and stone sit on sloping pavement. Keep the transoms level
// across a whole elevation, but set each threshold at its own doors.
function shopBay(g, W, at, left, right, head, transom, door, tint) {
  const mid = (left + right)/2, width = right - left;
  const grade = x => W.groundAt(...blockPoint(...at(x, .2)));
  const floor = grade(mid), sill = Math.max(grade(left), floor, grade(right)) + .19;
  g.set(STONE, .94, 0, 0, 15).box(mid, sill - .45, .04, width, .9, .16);
  g.set(tint, .2, .27).box(mid, (head+sill)/2, .036, width, head-sill, .084);
  g.set(TRIM, .5, .35).box(mid, transom, .13, width, .12, .18);
  g.box(mid, sill, .12, width, .08, .13);
  for (let j = 0; j <= 4; j++) {
    const x = left + .05 + (width-.1)*j/4;
    const bottom = door && Math.abs(x-mid) < 1 ? transom : sill;
    g.box(x, (head+bottom)/2, .12, .1, head-bottom, .13);
  }
  if (!door) return;
  const foot = floor - .04, h = transom - foot;
  g.set('#41443e', .5, .3).box(mid, transom, .21, 2.06, .12, .12);
  for (const side of [-1,1]) {
    const x = mid + side*.49;
    g.set('#34444a', .16, .32).box(x, foot+h/2, .215, .98, h, .04);
    g.set('#41443e', .5, .3).box(mid+side*.98, foot+h/2, .22, .086, h, .12);
    g.box(x, foot+.15, .23, .94, .3, .09);
    g.set(STONE, .4, .52).box(mid+side*.14, floor+1.12, .296, .042, .48, .086);
  }
  g.set('#41443e', .5, .3).box(mid, foot+h/2, .23, .065, h, .09);
}

// The upper windows align with the pale panels above the stone belt.
function frontage(g, W, a, b, groups, entry) {
  face(g, a, b, (L, at) => {
    const w = L / groups.length;
    g.set(BRICK, .9, 0, 0, 16).box(L/2, 33.5, -.19, L, 11, .38);
    g.set(STONE, .94, 0, 0, 15).box(L/2, 38.95, 0, L, .22, .52).box(L/2, 38.02, 0, L, .32, .43);
    for (const [i,n] of groups.entries()) {
      const left = i*w, mid = left + w/2;
      g.set(STONE, .94, 0, 0, 15).box(left + .32, 32, .05, .66, 5.16, .25);
      for (let j = 0; j < n; j++) {
        const x = left + .66 + (j+.5)*(w-.73)/n, span = (w-.73)/n*.67;
        g.set('#303f44', .13, .28).box(x, 36.66, .031, span, 2.29, .078);
        g.set('#ded2be').box(x, 35.46, .07, span+.18, .13, .25);
        g.box(x, 36.65, .08, span, .046, .047).box(x, 38.53, .03, span*.96, .34, .085);
        for (const side of [-1,1]) g.box(x+side*span/2, 36.66, .07, .063, 2.32, .08);
      }
      g.set(TRIM).box(mid+.3, 34.84, .055, w-.7, .29, .17);
      shopBay(g, W, at, left+.66, left+w-.06, 34.7, 33.36, i === entry || n === 4, i % 2 ? '#47545a' : '#35484c');
      if (i === entry) {
        g.set(STONE, .9, 0, 0, 15);
        for (const s of [-1,1]) g.box(mid+.3+s*1.35, 31.83, .16, .39, 3.22, .42);
        for (let j = 0; j < 18; j++) {
          const a = Math.PI*(j+.5)/18;
          g.box(mid+.3+1.35*Math.cos(a), 33.36+1.35*Math.sin(a), .16, .42, .24, .42, 0, 0, a);
        }
      }
    }
  });
}

// Part 1053 runs about a metre through the old restaurant. Stop the
// one-storey shop at the shared wall and retain its mapped roof heights.
function magnoliaShop(g, W, joint, walls) {
  const corner = [39.89, 71], back = [39.69, 46.16], end = [joint[0], 46.07];
  const wall = L => {
    g.set('#aa6449', .93, 0, 0, 16).box(L/2, 32.1, -.16, L, 5.44, .32);
    g.recordWall(walls, 0, -.16, L, -.16, 29.38, 34.82);
    g.set(STONE, .9, 0, 0, 15).box(L/2, 34.84, -.15, L, .12, .44);
  };
  roofTop(g, [corner, joint, end, back], 33.8, '#89827a');
  face(g, end, back, wall);
  face(g, back, corner, (L, at) => {
    wall(L);
    for (let j = 0; j < 5; j++) {
      const x = (j+.5)*L/5;
      shopBay(g, W, at, x-1.34, x+1.34, 33.29, 32.86, false, '#3f5156');
      g.set(STONE).box(x, 33.38, .06, 2.94, .2, .23);
    }
  });
  face(g, corner, joint, (L, at) => {
    wall(L);
    g.set(STONE, .91, 0, 0, 15).box(L/2, 34.75, .09, L, .16, .36);
    g.box(L/2, 34.34, .05, L, .12, .22).box(L/2, 33.93, .06, L, .15, .25);
    for (let j = 0; j < 15; j++) g.box((j+.5)*L/15, 34.54, .09, .24, .29, .25);
    // Keep the three green and cream shades. Set the lowest edge from
    // the walk under the valance, allowing for both slope and fabric drop.
    const reach = 1.34, bay = (L-.4)/3;
    const grades = Array.from({length: 13}, (_, i) => W.walkAt(...blockPoint(...at(L*i/12, reach))));
    const hem = Math.max(...grades) + 2.4, edge = hem + .18, fixing = 33.8;
    g.set(TRIM, .48, .4).box(L/2, fixing, .045, L-.34, .09, .14);
    for (let i = 0; i < 3; i++) {
      const left = .2 + bay*i, right = left+bay-.04;
      shopBay(g, W, at, left+.11, right-.11, 33.62, 32.81, i === 1, '#3f555a');
      for (let j = 0; j < 10; j++) {
        const a = left + (right-left)*j/10, b = left + (right-left)*(j+1)/10;
        g.set(j%2 ? '#e2dcc8' : '#2a4a40', .92);
        g.quad([a,fixing,.05], [a,edge,reach], [b,edge,reach], [b,fixing,.05]);
        g.quad([a,edge,reach], [a,hem,reach], [b,hem,reach], [b,edge,reach]);
      }
      for (const x of [left, right]) {
        g.set('#2a4a40', .92).tri([x,fixing,.05], [x,edge,.05], [x,edge,reach]);
        g.set(TRIM, .48, .4).bar([x,edge,0], [x,edge,reach], .028, 6);
      }
    }
  });
}

// The three umbrellas stand against the alley wall clear of the drive.
const umbrellas = [47.4, 50.7, 54.2], apron = 25.1;
export function alleyWalk(W) {
  return umbrellas.map(x => [...blockPoint(x-.56, apron), ...blockPoint(x+.56, apron),
    W.groundAt(...blockPoint(x, apron))-.1, 2.32]);
}

function restaurant(g, W, walls) {
  for (const x of umbrellas) {
    const y = W.groundAt(...blockPoint(x, apron));
    g.set('#575451').cyl(x, y+1.14, apron, .042, 2.53, 8);
    g.set('#857664').cyl(x, y+.76, apron, .56, .1, 10);
    g.set('#dda832').cyl(x, y+2.27, apron, 1.02, .45, 8, .08, 0, 0, 0, true);
    g.set('#ab761e').cyl(x, y+2.5, apron, .088, .06, 8);
  }
  // Alley wing and the recessed service roof on the Williams side.
  g.set(BRICK, .91, 0, 0, 16).box(58.1, 31.8, 31.35, 32.2, 7.6, 9.7);
  g.set('#aeaca0', .93, 0, 0, 15).box(58.1, 35.64, 31.35, 32.26, .1, 9.73);
  g.set('#a7a69e', .7, .26).box(69.9, 36.29, 29.56, 7.4, 1.2, 4.2);
  g.set('#757976').box(49.2, 36.1, 31.9, 5, .9, 4.2);
  for (const x of [47.4,49.2,51]) g.set('#939b9b', .19, .3).box(x, 36.64, 31.9, 1.66, .24, 3.94);
  // The alley end has a recessed canopy and a service door.
  g.set('#cec6b8').box(69.85, 34.83, 25.55, 8.1, .24, 2);
  const foot = W.groundAt(...blockPoint(72.35, 26.4)) - .05, head = 32.905;
  g.set('#424649').box(72.35, (head+foot)/2, 26.48, 1.29, head-foot, .085);
  g.set(TRIM, .45, .4).box(72.35, foot+.15, 26.42, 1.24, .3, .07).box(71.9, foot+1.1, 26.39, .04, .35, .08);
  plant(g, 56.6, 31, 35.69, 2, 1.8, 1, 1);
  plant(g, 45.7, 57, 33.8, 3, 2.2, 1.2, 2);

  // Magnolia frontage, clipped corner and long Gay return, then the back.
  const eaves = [[50.2,71],[72.3,71],[74.2,69.1],[74.2,36],[42,36],[42,43.7],[50.2,43.7]];
  const well = [[55.2,66],[68.3,66],[69.2,65.1],[69.2,41],[47,41],[47,41.8],[55.2,41.8]];
  magnoliaShop(g, W, eaves[0], walls);
  frontage(g, W, eaves[0], eaves[1], [3,4,3]);
  frontage(g, W, eaves[1], eaves[2], [1]);
  frontage(g, W, eaves[2], eaves[3], [3,4,4,3,3], 3);
  for (let i = 3; i < eaves.length; i++) face(g, eaves[i], eaves[(i+1)%eaves.length], L => {
    g.set(BRICK, .93, 0, 0, 16).box(L/2, 33.5, -.19, L, 11, .38);
    g.set(STONE).box(L/2, 38.95, 0, L, .22, .52);
  });
  for (let i = 0; i < eaves.length; i++) {
    const j = (i+1)%eaves.length, at = ([x,z], y) => [x,y,z];
    g.recordWall(walls, ...eaves[i], ...eaves[j], 28, 39);
    g.set('#876956', .94, 0, 0, 21).quad(at(eaves[i],39), at(eaves[j],39), at(well[j],41.4), at(well[i],41.4));
    face(g, well[i], well[j], L => g.set('#8d8176').box(L/2,40.25,0,L,2.32,.15));
  }
  roofTop(g, well, 39.1, '#9c968c');
  for (const z of [44,49,54,59]) plant(g, 57, z, 39.1, 2.1, 1.7, 1.17, 2);
  plant(g, 64, 46, 39.1, 2.5, 2.3, 1.3, 2);
  regasSign(g);
}

export function regasBlock(W, add) {
  const [x,z] = blockPoint(0,0);
  for (const [name, draw] of [['regas_restaurant', restaurant], ['regas_service_roofs', serviceRoofs], ['williams_service_roof', williamsRoof]]) {
    const g = new Geo().push(x,0,z,0,blockAngle);
    const walls = [];
    draw(g, W, walls);
    g.pop();
    const mesh = add(g,0,0,0);
    mesh.name = name;
    mesh.material = lit();
    if (walls.length) mesh.userData.solidWalls = walls;
  }
}
