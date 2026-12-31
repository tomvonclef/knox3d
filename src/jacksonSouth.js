// The two tall warehouses at 120–124 West Jackson share a single outline.
// Split them at the checkerboard front. Farther east the street bends,
// carrying the brick shops and their stepped parapet round with it.
import * as T from 'three';
import { Geo, rng, propMat } from './common.js';
import { face } from './crossover.js';
import { glazed } from './courtblock.js';
import { hole, rect, solid } from './market.js';
import { teeth, ring, up } from './church.js';
import { paintSign } from './signs.js';
import { roofColor } from './roofColor.js';

const west = -98.411, seam = -90.47, east = -74.663, line = 14.512, back = 57.896;
const red = '#854433', brown = '#744638', cream = '#cdbc9f', stone = '#ac9d86', iron = '#292828';
const brick = (g, c = red) => g.set(c, .91, 0, 0, 16);
const metal = (g, c = iron) => g.set(c, .52, .29);
const cut = (g, c = cream) => g.set(c, .84, 0, 0, 15);

function light(g, r, wall, x, w, y, h, nx = 1, ny = 2, arch = 0, frame = iron) {
  wall.holes.push(hole(x, y, w, h, arch));
  glazed(g, r, x, y + h / 2, w, h, nx, ny, { frame, blind: .105, cloth: '#aeaa97', on: .155 });
}

function store(g, r, wall, a, b, grade, head, count, door, frame) {
  const span = (b - a) / count, transom = head - .817;
  for (let i = 0; i < count; i++) {
    const x = a + span * (i + .5), w = span - .217, sill = grade + (door === i ? .031 : .527);
    light(g, r, wall, x, w, sill, transom - sill, 1, 1);
    light(g, r, wall, x, w, transom + .089, .728, 1, 1);
    metal(g, frame).box(x, transom + .038, .016, w + .081, .106, .147);
    if (door === i) {
      g.box(x, grade + .201, -.098, w, .352, .113);
      metal(g, '#95754e').box(x - w * .31, grade + 1.155, -.011, .048, .594, .121);
    } else g.box(x, sill - .056, .067, w + .151, .113, .176);
  }
  for (let i = 0; i <= count; i++) {
    metal(g, frame).box(a + span * i, (grade + head) / 2, .026, .182, head - grade, .222);
  }
  g.box((a + b) / 2, head + .067, .072, b - a + .25, .125, .246);
}

// Six rectangular window stacks in two groups. The top row has flared
// brick lintels just below the deep eaves and their projecting brackets.
function daniel(g, r, w) {
  const wall = rect(0, 19, w, 43.744);
  for (let group = 0; group < 2; group++) {
    const m = w * (.25 + .5 * group);
    store(g, r, wall, m - 3.321, m + 3.321, 23.193 + .078 * group, 26.778, 4, group ? 2 : 1, '#544237');
    for (const [y, h] of [[28.086, 2.965], [32.447, 3.019], [36.963, 2.982], [40.457, 1.924]]) {
      for (const i of [-1, 0, 1]) {
        const x = m + i * 2.164;
        light(g, r, wall, x, 1.69, y, h);
        if (y > 40) {
          for (const s of [-1, 1]) brick(g, '#9c6244').box(x + s * .938, y + h - .042, .059,
            .17, .582, .155, 0, 0, -.311 * s);
          brick(g, '#6e372c').box(x, y + h + .07, .064, 1.851, .124, .163);
        }
      }
      cut(g).box(m, y - .083, .046, 6.544, .152, .216);
    }
    for (let i = 0; i < 9; i++) {
      const x = m + .731 * (i - 4);
      brick(g, '#673225').box(x, 36.111, .014, .397, .625, .067);
      brick(g, '#91513a').box(x, 36.058, .051, .233, .522, .06);
    }
  }
  brick(g, '#925140'); solid(g, wall, -.297, .297);
  for (const x of [.234, w / 2, w - .234]) {
    brick(g, '#804334').box(x, 34.979, .075, .475, 15.621, .273);
  }
  cut(g, stone).box(w / 2, 27.112, .039, w, .552, .208);
  cut(g).box(w / 2, 27.77, .061, w, .128, .222);
  metal(g, '#8e7a64').box(w / 2, 42.697, .118, w, .278, .414);
  g.box(w / 2, 42.913, .165, w, .093, .556);
  teeth(g, 0, w, 43.192, .292, .478, .114, .496, .707);
  teeth(g, 0, w, 43.37, .584, .478, .179, .193, .418);
  g.box(w / 2, 43.493, .292, w + .211, .165, 1.041);
  metal(g, '#ae9273').box(w / 2, 43.715, .069, w + .156, .126, .624);
}

