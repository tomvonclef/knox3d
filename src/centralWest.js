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
const centralBoardY = 26.711, centralBoardAngle = -.023;
const dark = '#232935', red = '#ae4555';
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
  iron(g, '#1b1d25').box(x, top - .322, .121, w, .117, .213);
  for (const [h, z, d] of [[.137,.293,.098],[.181,.268,.07],[.275,.212,.094]]) {
    iron(g, '#41424a').box(x, top-h, z, w, .033, d);
  }
  for (let i=0; i<Math.floor(w/.31); i++)
    iron(g, '#473f3c').box(x-w/2+.15+i*.31,top-.371,.23,.046,.031,.027);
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
    // From the wreath to the entrance the pane widths and timber
    // surrounds are specific to the pub. See pubDetails below.
    if (!left && i >= 2) continue;
    const door = left && i === 1;
    const width = door ? 1.757 : span - .457;
    display(g, r, wall, x, width, foot, head, door ? 0 : 2, trim);
    if (door) {
      iron(g, trim).box(x, (foot + head) / 2, -.104, .093, head - foot, .131);
      iron(g, '#a58857').box(x + .139, foot + 1.1, -.049, .048, .49, .139);
    }
  }
  brick(g, color); solid(g, wall, -.247, .247);
  roofline(g, mid, w, left ? top : 27.633, left ? trim : dark);
  iron(g, trim).box(mid, head + .073, .049, w, .142, .242);
  if (left) return;
  // The left end of the fascia rises slightly relative to its right end.
  iron(g).box(b - 3.985, centralBoardY, .025, 5.934, .553, .064, 0, 0, centralBoardAngle);
  g.box(b - 6.44, 25.865, .135, 12.88, .218, .387);
  g.box(b - 6.44, 25.989, .172, 12.88, .062, .53);
  // Sloping brass pole and the ochre flag seen just south of the door.
  iron(g, '#9c8151').bar([-28.69, 25.784, .049], [-28.69, 27.263, 1.46], .026, 7);
  g.set('#c99542', .89, 0, 0, 14)
    .quad([-28.69, 27.221, 1.431], [-28.69, 26.58, .792], [-28.384, 25.381, .883], [-28.275, 25.627, 1.007]);
}

// Number 101. Keep the two door leaves behind the corner piers. The
// transom and both display windows wrap around the short diagonal.
function entrance(g, a, b) {
  const w = along(g, a, b),
    x = w / 2 + .118,
    foot = 23.008,
    head = 25.708;
  const opening = w - .901,
    leaf = opening / 2;
  const wall = rect(0, 21.78, w, 27.595);
  wall.holes.push(hole(x, foot, opening, head - foot));
  brick(g);
  solid(g, wall, -.288, .288);
  const line = (x, y, z, w, h) => {
    g.set('#913038', .56, 0, -.07);
    for (const k of [-1, 1]) {
      g.box(x + (k * w) / 2, y, z, .019, h, .019);
      g.box(x, y + (k * h) / 2, z, w + .019, .019, .019);
    }
  };
  for (const k of [-1, 1]) {
    const u = x + (k * leaf) / 2;
    iron(g).box(u, foot + 1.06, -.214, leaf - .009, 2.12, .132);
    g.set('#101926', .29, .06).box(u, foot + 1.436, -.137, leaf - .19, 1.055, .027);
    for (const dx of [-.168, .168]) iron(g,'#191e28').box(u+dx,foot+.461,-.135,.223,.363,.021);
    for (const h of [.351,1.122,1.88]) iron(g,'#716658').cyl(u+k*leaf*.488,foot+h,-.126,.012,.127,8);
    line(u, foot + 1.436, -.11, leaf - .229, 1.077);
    for (const dx of [-.168, .168]) line(u + dx, foot + .461, -.111, .229, .369);
    iron(g, '#675137').box(x + k * .054, foot + .782, -.079, .025, .175, .052);
    for (const h of [.718, .849]) iron(g, '#94754b').sph(x + k * .054, foot + h, -.047, .023, 8, 5, 1.35);
    iron(g).box(x + k * (leaf + .105), 24.31, .064, .212, 2.94, .278);
    for (const y of [23.06, 25.581]) g.box(x + k * (leaf + .105), y, .075, .264, .171, .319);
    iron(g).box(w / 2 + k * (w / 2 - .148), 24.34, .049, .343, 2.788, .173);
    for (let i = 0; i < 9; i++) {
      const corner = w / 2 + k * (w / 2 - .046), h = 26.046 + i * .143;
      brick(g).box(corner,h,.044,.132,.073,.148);
      g.set('#672837').box(corner,h-.062,.028,.099,.059,.058);
    }
    iron(g).bar([w / 2 + k * .668, 27.168, .012], [w / 2 + k * .668, 27.153, .41], .021, 6);
    const light = w / 2 + k * .668;
    g.cyl(light, 27.044, .41, .066, .219, 12);
    g.cyl(light, 26.925, .41, .137, .154, 18, .53, 0, 0, k * .34);
    g.cyl(light, 26.858, .41, .14, .022, 18, 1, 0, 0, k * .34);
  }
  g.set('#111923', .39, .1, -.04).box(x, 25.38, -.17, opening, .656, .078);
  iron(g).box(x, 25.131, -.049, opening+.114, .102, .25);
  for (const h of [25.206,25.609]) g.box(x,h,-.081,opening,.05,.107);
  for (const u of [x-leaf,x,x+leaf]) g.box(u,25.395,-.081,.044,.412,.107);
  g.box(w/2,25.811,.121,w+.025,.257,.385).box(w/2,25.963,.172,w+.079,.054,.53);
  g.box(w/2,25.91,.339,w+.039,.037,.089);
  g.box(w / 2, 22.826, .346, w + .098, .364, 1.09);
  g.set('#ffc312', .73, 0, .18).box(w / 2+.225, 22.855, .896, w - .962, .168, .032);
  roofline(g, w / 2, w + .204, 27.624, dark);
  g.pop();
}

