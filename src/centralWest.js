// South Central and West Jackson. The low red pub turns across a short
// diagonal storefront. Its neighbor steps down 70 cm behind a lower
// parapet, though the two roofs share a continuous mapped outline.
import * as T from 'three';
import { glass, glassEye, streetGlass } from './oldCityGlass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Geo, propMat, rng } from './common.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { up } from './church.js';
import { fascia, roundel } from './pubLettering.js';
import { paintSign, wallArt } from './signs.js';
import { roofColor } from './roofColor.js';

const turn = .67, central = -Math.PI / 2 - Math.atan(.421);
const toJackson = (s, d) => [s * Math.cos(central) + d * Math.sin(central), d * Math.cos(central) - s * Math.sin(central)];
const lower = 45.36, divide = 30.236, start = 13.09, setback = 6.15;
const centralPaint = { center: -17.236, y: 26.683, width: 6.04, height: .572 };
const jacksonPaint = { center: 3.21, y: 26.598, width: 5.503, height: .487 };
const dark = '#232935', red = '#bd505e';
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
  const section = (y, h, n) => {
    wall.holes.push(hole(x, y, width, h));
    glazed(g, r, x, y + h / 2, width, h, n, 1, { frame: dark, blind: 0, on: .12 });
  };
  section(sill, upper - sill, Math.max(1, shape));
  section(upper + .085, head - upper - .085, Math.max(2, 2 * shape));
  iron(g, color).box(x, upper + .047, .018, width + .092, .088, .192);
  for (const k of [-1, 1]) g.box(x + k * (width / 2 + .049), (floor + head) / 2, .036, .113, head - floor, .19);
  if (door) {
    g.box(x, floor + .284, -.088, width, .476, .196);
    iron(g, '#a1865c').box(x + .29 * width, floor + 1.195, -.014, .056, .496, .121);
  } else {
    g.box(x, sill - .042, .085, width + .218, .098, .286);
  }
}

function paintedWall(g, wall, depth, { center, y, width, height }) {
  // The inscription replaces part of the street face. Leave the back
  // and the reveals intact, with no second skin beneath the paint.
  const shell = new T.ExtrudeGeometry(wall, { depth, bevelEnabled: false, curveSegments: 7 });
  const keep = [], normals = shell.attributes.normal;
  for (let i = 0; i < normals.count; i += 3) {
    if (normals.getZ(i) < .99) keep.push(i, i + 1, i + 2);
  }
  g.add(shell.setIndex(keep).toNonIndexed().translate(0, 0, -depth));
  // Both long borders follow the level brick courses and cornice.
  wall.holes.push(hole(center, y - height / 2, width, height));
  g.add(new T.ShapeGeometry(wall, 7).toNonIndexed());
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
  brick(g, color);
  if (left) solid(g, wall, -.247, .247);
  else paintedWall(g, wall, .247, centralPaint);
  roofline(g, mid, w, left ? top : 27.633, left ? trim : dark);
  iron(g, trim).box(mid, head + .073, .049, w, .142, .242);
  if (left) return;
  iron(g).box(b - 6.44, 25.865, .135, 12.88, .218, .387);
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
    glass(g, '#091622', -.108).box(u, foot + 1.436, -.137, leaf - .19, 1.055, .027);
    g.set('#64696e',.47,.19).box(u,foot+1.063,-.115,leaf-.219,.197,.01);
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
      g.set('#722733').box(corner-k*.021,h-.062,.028,.053,.059,.058);
    }
    // Aim both shades at the painted disk. The pivot stays on the
    // bracket and the mouth swings inward, clear of the gold outline.
    const light = w / 2 + k * .693 + .008;
    const y = 27.079 + k * .027;
    iron(g).bar([light,27.225,.012],[light,27.225,.392],.019,7);
    g.cyl(light,(y+27.225)/2,.392,.024,27.225-y,10);
    g.set('#454650',.48,.24,.16).sph(light,y,.392,.067,12,7,1.09);
    g.push(light,y,.392,0,0,-k*.381);
    g.lathe([[.045,-.018],[.066,-.053],[.113,-.091],[.138,-.158],
      [.141,-.192],[.133,-.199],[.122,-.186],[.092,-.108],[.045,-.079]],18);
    g.set('#4c4642',.37,.3,-.134).sph(0,-.113,0,.049,10,6,1.27);
    g.pop();
  }
  glass(g, '#101d2b', -.16).box(x, 25.38, -.17, opening, .656, .078);
  for (const dx of [-.57,-.441,.39,.54]) {
    iron(g,'#40505b').box(x+dx,25.406,-.118,.013,.339,.013,0,0,-.095);
  }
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