function american(g, r, w) {
  const wall = rect(0, 19.02, w, 44.41), m = w / 2;
  store(g, r, wall, .381, w - .396, 23.38, 26.542, 4, 2, '#302e33');
  metal(g, '#484042').box(m, 26.876, .041, w, .479, .271);
  cut(g, stone).box(m, 27.628, .097, w, .117, .298);
  for (let i = 0; i < 2; i++) {
    const x = w * (.25 + .5 * i);
    light(g, r, wall, x, 2.421, 28.087, 3.167, 2);
    cut(g).box(x, 31.504, .037, 2.527, .381, .181);
    light(g, r, wall, x, 2.501, 32.391, 2.966, 2, 2, 2);
    brick(g, '#754134'); ring(g, x, 34.1065, 1.912, 1.262, -.051, .201);
    metal(g, '#492a23'); ring(g, x, 34.1065, 1.973, 1.868, -.02, .231);
    cut(g, stone).box(x, 32.35, .102, 2.749, .126, .244);
  }
  for (const x of [.313, m, w - .313]) {
    brick(g, '#87432e').box(x, 32.618, .097, .624, 2.586, .321);
    cut(g, stone).box(x, 33.947, .164, .769, .236, .464);
    for (const e of [-1, 0, 1]) {
      g.cyl(x + .21 * e, 34.144, .216, .098, .314, 8, 1.477);
      brick(g, '#583127').box(x + .176 * e, 33.563, .271, .089, .281, .081);
      cut(g);
    }
    g.box(x, 34.333, .174, .844, .15, .547);
  }
  // Checkerboard spandrel between the twin round arches and the six
  // smaller openings. Omit squares intercepted by either archivolt.
  const dx = w / 29;
  for (let i = 0; i < 29; i++) {
    const x = dx * (i + .5);
    for (let k = i % 2; k < 6; k += 2) {
      const y = 36.238 - dx * k;
      if (Math.hypot(Math.abs(x - m) - m / 2, y - 34.1065) > 2.033) {
        cut(g).box(x, y, .022, dx, dx, .075);
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = .836 + (w - 1.672) * i / 5;
    light(g, r, wall, x, .874, 36.782, 2.791, 1, 2, 2);
    brick(g, '#5c342a'); ring(g, x, 39.136, .572, .446, -.05, .176);
    light(g, r, wall, x, .872, 40.583, 1.643);
  }
  for (let i = 0; i <= 6; i++) cut(g).box(.23 + (w - .46) * i / 6, 38.965, .051, .399, .279, .201);
  brick(g, '#834331'); solid(g, wall, -.298, .298);
  for (const y of [36.527, 40.397, 43.902]) {
    metal(g, '#74674e').box(m, y, .077, w + .076, .195, .391);
    cut(g, stone).box(m, y + .124, .079, w + .031, .079, .464);
  }
  cut(g, stone).box(m, 44.194, .048, w, .395, .179);
  metal(g, '#716458').box(m, 44.418, -.003, w + .101, .097, .413);
}

function clothingSigns(mesh) {
  const r = rng(124);
  const plate = (name, x, y, z, angle, w, h, side) => {
    const m = paintSign(768, side ? 464 : 154, side ? '#846c5e' : '#a09889', p => {
      p.fillStyle = side ? '#c1a481' : '#bdb09b';
      p.font = 'bold 93px serif'; p.fillText('AMERICAN', 384, side ? 92 : 39, 708);
      p.font = 'bold 87px serif'; p.fillText('CLOTHING CO.', 384, side ? 209 : 114, 718);
      if (side) {
        p.font = 'italic 45px serif'; p.fillText('Manufacturers of', 384, 293);
        p.font = 'bold 62px serif'; p.fillText('MENS CLOTHING', 384, 375, 718);
      }
      for (let j = 0; j < (side ? 75 : 24); j++) {
        p.fillStyle = '#3e2e251c'; p.fillRect(0, j * 6.3, 768, 1.09);
        for (let i = 0; i < 57; i++) {
          p.fillStyle = r() < .5 ? '#6a322737' : '#dec9a82d';
          p.fillRect(r() * 768, j * 6.3, 2 + r() * 28, r() * 6.88);
        }
      }
    }, 0);
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), m);
    panel.name = name; panel.position.set(x, y, z); panel.rotation.y = angle;
    panel.receiveShadow = true; mesh.add(panel);
  };
  plate('american_clothing_front', (seam + west) / 2, 43.011, line - .026, Math.PI, 7.63, 1.531, false);
  plate('american_clothing_wall', west - .066, 39.501, 20.193, -Math.PI / 2, 10.872, 6.571, true);
}

