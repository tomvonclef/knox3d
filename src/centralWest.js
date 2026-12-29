// South Central and West Jackson. The low red pub turns across a short
// diagonal storefront. Its neighbor steps down 70 cm behind a lower
// parapet, though the two roofs share a continuous mapped outline.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Geo, propMat, rng } from './common.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up } from './church.js';
import { fascia, roundel } from './pubLettering.js';
import { paintSign } from './signs.js';

const turn = .67, central = -Math.PI / 2 - Math.atan(.421);
const toJackson = (s, d) => [s * Math.cos(central) + d * Math.sin(central), d * Math.cos(central) - s * Math.sin(central)];
const lower = 45.36, divide = 30.236, start = 13.09, setback = 6.15;
const dark = '#30313b', red = '#ba4855';
const brick = (g, color = red) => g.set(color, .877, 0, color === red ? -.088 : 0, color === red ? 23 : 16);
const iron = (g, color = dark) => g.set(color, .52, .32);

function along(g, a, b) {
  const x = b[0] - a[0], z = b[1] - a[1];
  g.push(a[0], 0, a[1], 0, Math.atan2(-z, x));
  return Math.hypot(x, z);
}

function roofline(g, x, w, top, color) {
  iron(g, color).box(x, top - .199, .076, w, .192, .321);
  g.box(x, top - .065, .118, w + .062, .094, .42);
  g.box(x, top - .371, .039, w, .063, .209);
  iron(g, '#554e4e').box(x, top + .018, -.032, w + .074, .067, .469);
  iron(g, '#292631').box(x, top-.309, .134, w, .037, .205);
  for (let i = 0; i < Math.floor(w/.19); i++)
    g.box(x-w/2+.1+i*.19,top-.351,.146,.05,.078,.082);
}

function display(g, r, wall, x, width, floor, head, shape, color) {
  const door = shape === 0, sill = floor + (door ? .008 : .643), upper = head - .633;
  const glass = (y, h, n) => {
    wall.holes.push(hole(x, y, width, h));
    glazed(g, r, x, y + h / 2, width, h, n, 1, { frame: dark, blind: 0, on: .12 });
  };
  glass(sill, upper - sill, Math.max(1, shape));
  glass(upper + .085, head - upper - .085, Math.max(2, 2 * shape));
  iron(g, color).box(x, upper + .047, .018, width + .092, .088, .192);
  for (const k of [-1, 1]) g.box(x + k * (width / 2 + .049), (floor + head) / 2, .036, .113, head - floor, .19);
  if (door) {
    g.box(x, floor + .284, -.088, width, .476, .196);
    iron(g, '#a1865c').box(x + .29 * width, floor + 1.195, -.014, .056, .496, .121);
  } else {
    g.box(x, sill - .042, .085, width + .218, .098, .286);
  }
}

function shop(g, r, a, b, count, left) {
  const w = b - a, mid = (a + b) / 2, span = w / count;
  const top = left ? 26.887 : 27.571, head = left ? 25.407 : 25.702;
  const wall = rect(a, 21.21, b, top), color = left ? '#9c7250' : red;
  const trim = left ? '#474539' : '#2a2120';
  for (let i = 0; i < count; i++) {
    const x = a + (i + .5) * span, foot = 22.91 + x * .0161;
    const door = left ? i === 1 : i === 3;
    const width = door ? 1.757 : span - .457;
    display(g, r, wall, x, width, foot, head, door ? 0 : 2, trim);
    if (door) {
      iron(g, trim).box(x, (foot + head) / 2, -.104, .093, head - foot, .131);
      iron(g, '#a58857').box(x + .139, foot + 1.1, -.049, .048, .49, .139);
    }
  }
  brick(g, color); solid(g, wall, -.247, .247);
  roofline(g, mid, w, top, trim);
  iron(g, trim).box(mid, head + .073, .049, w, .142, .242);
  if (left) return;
  iron(g).box(b - 3.97, 26.659, .023, 5.71, .551, .061);
  g.box(b - 3.07, 25.904, .138, 6.14, .218, .387);
  g.box(b - 3.07, 26.04, .172, 6.14, .062, .53);
  // Sloping brass pole and the ochre flag seen just south of the door.
  iron(g, '#9c8151').bar([-28.69, 25.784, .049], [-28.69, 27.263, 1.46], .026, 7);
  g.set('#c99542', .89, 0, 0, 14)
    .quad([-28.69, 27.221, 1.431], [-28.69, 26.58, .792], [-28.384, 25.381, .883], [-28.275, 25.627, 1.007]);
}

