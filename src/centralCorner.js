// Two narrow two-story fronts beyond the alley on South Central. The
// storefronts run straight down the street but the lots bend across them.
// Upper lights and the ironwork come from the 2015 view. The shop windows
// beneath the balcony, obscured by traffic, are approximate.
import * as T from 'three';
import { Geo, rng, propMat } from './common.js';
import { face } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up, ring } from './church.js';
import { roofColor } from './roofColor.js';

const yaw = .67 - Math.PI / 2 - Math.atan(.421);
const cream = '#cfbf99', pale = '#dfd3bb', green = '#252c2b', rust = '#894230';
const brick = (g, c) => g.set(c, .94, 0, 0, 16);
const metal = (g, c = '#242526') => g.set(c, .54, .31);

function lights(g, r, wall, x, w, y, h, nx, ny, frame, arch = 0) {
  wall.holes.push(hole(x, y, w, h, arch));
  glazed(g, r, x, y + h / 2, w, h, nx, ny, { z: -.132, frame, blind: y > 25.7 ? .037 : 0, cloth: '#877d67', on: .19 });
}

function bay(g, r, wall, x, span, y, door, frame) {
  const w = span - .297, sill = y + (door ? 0 : .493), head = 24.574;
  lights(g, r, wall, x, w, sill, head - sill, door ? 1 : 2, 1, frame);
  lights(g, r, wall, x, w, head + .082, .571, 3, 1, frame);
  metal(g, frame).box(x, head + .043, -.018, w + .092, .105, .197);
  for (const a of [-1, 1]) g.box(x + a * (w / 2 + .052), (y + 25.39) / 2, .023, .113, 25.39 - y, .217);
  if (door) {
    g.box(x, y + .206, -.081, w, .389, .116);
    metal(g, '#9a814f').box(x + .32 * w, y + 1.26, .018, .047, .554, .148);
  } else g.box(x, sill - .056, .048, w + .188, .119, .205);
}

function creamFront(g, r, w, count) {
  const top = 31.51, half = w / 2, wall = rect(0, 20.8, w, top);
  for (let i = 0; i < count; i++) {
    const span = w / count, x = span * (i + .5);
    bay(g, r, wall, x, span, 21.978, i === 0, pale);
    const width = span * .572;
    lights(g, r, wall, x, width, 25.87, 2.691, 1, 2, pale, 1);
    for (const a of [-1, 1]) {
      metal(g, green).box(x + a * (width / 2 + .134), 27.112, .065, .245, 2.478, .083);
    }
    // Pale arch over the dark shutters. A slightly projecting keystone
    // divides the two runs of radial headers on the clipped corner.
    for (let j=-6;j<=6;j++) {
      const a = j*.102, radius = width*.865+.065;
      const key = j===0;
      g.set(key ? '#e8deca' : j%2 ? '#ad9d83' : '#998e7d',.91)
        .box(x+radius*Math.sin(a),28.561+.065+radius*(Math.cos(a)-1),
          key?.132:.073,.097*radius,key?.218:.123,key?.188:.154,0,0,-a);
    }
    for (const side of [-1,1]) {
      metal(g,'#292a2a').box(x+side*width*.463,27.08,-.018,.048,2.44,.077);
      for (let j=0;j<17;j++)
        metal(g,'#343232').box(x+side*(width/2+.134),26+j*.14,.112,.218,.034,.042,.24);
    }
    metal(g,'#302f2e').box(x,27.131,-.015,width,.059,.074);
    g.set(pale, .83).box(x, 28.309, -.049, width, .114, .136);
  }
  // The recessed panel turns the clipped corner. The two vertical rows
  // of dark headers on its edges continue down to the balcony floor.
  const width = w - .588;
  wall.holes.push(hole(half, 29.23, width, 1.469));
  brick(g, '#b3a585').box(half, 29.962, -.204, width + .08, 1.541, .112);
  for (const y of [29.23,30.7]) {
    brick(g, '#9c8b70').box(half,y,.023,width+.1,.052,.101);
    for (let i=0; i<Math.round(width/.162);i++)
      brick(g, i%2 ? '#796d5d' : '#a79678').box(.372+.162*i,y,.086,.101,.057,.048);
  }
  brick(g, cream); solid(g, wall, -.26, .26);
  if (count === 1) {
    for (const x of [.086, w - .086]) {
      for (let i = 0; i < 31; i++) brick(g, '#95856a').box(x, 26.023 + .159 * i, .024, .079, .061, .067);
    }
  }
  g.set(pale, .79).box(half, top - .183, .067, w + .074, .219, .281);
  g.box(half, top - .423, .052, w + .063, .063, .258);
  for (let i=0;i<w/.139-1;i++)
    g.box(.104+.139*i,top-.341,.127,.076,.079,.091);
  metal(g, '#665f55').box(half, top - .027, .042, w + .108, .069, .494);
}