function rear(g, r, w) {
  const wall = rect(0, 18.847, w, 40.382);
  for (let i = 0; i < 9; i++) {
    const x = (i + .5) * w / 9;
    for (const y of [23.038, 27.021, 31.184, 35.626]) {
      light(g, r, wall, x, 1.354 + (y - 23) * .0027, y, 2.829, 2, 4, 1, '#5d635a');
    }
  }
  // Shallow arches need only four segments on this service elevation.
  // The former tailor's sign and exterior stair predate the renovation.
  const wallMesh = new T.ExtrudeGeometry(wall, { depth: .26, bevelEnabled: false, curveSegments: 2 });
  brick(g, '#663d32').add(wallMesh.translate(0, 0, -.26));
}

function roofEquipment(g) {
  // Surveyed clusters that project 0.8 to 1.8 m above the sloped deck.
  for (const [u, v, w, d, h] of [[-79.77, 26.97, 1.18, 2.359, 43.174],
    [-94.26, 33.55, 1.096, 2.193, 42.883], [-91.861, 42.17, 3.112, 4.182, 43.145],
    [-80.949, 43.32, 1.273, 3.819, 42.281], [-81.814, 49.191, 1.214, 2.339, 42.076],
    [-94.531, 52.12, 1.144, 2.309, 41.392]]) {
    g.roofUnit(() => {
      metal(g, '#938c80').box(u, h - .964, v, w, 1.892, d);
      metal(g, '#aba599').box(u, h, v, w + .073, .074, d + .081);
    });
  }
}

function tall(g, r, W) {
  face(g, [east, line], [seam, line], w => daniel(g, r, w));
  face(g, [seam, line], [west, line], w => american(g, r, w));
  face(g, [west, back], [east, back], w => rear(g, r, w));
  const a = [west, 43.10, line], b = [east, 42.824, line], c = [east, 40.337, back], d = [west, 40.178, back];
  brick(g, '#743e32').quad([west, 18.879, line], [west, 18.879, back], d, a);
  g.quad([east, 18.917, back], [east, 18.917, line], b, c);
  cut(g, roofColor(W, 820)); up(g, a, b, c, d);
  roofEquipment(g);
  for (let i = 0; i < 6; i++) {
    const span = (back - line) / 6, z = line + (i + .5) * span, h = 43.437 - i * .433;
    brick(g, '#743e32').box(east - .083, h - .639, z, .228, 1.261, span);
    metal(g, '#73695e').box(east - .087, h, z, .292, .096, span);
  }
  face(g, [west, line], [west, back], w => {
    for (let i = 0; i < 8; i++) {
      const x = i * w / 8, y = 43.937 - i * .453;
      brick(g, '#793f35').box(x + w / 16, y - .663, -.091, w / 8, 1.331, .244);
      metal(g, '#766960').box(x + w / 16, y, -.091, w / 8, .079, .296);
    }
    for (const y of [28.019, 32.957, 37.485, 40.993]) {
      teeth(metal(g, '#382c27'), .301, 10.903, y, .061, .638, .087, .292, .109);
    }
  });
}