// Number 101. Keep the two door leaves behind the corner piers. The
// transom and both display windows wrap around the short diagonal.
function entrance(g, a, b) {
  const w = along(g, a, b),
    x = w / 2 + .095,
    foot = 23.008,
    head = 25.708;
  const opening = w - .901,
    leaf = opening / 2;
  const wall = rect(0, 21.78, w, 27.595);
  wall.holes.push(hole(x, foot, opening, head - foot));
  brick(g);
  solid(g, wall, -.288, .288);
  const line = (x, y, z, w, h) => {
    g.set('#b33842', .56, 0, -.127);
    for (const k of [-1, 1]) {
      g.box(x + (k * w) / 2, y, z, .023, h, .019);
      g.box(x, y + (k * h) / 2, z, w + .023, .024, .019);
    }
  };
  for (const k of [-1, 1]) {
    const u = x + (k * leaf) / 2;
    iron(g).box(u, foot + 1.06, -.214, leaf - .009, 2.12, .132);
    g.set('#29363a', .13, .39, -.05).box(u, foot + 1.434, -.137, leaf - .19, 1.135, .027);
    line(u, foot + 1.434, -.11, leaf - .168, 1.153);
    for (const dx of [-.168, .168]) line(u + dx, foot + .41, -.136, .271, .406);
    iron(g, '#ab8250').box(x + k * .054, foot + .872, -.079, .025, .212, .052);
    for (const h of [.803, .928]) iron(g, '#b79a68').sph(x + k * .054, foot + h, -.047, .029, 8, 5, 1.35);
    iron(g).box(x + k * (leaf + .105), 24.31, .064, .212, 2.94, .278);
    for (const y of [23.06, 25.581]) g.box(x + k * (leaf + .105), y, .075, .264, .171, .319);
    iron(g).box(w / 2 + k * (w / 2 - .148), 24.34, .049, .343, 2.788, .173);
    for (let i = 0; i < 9; i++) brick(g).box(w / 2 + k * (w / 2 - .054), 26.05 + i * .146, .04, .118, .067, .118);
    iron(g).bar([w / 2 + k * .668, 27.168, .012], [w / 2 + k * .668, 27.153, .41], .021, 6);
    const light = w / 2 + k * .668;
    g.cyl(light, 27.044, .41, .066, .219, 12);
    g.cyl(light, 26.925, .41, .137, .154, 18, .53, 0, 0, k * .34);
    g.cyl(light, 26.858, .41, .14, .022, 18, 1, 0, 0, k * .34);
  }
  g.set('#1e292e', .15, .43, -.04).box(x, 25.38, -.17, opening, .656, .078);
  iron(g).box(x, 25.083, -.049, opening, .092, .25);
  g.box(x, 25.87, .121, w, .25, .385).box(x, 26.011, .172, w + .077, .062, .53);
  g.box(w / 2, 22.826, .346, w + .098, .364, 1.09);
  g.set('#ffc312', .73, 0, .18).box(w / 2, 22.895, .896, w - .962, .168, .032);
  roofline(g, w / 2, w + .076, 27.693, dark);
  g.pop();
}

// A pair of round lights, black-framed door and painted brickwork in the
// view toward the railway warehouses. The lettering is visible at the
// left edge of that photograph. No old coat of arms is copied here.

function jackson(g, r, a, b) {
  const w = along(g, a, b), wall = rect(0, 21.4, w, 27.683);
  display(g, r, wall, 1.245, 1.75, 22.945, 25.708, 1, dark);
  iron(g).box(1.245, 23.247, .048, 1.92, .588, .156);
  g.box(1.315, 25.84, .119, 2.63, .25, .38).box(1.315, 25.981, .172, 2.63, .062, .53);
  g.box(1.092, 22.802, .26, 2.184, .282, .67);
  g.set('#fcc11d').box(1.29, 22.892, .605, 1.03, .1, .031);
  display(g, r, wall, 8.07, 1.194, 22.911, 25.693, 0, dark);
  for (const x of [9.707, 16.621]) {
    const y = 25.974, p = new T.Path();
    p.absarc(x, y, .604, 0, 2 * Math.PI, false); wall.holes.push(p);
    iron(g).cyl(x, y, -.194, .622, .19, 24, 1, Math.PI / 2);
    g.set('#252f30', .16, .48, -.066).cyl(x, y, -.083, .508, .056, 24, 1, Math.PI / 2);
    iron(g);
    for (let j = 0; j < 24; j++) {
      const pt = i => [x + .672 * Math.cos(i * Math.PI / 12), y + .672 * Math.sin(i * Math.PI / 12), .071];
      g.bar(pt(j), pt(j + 1), .091, 6, 1, true);
    }
  }
  brick(g); solid(g, wall, -.288, .288);
  roofline(g, w / 2, w, 27.711, dark);
  iron(g, '#332d29').box(3.014, 26.644, .031, 5.218, .518, .087);
  for (const x of [11.7, 13.763, 18.49]) {
    iron(g).bar([x, 26.477, .029], [x, 26.817, .548], .027, 6).bar([x, 26.817, .548], [x, 26.741, .793], .032, 6);
    g.cyl(x, 26.608, .793, .171, .204, 12, .253, -.414);
  }
  g.pop();
}

function roof(g, A, B, C, D, E) {
  // Small timber roof and clerestory behind the Jackson parapet.
  g.push(-20.3, 28.335, 12.28, 0, -4.31);
  for (const k of [-1, 1]) {
    iron(g, '#766452').box(k * .816, .49, -.43, 1.835, .091, 4.1, 0, 0, -k * .442);
    for (const z of [-2.31, -.98, .19, 1.36]) iron(g, '#eee9d3').box(k * 1.48, -.713, z, .207, 1.842, .166);
  }
  g.set('#926a45').tri([-1.617, .121, 1.57], [1.617, .121, 1.57], [0, .867, 1.57]);
  for (let i = -11; i <= 11; i++) {
    const h = .703 - Math.abs(i) * .059;
    iron(g, '#a7825c').box(i * .135, .121 + h / 2, 1.596, .13, h, .044);
  }
  for (const k of [-1, 1]) iron(g, '#b8895e').box(k * .816, .489, 1.647, 1.831, .126, .101, 0, 0, -k * .442);
  // Keep a closed return and a bearing under the roof on the far side.
  for (const k of [-1,1]) {
    iron(g, '#84654c').box(k * 1.481, .077, -.434, .228, .149, 4.11);
    g.box(0, .064, k === 1 ? 1.43 : -2.37, 3.022, .128, .17);
  }
  g.set('#755c48').tri([1.617,.121,-2.44],[-1.617,.121,-2.44],[0,.867,-2.44]);
  g.pop();
  // The back slopes to a lower drain near the alley. Keep it below the
  // stepped red and ochre walls, continuing out to the mapped rear corners.
  const vertex = (p, h) => [p[0], h, p[1]];
  const ridge = [27.49, 27.18, 27.184, 26.203, 26.06];
  const path = [A, B, C, D, E];
  for (let i = 3; i <= 4; i++) {
    const j = (i + 1) % 5;
    brick(g, '#753b30').quad(vertex(path[i], 21.26), vertex(path[j], 21.26),
      vertex(path[j], ridge[j]), vertex(path[i], ridge[i]));
  }
  const [a, b, c, d, e] = path.map((p, i) => vertex(p, ridge[i]));
  const m = vertex(toJackson(divide, setback), 26.81);
  iron(g, '#bdb3a0');
  up(g, a, b, c); up(g, a, c, m); up(g, a, m, e); up(g, e, m, d);
  g.push(0, 0, 0, 0, central);
  for (const [s, z, w, l, y] of [[20.81, 15.58, 2.36, 4.823, 29.33], [29.62, 21.953, 1.24, 2.66, 28.24],
    [25.51, 25.816, 1.92, 1.817, 28.48], [31.35, 25.367, 1.494, 1.78, 28.48]]) {
    g.roofUnit(() => {
      g.set(s===20.81 ? '#66554c' : '#9c9589', .78, .29).box(s, (y + 26.3) / 2, z, w, y - 26.3, l);
      iron(g, '#696359').box(s, y + .021, z, w + .083, .087, l + .081);
      if (l > 2.4) {
        for (const k of [-1, 1]) iron(g, '#3d3d39').cyl(s, y + .086, z + k * l / 4, .356, .051, 11);
      }
    });
  }
  g.pop();
}