// The late view along Jackson shows a service entrance between the
// stepped mural and the second porthole. Locate both on the same wall.
function jackson(g, r, a, b) {
  const w = along(g, a, b), wall = rect(0, 21.4, w, 27.683);
  wall.holes.push(hole(1.043,23.745,1.71,1.84));
  iron(g).box(1.043,24.665,-.354,1.861,1.94,.13);
  g.box(1.298,25.794,.119,2.596,.25,.38).box(1.298,25.938,.172,2.596,.062,.53);
  g.box(1.092, 22.802, .26, 2.184, .282, .67);
  g.set('#fcc11d').box(.415, 22.892, .605, 1.03, .1, .031);
  display(g, r, wall, 8.07, 1.04, 22.911, 25.693, 0, dark);
  for (const [x,y,radius] of [[9.79,25.86,.705], [21.39,26.034,.562]]) {
    const p = new T.Path();
    p.absarc(x, y, radius-.055, 0, 2 * Math.PI, false);
    wall.holes.push(p);
    // Rolled outer lip, inset rebate and dark glass. Keep the bore
    // closed behind the ring from both grazing directions.
    g.push(x,y,0,Math.PI/2);
    iron(g,'#292731').lathe([[radius-.152,-.089],[radius-.157,.019],
      [radius-.108,.075],[radius-.056,.079],[radius,.028],[radius,-.01]],32);
    glass(g, '#101b20').cyl(0,-.105,0,radius-.109,.059,32);
    g.pop();
  }
  const door = 19.17;
  wall.holes.push(hole(door,22.906,1.32,2.774,1));
  iron(g,'#181b23').box(door,24.298,-.247,1.39,2.846,.09);
  g.box(door,24.1,-.182,1.185,2.351,.026);
  for (const s of [-1,1]) g.box(door+s*.603,24.221,-.133,.079,2.621,.206);
  iron(g,'#353843').box(door,25.327,-.098,1.246,.076,.129);
  g.box(door,22.926,-.085,1.311,.042,.256);
  for (const h of [24.012,24.37,24.958]) {
    iron(g,'#13151c').box(door+.374,h,-.115,.211,.11,.094);
    iron(g,'#797974').box(door+.374,h+.047,-.066,.233,.026,.122,-.24);
  }
  for (const [x,y,w,h] of [[.347,24.062,.198,.122],[.104,24.004,.129,.108],[-.059,23.787,.084,.135]])
    g.set('#b7b2a2').box(door+x,y,-.049,w,h,.014);
  iron(g,'#948a6e').cyl(door+.38,23.75,-.118,.053,.138,10,1,Math.PI/2);
  paintedWall(brick(g), wall, .288, jacksonPaint);
  roofline(g, w / 2, w, 27.651, dark);

  // Twin sweeps around the door head, risers, saddles and the elbow
  // between the service door and the dark round light.
  for (const [x,y,r,col] of [[19.99,27.061,.041,'#c7bd9e'],[20.15,26.895,.063,'#777477']]) {
    iron(g,col).cyl(x,(22.83+y-.39)/2,.105,r,y-.39-22.83,10);
    g.tor(x+.39,y-.39,.105,.39,r,10,8,0,0,Math.PI/2,Math.PI/2);
    g.bar([x+.39,y,.105],[23.187,y,.105],r,10);
    for (const h of [23.39,24.79,26.51]) iron(g,'#565355').cyl(x,h,.105,r+.015,.068,10);
    for (const u of [20.97,22.506]) g.cyl(u,y,.105,r+.015,.079,10,1,0,0,Math.PI/2);
  }
  iron(g,'#848176').cyl(20.442,23.673,.154,.052,1.53,10);
  g.tor(20.299,24.434,.154,.143,.052,8,10,0,0,0,Math.PI);
  for (const h of [23.176,23.724,24.175]) g.cyl(20.442,h,.154,.088,.119,10);
  // Painted utility cabinets at the far end, behind the exposed feeds.
  iron(g,'#812f36').box(23.998,24.198,.068,1.568,2.617,.177);
  for (const x of [23.302,23.487,23.701,23.845]) {
    iron(g,'#773932').cyl(x,25.166,.23,.034,3.908,8);
    iron(g,'#9c7863').box(x,24.618,.235,.119,.227,.117);
  }
  for (const y of [23.434,24.17,26.659]) iron(g).box(23.57,y,.272,.723,.059,.06);
  iron(g,'#582c29').box(24.337,24.151,.186,.736,2.301,.042);
  iron(g,'#947160').sph(24.1,24.006,.247,.041,8,5);
  for (const x of [12.6,15.46]) {
    iron(g,'#555043').cyl(x,26.769,.031,.083,.073,10,1,Math.PI/2);
    g.tor(x,26.761,.335,.284,.022,6,12,0,Math.PI/2,0,Math.PI);
    g.cyl(x,26.698,.619,.042,.139,8);
    iron(g,'#64615a').cyl(x,26.613,.619,.229,.123,16,.287);
    g.set('#e8d7a4',.52,.1,-1.5).cyl(x,26.543,.619,.205,.024,16);
  }
  // Recessed light along the underside of the coping.
  for (let i=0;i<19;i++) {
    const x=3.047+i*1.084;
    iron(g,'#191b21').box(x,27.221,.166,.107,.104,.144);
    g.set('#998b76',.58,.13,-.57).box(x+.542,27.241,.13,.962,.029,.079);
  }
  g.pop();
}