// A pair of round lights, black-framed door and painted brickwork in the
// view toward the railway warehouses. The lettering is visible at the
// left edge of that photograph. No old coat of arms is copied here.

function jackson(g, r, a, b) {
  const w = along(g, a, b), wall = rect(0, 21.4, w, 27.683);
  wall.holes.push(hole(1.043,23.745,1.71,1.84));
  iron(g).box(1.043,24.665,-.354,1.861,1.94,.13);
  g.box(1.298,25.794,.119,2.596,.25,.38).box(1.298,25.938,.172,2.596,.062,.53);
  g.box(1.092, 22.802, .26, 2.184, .282, .67);
  g.set('#fcc11d').box(.415, 22.892, .605, 1.03, .1, .031);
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
  roofline(g, w / 2, w, 27.651, dark);
  iron(g, '#332d29').box(3.21, 26.598, .024, 5.503, .487, .064);
  for (const x of [11.7, 13.763, 18.49]) {
    iron(g).bar([x, 26.477, .029], [x, 26.817, .548], .027, 6).bar([x, 26.817, .548], [x, 26.741, .793], .032, 6);
    g.cyl(x, 26.608, .793, .171, .204, 12, .253, -.414);
  }
  g.pop();
}

function roof(g, A, B, C, D, E) {
  // Small timber roof and clerestory behind the Jackson parapet.
  g.push(-20.284,28.298,12.316,0,-4.31);
  for (const k of [-1, 1]) {
    iron(g, '#696664').box(k * .816, .49, -.43, 1.835, .091, 4.1, 0, 0, -k * .442);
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
  // The old plant envelope overlapped the timber clerestory. Keep a
  // low cabinet beyond the posts so both gable ends remain exposed.
  for (const [s, z, w, l, y] of [[22.408, 15.58, 1.986, 4.823, 27.344], [29.62, 21.953, 1.24, 2.66, 28.24],
    [25.51, 25.816, 1.92, 1.817, 28.48], [31.35, 25.367, 1.494, 1.78, 28.48]]) {
    g.roofUnit(() => {
      g.set('#9c9589', .78, .29).box(s, (y + 26.3) / 2, z, w, y - 26.3, l);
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
  function panel(from, to, u, h, depth, width, height, left, top, pixels, round = false, tilt = 0) {
    const angle = Math.atan2(from[1] - to[1], to[0] - from[0]);
    const g = round ? new T.CircleGeometry(width / 2, 48) : new T.PlaneGeometry(width, height);
    const uv = g.attributes.uv, rows = Math.round(pixels * height / width);
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (left + uv.getX(i) * pixels) / size, 1 - (top + (1 - uv.getY(i)) * rows) / size);
    }
    g.rotateZ(tilt).rotateY(angle).translate(from[0] + u * Math.cos(angle) + depth * Math.sin(angle), h,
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
      p.lineWidth = 4.8;
      p.strokeRect(39, top + 7, 946, rows - 14);
      fascia(p, text, 507, top + rows * .51, 835, rows * .424);
    };
    plaque('A TRADITIONAL MUSIC PUB', 24, panel(b, a, 3.21, 26.598, .064, 5.487, .475, 32, 24, 960));
    plaque('BOYD’S JIG & REEL', 192, panel(d, c, lower - start - 3.985, centralBoardY, .068, 5.927, .542, 32, 192, 960, false, centralBoardAngle));
    panel(c, b, corner - .028, 26.633, .079, 1.153, 1.153, 16, 400, 600, true);
    roundel(p, 316, 700, 298);
    p.fillStyle = '#e8c58b';
    const rows = panel(c, b, corner+.051, 25.752, .321, .394, .164, 656, 448, 336);
    p.lineWidth = 9;
    p.strokeStyle = '#bc995c';
    const y = 448 + rows / 2;
    for (const x of [738,910]) {
      p.beginPath(); p.moveTo(x-11,y-29); p.lineTo(x,y-48); p.lineTo(x,y+49); p.stroke();
    }
    p.beginPath(); p.ellipse(824,y,18,42,0,0,2*Math.PI); p.stroke();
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
function pubDetails(g, A, B, C, W) {
  const r = rng(8378);
  function bulbs(width) {
    const n = Math.round(width / (width>3 ? .355 : width>2.55 ? .233 : .293));
    for (let i = 0; i < n; i++) {
      const x = ((i + .5) * width) / n;
      iron(g).box(x, 25.964, .442, .022, .068, .021);
      g.set('#e8d8bb', .54, 0, -.35).sph(x, 25.925, .451, .015, 5, 3, 1.61);
    }
  }
  // Place each short iron foot on the graded walk. The hanging
  // baskets on the other return keep their bracket heights.
  function floorBasket(a,b,x,z,wide) {
    const angle = Math.atan2(b[1]-a[1],b[0]-a[0]);
    const ground = (p,q) => {
      const u=a[0]+p*Math.cos(angle)-q*Math.sin(angle);
      const v=a[1]+p*Math.sin(angle)+q*Math.cos(angle);
      return W.walkAt(207.4+u*Math.cos(turn)+v*Math.sin(turn),
        -855.6-u*Math.sin(turn)+v*Math.cos(turn));
    };
    basket(x,ground(x,z)+.013,z,wide,ground);
  }
  function basket(x, y, z, wide = .51, ground) {
    g.set('#1e2122').cyl(x, y + .216, z, wide * .51, .43, 14, .908);
    for (const h of [.05, .206, .39]) iron(g, '#45454b').tor(x, y + h, z, wide * .53, .018, 4, 16);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      const u=x+.52*wide*Math.sin(a),v=z+.52*wide*Math.cos(a);
      const base=ground ? ground(u,v)-.003 : y+.0095;
      iron(g).box(u,(base+y+.3765)/2,v,.026,y+.3765-base,.027);
      g.tor(u,y+.358,v,wide*.101,.012,4,10,0,a);
    }
    for (let j = 0; j < 56; j++) {
      const a = r() * 6.28,
        rad = r() * wide * .54,
        u = x + Math.sin(a) * rad,
        v = z + Math.cos(a) * rad;
      g.set(j % 3 ? '#3b5631' : j % 2 ? '#e1e1c6' : '#d5b2bf', .92).sph(
        u,
        y + .42 + r() * .09,
        v,
        .022 + r() * .018,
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
      g.set(i % 2 ? '#172620' : '#141e1a', .98).cyl(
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
        g.set(j % 3 ? '#c4a36d' : '#684938', .56, .14, -.31).sph(
          x + Math.sin(a) * size * (.248 - i * .032),
          y + size * (.034 + i * .127),
          z + Math.cos(a) * size * (.248 - i * .032),
          .026,
          5,
          3
        );
      }
    }
    for (const k of [-1, 1]) g.set('#bfa478').box(x + k * .057, y + size * .91, z + .111, .133, .087, .038, 0, 0, k * .49);
  }
  const w = along(g, C, B);
  bulbs(w);
  // Dark glazed transom, weatherstrip and an inset brass letter flap.
  for (const u of [.588,1.359,2.138]) iron(g, '#31343b').box(u,25.421,-.092,.031,.573,.037);
  for (const u of [.669,1.476]) {
    iron(g,'#191d22').box(u+.302,23.992,-.101,.564,.266,.012);
    iron(g,'#525359').box(u+.302,24.032,-.086,.526,.212,.013);
  }
  for (let i = 0; i < 23; i++) {
    const u = .621 + r() * 1.442;
    g.set(i % 2 ? '#212732' : '#242934', .62, .09, .021).box(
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
  iron(g,'#191d23').box(.422,23.853,.214,.115,.093,.116);
  g.set('#e7cbb0').box(.433,23.887,.276,.039,.032,.01);
  g.set('#ae3828').box(.433,23.832,.276,.044,.016,.01);
  g.set('#d5d1bf').box(2.015,24.312,-.049,.157,.096,.022);
  g.set('#e3e4da').box(2.015,24.926,-.049,.163,.071,.022);
  g.set('#5b575a', .44, .27).box(.293, 23.626, .274, .131, .047, .138);
  for (const k of [-1, 1]) {
    const x = w / 2 + .143 + k * .415;
    iron(g, '#635e55').tor(x, 24.556, -.093, .196, .011, 5, 28, 0);
    garland(x, 24.556, -.068, .165);
    g.set('#f4e7c9').box(x,24.108,-.072,.197,.271,.018);
    g.set('#ba3241').box(x,24.108,-.055,.166,.247,.018);
    for (let j=0;j<4;j++) g.set('#fff6d9').box(x,24.163-j*.028,-.039,.112-.015*j,.014,.009);
    for (let j=0;j<6;j++) g.set('#ede6d8').box(x-.071+j*.029,24.002,-.041,.014,.016,.011,0,0,-.38);
    iron(g, '#55433b').box(x, 24.809, -.081, .016, .317, .016);
    floorBasket(C,B,w / 2 + k * 1.259,.883,.542);
    for (let i = 0; i < 5; i++) iron(g, '#403938').box(w / 2 + k * (w / 2 - .13 + i * .042), 24.385, .171, .021, 2.63, .052);
  }
  iron(g).bar([w / 2, 25.696, .125], [w / 2, 25.414, .125], .016, 6);
  g.cyl(w / 2, 25.362, .125, .114, .078, 6, .45);
  g.set('#695f58', .39, .13, -.22).cyl(w / 2, 25.217, .125, .045, .172, 6, 1.929);
  for (const k of [-1,1]) iron(g).bar([w/2+.092*k,25.311,.153],[w/2+.036*k,25.126,.153],.011,6);
  iron(g).cyl(w/2,25.128,.125,.062,.021,6);
  g.set('#ffe5ae',.37,.1,-.521).sph(w/2,25.237,.202,.011,5,4,1.5);
  g.pop();
  along(g, B, A);
  bulbs(2.596);
  // Profiled stiles, raised panel and sill around the Jackson opening.
  iron(g).box(1.126,23.284,.035,2.251,.916,.068);
  for (const [u,width] of [[.091,.182],[2.082,.382]]) {
    iron(g).box(u,24.661,.034,width,2.059,.083);
    for (const k of [-1,1]) g.box(u+k*(width/2-.025),24.661,.094,.037,2.059,.071);
  }
  for (const h of [23.717,25.619]) iron(g).box(.989,h,.085,1.793,.075,.158);
  iron(g).box(.928,23.706,.138,1.804,.049,.203);
  g.set('#080f18',.67,.04).box(1.043,24.667,-.245,1.821,1.935,.076);
  for (const u of [.207,1.876]) iron(g,'#171e29').box(u,24.667,-.123,.043,1.845,.317);
  for (const u of [.233,1.839]) iron(g,'#292c35').box(u,24.667,.046,.054,1.845,.044);
  for (const [w,h,d,color] of [[1.626,.354,.09,'#494148'],[1.54,.31,.102,dark],[1.458,.25,.117,'#8d3a41'],[1.414,.216,.127,'#1d222d']])
    iron(g,color).box(.884,23.444,d,w,h,.018);
  // A second, unpainted tree is visible behind the snowflakes.
  tree(.949,23.755,-.179,1.267);
  const needles = rng(2525);
  for (let j=0; j<186; j++) {
    const t=needles(), u=.951+(needles()-.5)*(.83-.53*t), h=23.77+1.22*t;
    g.set(['#75694f','#324437','#a79b7d','#34453b'][j%4],.79)
      .tri([u-.042,h-.04,.04],[u+.048,h-.05,.036],[u,h+.092,.038]);
    if (j%3===0) g.set('#ffdb98',.42,.1,-.98).sph(u,h,.048,.011,5,3);
  }
  for (const [x,y,w,h,color] of [
    [.333,24.881,.264,.272,'#aaa88d'], [1.574,24.419,.372,.419,'#dab568'],
    [1.171,24.048,.303,.274,'#e7dcbc'], [.332,24.303,.234,.275,'#639378'],
    [.368,23.977,.271,.188,'#33613c']
  ]) {
    g.set('#e4dfc7').box(x,y,.07,w,h,.013);
    g.set(color).box(x,y+.021,.08,w*.8,h*.516,.011);
    for (let j=0;j<4;j++) g.set('#38554b').box(x,y-h*(.22+.067*j),.089,w*.79,.009,.006);
  }
  iron(g).box(1.943,24.284,.119,.237,.237,.153);
  g.box(1.943,24.391,.161,.257,.044,.149,-.36);
  floorBasket(B,A,2.478,.438,.618);
  for (let i=0;i<5;i++) g.set('#365031').cyl(2.478,23.327+i*.063,.438,.126-i*.022,.127,8,.51);
  // Wall wash, conduit, street cabinets and a hinged gate at the alley.
  metalLamp(g,3.475,26.261);
  for (let i = 0; i < 22; i++) iron(g).box(19.51 + i * .169, 23.82, .25, .041, 2.08, .044);
  for (const y of [23, 24.71]) iron(g).box(21.29, y, .25, 3.62, .064, .059);
  g.pop();
  g.push(0, 0, 0, 0, central + Math.PI).push(-start, 0, -setback);
  g.push(-12.88, 0, 0);
  bulbs(12.88);
  g.pop();
  // The camera sees Central nearly edge on. Keep the panes close to
  // the wall plane so the returns do not hide the painted glass.
  iron(g).box(-2.56,24.258,.019,5.107,2.872,.05);
  iron(g,'#4a4949').box(-2.56,22.722,.139,5.104,.344,.354);
  iron(g,'#171d26').box(-10.943,24.351,.029,3.366,2.664,.026);
  for (const y of [24.901,25.003]) iron(g).box(-10.943,y,.113,3.107,.072,.096);
  iron(g).box(-7.033,24.504,.122,1.121,.067,.115);
  iron(g).box(-10.93,22.889,.067,2.94,.371,.094);
  for (const u of [-12.306,-9.545]) g.box(u,24.223,.093,.064,2.602,.072);
  for (const [u,w] of [[-1.255,2.446],[-7.037,1.142],[-10.93,2.963]]) {
    g.set('#131924',.39,.12).box(u,24.634,.049,w,1.965,.018);
    for (const k of [-1,1]) {
      iron(g).box(u+k*(w/2+.063),24.345,.069,.126,2.661,.121);
      g.box(u,24.634+k*1.01,.071,w+.254,.092,.115);
    }
    for (const h of [23.202,23.326,23.514]) g.box(u,h,.061,w+.123,.046,.095);
  }
  for (let i=0;i<8;i++) iron(g,'#2e3038').box(-4.832+i*.247,24.28,.056,.022,2.72,.019);
  iron(g,'#514843').box(-4.063,24.181,.097,.346,.722,.101);
  g.set('#f8cd77',.48,0,-.56).box(-4.063,24.181,.157,.294,.59,.024);
  iron(g,'#505056').box(-5.81,24.218,.053,.267,.201,.059);
  // One long zinc flower box hangs below the painted display.
  iron(g,'#262c32').box(-1.717,23.612,.223,2.825,.257,.274);
  iron(g,'#504b44').box(-1.717,23.743,.223,2.872,.041,.311);
  for (let j=0;j<28;j++) iron(g).box(-3.061+j*.102,23.597,.374,.015,.318,.026);
  for (let i=0;i<162;i++) {
    const x=-3.189+r()*2.883, z=.287+r()*.085;
    g.set(i%9===0?'#ebd58e':['#273a27','#4a5132','#33442d','#485c3b'][i%4]).sph(x,23.768+.087*r(),z,.032,5,3);
  }
  for (let i=0;i<23;i++) {
    const x=-.298-i*.126, z=.377+r()*.04, end=23.258+r()*.559;
    g.set('#4d6138',.82).bar([x,23.806,z],[x+.056,end,z+.053],.011,4,.25,true);
    for (let j=0;j<9;j++) {
      const h=end+(23.806-end)*r(), u=x+.053+r()*.086;
      g.set(['#40562e','#51624c','#939570'][j%3]).tri([u-.072,h,z],[u+.03,h+.034,z+.064],[u,h-.058,z+.069]);
    }
  }
  // Framed panels, splayed legs, tabletop and a second planter along Central.
  for (const u of [-5.06,-6.812]) {
    iron(g,'#1d2124').cyl(u,23.539,1.643,.39,.044,20);
    g.cyl(u,23.181,1.643,.044,.702,10);
    for (const k of [-1,1]) g.bar([u,23.136,1.643],[u+k*.32,22.793,1.643],.024,6);
  }
  for (let j=0;j<4;j++) basket(-4.18-j*.46,23.27,.916,.39);
  iron(g).box(-4.99,23.39,.9,2.244,.121,.328);
  for (const x of [-4.18, -5.41, -6.328, -7.08]) {
    for (const k of [-1, 1]) {
      iron(g).box(x + k * .189, 23.348, 1.164, .025, .957, .026, 0, 0, k * .047);
      g.box(x + k * .164, 23.079, 1.561, .024, .478, .027);
    }
    for (const h of [23.58, 23.791]) iron(g).box(x, h, 1.164, .394, .036, .044);
    g.box(x, 23.31, 1.34, .398, .038, .418);
  }
  for (let i=0; i<15; i++) iron(g).box(-4.09-i*.162,23.244,.911,.021,.999,.021);
  for (const y of [22.984, 23.661]) iron(g).box(-5.224,y,.911,2.338,.028,.028);
  for (const x of [-4.45,-5.66]) {
    iron(g).box(x, 23.242, .517, .371, .05, .355);
    for (const k of [-1, 1]) g.box(x + k * .166, 23.184, .386, .034, .816, .037);
  }
  iron(g, '#c7aa72').bar([-6.31,25.772,.078], [-6.31,26.712,1.715], .022, 7);
  // Fold the stripes across the suspended cloth. The blue canton and
  // stars follow the same pleats as the outer red and white stripes.
  const cloth = (u,t) => [-6.31 + t*.285 + .065*Math.sin(u*11+t*2),
    26.677 - u*.568 - 1.103*t, 1.697 - u*.452 + .701*t + .072*Math.sin(u*12+t)];
  for(let j=0; j<13; j++) {
    const a=j/13, b=(j+1)/13;
    for(let k=0; k<10; k++) {
      const u=k/10, v=(k+1)/10;
      g.set(j<7 && k<4 ? '#152040' : j%2 ? '#efe4cd' : '#942531').quad(
        cloth(u,a),cloth(u,b),cloth(v,b),cloth(v,a));
      if(j<7 && k<4) {
        const [x,y,z]=cloth((u+v)/2,(a+b)/2);
        g.set('#dddacc').sph(x+.011,y,z+.009,.015,4,3);
      }
    }
  }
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
      // Use curved brush contours for the face, dress and seated pose.
      function contour(color,x,y,...segments) {
        p.beginPath(); p.moveTo(x,y);
        for (let i=0;i<segments.length;i+=6) p.bezierCurveTo(...segments.slice(i,i+6));
        p.closePath(); p.fillStyle=color; p.fill();
      }
      contour('#283b38',79,366,42,408,81,577,48,694,81,727,162,706,180,621,205,543,127,373,79,366);
      for (let i=0;i<10;i++) {
        polygon(i%2?'#bc9c46':'#386782',[50+i*11,437],[56+i*11,441],[34+i*12,700-i*4],[28+i*12,698-i*4]);
        polygon('#c7ab5b',[47,520+i*19],[161,503+i*17],[162,508+i*17],[45,525+i*19]);
      }
      for (const [x,y] of [[210,79],[226,254],[246,352]]) {
        polygon(ink,[132,399],[x-4,y],[x+4,y],[153,410]);
        circle(ink,x,y,7);
        for(let j=0;j<3;j++) circle('#c8ad86',x-(x-144)*(.1+j*.258),y+(400-y)*(.1+j*.258),4);
      }
      contour(skin,82,115,101,113,111,134,135,153,166,179,163,246,150,273,
        132,236,88,247,53,213,50,158,83,174,82,115);
      contour(skin,57,202,43,293,33,341,10,409,6,428,11,447,13,458,
        16,431,25,407,33,395,73,293,82,229,57,202);
      contour(skin,138,347,160,403,177,363,172,292,184,263,184,242,178,234,168,279,123,340,138,347);
      contour('#203f38',52,209,79,191,104,172,127,211,140,167,171,184,152,241,
        110,311,145,357,166,423,136,394,114,435,110,454,92,427,73,421,57,467,
        39,363,96,322,77,235,58,245,42,239,52,209);
      contour(skin,120,433,160,372,178,457,210,499,241,537,206,610,190,581,
        184,536,107,538,120,433);
      contour(skin,61,458,94,377,115,473,148,512,162,544,143,609,110,600,
        128,545,35,531,61,458);
      for (const [x,y] of [[125,589],[196,580]]) {
        contour('#1a2321',x-15,y,x+3,y+13,x+15,y-3,x+17,y-10,
          x+17,y+71,x-42,y+99,x-92,y+131,x-65,y+77,x-11,y+70,x-15,y);
      }
      for (let i=0;i<15;i++) {
        circle(i%3?hair:'#a25a34',76+33*Math.sin(i*.48),94+45*Math.cos(i*.48),18);
      }
      p.save(); p.translate(87,105); p.rotate(-.29);
      contour(skin,-25,-24,-24,-54,39,-47,29,9,21,55,-28,47,-25,-24);
      for (const x of [-12,13]) {
        circle('#f8ebd3',x,-7,7); circle(ink,x+1,-8,4);
        polygon(hair,[x-10,-15],[x-5,-19],[x+8,-20],[x+8,-17]);
      }
      polygon('#b66848',[-5,-5],[-7,9],[2,7]);
      contour('#912636',-13,15,0,11,8,19,17,11,13,29,-2,34,-13,15);
      polygon('#fff3db',[-10,16],[13,15],[6,20],[-5,20]);
      polygon(dress,[-30,-39],[-17,-71],[16,-68],[32,-34],[8,-49]);
      circle('#244934',-3,-78,12); p.restore();
      for(let i=0;i<14;i++) {
        p.fillStyle='#e4e0bd27'; p.fillRect(31,196+16*i,108,3);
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
  const m = new T.Mesh(mergeGeometries([panel(3.926,24.02,1.104,2.312,0,258), panel(13.37, 24.96, 4.29, 4.18, 269, 1024)]), mat);
  m.name = 'jackson_painted_panels';
  m.receiveShadow = true;
  mesh.add(m);
}

// Fixtures on the two sidewalk returns. Ground the concrete plinths
// against the grade separately, because Central falls toward the south.
function streetFurniture(g, W) {
  const stand = (u,v,a) => {
    const x = 207.4 + u*Math.cos(turn) + v*Math.sin(turn);
    const z = -855.6 - u*Math.sin(turn) + v*Math.cos(turn);
    g.push(u, W.walkAt(x,z), v, 0, a);
  };
  stand(-16.42, 4.155, Math.PI);
  iron(g,'#23242b').box(0,.591,0,.794,1.213,.686);
  iron(g,'#393941').box(0,1.222,0,.849,.064,.731);
  for (const side of [-1,1]) {
    const x = side*.192;
    iron(g,'#38383c').box(x,.625,.352,.368,1.113,.023);
    for (let i=0; i<8; i++) iron(g,'#191c22').box(x,1.036-i*.022,.368,.305,.013,.012);
    iron(g,'#696269').box(x*.286,.586,.382,.011,.115,.031);
  }
  g.set('#d8caba').box(-.053,.806,.368,.074,.115,.009);
  g.pop();
  stand(-9.51,15.42,central);
  g.set('#4d4541',.94).cyl(0,.073,0,.495,.147,24);
  g.set('#655c51',.94,0,0,15).lathe([[.49,.133],[.661,.18],[.673,.202],
    [.696,.647],[.679,.699],[.607,.699],[.602,.609]],28);
  g.set('#312822',.95).cyl(0,.582,0,.607,.071,24);
  const r = rng(8377);
  for(let i=0; i<189; i++) {
    const a = i*2.4, d = Math.sqrt(r())*.442, x = d*Math.sin(a), z = d*Math.cos(a);
    const h = .771 + r()*.249 - d*.12;
    g.set('#33402b',.89).bar([x,.606,z],[1.23*x,h,1.23*z],.014,4,.41,true);
    for(let j=0; j<3; j++) {
      const u=1.21*x, v=1.21*z, y=h-.076*j, dx=.119*Math.sin(j*2.4+a), dz=.119*Math.cos(j*2.4+a);
      g.set(['#273627','#56542e','#3b4925','#18271e'][i%4]).quad(
        [u,y,v],[u+dx-dz*.43,y+.04,v+dz+dx*.43],[u+dx*1.37,y+.08,v+dz*1.37],
        [u+dx+dz*.43,y+.031,v+dz-dx*.43]);
    }
    if(i%4===0) g.set(i%3 ? '#e8ddd1' : '#dcc152').sph(x*1.23,h+.067,z*1.23,.042,5,3);
  }
  g.pop();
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
  streetFurniture(g, W);
  crossingLamp(g, W);
  pubDetails(g, A, B, C, W);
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
        diffuseColor.rgb*=.76+.35*mottling+.17*course;
        float bond=fract(vOb.y*12.82);
        diffuseColor.rgb*=.928+.16*smoothstep(.84,1.,bond);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.31,.25),scuff*.54);
      }
    `,
    emis: `
      if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);
      if (vM.w>22.5 && vM.w<23.5) {
        vec3 wash=vOb-vec3(-15.451,26.14,7.771);
        totalEmissiveRadiance+=vec3(1.,.42,.095)*.32*exp(-dot(wash,wash)*48.);
      }
    `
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
        p.fillRect(-274,-53,416,512);
        for (let i = 0; i < 510; i++) {
          const h = r() * 423,
            k = r() < .5 ? -1 : 1,
            u = k * r() * (56 + .42 * h);
          stroke(
            ['#165538','#357d45','#428d4d','#579856'][i%4],
            4 + r() * 13,
            [u*.49,h-25],
            [u,h+21],
            [u+k*33,h+18],
            [u+k*49,h+1]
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
      p.save(); p.beginPath(); p.rect(9,11,418,507); p.clip();
      painted(289,44,1.052);
      p.restore();
      painted(214,621,.83);
      // The narrow middle pane occupies its own unused strip of the atlas.
      p.fillStyle='#2b6040'; p.fillRect(832,26,178,476);
      for(let i=0;i<6;i++) {
        p.strokeStyle='#e9e3c4'; p.lineWidth=18;
        p.beginPath(); p.moveTo(837,50+i*71);
        p.bezierCurveTo(887,116+i*71,969,84+i*71,1005,101+i*71);
        p.stroke();
      }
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
      for (let i = 0; i < 181; i++) {
        const h = r() * 301,
          u = 613 + (r() - .5) * (.64 * h + 31);
        dot(u, 180 + h, 1 + r() * 5, ['#f1c479', '#c7b898', '#475f4c', '#e8d5b0'][i % 4]);
      }
      p.save();
      p.translate(652, 740);
      for (const radius of [141, 128, 95, 86]) {
        p.strokeStyle = '#605e58';
        p.lineWidth = 3;
        p.beginPath();
        p.arc(0, 0, radius, 0, Math.PI * 2);
        p.stroke();
      }
      p.fillStyle = '#726c5e';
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
  pane(D, C, lower - start - 1.307, 24.646, .069, 2.522, 1.908, 9, 11, 418, 508);
  pane(D,C,lower-start-7.037,24.602,.069,1.142,2.044,833,27,176,474);
  pane(D,C,lower-start-10.93,24.201,.071,2.953,1.367,52,570,324,440);
  pane(B,A,1.011,24.672,.072,1.618,1.828,458,7,341,484);
  for (const k of [-1, 1]) pane(C, B, w / 2 + .143 + k*.415, 24.556, -.027, .427, .427, 496, 584, 312, 312);
  const m = new T.Mesh(mergeGeometries(panels), mat);
  m.name = 'pub_window_paint';
  m.receiveShadow = true;
  mesh.add(m);
}