// Size each painted board independently of the diagonal entrance.
// Pack the four panels into one texture and one draw. Keep blank space
// around each panel so the smaller mip levels don't bleed into its neighbor.
function pubLettering(mesh, a, b, c, d) {
  const size = 1024, panels = [], corner = Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
  function panel(from, to, u, h, depth, width, height, left, top, pixels, round = false) {
    const angle = Math.atan2(from[1] - to[1], to[0] - from[0]);
    const g = round ? new T.CircleGeometry(width / 2, 48) : new T.PlaneGeometry(width, height);
    const uv = g.attributes.uv, rows = Math.round(pixels * height / width);
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (left + uv.getX(i) * pixels) / size, 1 - (top + (1 - uv.getY(i)) * rows) / size);
    }
    g.rotateY(angle).translate(from[0] + u * Math.cos(angle) + depth * Math.sin(angle), h,
      from[1] - u * Math.sin(angle) + depth * Math.cos(angle));
    panels.push(g);
    return rows;
  }
  const mat = paintSign(size, size, '#2a2a32', p => {
    const plaque = (text, top, rows) => {
      // Horizontal grain and fine rubbed edges on the original boards.
      for (let i = 9; i < rows - 6; i += 5) {
        p.fillStyle = i % 3 ? '#eee2cd13' : '#05081930';
        p.fillRect(37, top+i, 948, 1.25);
      }
      p.strokeStyle = '#f6bf91';
      p.lineWidth = 4;
      p.strokeRect(39, top + 7, 946, rows - 14);
      fascia(p, text, 512, top + rows * .515, 866, rows * .448);
    };
    plaque('A TRADITIONAL MUSIC PUB', 24, panel(b, a, 3.014, 26.644, .087, 5.188, .504, 32, 24, 960));
    plaque('BOYD’S JIG & REEL', 192, panel(d, c, lower - start - 3.97, 26.659, .068, 5.68, .538, 32, 192, 960));
    panel(c, b, corner - .055, 26.627, .079, 1.153, 1.153, 16, 400, 600, true);
    roundel(p, 316, 700, 298);
    p.fillStyle = '#e8c58b';
    const rows = panel(c, b, corner, 25.814, .321, .421, .165, 656, 448, 336);
    p.font = '87px Georgia, serif'; p.fillText('101', 824, 448 + rows / 2, 300);
  }, 'totalEmissiveRadiance += diffuseColor.rgb * (.27 + .14 * uNight);', .14);
  const signs = new T.Mesh(mergeGeometries(panels), mat);
  signs.name = 'music_pub';
  signs.receiveShadow = true;
  mesh.add(signs);
}

// The yellow pedestrian sign shares a gooseneck post in the 2015
// south-facing image. The head reaches back toward Jackson.
function crossingLamp(g, W) {
  const [u, v] = toJackson(16.97, 3.852);
  const foot = W.walkAt(207.4 + u * Math.cos(turn) + v * Math.sin(turn),
    -855.6 - u * Math.sin(turn) + v * Math.cos(turn));
  g.push(u, foot, v, 0, central);
  iron(g).lathe([[.159, -.09], [.159, .098], [.093, .17], [.088, .581], [.06, .651], [.044, 4.203]], 14);
  // The pole and the lantern project separately in both December views.
  // Swing the arm toward the street while keeping the plate facing traffic.
  g.push(0, .393, 0, 0, .306);
  const pt = t => [-.483 * (1 - Math.cos(t)), 3.81 + .481 * Math.sin(t), 0];
  for (let i = 0; i < 12; i++) g.bar(pt(Math.PI * i / 12), pt(Math.PI * (i + 1) / 12), .04, 6, 1, true);
  g.push(-.966, 0, 0);
  iron(g, '#21222a').lathe([[.043,3.837],[.043,3.741],[.111,3.728],[.111,3.70],
    [.066,3.69],[.066,3.643],[.126,3.624],[.141,3.482],[.204,3.461],[.204,3.429],
    [.153,3.415],[.153,3.33],[.358,3.278],[.358,3.262],[.143,3.262]].reverse(), 16);
  g.set('#b59a76', .29, .1, -.23).sph(0, 3.167, 0, .156, 12, 8, 1.34);
  for (const [h,r] of [[3.397,.209],[3.112,.195],[2.967,.061]]) iron(g).tor(0,h,0,r,.011,5,18);
  for (let k = 0; k < 4; k++) {
    g.push(0, 0, 0, 0, k*Math.PI/2);
    const rib = [[.203,3.452,0],[.201,3.113,0],[.176,3.04,0],[.123,2.994,0],[.049,2.964,0]];
    for (let i = 1; i < rib.length; i++) g.bar(rib[i-1],rib[i],.011,5,1,true);
    g.pop();
  }
  g.pop(); g.pop();
  g.push(-.091, 2.895, 0, 0, -Math.PI / 2, 0, .946);
  crossingPlate(g);
  g.pop();
  g.pop();
}