// The adjacent stepped front continues across two parcels. At the west
// end the factory windows are far wider, as seen in the 1976 HABS plate.
function shops(g, r, w) {
  const wall = rect(0, 19.361, w, 35.206), divide = w - 6.283;
  for (let i = 0; i < 12; i++) {
    const x = (i + .5) * divide / 12;
    for (const y of [28.124, 31.745]) {
      light(g, r, wall, x, 1.139, y, 1.949, 1, 2, 0, '#434541');
      cut(g, '#b89876').box(x, y - .051, .051, 1.327, .099, .169);
      brick(g, '#6c3124').box(x, y + 1.992, .059, 1.289, .081, .153);
    }
  }
  for (const y of [28.102, 31.688]) {
    light(g, r, wall, w - 3.06, 4.726, y, 2.065, 8, 4, 0, '#44433c');
  }
  for (let i = 0; i < 5; i++) {
    const a = i * divide / 5, b = a + divide / 5;
    store(g, r, wall, a + .349, b - .357, 23.025 + .029 * i, 26.042, 3, i % 2 ? 0 : 2, '#374339');
    metal(g).box(a + .291, 25.495, .167, .228, .585, .272);
    g.set('#bfac90', .26, 0, -.26).box(a + .291, 25.495, .204, .196, .494, .299);
  }
  store(g, r, wall, divide + .459, w - .392, 23.16, 26.105, 3, 0, '#37322c');
  g.set('#6f3026', .96, 0, 0, 28); solid(g, wall, -.287, .287);
  cut(g, '#aa9072').box(w / 2, 26.534, .067, w, .793, .247);
  for (const x of [.234, 6.081, 12.301, 18.24, 24.412, 30.464, w - .244]) {
    g.box(x, 27.017, .072, .423, .357, .178);
  }
  // IMG_8377, behind the tree. Recessed black fascia panels sit
  // between stone corbels above the low fabric canopies. Leave the
  // generic shop panels unlettered.
  for(let i=0;i<3;i++){
    const span=divide/5, x=(i+.5)*span;
    g.push(x,26.55,0);
    metal(g,'#18171a').box(0,0,.217,span-.524,.722,.133);
    for(const h of [-.309,.31]) metal(g,'#4f4235').box(0,h,.289,span-.586,.027,.028);
    for (const k of [-1,1]) {
      const a=k*(span/2-.193);
      cut(g,'#9c846c').box(a,.07,.208,.241,.741,.362);
      g.box(a,.442,.22,.295,.103,.409);
      metal(g,'#302c28').bar([a,-.936,.117],[a,-.854,1.124],.031,6);
      g.bar([a,-.29,.117],[a,-.854,1.124],.031,6);
    }
    g.set('#16161b',.89).box(0,-.641,.645,span-.287,.066,1.199,.457);
    g.box(0,-.997,1.166,span-.281,.229,.073);
    metal(g,'#201e1a').box(0,-1.121,1.159,span-.286,.042,.084);
    for(let j=-2;j<=2;j++){
      metal(g,'#302b24').cyl(j*1.059,-1.15,1.103,.048,.088,7);
      g.set('#968055',.56,.05,-.23).sph(j*1.059,-1.213,1.103,.052,8,5);
    }
    g.pop();
  }
  for (let i = 0; i < 5; i++) {
    const a = i * w / 5, span = w / 5, top = [35.968, 35.376, 35.242, 36.014, 36.098][i];
    const mid = a + span / 2;
    brick(g, '#79402f').box(mid, (top + 35.147) / 2, -.083, span, top - 35.147, .258);
    cut(g, '#bfaa8c').box(mid, top, -.063, span + .018, .114, .371);
    if (i === 1 || i === 2) continue;
    cut(g).box(mid, 34.829, .073, span - .821, .144, .209);
    for (const x of [a + .398, mid, a + span - .398]) g.box(x, 34.851, .074, .247, .853, .216);
  }
}