// The balcony is just over a meter deep. Its slab is clearly resolved
// by the returns at 25.77, above the sloping sidewalk.
function balcony(g, w) {
  const mid = w / 2, edge = 1.087;
  metal(g, green).box(mid, 25.655, edge / 2, w, .244, edge + .105);
  metal(g).box(mid, 25.901, edge, w, .042, .043);
  g.box(mid, 26.801, edge, w, .058, .056);
  const n = Math.ceil(w / .151);
  for (let i = 0; i < n; i++) g.box((i + .5) * w / n, 26.351, edge, .024, .905, .022);
  for (let i = 0; i <= 4; i++) {
    const x = .033 + (w - .066) * i / 4;
    g.box(x, 27.417, edge, .058, 3.336, .058);
    g.bar([x, 28.641, .059], [x, 28.641, edge + .242], .031, 6);
    g.bar([x, 29.209, .021], [x, 28.658, edge], .026, 6);
  }
  g.box(mid, 28.699, edge, w, .084, .049);
  for (let j=0;j<12;j++) {
    const x=(j+.5)*w/12;
    for (const y of [26.079,26.623]) g.tor(x,y,edge+.019,.13,.013,4,12,0);
    g.box(x,25.592,edge+.062,.063,.101,.083);
    g.set('#ffdfaf',.49,0,-.78).sph(x,25.527,edge+.062,.027,6,4);
    metal(g);
  }
  for (const x of [.038, w - .038]) {
    g.box(x, 26.781, edge / 2, .046, .053, edge);
    for (let i = 1; i <= 6; i++) g.box(x, 26.306, edge * i / 7, .027, .999, .022);
  }
}

function southFront(g, r, w) {
  const top = 30.031, wall = rect(0, 20.69, w, top), ochre = '#d1ad78';
  for (let i = 0; i < 4; i++) {
    const span = w / 4, x = span * (i + .5), width = .936;
    bay(g, r, wall, x, span, 21.81 + x * .013, i === 2, '#743d32');
    lights(g, r, wall, x, width, 25.95, 1.908, 1, 2, '#542e23', 2);
    brick(g, '#c29964'); ring(g, x, 27.858 - width / 2, .563, .471, -.042, .106);
    g.set(pale, .8).box(x, 25.919, .057, 1.212, .113, .219);
  }
  brick(g, ochre); solid(g, wall, -.271, .271);
  brick(g, rust).box(w / 2, 29.823, .032, w, .417, .169);
  metal(g, pale).box(w / 2, 29.51, .053, w, .089, .249);
  g.box(w / 2, 29.34, .026, w, .195, .137);
  metal(g, '#823c31').box(w / 2, 25.496, .046, w, .408, .227);
  metal(g, '#876659').box(w / 2, 30.043, -.051, w, .071, .434);
}

const vertex = ([s, d], h) => [s, h, d];
function side(g, a, b, color) {
  brick(g, color).quad(b, a, [a[0], 20.012, a[2]], [b[0], 20.012, b[2]]);
}

// A shallow pitched roof breaks to a lower membrane midway back.
// Follow each side of the actual lot so the roof meets the rear walls.
function roof(g, a, b, c, d, high, middle, low, color, top) {
  const step = (p, q) => {
    const k = (20 - p[1]) / (q[1] - p[1]);
    return [p[0] + (q[0] - p[0]) * k, 20];
  };
  const A = vertex(a, high), B = vertex(b, high);
  const C = vertex(c, low - .069), D = vertex(d, low - .136);
  const l = step(a, c), r = step(b, d);
  const L = vertex(l, middle), R = vertex(r, middle);
  const P = vertex(l, low), Q = vertex(r, low);
  side(g, A, L, color); side(g, P, C, color);
  side(g, D, Q, rust); side(g, R, B, rust);
  side(g, C, D, rust); brick(g, color).quad(L, R, Q, P);
  g.set(top, .86);
  up(g, A, B, R, L); up(g, P, Q, D, C);
}

// What changes the colors here after paint(). Listed in ownPaint.js, so that games can draw it up close too.
export const ALLEY_CORNER_PAINT = `if(vM.w>15.5 && vM.w<16.5 && vOb.x<56.5) {
      vec2 wall=vec2(vOb.x+vOb.z,vOb.y);
      float patchiness=fbm(wall*.78)+.24*vn(wall*5.6);
      float chipped=smoothstep(.658,.88,patchiness)*vn(wall*17.);
      float streak=vn(wall*vec2(5.,.53));
      diffuseColor.rgb*=(.89+.24*streak)*(1.-.75*chipped);
    }`;

export function centralCorner(W, add) {
  const g = new Geo(), r = rng(112);
  const corner = (id, index) => {
    const lot = W.city.parts[id][0][0], x = lot[2 * index] / 10 - 207.4, z = lot[2 * index + 1] / 10 + 855.6;
    return [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
  };
  const a = [49.04, 7.633], b = [50.011, 6.16], c = [56.594, 6.16], d = [63.814, 6.096];
  face(g, b, a, w => creamFront(g, r, w, 1));
  face(g, c, b, w => {
    creamFront(g, r, w, 3);
    balcony(g, w);
  });
  face(g, d, c, w => southFront(g, r, w));
  roof(g, a, c, corner(112, 0), corner(112, 4), 31.433, 30.647, 29.436, '#927c65', roofColor(W, 312));
  roof(g, c, d, corner(107, 0), corner(107, 3), 29.844, 29.128, 28.286, '#925844', roofColor(W, 540));
  g.set(roofColor(W, 312), .86); up(g, vertex(a, 31.433), vertex(b, 31.433), vertex(c, 31.433));
  for (const [s, d, h, w, l] of [[51.605, 10.208, 32.232, .609, .883],
    [57.828, 12.239, 31.436, 1.209, 1.593], [68.653, 30.988, 30.287, 1.11, 1.831],
    [72.701, 32.301, 29.215, 1.434, 1.845]]) {
    metal(g, '#847f76').box(s, h - .938, d, w, 1.874, l, 0, .499);
    metal(g, '#5c5d58').box(s, h, d, w + .102, .073, l + .096, 0, .499);
  }
  const mesh = add(g, 207.4, 0, -855.6, yaw);
  mesh.name = 'central_alley_corner';
  mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    color: ALLEY_CORNER_PAINT,
    emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);'
  });
}