// IMG_8377 shows the full silhouette. IMG_8378 shows the thin inset
// keyline and the nearly vertical trailing forearm at reading distance.
export function crossingPlate(g) {
  const ink = '#111318', yellow = '#f6da00';
  function diamond(radius, z, color) {
    const path = new T.Shape();
    const d = .028;
    path.moveTo(-d, radius-d);
    path.quadraticCurveTo(0,radius+d,d,radius-d);
    path.lineTo(radius-d,d);
    path.quadraticCurveTo(radius+d,0,radius-d,-d);
    path.lineTo(d,-radius+d);
    path.quadraticCurveTo(0,-radius-d,-d,-radius+d);
    path.lineTo(-radius+d,-d);
    path.quadraticCurveTo(-radius-d,0,-radius+d,d);
    path.closePath();
    g.set(color, .83).add(new T.ShapeGeometry(path, 4).toNonIndexed().translate(0,0,z));
  }
  // Folded aluminum back, yellow margin, black rule and yellow field.
  g.set('#727274', .65, .34).box(0,0,0,.787,.787,.023,0,0,Math.PI/4);
  diamond(.572, .012, yellow);
  diamond(.551, .014, ink);
  diamond(.532, .016, yellow);

  // From the leading hand, follow the bent elbow into the shoulder.
  // Keeping the body as one outline avoids seams at the hips and knees.
  const body = new T.Shape();
  body.moveTo(-.258, .028);
  body.lineTo(-.142, .102);
  body.bezierCurveTo(-.127,.166,-.11,.241,-.059,.241);
  body.quadraticCurveTo(-.031,.245,.006,.225);
  body.lineTo(.13,.164);
  body.quadraticCurveTo(.147,.153,.147,.128);
  body.lineTo(.147,.002);
  body.quadraticCurveTo(.146,-.021,.109,-.012);
  body.lineTo(.086,.119);
  body.lineTo(.043,.143);
  body.lineTo(.072,-.043);
  body.lineTo(.173,-.317);
  body.lineTo(.116,-.346);
  body.lineTo(.003,-.115);
  body.lineTo(-.052,-.158);
  body.lineTo(-.115,-.351);
  body.lineTo(-.183,-.327);
  body.lineTo(-.127,-.122);
  body.lineTo(-.053,-.008);
  body.lineTo(-.088,.074);
  body.lineTo(-.112,.048);
  body.lineTo(-.236,-.018);
  body.quadraticCurveTo(-.268,-.014,-.258,.028);
  const head = new T.Shape();
  head.absarc(-.094,.307,.051,0,Math.PI*2,false);
  for (const part of [body, head])
    g.set(ink,.91).add(new T.ShapeGeometry(part,10).toNonIndexed().translate(0,0,.019));
}