function roof(g, W, A, B, C, D, E) {
  // Small timber roof and clerestory behind the Jackson parapet.
  g.push(-20.284,28.298,12.316,0,-4.31);
  // The front beam sits higher than the parapet. Leave the gaps
  // between the white clerestory uprights open on both returns.
  // The far eave clears the coping in the close view. The lean of the
  // roof is estimated from its two visible rails, uprights stay vertical.
  const apex = .87, pitch = .386, run = 1.427, rise = run * Math.tan(pitch);
  const span = Math.hypot(run,rise)+.051, eave = apex-rise;
  g.push(.063,.123,0,.076);
  for (const k of [-1,1]) {
    g.set('#6f747a',.84).box(k*run/2,apex-rise/2,-.876,span,.109,4.992,0,0,-k*pitch);
    for (let j=1;j<=8;j++) {
      const z = 1.593-j*.546;
      iron(g,'#595e66').box(k*(run/2+.024),apex-rise/2+.05,z,span,.013,.025,0,0,-k*pitch);
    }
    iron(g,'#a27a56').box(k*run/2,apex-rise/2-.049,1.647,span,.126,.101,0,0,-k*pitch);
    iron(g,'#84654c').box(k*1.319,.198,-.876,.207,.157,4.992);
    iron(g,'#70513b').box(k*1.417,.131,-.876,.039,.059,4.992);
    g.box(0,.19,k===1?1.44:-3.24,2.714,.133,.172);
    const z=k===1?1.57:-3.32;
    g.set('#74553d').tri([-k*run,eave-.064,z],[k*run,eave-.064,z],[0,apex-.064,z]);
  }
  iron(g,'#55585c').box(0,apex+.045,-.876,.082,.042,4.992);
  for (let i=-8;i<=8;i++) {
    const h=apex-.316-Math.abs(i)*.158*Math.tan(pitch);
    iron(g,i%2?'#886445':'#936f4e').box(i*.158,.243+h/2,1.596,.15,h,.044);
  }
  g.pop();
  for (const k of [-1,1]) {
    for (const z of [-3.18,-2.09,-.94,.21,1.36]) {
      const top = .281 - .076*z, x = .063+k*1.272;
      iron(g,'#e8e7dc').box(x,top-1,z,.149,2,.162);
      iron(g,'#d3d3d2').box(x,top-.044,z,.174,.068,.191);
    }
    // Painted underside of the opposite eave seen through the openings.
    iron(g,'#576267').box(.063+k*1.136,.177,-.876,.187,.184,4.898,.076);
    iron(g,'#edece1').box(.063+k*.525,-.711,1.414,.152,1.814,.154);
    iron(g,'#c8c9c4').box(.063+k*.525,-.711,1.508,.06,1.814,.046);
  }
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
  g.set(roofColor(W, 711), .9);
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

// Carry pattern 23's running bond through both colors. Project on
// the dominant horizontal coordinate in the mesh frame, just as the
// brick shader does.
function paintedBrick(p, a, b, {center, y, width, height}, top, rows) {
  const axis = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? 0 : 1;
  const dx = (a[axis] - b[axis]) / Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mid = b[axis] + dx * center, scale = 960 / (width * dx);
  const step = Math.abs(.24 * scale);
  const extent = height / 2;
  const rand = rng(top);
  p.save();
  p.beginPath(); p.rect(32, top, 960, rows); p.clip();
  p.translate(512, top + rows / 2);
  for (let r = Math.floor((y + extent) / .08); r >= Math.floor((y - extent) / .08); r--) {
    const bed = rows * (y - r * .08) / height, h = .08 * rows / height;
    const origin = (-.12 * (r % 2) - mid) * scale;
    const first = origin + step * Math.floor((-500 - origin) / step);
    for (let x = first; x <= 500; x += step) {
      p.fillStyle = rand() < .5 ? '#ded8cc0a' : '#1516221c';
      p.fillRect(x, bed - h, step, h);
      p.fillStyle = '#b4aa9d30';
      p.fillRect(x - .8, bed - h, 1.6, h);
    }
    p.fillStyle = '#10132138'; p.fillRect(-500, bed - 1.7, 1000, 1);
    p.fillStyle = '#cdc6b93a'; p.fillRect(-500, bed - .7, 1000, 1.9);
  }
  for (let i = 0; i < 4000; i++) {
    p.fillStyle = rand() < .5 ? '#efe3cf25' : '#13111a36';
    p.fillRect(rand() * 1000 - 500, (rand() - .5) * 2 * extent * rows / height, 1.45, 1.15);
  }
  p.restore();
}

// Size each inscription independently of the diagonal entrance.
// Pack the four panels into one texture and one draw. Keep blank space
// around each panel so the smaller mip levels don't bleed into its neighbor.
function pubLettering(mesh, a, b, c, d) {
  const size = 1024, panels = [], corner = Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
  function panel(from, to, u, h, depth, width, height, left, top, pixels, round = false) {
    const angle = Math.atan2(from[1] - to[1], to[0] - from[0]);
    const g = round ? new T.CircleGeometry(width / 2, 144) : new T.PlaneGeometry(width, height);
    if(round) {
      // The guitar head extends beyond the disk at eleven o’clock.
      // Extend the rim and its UV together so the circle stays circular.
      const {position,uv}=g.attributes;
      for(let i=1;i<position.count;i++){
        const x=position.getX(i)/width, y=position.getY(i)/height;
        const along=-.65*x+.76*y, across=.76*x+.65*y;
        if(along>.48 && Math.abs(across-.021)<.03) {
          const k=.592/along;
          position.setXY(i,width*x*k,height*y*k);
          uv.setXY(i,.5+x*k,.5+y*k);
        }
      }
    }
    const uv = g.attributes.uv, rows = Math.round(pixels * height / width);
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (left + uv.getX(i) * pixels) / size, 1 - (top + (1 - uv.getY(i)) * rows) / size);
    }
    g.rotateY(angle).translate(from[0] + u * Math.cos(angle) + depth * Math.sin(angle), h,
      from[1] - u * Math.sin(angle) + depth * Math.cos(angle));
    panels.push(g);
    return rows;
  }
  const mat = paintSign(size*2, size*2, '#2a2a32', p => {
    p.scale(2,2);
    function inscription(text, from, to, field, top, shift = 0) {
      const { center, y, width, height } = field;
      const u = center + shift;
      const rows = panel(from, to, u, y, 0, width, height, 32, top, 960);
      const name = field === centralPaint;
      p.fillStyle = '#202432';
      p.fillRect(32, top, 960, rows);
      p.strokeStyle = name ? '#ffcdad' : '#f7b281';
      p.lineWidth = 4.6;
      p.strokeRect(40, top + 10, 944, rows - 20);
      fascia(p, text, name ? 512 : 510, top + rows * .49, name ? 864 : 842, rows * .437, name ? 1.2 : 1.09);
      paintedBrick(p, to, from, { ...field, center: u }, top, rows);
    }
    inscription('A TRADITIONAL MUSIC PUB', b, a, jacksonPaint, 24);
    // The shop wall is measured from the lot origin and the texture from D.
    inscription('BOYD’S JIG & REEL', d, c, centralPaint, 192, lower);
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
  // Cable spirals down from the tip of the crook.
  const wire = t => {
    const a=Math.PI*(.62+.38*t), r=.047;
    return [-.483*(1-Math.cos(a))+r*Math.cos(a)*Math.cos(t*23),
      3.81+.481*Math.sin(a)+r*Math.sin(a)*Math.cos(t*23),r*Math.sin(t*23)];
  };
  for (let j=0;j<37;j++) g.set('#dedbd7',.76,0,-.41).bar(wire(j/37),wire((j+1)/37),.009,5,1,true);
  // The white strand continues below the sign to the cast base.
  const spiral = a => [.079*Math.cos(a),.28+a*.046,.079*Math.sin(a)];
  for(let i=0;i<120;i++) {
    const t=i*Math.PI/5;
    g.set('#b4b4bf',.84,0,-.17).bar(spiral(t),spiral(t+Math.PI/5),.009,4,1,true);
    if(i%3===0) g.set('#e9eaf8',.58,0,-.58).sph(...spiral(t),.019,4,3);
  }
  g.push(-.966, 0, 0);
  iron(g, '#21222a').lathe([[.043,3.837],[.043,3.741],[.111,3.728],[.111,3.70],
    [.066,3.69],[.066,3.643],[.126,3.624],[.141,3.482],[.204,3.461],[.204,3.429],
    [.153,3.415],[.153,3.33],[.358,3.278],[.358,3.262],[.143,3.262]].reverse(), 16);
  g.set('#b59a76', .29, .1, -.73).sph(0, 3.167, 0, .156, 12, 8, 1.34);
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
    g.set(color, .83,0,color===yellow ? -.041 : 0).add(new T.ShapeGeometry(path, 4).toNonIndexed().translate(0,0,z));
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
      iron(g).box(x,25.964,.442,.022,.068,.021);
      g.cyl(x,25.958,.451,.016,.036,7);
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
    // Pansies in small clusters inside the curled iron lip.
    const flowers=rng(879);
    for (let j=0;j<27;j++) {
      const t=j*2.39,h=y+.427+flowers()*.074;
      const u=x+wide*.42*Math.sin(t), v=z+wide*.42*Math.cos(t);
      g.set('#465936').bar([u,y+.402,v],[u,h,v],.004,4);
      for (let i=0;i<5;i++) {
        const a=i*Math.PI*.4;
        g.set(j%5===0?'#9588ae':'#f3efd5').tri([u,h,v],
          [u+.029*Math.cos(a),h+.026*Math.sin(a),v+.015],
          [u+.028*Math.cos(a+1.19),h+.026*Math.sin(a+1.19),v+.015]);
      }
      g.set('#d2a345').sph(u,h,v+.009,.009,4,3);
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
        .018 + r() * .012,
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
    iron(g,'#191d22').box(u+.302,24.017,-.119,.534,.198,.009);
    iron(g,'#566375').box(u+.302,24.076,-.109,.526,.211,.011);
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
  for (let i=0;i<4;i++) {
    g.set(i===0?'#627796':'#777161').box(1.96+i*.03,24.928,-.034,.023,.023,.01);
    g.set(i%2?'#3c5682':'#bc8e43').box(1.96+i*.035,24.321,-.033,.027,.036,.009);
  }
  g.set('#527a96').cyl(2.06,24.091,-.049,.032,.021,12,1,Math.PI/2);
  g.set('#5b575a', .44, .27).box(.293, 23.626, .274, .131, .047, .138);
  for (const k of [-1, 1]) {
    const x = w / 2 + .143 + k * .415;
    iron(g, '#635e55').tor(x, 24.556, -.093, .196, .011, 5, 28, 0);
    garland(x, 24.556, -.068, .165);
    g.set('#f4e7c9').box(x,24.108,-.072,.197,.271,.018);
    g.set('#ba3241').box(x,24.108,-.055,.166,.247,.018);
    for (let j=0;j<4;j++) {
      for (let i=0;i<5-j;i++) g.set('#fff6d9').box(x+(i-2+j/2)*.022,24.16-j*.024,-.037,.015,.018,.009);
    }
    for (let j=0;j<6;j++) g.set('#ede6d8').box(x-.071+j*.029,24.002,-.041,.014,.016,.011,0,0,-.38);
    iron(g, '#55433b').box(x, 24.809, -.081, .016, .317, .016);
    floorBasket(C,B,w / 2 + k * 1.259,.883,.542);
    for (let i = 0; i < 5; i++) iron(g, '#403938').box(w / 2 + k * (w / 2 - .13 + i * .042), 24.385, .171, .021, 2.63, .052);
  }
  // The pendant is a little to the right of the panel center.
  g.push(.111,-.013,0);
  iron(g).bar([w / 2, 25.696, .125], [w / 2, 25.414, .125], .016, 6);
  g.cyl(w / 2, 25.362, .125, .114, .078, 6, .45);
  g.set('#695f58', .39, .13, -.22).cyl(w / 2, 25.217, .125, .045, .172, 6, 1.929);
  for (const k of [-1,1]) iron(g).bar([w/2+.092*k,25.311,.153],[w/2+.036*k,25.126,.153],.011,6);
  iron(g).cyl(w/2,25.128,.125,.062,.021,6);
  g.set('#ffe5ae',.37,.1,-.521).sph(w/2,25.237,.202,.011,5,4,1.5);
  g.pop();
  // Rain leader and reducing shoe inside the fluted corner pilaster.
  iron(g,'#252b34').cyl(.152,24.362,.242,.077,2.625,14);
  for (const h of [23.136,23.495,25.61]) g.cyl(.152,h,.242,.093,.043,14);
  g.box(.151,23.08,.244,.191,.122,.178);
  g.box(.226,23.514,.239,.178,.04,.103);
  for (const h of [23.041,23.086]) iron(g,'#151b24').box(1.384,h,-.098,1.598,.027,.106);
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
  for (const [h,d,w] of [[23.669,.184,1.814],[23.626,.145,1.746],[23.245,.138,1.686],[23.191,.124,1.771]])
    iron(g,'#343841').box(.912,h,d,w,.037,.071);
  glass(g, '#080f18').box(1.043,24.667,-.245,1.821,1.935,.076);
  for (const u of [.207,1.876]) iron(g,'#171e29').box(u,24.667,-.123,.043,1.845,.317);
  for (const u of [.233,1.839]) iron(g,'#292c35').box(u,24.667,.046,.054,1.845,.044);
  for (const [w,h,d,color] of [[1.626,.354,.09,'#494148'],[1.54,.31,.102,dark],[1.458,.25,.117,'#8d3a41'],[1.414,.216,.127,'#1d222d']])
    iron(g,color).box(.884,23.444,d,w,h,.018);
  // A second, unpainted tree is visible behind the snowflakes.
  tree(.949,23.755,-.179,1.267);
  const needles = rng(2525);
  for (let j=0; j<286; j++) {
    const t=needles(), u=.951+(needles()-.5)*(.946-.563*t), h=23.77+1.22*t;
    g.set(['#493f32','#1e2c23','#726043','#26332b'][j%4],.79)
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
  // Printed panels and the coloured medallions on the larger notice.
  for (let j=0;j<4;j++) {
    g.set(['#a67342','#bfc05a','#748868','#bf7b55'][j]).cyl(1.49+.056*j,24.53,.091,.021,.011,9,1,Math.PI/2);
    g.set('#3d7981').box(.332,24.38-j*.042,.093,.173,.012,.007);
    g.set('#4b5962').box(.325,24.956-j*.038,.093,.146,.01,.007);
  }
  iron(g).box(1.915,24.284,.105,.221,.237,.163);
  g.box(1.915,24.391,.147,.254,.042,.149,-.36);
  floorBasket(B,A,2.478,.438,.618);
  for (let i=0;i<5;i++) g.set('#365031').cyl(2.478,23.327+i*.063,.438,.126-i*.022,.127,8,.51);
  // Wall wash under the lettering.
  metalLamp(g,3.525,26.261);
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
    glass(g, '#131924').box(u,24.634,.049,w,1.965,.018);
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
  // All legs end on the same grade used by the walk, including
  // the side chairs that appear behind the iron flower stands.
  const ground = (u,v) => {
    const [x,z] = toJackson(start-u,setback-v);
    return W.walkAt(207.4+x*Math.cos(turn)+z*Math.sin(turn),
      -855.6-x*Math.sin(turn)+z*Math.cos(turn))-.014;
  };
  for (const u of [-5.06,-6.812]) {
    iron(g,'#1d2124').cyl(u,23.539,1.643,.39,.044,20);
    g.cyl(u,23.181,1.643,.044,.702,10);
    for (const k of [-1,1]) {
      g.bar([u,23.136,1.643],[u+k*.32,ground(u+k*.32,1.643),1.643],.024,6);
      g.bar([u,23.136,1.643],[u,ground(u,1.643+k*.32),1.643+k*.32],.024,6);
    }
  }
  for (let j=0;j<4;j++) basket(-4.18-j*.46,23.27,.916,.39);
  iron(g).box(-4.99,23.39,.9,2.244,.121,.328);
  for (const x of [-2.602,-4.18,-5.41,-6.328,-7.08]) {
    const seat=23.251;
    for (const k of [-1,1]) {
      const u=x+k*.192;
      for (const z of [1.164,1.56]) {
        const v=z+(z<1.3?-.078:.078);
        iron(g).bar([u,seat,z],[u+.052*k,ground(u+.052*k,v),v],.014,6);
      }
      g.bar([u,seat,1.164],[u,23.862,1.117],.016,6);
      g.bar([u,23.83,1.117],[x-k*.135,23.481,1.149],.008,5);
    }
    for (const h of [23.48,23.755]) iron(g).box(x,h,1.141,.397,.025,.048);
    g.box(x,seat,1.36,.422,.038,.445);
  }
  for (let i=0;i<10;i++) {
    const x=-4.09-i*.254, y=ground(x,.911);
    iron(g).box(x,(y+23.688)/2,.911,.018,23.688-y,.019);
  }
  for (const y of [22.984,23.661]) iron(g).box(-5.224,y,.911,2.338,.023,.023);
  for (const x of [-4.45,-5.66]) {
    iron(g).box(x,23.242,.651,.371,.05,.581);
    for (const k of [-1,1]) {
      const u=x+k*.166, y=ground(u,.386);
      g.box(u,(y+23.59)/2,.386,.025,23.59-y,.027);
    }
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
      g.set(j<7 && k<4 ? '#152040' : j%2 ? '#efe4cd' : '#942531',.88,0,-.039).quad(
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
    iron(g).cyl(x,y+.124,.037,.059,.066,10,1,Math.PI/2);
    g.bar([x,y+.132,.061],[x,y+.162,.184],.013,6);
    g.bar([x,y+.162,.184],[x,y+.075,.226],.013,6);
    g.cyl(x,y+.04,.226,.069,.09,14,.46);
    g.set('#ffcf83', .49, 0, -1.62).sph(x,y-.012,.226,.048,10,6);
  }
}

// Light on the Jackson wall after dark, for the bricks and the paintings on them: a strip under the coping and a pool from each of the
// two gooseneck lamps. Project onto the wall, measured from the corner. The other two pub elevations get none.
const JACKSON_LIGHT = `
  float jacksonLight(vec3 p) {
    vec2 j=p.xz-vec2(-11.988,7.496);
    float run=dot(j,vec2(-.99687,.07906));
    float side=dot(j,vec2(-.07906,-.99687));
    if(run<=2.56 || run>=23.3 || abs(side)>=.06) return 0.;
    float socket=fract((run-3.047)/1.084);
    float tape=exp(-abs(p.y-27.189)*7.)*(.48+2.7*sqrt(socket*(1.-socket)));
    vec2 pool=vec2(min(abs(run-12.6),abs(run-15.46))*.63,p.y-25.58);
    float flood=exp(-dot(pool,pool)*.74);
    return .085+3.4*tape+2.7*flood;
  }
`;

// The two paintings on Jackson: the middle, width and height of each in meters along and up the wall, and its columns in their picture.
export const JACKSON_PAINTINGS = [
  { x: 4.01, y: 24.029, w: 1.16, h: 2.412, start: 0, end: 258 },
  { x: 13.92, y: 25.044, w: 6.28, h: 4.39, start: 269, end: 1024 },
];

// The joints of the wall's own bricks (pattern 23 in common.js) where a painting covers them, as rectangles of its picture: x, y, width
// and height in pixels. from: where the wall starts in the mesh's own x, and slope: how far that x moves for each meter along the wall.
export function jointsIn({ x, y, w, h, start, end }, rows, from, slope) {
  const across = (end - start) / w, up = rows / h, left = x - w / 2, top = y + h / 2, rects = [];
  const ends = [left, left + w].map(run => (from + run * slope) / .24).sort((p, q) => p - q);
  for (let r = Math.floor((top - h) / .08); r * .08 < top; r++) {
    const bed = (top - r * .08) * up;
    rects.push([start, bed - .005 * up, end - start, .01 * up]);
    for (let k = Math.ceil(ends[0] + r / 2); k <= ends[1] + r / 2; k++) {
      rects.push([start + (((k - r / 2) * .24 - from) / slope - left - .004) * across, bed - .08 * up, .008 * across, .08 * up]);
    }
  }
  return rects;
}

// Flat-color drawings of the paintings on Jackson, which belong to their artists.
// The large panel and the narrow figure have separate wall positions.
function wallPaint(mesh, a, b) {
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const mat = wallArt(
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
      // Painted figure with a tartan train and upright bagpipe drones.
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
      // Build the three silhouettes separately. A batter crosses the
      // blue field, a runner slides under the crouching umpire.
      p.save();
      p.translate(272,0); p.scale(3.38,4);
      const chalk='#ddd9ca', shadow='#353b41', gray='#899090', blue='#a1bfcc';
      polygon(chalk,[60,0],[140,0],[140,30],[204,30],[204,54],[218,54],
        [218,189],[81,189],[81,177],[54,177],[54,88],[71,88],[71,73],[34,73],[34,39],[59,39]);
      polygon(blue,[59,1],[115,1],[115,13],[87,14],[64,43],[34,49],[34,36],[59,36]);
      polygon('#893138',[109,4],[137,4],[137,15],[155,15],[155,59],[128,59],
        [128,87],[101,87],[101,29],[109,29]);
      polygon('#ce4047',[126,48],[166,48],[166,69],[141,69],[141,88],[126,88]);
      p.fillStyle=blue; p.fillRect(111,28,87,22);
      p.fillStyle='#a63347'; p.font='900 italic 21px sans-serif'; p.fillText('SMOKIES',154,39,84);
      p.fillStyle=chalk; p.font='bold italic 10px sans-serif';
      p.fillText('WELCOME',37,106,41); p.fillText('HOME',46,118,27);

      // Bat, shaded jersey, cuffs, belt and vertical trouser folds.
      polygon('#382228',[1,85],[5,90],[45,60],[81,33],[78,31],[44,57]);
      polygon('#702934',[3,107],[6,112],[45,66]);
      polygon(gray,[71,72],[97,79],[92,146],[78,167],[66,157],[75,112],[59,141],
        [52,129],[61,105],[66,93]);
      polygon('#bcbfae',[75,87],[91,92],[82,124],[85,148],[77,163],[74,143],[76,108],[67,119]);
      polygon(shadow,[79,157],[89,153],[98,171],[68,174],[69,169]);
      polygon('#545b5b',[85,24],[101,31],[99,58],[92,82],[68,77],[71,56],[45,63],[38,57],[57,43]);
      polygon('#a0a496',[86,27],[97,33],[91,53],[80,60],[79,75],[71,66],[74,44],[58,48]);
      polygon('#748e92',[86,28],[57,50],[40,52],[44,59],[64,56],[85,44]);
      polygon('#a7b2a4',[95,37],[84,60],[67,66],[41,60],[44,53],[68,56]);
      polygon(shadow,[64,54],[70,54],[67,67],[60,65]);
      circle(shadow,39,57,5); circle('#a2b9b7',41,56,3);
      circle('#637e83',78,27,10); circle('#94a6a1',74,29,7);
      polygon('#366275',[60,28],[70,20],[72,13],[84,13],[89,20],[81,25]);
      polygon(shadow,[69,26],[80,24],[71,29],[70,32]);
      polygon(shadow,[68,73],[94,80],[93,83],[68,77]);
      for(let i=0;i<4;i++) polygon('#747972',[76+i*4,90],[77+i*4,90],[76+i*3,119]);

      // Forward glove and extended leading leg of the low runner.
      polygon(shadow,[95,164],[117,142],[145,131],[167,145],[150,166],[176,178],
        [168,184],[138,173],[133,155],[122,158],[101,177],[84,180],[85,171]);
      polygon('#b2b2a7',[92,165],[121,141],[150,128],[163,140],[144,156],[143,168],
        [133,163],[132,150],[118,152],[99,173]);
      polygon('#727879',[136,111],[145,103],[161,107],[169,132],[146,147],
        [135,135],[136,127],[117,129],[108,122],[111,115],[129,119]);
      polygon('#bcbfb7',[144,107],[160,112],[148,139],[139,133],[140,124],[116,125],[120,118],[133,118]);
      polygon(shadow,[115,127],[104,125],[102,120],[109,111],[111,101],[117,108],[114,117]);
      circle(shadow,144,96,10); circle('#b7b6aa',140,97,7);
      polygon('#929d9c',[128,94],[136,85],[147,84],[155,90],[151,100],[146,93]);
      polygon(shadow,[131,96],[144,94],[137,99],[140,102],[136,103]);
      for(let i=0;i<4;i++) polygon(gray,[107+i*5,154-i*4],[108+i*5,153-i*4],[116+i*5,159-i*4]);

      // Umpire's mask, shoulder patch, bent legs and shoes.
      polygon(shadow,[193,104],[211,111],[205,130],[188,142],[204,158],[211,161],
        [208,169],[193,171],[194,165],[179,150],[182,174],[169,181],[159,179],
        [170,170],[166,146],[169,131]);
      polygon(gray,[191,111],[209,116],[181,137],[181,155],[170,158],[166,137]);
      polygon('#585a5c',[204,122],[190,145],[201,157],[195,163],[180,146],[182,137]);
      polygon(shadow,[174,73],[190,78],[205,92],[213,113],[192,122],[180,111],[179,98],[166,94]);
      polygon('#c0c4be',[179,76],[187,78],[209,95],[212,106],[192,101],[189,124],
        [168,139],[164,133],[180,113],[180,96],[171,91]);
      polygon(shadow,[174,90],[184,81],[196,90],[188,104],[176,100]);
      polygon('#ecebe0',[181,88],[187,86],[192,91],[189,94]);
      circle(shadow,169,72,11);
      polygon('#babebc',[156,66],[168,64],[176,73],[169,82],[159,80]);
      polygon(shadow,[154,66],[162,59],[172,60],[178,68],[168,66]);
      for(let i=0;i<3;i++) polygon(shadow,[157,70+4*i],[173,68+4*i],[173,70+4*i],[157,72+4*i]);
      p.restore();
      p.globalCompositeOperation='source-atop';
      const weather = rng(8404);
      for(let i=0;i<24000;i++){
        p.fillStyle=i%2?'#191d2640':'#f3d6b337';
        p.fillRect(weather()*1024,weather()*768,weather()*3+.5,weather()*2+.5);
      }
      p.fillStyle = '#40262926';
      for (const painting of JACKSON_PAINTINGS) {
        p.save();
        p.beginPath(); p.rect(painting.start, 0, painting.end - painting.start, 768); p.clip();
        for (const joint of jointsIn(painting, 768, a[0], Math.cos(angle))) p.fillRect(...joint);
        p.restore();
      }
      p.globalCompositeOperation='source-over';
    },
    // Lamp color, scaled so that the large painting averages .82.
    'totalEmissiveRadiance+=uNight*diffuseColor.rgb*vec3(.71,.62,.525)*jacksonLight(vWall);',
    { pars: 'varying vec3 vWall;' + JACKSON_LIGHT, vpars: 'varying vec3 vWall;', begin: 'vWall=position;' }
  );
  mat.alphaTest = .42;
  function panel({ x, y, w, h, start, end }) {
    const geo = new T.PlaneGeometry(w, h),
      uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (start + (end - start) * uv.getX(i)) / 1024);
    return geo
      .rotateY(angle)
      .translate(a[0] + x * Math.cos(angle) + .023 * Math.sin(angle), y, a[1] - x * Math.sin(angle) + .023 * Math.cos(angle));
  }
  const m = new T.Mesh(mergeGeometries(JACKSON_PAINTINGS.map(panel)), mat);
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
  stand(-7.82,12.98,central);
  g.set('#4d4541',.94).cyl(0,.073,0,.495,.147,24);
  g.set('#80786e',.94,0,-.055,15).lathe([[.49,.133],[.661,.18],[.673,.202],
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

// What changes the colors here after paint(). Listed in ownPaint.js, so that games can draw it up close too.
export const PUB_PAINT = `
      // Worn paint on the brick reveals mortar and lighter repairs at grade.
      if (vM.w>22.5 && vM.w<23.5) {
        vec2 wall=vec2(vOb.x+vOb.z,vOb.y);
        float mottling=fbm(wall*vec2(.71,1.32));
        float course=vn(vec2(floor(wall.x*3.),floor(vOb.y*13.)));
        float scuff=(1.-smoothstep(22.81,23.76,vOb.y))*smoothstep(.49,.8,mottling+.21*course);
        diffuseColor.rgb*=.76+.35*mottling+.17*course;
        float bond=fract(vOb.y*12.5);
        float grain=vn(wall*72.);
        float worn=smoothstep(.42,.81,.53*course+.47*grain);
        diffuseColor.rgb*=vec3(1.12,1.23,1.27)*(.79+.38*grain);
        diffuseColor.rgb+=vec3(.17,.061,.042)*worn*smoothstep(.76,.95,bond);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.31,.25),scuff*.54);
      }
    `;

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
  roof(g, W, A, B, C, D, E);
  streetFurniture(g, W);
  crossingLamp(g, W);
  pubDetails(g, A, B, C, W);
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'central_and_jackson_pub';
  mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    ...glassEye,
    fpars: streetGlass + JACKSON_LIGHT,
    color: PUB_PAINT,
    emis: `
      // Include the adjoining storefronts made with glazed().
      if(vM.x<.19 && vM.y>=.23 && abs(vOn.y)<.1)
        totalEmissiveRadiance+=streetReflection(16., 30.);
      if(vM.z<0.) {
        float gain=vM.w>22.5 && vM.w<23.5 ? .5 : 9.;
        totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*gain);
      }
      if(uNight>0.) {
        // Spill from the glass-fronted door and adjacent pedestrian lamp.
        vec2 entry=vOb.xz-vec2(-10.85,8.43);
        vec2 lamp=vOb.xz-vec2(-10.14,14.14);
        float spill=.68*exp(-.134*dot(entry,entry))+.72*exp(-.087*dot(lamp,lamp));
        totalEmissiveRadiance+=uNight*spill*(diffuseColor.rgb+.018)*vec3(.96,.84,.71);
      }
      if (vM.w>22.5 && vM.w<23.5) {
        totalEmissiveRadiance+=uNight*diffuseColor.rgb*vec3(1.,1.93,.49)*jacksonLight(vOb);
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
          stroke('#fcf9ec',3.4,[x,y],[x+Math.sin(a)*l,y+Math.cos(a)*l]);
          for(const k of [-1,1]) stroke('#efece2',2.2,
            [x+Math.sin(a)*l*.51,y+Math.cos(a)*l*.51],
            [x+Math.sin(a+.33*k)*l*.74,y+Math.cos(a+.33*k)*l*.74]);
        }
      }
      function curve(c,w,x,y,...points) {
        p.strokeStyle=c;
        p.lineWidth=w;
        p.beginPath(); p.moveTo(x,y);
        for(let i=0;i<points.length;i+=6) p.bezierCurveTo(...points.slice(i,i+6));
        p.stroke();
      }
      function bow(u,v,k) {
        p.save(); p.translate(u,v); p.scale(k,k);
        for (const side of [-1,1]) {
          p.save(); p.scale(side,1);
          curve('#4f1c28',37,0,0,57,-59,129,11,1,6);
          curve('#8b2835',24,0,0,57,-59,129,11,1,6);
          curve('#641d2a',28,1,0,24,31,19,70,71,88);
          curve('#9a2b37',18,1,0,24,31,19,70,71,88);
          curve('#cb6462',5,1,3,23,31,19,70,64,82);
          curve('#dc8072',4,9,-6,43,-38,67,-17,67,-15);
          p.restore();
        }
        dot(0,1,22,'#4d1721'); dot(0,-1,17,'#92343c'); dot(-7,-9,4,'#f29b83');
        p.restore();
      }
      function painted(x, y, s) {
        p.save();
        p.translate(x, y);
        p.scale(s, s);
        p.fillStyle = '#141f24';
        p.fillRect(-274,-53,416,512);
        for (let i=0;i<432;i++) {
          const h=r()*421, k=r()<.5?-1:1;
          const u=k*r()*(52+.435*h);
          curve(['#164b38','#277144','#328048','#54874e'][i%4],5+r()*11,
            .32*u,h-38,.61*u,h+4,.91*u,h+37,u+k*63,h+8);
        }
        // Gold notes, miniature drum and suspended baubles.
        for(const [u,v] of [[-131,205],[-36,318],[61,339],[87,259]]) {
          dot(u,v,7,'#e7b063'); dot(u+26,v-8,7,'#e7b063');
          stroke('#f3c683',4,[u+6,v],[u+3,v-29],[u+29,v-35],[u+32,v-8]);
        }
        p.fillStyle='#8f4c38'; p.fillRect(49,122,30,18);
        for(let j=0;j<3;j++) stroke('#f2df9c',2,[49+j*10,122],[54+j*10,138],[59+j*10,122]);
        stroke('#f1eee2',6,[48,119],[81,119]);
        for (let i = 0; i < 34; i++) {
          const h = 66 + r() * 350,
            u = (r() - .5) * (.65 * h + 51);
          dot(u, h, r() * 4 + 2, i % 3 ? '#fff4c8' : '#f6b668');
        }
        bow(0,13,1.18);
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
      // Separate pane on Central. Dark foliage around the painted
      // horse, hanging lantern, velvet bow and white brush highlights.
      p.save(); p.beginPath(); p.rect(52,570,324,440); p.clip();
      p.fillStyle='#162627'; p.fillRect(52,570,324,440);
      for(let i=0;i<390;i++) {
        const a=r()*6.28, x=214+(83+r()*63)*Math.sin(a),y=764+(102+r()*65)*Math.cos(a);
        const dx=Math.cos(a),dy=-Math.sin(a);
        curve(['#285040','#487461','#7a9b85','#d9dfc9'][i%4],2+r()*7,
          x,y,x+5*dx,y+6*dy,x+19*dx,y+15*dy,x+28*dx,y+23*dy);
      }
      for(const k of [-1,1]) {
        curve('#472b24',27,207+28*k,787,209+48*k,744,211+32*k,713,205+58*k,698);
        curve('#72473c',14,207+28*k,787,209+48*k,744,211+32*k,713,205+58*k,698);
      }
      curve('#4a2c2a',117,189,968,142,886,264,824,205,749);
      curve('#7a4439',84,185,961,148,885,262,828,204,750);
      curve('#382624',93,211,760,210,786,195,815,235,845);
      curve('#825044',73,211,760,210,786,195,815,235,845);
      dot(253,843,28,'#593935'); dot(258,837,9,'#211c23');
      dot(207,785,8,'#231c1b'); dot(208,783,3,'#f5e6cf');
      stroke('#2a2422',10,[192,741],[227,804],[262,815]);
      stroke('#eed9b7',4,[179,810],[199,833],[252,810]);
      stroke('#973d38',16,[136,862],[194,902],[227,902]);
      p.fillStyle='#e7ba82'; p.fillRect(291,869,60,95);
      for (let x=291;x<=351;x+=30) stroke('#473628',5,[x,964],[x,869],[321,828]);
      stroke('#714536',6,[291,870],[321,884],[351,870]);
      bow(150,641,1.14);
      p.restore();
      // The narrow middle pane occupies its own unused strip of the atlas.
      p.fillStyle='#2b6040'; p.fillRect(832,26,178,476);
      for(let i=0;i<6;i++) {
        p.strokeStyle='#e9e3c4'; p.lineWidth=18;
        p.beginPath(); p.moveTo(837,50+i*71);
        p.bezierCurveTo(887,116+i*71,969,84+i*71,1005,101+i*71);
        p.stroke();
      }
      for(let i=0;i<123;i++) {
        const x=840+r()*153, y=28+r()*448;
        curve(i%2?'#759672':'#b6baa4',3,x,y,x+2,y+13,x+6,y+18,x-7,y+24);
      }
      for (const [x, y, l] of [
        [490, 135, 17],
        [602, 32, 19],
        [735, 92, 31],
        [714, 371, 28],
        [539, 271, 24],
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
      // Frosted door transfers have a broad pale field and dark type.
      dot(0,0,149,'#41474a');
      for (const radius of [141,128,99,88]) {
        p.strokeStyle = radius>100?'#777976':'#696e6c';
        p.lineWidth=5; p.beginPath(); p.arc(0,0,radius,0,2*Math.PI); p.stroke();
      }
      for (let i=0;i<52;i++) dot(112*Math.cos(i*.12083),112*Math.sin(i*.12083),3,'#343738');
      p.strokeStyle='#96968c';
      fascia(p,'BOYD’S',0,-54,116,25,1.4);
      fascia(p,'JIG & REEL',0,0,224,37,1.56);
      fascia(p,'A MUSICAL PUB',0,52,143,18,1.33);
      curve('#b3b7a56e',14,-72,112,-19,41,-57,-102,-14,-139);
      p.restore();
    },
    'totalEmissiveRadiance += diffuseColor.rgb * (.117 + .54 * uNight);',
    .54
  );
  mat.alphaTest = .46;
  const w = Math.hypot(B[0] - C[0], B[1] - C[1]);
  pane(D, C, lower - start - 1.307, 24.646, .069, 2.522, 1.908, 9, 11, 418, 508);
  pane(D,C,lower-start-7.037,24.602,.069,1.142,2.044,833,27,176,474);
  pane(D,C,lower-start-10.93,24.255,.071,2.953,1.344,52,570,324,440);
  pane(B,A,1.011,24.672,.072,1.618,1.828,458,7,341,484);
  for (const k of [-1, 1]) pane(C, B, w / 2 + .143 + k*.415, 24.556, -.027, .427, .427, 496, 584, 312, 312);
  const m = new T.Mesh(mergeGeometries(panels), mat);
  m.name = 'pub_window_paint';
  m.receiveShadow = true;
  mesh.add(m);
}