function eastWall(g, r, w) {
  // The December view resolves six bays, including the one behind
  // the utility pole. Offsets are measured from the Jackson corner.
  const fall = -.017, coping = x => 36.582 + x * fall;
  const wall = new T.Shape([[0,19.492], [w,19.492], [w,coping(w)], [.75,coping(.75)],
    [.75,36.32], [0,36.32]].map(([x,y]) => new T.Vector2(x,y)));
  const bays = [4.44, 8.63, 13.11, 17.24, 21.53, 25.91];
  for (const [i, offset] of bays.entries()) {
    const x = w - offset;
    for (const upper of [false, true]) {
      const y = upper ? 32.03 + .048*i : 28.426 + .049*i;
      const h = upper ? 2.182 : 2.071, span = 1.783;
      wall.holes.push(hole(x, y, span, h));
      // Steel lights. The last bay catches sky through the return, while
      // the others have a shaded interior and a projecting hopper sash.
      const glass = upper && i === 5 ? ['#657071','#757c71','#526264','#a5c8d3']
        : ['#445559','#2b313b','#262931','#37444c'];
      const open = upper && i === 3;
      for (let j=0; j<4; j++) {
        const u = x + span*(j/4-.5), v = u + span/4;
        const d = open && j >= 2 ? .173 : -.149;
        g.set(glass[j],.48,.018,-.094)
          .quad([u,y,d],[v,y,d],[v,y+h/2,-.149],[u,y+h/2,-.149])
          .quad([u,y+h/2,-.149],[v,y+h/2,-.149],[v,y+h,-.149],[u,y+h,-.149]);
        if (j && !(open && j===2)) metal(g,'#49494c').bar([u,y,d],[u,y+h/2,-.149],.021,5)
          .box(u,y+h*.75,-.127,.038,h/2,.048);
      }
      for (const j of [1,2,3]) {
        metal(g,'#47474b');
        if (open && j === 1) {
          g.box(x-span/4,y+h/4,-.104,span/2,.046,.052);
          g.box(x+span/4,y+h/4,.046,span/2,.046,.052);
        } else g.box(x,y+h*j/4,-.104,span,.046,.052);
      }
      if (open) {
        metal(g,'#49494c').box(x,y+h*.75,-.127,.038,h/2,.048);
        for (const u of [x, x+span/2]) {
          metal(g,'#3f4341').tri([u,y,-.149],[u,y,.173],[u,y+h/2,-.149]);
          g.bar([u,y,.173],[u,y+h/2,-.149],.028,6);
        }
        metal(g,'#33373c').box(x+span/4,y+.02,.176,span/2,.046,.045);
        g.set('#bd4e36').bar([x+.157,y+.02,.201],[x+.42,y+1.37,-.053],.013,5);
      }
      for (const side of [-1, 1])
        metal(g, '#37373a').box(x + side*.809, y + h/2, -.072, .071, h, .144);
      metal(g, '#5a5955').box(x-.518, y+h/2, -.077, .065,h,.097);
      cut(g, '#978f85').box(x, y - .059, .049, 1.84, .117, .179);
      cut(g, '#645951').box(x, y - .147, .025, 1.781, .059, .103);
      for (let j = -9; j <= 9; j++) {
        const top = h + .164 - .0012*j*j;
        brick(g, j%2 ? '#75392f' : '#8e4938')
          .box(x + j*.098, y + top, .041, .093, .15, .114, 0, 0, -.025*j);
      }
      metal(g,'#45403c').box(x, y + h + .031, .071, 1.77, .054, .078);
      for (let j = 0; j < 11; j++) {
        const x0 = x + r()*1.98 - .99;
        cut(g, j%3 ? '#9d7b67' : '#b39d87').box(x0,y + h + .167 + r()*.12,.025,.036 + r()*.156,.044,.059);
      }
    }
  }
  // Sloped glazed lights rise behind the parapet. The lower rails
  // follow its fall. The far ends are partly screened by the wires.
  for (const [left, right] of [[3.61,5.82],[7.65,10.97],[12.06,15.32],
    [16.46,19.04],[20.37,23.89],[24.73,28.62]]) {
    const sash = (x, t) => [x, coping(x) + .035 + t * .573, -.168 - .34 * t];
    const a = sash(left,0), b = sash(right,0), c = sash(right,1), d = sash(left,1);
    g.set('#d7dddc',.29,.21,.085).quad(a,b,c,d);
    metal(g,'#333338').bar(d,c,.042,6);
    for (const x of [left,right]) {
      g.bar(sash(x,0),sash(x,1),.04,6);
      g.tri(sash(x,0),sash(x,1),[x,coping(x),-.508]);
    }
    for (let k=1;k<3;k++) {
      const x=left+(right-left)*k/3;
      metal(g,'#888785').bar(sash(x,0),sash(x,1),.014,4);
    }
  }
  g.set('#975541', .96, 0, 0, 28);
  solid(g, wall, -.249, .249);
  // The coping steps up after the first short return. Water tracks
  // and lime residue are most visible around the old arched heads.
  brick(g, '#652d25').box(.375,36.366,-.085,.75,.093,.364);
  const mid=(w+.75)/2;
  brick(g,'#592c23').box(mid,coping(mid)+.031,-.091,w-.75,.062,.361,0,0,Math.atan(fall));
  for (let j=0;j<48;j++){
    const x=.79+j*(w-.92)/48;
    const h=.043+.083*(.5+.5*Math.sin(j*12.739));
    cut(g,j%3?'#724838':'#8b5a45').box(x,coping(x)-h/2,.02,.338,h,.048);
  }
  metal(g,'#4d423e').cyl(w-.238,31.561,.101,.061,9.677,9);
  for (const y of [28.99,31.78,34.64]) g.tor(w-.238,y,.101,.078,.016,5,12);
  // Short brackets carry the louvered unit above the return.
  for (const a of [w-7.12,w-4.86]) {
    metal(g).bar([a,28.716,0],[a,28.716,.841],.042,5);
    g.bar([a,28.07,0],[a,28.716,.812],.041,5);
  }
  // Short louvered plant above the pub's west return.
  metal(g, '#808477').box(w-5.96,29.139,.431,2.812,.83,.859);
  for (let i=0; i<24; i++) metal(g, '#454d48').box(w-7.211+i*.11,29.155,.872,.043,.629,.054);
  metal(g, '#a4a392').box(w-5.96,29.58,.431,2.88,.066,.906);
}