// Fixed fittings and the December display. Keep the notices, wreaths,
// flower baskets and individual bulbs separate from the sign texture.
function pubDetails(g, A, B, C) {
  const r = rng(8378);
  function bulbs(width) {
    const n = Math.ceil(width / .17);
    for (let i = 0; i < n; i++) {
      const x = ((i + .5) * width) / n;
      iron(g).box(x, 26.016, .442, .022, .068, .021);
      g.set('#e8d8bb', .54, 0, -.35).sph(x, 25.974, .451, .014, 5, 3, 1.61);
    }
  }
  function basket(x, y, z, wide = .51) {
    g.set('#1e2122').cyl(x, y + .216, z, wide * .51, .43, 14, .908);
    for (const h of [.05, .206, .39]) iron(g, '#504d49').tor(x, y + h, z, wide * .53, .018, 4, 16);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      iron(g).box(x + .52 * wide * Math.sin(a), y + .221, z + .52 * wide * Math.cos(a), .026, .448, .027);
    }
    for (let j = 0; j < 35; j++) {
      const a = r() * 6.28,
        rad = r() * wide * .54,
        u = x + Math.sin(a) * rad,
        v = z + Math.cos(a) * rad;
      g.set(j % 3 ? '#3b5631' : j % 2 ? '#e1e1c6' : '#d5b2bf', .92).sph(
        u,
        y + .42 + r() * .09,
        v,
        .039 + r() * .018,
        4,
        3,
        1.31
      );
    }
  }
  function garland(x, y, z, radius) {
    for (let j = 0; j < 27; j++) {
      const a = (j * 2 * Math.PI) / 27;
      g.set(['#90877b', '#807971', '#706764'][j % 3], .73).sph(
        x + radius * Math.sin(a),
        y + radius * Math.cos(a),
        z,
        .016,
        5,
        3,
        1.27
      );
    }
  }
  function tree(x, y, z, size) {
    for (let i = 0; i < 7; i++) {
      g.set(i % 2 ? '#37594a' : '#2a4d39', .98).cyl(
        x,
        y + size * (.1 + i * .127),
        z,
        size * (.262 - i * .032),
        size * .231,
        11,
        .31
      );
      for (let j = 0; j < 6; j++) {
        const a = j * 1.046 + r() * .64;
        g.set(j % 3 ? '#ffde96' : '#cb4a36', .56, .14, -.31).sph(
          x + Math.sin(a) * size * (.248 - i * .032),
          y + size * (.034 + i * .127),
          z + Math.cos(a) * size * (.248 - i * .032),
          .026,
          5,
          3
        );
      }
    }
    for (const k of [-1, 1]) g.set('#a62822').box(x + k * .083, y + size * .91, z + .105, .21, .124, .072, 0, 0, k * .49);
  }
  const w = along(g, C, B);
  bulbs(w);
  // Dark glazed transom, weatherstrip and an inset brass letter flap.
  for (const u of [.49, 1.18, 1.586, 1.982]) iron(g, '#565256').box(u, 25.421, -.092, .031, .573, .037);
  for (let i = 0; i < 23; i++) {
    const u = .621 + r() * 1.442;
    g.set(i % 2 ? '#303339' : '#363941', .36, .28, .021).box(
      u,
      25.219 + r() * .37,
      -.113,
      .024 + r() * .019,
      .063 + r() * .14,
      .021,
      0,
      0,
      (r() - .5) * .3
    );
  }
  iron(g).box(.293, 23.302, .247, .105, .609, .119);
  g.set('#5b575a', .44, .27).box(.293, 23.626, .274, .131, .047, .138);
  for (const k of [-1, 1]) {
    const x = w / 2 + .102 + k * .415;
    iron(g, '#948678').tor(x, 24.49, -.093, .196, .014, 5, 28, 0);
    garland(x, 24.49, -.068, .165);
    g.set('#d13e45').box(x, 24.005, -.072, .215, .294, .018);
    g.set('#f1e3c3').box(x, 24.005, -.055, .16, .223, .018);
    for (let j = 0; j < 5; j++) g.set('#98544d').box(x, 24.07 - j * .034, -.039, .123, .011, .009);
    iron(g, '#55433b').box(x, 24.809, -.081, .016, .317, .016);
    basket(w / 2 + k * 1.182, 22.784, .883);
    for (let i = 0; i < 5; i++) iron(g, '#403938').box(w / 2 + k * (w / 2 - .13 + i * .042), 24.385, .171, .021, 2.63, .052);
  }
  iron(g).bar([w / 2, 25.696, .125], [w / 2, 25.414, .125], .016, 6);
  g.cyl(w / 2, 25.362, .125, .114, .078, 6, .45);
  g.set('#e4ca94', .39, .13, -.37).cyl(w / 2, 25.235, .125, .064, .186, 6, 1.45);
  g.pop();
  along(g, B, A);
  bulbs(2.63);
  iron(g).box(1.13, 24.285, .119, 2.248, 2.752, .076);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 5; i++) iron(g, '#484047').box(1.13 + k * (.843 + i * .045), 24.31, .173, .026, 2.64, .056);
    iron(g).box(1.13, 24.687 + k * .995, .184, 1.74, .068, .12);
  }
  iron(g).box(1.13, 23.639, .205, 1.831, .06, .209);
  g.set('#141922', .24, .13, -.1).box(1.13, 24.679, .165, 1.635, 1.963, .021);
  for (const k of [-1, 1]) {
    iron(g, '#9c3e3c').box(1.11 + k * .68, 23.292, .194, .046, .36, .073);
    g.box(1.11, 23.292 + k * .18, .194, 1.4, .04, .073);
  }
  // A second, unpainted tree is visible behind the snowflakes.
  tree(1.081, 23.68, .082, 1.426);
  const needles = rng(2525);
  for (let j=0; j<186; j++) {
    const t=needles(), u=1.08+(needles()-.5)*(.74-.54*t), h=23.72+1.22*t;
    g.set(['#75694f','#324437','#a79b7d','#34453b'][j%4],.79)
      .tri([u-.042,h-.04,.229],[u+.048,h-.05,.226],[u,h+.092,.228]);
    if (j%3===0) g.set('#ffdb98',.42,.1,-.98).sph(u,h,.237,.011,5,3);
  }
  for (const [x, y] of [
    [.445, 24.87],
    [1.735, 24.39],
    [1.413, 24.12],
    [.524, 24.261]
  ]) {
    g.set('#e4d8bc').box(x, y, .291, .192, .337, .016);
    g.set('#777966').box(x, y+.053, .304, .156, .154, .012);
    for (let j=0;j<4;j++) g.set('#38554b').box(x,y-.054-.022*j,.303,.134,.01,.008);
  }
  for (let j = 0; j < 31; j++) {
    const u = .415 + r() * 1.383,
      y = 23.69 + r() * 1.872;
    g.set('#dddaca').sph(u, y, .259, .009 + .018 * r(), 4, 3);
  }
  iron(g).box(2.212, 24.39, .155, .17, .249, .189);
  basket(2.59, 22.785, .438);
  // Wall wash, conduit, street cabinets and a hinged gate at the alley.
  metalLamp(g, 3.49, 26.207);
  for (const x of [10.54, 11.45]) {
    iron(g, '#333637').box(x, 23.405, .62, .822, 1.423, .805);
    g.box(x, 24.147, .62, .873, .078, .853);
  }
  for (let i = 0; i < 22; i++) iron(g).box(19.51 + i * .169, 23.82, .25, .041, 2.08, .044);
  for (const y of [23, 24.71]) iron(g).box(21.29, y, .25, 3.62, .064, .059);
  g.pop();
  g.push(0, 0, 0, 0, central + Math.PI).push(-start, 0, -setback);
  g.push(-6.14, 0, 0);
  bulbs(6.14);
  g.pop();
  iron(g).box(-1.36, 24.29, .13, 2.72, 2.69, .086);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 5; i++) iron(g, '#49404a').box(-1.34 + k * (.88 + i * .051), 24.32, .191, .026, 2.58, .056);
    iron(g).box(-1.34, 24.671 + k * .99, .197, 1.84, .068, .127);
  }
  iron(g, '#b39a69').box(-2.435, 24.06, .221, .274, .653, .116);
  g.set('#f8cd77', .48, 0, -.53).box(-2.435, 24.06, .288, .212, .578, .024);
  // One long zinc flower box hangs below the painted display.
  iron(g, '#33343a').box(-1.344,23.494,.322,1.91,.231,.364);
  iron(g, '#504b44').box(-1.344,23.623,.322,1.985,.043,.394);
  for (let i=0;i<93;i++) {
    const x=-2.25+r()*1.824, z=.46+r()*.068;
    g.set(['#f7ede1','#788345','#47683a','#ddad46','#779562'][i%5]).sph(x,23.645+.095*r(),z,.038,5,3);
  }
  for (let i = 0; i < 42; i++) {
    const x = -.5 - i * .05,
      z = .477 + r() * .125;
    g.set(i % 2 ? '#638142' : '#4d6138', .82).bar([x, 23.725, z], [x + .056, 23.328 + r() * .4, z + .053], .021, 4, .25, true);
  }
  // Framed panels, splayed legs, tabletop and a second planter along Central.
  for (const u of [-3.41,-4.84]) {
    iron(g,'#1d2124').cyl(u,23.539,1.643,.39,.044,20);
    g.cyl(u,23.181,1.643,.044,.702,10);
    for (const k of [-1,1]) g.bar([u,23.136,1.643],[u+k*.32,22.793,1.643],.024,6);
  }
  for (let j=0;j<8;j++) basket(-3.06-j*.46,23.32,.916,.39);
  iron(g).box(-4.66,23.39,.9,3.58,.121,.328);
  for (const x of [-3.16, -4.16, -5.29, -7.08]) {
    for (const k of [-1, 1]) {
      iron(g).box(x + k * .189, 23.348, 1.164, .025, .957, .026, 0, 0, k * .047);
      g.box(x + k * .164, 23.079, 1.561, .024, .478, .027);
    }
    for (const h of [23.58, 23.791]) iron(g).box(x, h, 1.164, .394, .036, .044);
    g.box(x, 23.31, 1.34, .398, .038, .418);
  }
  for (let i = 0; i < 14; i++) iron(g).box(-3.15 - i * .162, 23.244, .911, .026, .999, .026);
  for (const y of [22.984, 23.661]) iron(g).box(-4.205, y, .911, 2.152, .028, .028);
  for (const x of [-3.61, -4.77]) {
    iron(g).box(x, 23.242, .517, .371, .05, .355);
    for (const k of [-1, 1]) g.box(x + k * .166, 23.184, .386, .034, .816, .037);
  }
  iron(g, '#c7aa72').bar([-5.57, 25.77, .08], [-5.57, 26.72, 1.34], .018, 6);
  for (let j = 0; j < 13; j++) {
    const y = 26.695 - j * .081;
    g.set(j % 2 ? '#dcd6c8' : '#aa373b').quad(
      [-5.57, y, 1.345],
      [-5.18, y - .314, 1.895],
      [-5.18, y - .394, 1.895],
      [-5.57, y - .08, 1.345]
    );
  }
  g.set('#213756').box(-5.51, 26.516, 1.481, .21, .412, .344, 0, .58);
  for (const u of [-5.88, -6.21]) {
    iron(g, '#b5986c').bar([u, 25.71, .14], [u, 26.62, 1.53], .017, 7);
    for (let j = 0; j < 6; j++) {
      const t = j / 6,
        y = 26.58 - t * .81;
      g.set(['#1f4b7b', '#eddfb3', '#bb3830', '#d97e2a', '#376041', '#f8eacc'][j]).quad(
        [u, y, 1.52],
        [u + .107, y - .41, 2.03],
        [u + .104, y - .545, 2.036],
        [u, y - .135, 1.52]
      );
    }
  }
  g.pop().pop();
  function metalLamp(g, x, y) {
    iron(g).bar([x, y + .18, .02], [x, y, .223], .031, 6);
    iron(g).box(x,y+.056,.194,.118,.223,.14,-.33);
    g.set('#fff2d5', .49, 0, -1.36).cyl(x,y-.052,.217,.042,.016,8);
  }
}

// Original flat-color illustrations for the painted fields on Jackson.
// The large panel and the narrow figure have separate wall positions.
function wallPaint(mesh, a, b) {
  const mat = paintSign(
    1024,
    768,
    '#fff',
    p => {
      p.clearRect(0, 0, 1024, 768);
      function polygon(color, ...pts) {
        p.fillStyle = color;
        p.beginPath();
        p.moveTo(...pts[0]);
        for (const pair of pts.slice(1)) p.lineTo(...pair);
        p.closePath();
        p.fill();
      }
      function circle(color, x, y, r) {
        p.fillStyle = color;
        p.beginPath();
        p.arc(x, y, r, 0, Math.PI * 2);
        p.fill();
      }
      // Original figure with a tartan train and upright bagpipe drones.
      const skin = '#eed5ad',
        dress = '#245744',
        hair = '#683b27',
        ink = '#282827';
      circle(hair, 117, 119, 61);
      circle(skin, 121, 114, 42);
      polygon(dress, [82, 70], [101, 17], [146, 44], [156, 76]);
      circle('#38624b',113,28,14);
      polygon(hair, [58, 82], [56, 332], [102, 226], [94, 127], [164, 76]);
      polygon(skin, [82, 158], [158, 160], [212, 270], [194, 298], [142, 210], [87, 202], [28, 413], [16, 404]);
      for (const k of [107, 138]) circle(ink, k, 112, 4);
      polygon('#193d34', [76, 215], [166, 206], [147, 274], [156, 312], [188, 405], [66, 450], [92, 291]);
      for (const [u,y] of [[96,214],[144,208]]) circle(dress,u,y,25);
      polygon('#427453',[79,236],[111,257],[105,328],[97,280]);
      polygon('#26585a', [74, 431], [144, 373], [190, 527], [151, 706], [22, 753]);
      for (let i = 0; i < 10; i++) {
        polygon(
          i % 2 ? '#b79d45' : '#395449',
          [61 + i * 10, 445],
          [65 + i * 10, 457],
          [46 + i * 12, 725 - i * 3],
          [42 + i * 12, 727 - i * 3]
        );
        p.fillStyle = i % 2 ? '#b39b56' : '#447883';
        p.fillRect(62, 508 + i * 20, 99, 6);
      }
      for (let i = 0; i < 3; i++) {
        const x = 251 - i * 11,
          y = 79 + i * 102;
        polygon(ink, [145, 395], [x - 6, y], [x + 3, y], [159, 401]);
        circle(ink, x, y, 7);
        circle('#c9ab7d', x - 3, y + 12, 5);
      }
      polygon(skin, [77, 430], [107, 384], [165, 524], [113, 583], [76, 487]);
      polygon(skin, [137, 397], [163, 365], [226, 507], [196, 580], [161, 516]);
      for (const [x, y] of [
        [127, 554],
        [203, 538]
      ]) {
        polygon(ink, [x - 12, y], [x + 13, y], [x + 9, y + 100], [x - 42, y + 140], [x - 46, y + 131], [x - 9, y + 84]);
      }
      for (let i = 0; i < 14; i++) circle('#743b2c', 67 + i * 2, 131 + i * 4, 12 - i * .34);
      polygon('#ab4450', [103, 138], [130, 136], [115, 145]);
      polygon('#cda77b', [116, 108], [107, 131], [123, 126]);
      for (let i = 0; i < 6; i++) circle('#d8bc8d', 88 + i * 12, 179 + Math.sin(i * .62) * 9, 3);
      for (let j=0;j<3;j++) {
        const u=237-j*17, v=150+j*70;
        polygon(ink,[147,368],[u-4,v],[u+4,v],[158,376]);
        circle('#937656',u,v,5);
      }
      p.fillStyle = '#e0dbcc';
      // The Jackson mural has a stepped edge, three ballplayers and
      // a blue-edged red inscription. Keep the unpainted brick clear.
      polygon('#f0e9d7',[272,0],[666,0],[666,152],[892,152],[892,295],[951,295],[951,344],[1021,344],[1021,767],[430,767],[430,500],[368,500],[368,341],[272,341]);
      polygon('#779abb',[272,0],[701,0],[573,114],[348,232],[272,219]);
      polygon('#ad3a4c',[422,22],[665,22],[665,150],[529,150],[529,433],[362,433],[362,310],[467,310]);
      polygon('#492933',[542,23],[653,24],[653,320],[544,320],[544,485],[399,484],[399,429],[502,429],[502,136]);
      for (const [x,y,s,col] of [[404,93,1.16,'#717774'],[839,295,.93,'#363c41'],[680,445,.94,'#52575a']]) {
        p.save(); p.translate(x,y); p.scale(s,s);
        circle(col,0,0,37); circle('#bdb6a3',-10,9,25);
        polygon(col,[-62,-11],[-10,-18],[6,-42],[39,-12],[7,-7]);
        polygon(col,[-26,38],[22,30],[55,87],[38,190],[13,229],[-47,214],[-36,112],[-96,136],[-125,116],[-123,97],[-66,92]);
        polygon('#b5b6ae',[-18,41],[12,47],[37,97],[18,155],[-12,103],[-74,125],[-81,105]);
        polygon(col,[-32,176],[32,211],[13,359],[-6,359],[-18,249],[-84,337],[-104,321]);
        polygon('#4b5050',[-122,118],[-117,128],[-209,256],[-217,242]);
        for(let i=0;i<6;i++) circle('#deddd8',13,65+11*i,2.7);
        p.restore();
      }
      p.fillStyle='#acc4d3'; p.fillRect(553,126,328,114);
      p.fillStyle='#943343'; p.font='bold 95px serif';
      p.fillText('SMOKIES',717,184,313);
      p.fillStyle='#eee5d8'; p.font='bold 32px sans-serif';
      p.fillText('WELCOME',439,521,151); p.fillText('HOME',445,559,136);
      for (let y=12;y<768;y+=15) {
        p.fillStyle='#40262926'; p.fillRect(0,y,1024,2);
      }
    },
    0
  );
  mat.alphaTest = .42;
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
  function panel(x, y, w, h, start, end) {
    const geo = new T.PlaneGeometry(w, h),
      uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (start + (end - start) * uv.getX(i)) / 1024);
    return geo
      .rotateY(angle)
      .translate(a[0] + x * Math.cos(angle) + .023 * Math.sin(angle), y, a[1] - x * Math.sin(angle) + .023 * Math.cos(angle));
  }
  const m = new T.Mesh(mergeGeometries([panel(3.845, 24.07, 1.19, 2.403, 0, 258), panel(13.37, 24.96, 4.29, 4.18, 269, 1024)]), mat);
  m.name = 'jackson_painted_panels';
  m.receiveShadow = true;
  mesh.add(m);
}