function lowerRear(g, r, w, n) {
  const wall = rect(0, 18.84, w, 34.911);
  for (let i = 0; i < n; i++) {
    for (const y of [23.296, 27.817, 31.479]) light(g, r, wall, (i + .5) * w / n, 1.53, y, 2.15, 3, 3);
  }
  brick(g, brown); solid(g, wall, -.233, .233);
}

function lower(g, r, W) {
  const lot = W.city.parts[368][0][0];
  const corner = i => {
    const x = lot[2 * i] / 10 - 207.4, z = lot[2 * i + 1] / 10 + 855.6;
    return [x * Math.cos(.67) - z * Math.sin(.67), x * Math.sin(.67) + z * Math.cos(.67)];
  };
  const a = [east, 14.067], b = [-37.818, 10.255], c = corner(2), d = corner(3);
  const e = [-68.549, back], f = [east, back];
  face(g, b, a, w => shops(g, r, w));
  face(g, c, b, w => eastWall(g, r, w));
  face(g, f, e, w => lowerRear(g, r, w, 3));
  face(g, d, c, w => lowerRear(g, r, w, 9));
  const v = ([u, z], h = 34.823) => [u, h, z];
  brick(g, brown).quad(v(e, 19.469), v(d, 19.469), v(d), v(e));
  g.quad(v(a, 19.381), [east, 19.381, line], [east, 34.823, line], v(a));
  // Close the narrow strip between the surveyed east wall and the
  // pub's mapped roof, under the continuous low coping at the joint.
  const h = corner(1);
  g.quad(v(h, 19.322), v(b, 19.322), v(b, 26.761), v(h, 26.761));
  cut(g, roofColor(W, 706));
  up(g, v(h, 26.761), v(c, 26.045), v(b, 26.761));
  up(g, v(a), v(b), v(c), v(d)); up(g, v(a), v(d), v(e), v(f));
  // In the survey the eastern roof rises behind the stepped parapet.
  // The shallow cross slope continues all the way to the rear.
  const p = [-54.472, 37.537, 16.411], q = [-39.689, 36.913, 15.944];
  const j = [-39.689, 36.93, 38.869], k = [-54.472, 37.563, 38.91];
  const base = pt => [pt[0], 34.803, pt[2]];
  for (const [a, b] of [[p, q], [q, j], [j, k], [k, p]]) {
    metal(g, '#92897b').quad(a, b, base(b), base(a));
  }
  cut(g, roofColor(W, 763)); up(g, p, q, j, k);
  // The raised shaft immediately behind the west end of the factory,
  // plus the narrow penthouse along the east rear edge.
  for (const [x, z, w, d, top] of [[-72.897, 27.943, 3.536, 10.179, 41.941],
    [-53.307, 40.982, 6.237, 4.149, 37.902]]) {
    brick(g, '#743c2f').box(x, (top + 34.79) / 2, z, w, top - 34.79, d);
    metal(g, '#b2aca0').box(x, top + .038, z, w + .142, .124, d + .168);
  }
}