function pubPlan(W) {
  const lot = W.city.parts[104][0][0];
  const corner = i => {
    const x = lot[i] / 10 - 207.4,
      z = lot[i + 1] / 10 + 855.6;
    return [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)];
  };
  return [corner(0), toJackson(11.56, 8.14), toJackson(start, setback), corner(8)];
}

export function centralWest(W, add) {
  const g = new Geo(),
    r = rng(101);
  const [A, B, C, E] = pubPlan(W);
  const D = toJackson(lower, setback);
  g.push(0, 0, 0, 0, central + Math.PI);
  g.push(0, 0, -setback);
  shop(g, r, -lower, -divide, 5, true);
  shop(g, r, -divide, -start, 6, false);
  g.pop();
  g.pop();
  entrance(g, C, B);
  jackson(g, r, B, A);
  roof(g, A, B, C, D, E);
  crossingLamp(g, W);
  pubDetails(g, A, B, C);
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'central_and_jackson_pub';
  mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    color: `
      // Worn paint on the brick reveals mortar and lighter repairs at grade.
      if (vM.w>22.5 && vM.w<23.5) {
        vec2 wall=vec2(vOb.x+vOb.z,vOb.y);
        float mottling=fbm(wall*vec2(.71,1.32));
        float course=vn(vec2(floor(wall.x*3.),floor(vOb.y*13.)));
        float scuff=(1.-smoothstep(22.81,23.76,vOb.y))*smoothstep(.49,.8,mottling+.21*course);
        diffuseColor.rgb*=.74+.35*mottling+.17*course;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.31,.25),scuff*.54);
      }
    `,
    emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);'
  });
  pubLettering(mesh, A, B, C, D);
  wallPaint(mesh, B, A);
  windows(mesh, A, B, C, D);
}

// Use the same corner and outward normal as the two yellow nosings.
export function pubWalk(W) {
  const [A, B, C] = pubPlan(W);
  function step([x, z], [u, v], offset, depth, length, y) {
    const angle = Math.atan2(z - v, u - x),
      s = Math.sin(angle),
      c = Math.cos(angle);
    const end = d => {
      const a = x + d * c + offset * s,
        b = z - d * s + offset * c;
      return [207.4 + a * Math.cos(turn) + b * Math.sin(turn), y, -855.6 - a * Math.sin(turn) + b * Math.cos(turn)];
    };
    return [...end(0), ...end(length), depth];
  }
  return [step(C, B, .346, 1.09, Math.hypot(C[0] - B[0], C[1] - B[1]), 23.008), step(B, A, .26, .67, 2.184, 22.943)];
}

// Painted glass on Central, etched medallions on the doors and a clear
// Christmas display on Jackson. Leave the cutouts open to the tree behind.
function windows(mesh, A, B, C, D) {
  const panels = [],
    r = rng(8377);
  function pane(a, b, x, y, z, w, h, u, v, du, dv) {
    const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const geo = new T.PlaneGeometry(w, h),
      uv = geo.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, (u + du * uv.getX(i)) / 1024, 1 - (v + dv * (1 - uv.getY(i))) / 1024);
    geo
      .rotateY(angle)
      .translate(a[0] + x * Math.cos(angle) + z * Math.sin(angle), y, a[1] - x * Math.sin(angle) + z * Math.cos(angle));
    panels.push(geo);
  }
  const mat = paintSign(
    1024,
    1024,
    '#172128',
    p => {
      p.clearRect(0, 0, 1024, 1024);
      function stroke(color, width, ...coords) {
        p.lineWidth = width;
        p.strokeStyle = color;
        p.beginPath();
        for (const [x, y] of coords) p.lineTo(x, y);
        p.stroke();
      }
      function dot(x, y, r, color) {
        p.fillStyle = color;
        p.beginPath();
        p.arc(x, y, r, 0, 7);
        p.fill();
      }
      function star(x, y, size) {
        for (let i = 0; i < 8; i++) {
          const a = i * .7854,
            l = i % 2 ? size * .66 : size;
          stroke('#fcf9ec', 2.6, [x, y], [x + Math.sin(a) * l, y + Math.cos(a) * l]);
        }
      }
      function painted(x, y, s) {
        p.save();
        p.translate(x, y);
        p.scale(s, s);
        p.fillStyle = '#141f24';
        p.fillRect(-211, -60, 422, 580);
        for (let i = 0; i < 510; i++) {
          const h = r() * 423,
            k = r() < .5 ? -1 : 1,
            u = k * r() * (39 + .36 * h);
          stroke(
            ['#2c6a46', '#49824f', '#5b9b59', '#86b66d'][i % 4],
            4 + r() * 13,
            [u * .63, h - 18],
            [u, h + 25],
            [u + k * 21, h + 16]
          );
        }
        for (let i = 0; i < 34; i++) {
          const h = 66 + r() * 350,
            u = (r() - .5) * (.65 * h + 51);
          dot(u, h, r() * 4 + 2, i % 3 ? '#fff4c8' : '#f6b668');
        }
        for (const k of [-1, 1]) {
          stroke('#862934', 26, [0, 15], [k * 62, -13], [k * 58, 11], [0, 14], [k * 58, 88]);
          stroke('#da5151', 5, [k * 16, 3], [k * 51, -12], [k * 53, 5], [k * 13, 9], [k * 46, 68]);
        }
        dot(0, 11, 19, '#b9343f');
        for (const [u, v] of [
          [-138, 42],
          [96, 148],
          [-102, 219],
          [155, 316],
          [-169, 387]
        ])
          star(u, v, 22);
        p.restore();
      }
      painted(219, 68, 1);
      painted(214, 613, .78);
      // The next light has a wreath and ribbon around its clear centre.
      for (let i=0;i<130;i++) {
        const a=i*.495, rad=112+r()*21;
        dot(214+rad*Math.sin(a),789+rad*Math.cos(a),7+r()*7,['#315745','#8d9465','#f2e0ad'][i%3]);
      }
      for (const k of [-1,1]) stroke('#922b32',22,[214,668],[214+k*53,649],[214+k*35,688],[214,668],[214+k*59,774]);
      for (const [x, y, l] of [
        [490, 135, 17],
        [577, 52, 20],
        [735, 92, 31],
        [689, 321, 26],
        [524, 244, 22],
        [751, 413, 24],
        [584, 383, 16]
      ])
        star(x, y, l);
      for (let i = 0; i < 78; i++) dot(468 + r() * 318, 19 + r() * 446, 1 + r() * 3, '#f7eacd');
      for (let i = 0; i < 370; i++) {
        const h = r() * 301,
          u = 613 + (r() - .5) * (.64 * h + 31);
        dot(u, 180 + h, 1 + r() * 5, ['#f1c479', '#c7b898', '#475f4c', '#e8d5b0'][i % 4]);
      }
      p.save();
      p.translate(652, 740);
      for (const radius of [141, 128, 95, 86]) {
        p.strokeStyle = '#a29174';
        p.lineWidth = 3;
        p.beginPath();
        p.arc(0, 0, radius, 0, Math.PI * 2);
        p.stroke();
      }
      p.fillStyle = '#c7b18b';
      p.font = 'bold 36px Georgia, serif';
      p.fillText('JIG & REEL', 0, 0, 225);
      for (let i = 0; i < 56; i++) dot(108 * Math.cos(i * .1122), 108 * Math.sin(i * .1122), 4, '#ae9d80');
      p.restore();
    },
    'totalEmissiveRadiance += diffuseColor.rgb * .23;',
    0
  );
  mat.alphaTest = .46;
  const w = Math.hypot(B[0] - C[0], B[1] - C[1]);
  pane(D, C, lower - start - 1.34, 24.67, .208, 1.768, 1.944, 9, 11, 418, 508);
  pane(D, C, lower - start - 4.33, 24.21, .186, 2.21, 2.44, 52, 570, 324, 440);
  pane(B, A, 1.13, 24.67, .273, 1.58, 1.89, 458, 7, 341, 484);
  for (const k of [-1, 1]) pane(C, B, w / 2 + .095 + (k * (w - .901)) / 4, 24.548, -.027, .427, .427, 496, 584, 312, 312);
  const m = new T.Mesh(mergeGeometries(panels), mat);
  m.name = 'pub_window_paint';
  m.receiveShadow = true;
  mesh.add(m);
}