// What changes the colors here after paint(). Listed in ownPaint.js, so that games can draw it up close too.
export const SOUTH_JACKSON_PAINT = `if(vM.w > 27.5 && vM.w < 28.5) {
      vec2 wall = vec2(abs(vOb.z-10.25)<.75+.105*abs(vOb.x+37.8) ? vOb.x : vOb.z,vOb.y);
      float wet = fbm(wall*.86);
      float wear = vn(wall*5.6);
      float bricks = h21(floor(wall*vec2(4.77,12.15)));
      diffuseColor.rgb *= vec3(.87,.66,.64)*(.54+.42*wet+.21*wear+.29*bricks);
      float lime = smoothstep(.48,.78,wear)*smoothstep(.73,.91,bricks);
      float cap=abs(wall.y-34.5+.055*wall.x*.17+.17*vn(wall*1.31));
      lime+=1.73*(1.-smoothstep(.025,.13,cap))*smoothstep(.33,.84,wet+.26*wear);
      float streaks = vn(wall*vec2(2.3,.23));
      diffuseColor.rgb*=.73+.35*streaks;
      diffuseColor.rgb += vec3(.09,.065,.043)*lime;
      if(abs(vOb.x+37.5)<.8) {
        float bay = vOb.z-10.255;
        float dx = abs(mod(bay-4.44+2.15,4.30)-2.15);
        float drop = 32.03+.0112*(bay-4.44)-wall.y;
        float runoff = vn(wall*vec2(12.,1.35));
        float stain = (1.-smoothstep(.81,1.13,dx)) * step(.08,drop)
                    * (1.-smoothstep(.18,1.26,drop+.43*runoff));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.022,.019,.023),stain*(.94-.43*runoff));
        diffuseColor.rgb += vec3(.092,.077,.056)*smoothstep(.62,.91,wet+.24*wear);
      }
    }`;

export function jacksonSouth(W, add) {
  const g = new Geo(), r = rng(120);
  tall(g, r, W); lower(g, r, W);
  const mesh = add(g, 207.4, 0, -855.6, .67);
  mesh.name = 'south_jackson_warehouses'; mesh.material = propMat({
    side: T.DoubleSide, fade: true,
    color: SOUTH_JACKSON_PAINT,
    emis: 'if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);'
  });
  clothingSigns(mesh);
}
