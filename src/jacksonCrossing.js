import { jacksonPaving, jacksonStrip } from './jacksonPaving.js';
// Central Street at Jackson. In the 2019 street view the four approaches
// have stops. The red strips and their white margins show especially well
// in the 2025 aerial. Coordinates below run east along Jackson.
import * as T from 'three';
import { Geo, propMat } from './common.js';
import { jacksonTree } from './jacksonTree.js';
import { inSeason } from './seasons.js';
import { hydrant } from './fixtures.js';
import { paintSign } from './signs.js';

const turn = .67, c = Math.cos(turn), s = Math.sin(turn);
const world = (u, v) => [207.4 + c * u + s * v, -855.6 - s * u + c * v];
const central = -Math.PI / 2 - Math.atan(.421);
const fromCentral = (x, z) => [Math.cos(central) * x + Math.sin(central) * z, Math.cos(central) * z - Math.sin(central) * x];

// Use the same four records for street furniture and for road paint.
// The west arm is skewed relative to the east, as are the two on Central.
// Each row gives the map position, paver strip, and approach stop bar.
const crossings = [
  [2155, -8623, 'east', [13.61, -3.84, 13.69, -.05]],
  [2048, -8622, 'north', [-.18, -8.11, 2.45, -8.15]],
  [2011, -8521, 'west', [-10.94, -1.29, -11.43, 2.19]],
  [2107, -8463, 'south', [-3.56, 14.91, -1.27, 15.87]],
];
function record(x, z) {
  const X = Math.round(10 * x), Z = Math.round(10 * z);
  return crossings.find(([a, b]) => a === X && b === Z);
}
export const jacksonCorner = (x, z) => !!record(x, z);

export function jacksonPaint(x, z, bar, vert, groundAt) {
  const q = record(x, z);
  if (!q) return false;
  const line = ([u, v, a, b], width, kind) => bar(...world(u, v), ...world(a, b), width, false, kind);
  jacksonStrip(q[2], vert, groundAt);
  line(q[3], .273, 1);
  return true;
}

const iron = g => g.set('#1c1e21', .55, .33);
const silver = g => g.set('#989997', .56, .42);
const grade = (W, u, v) => W.walkAt(...world(u, v));
const stops = [
  [14.54, -4.63, Math.PI / 2],
  [-1.92, -9.86, central - Math.PI / 2],
  [-13.21, 3.453, -Math.PI / 2 - .147],
  [...fromCentral(14.03, -5.16), central + Math.PI / 2],
];

function octagon(p) {
  p.lineWidth = 19;
  p.strokeStyle = p.fillStyle = '#efeae1';
  p.beginPath();
  for (let j = 0; j < 8; j++) {
    const a = Math.PI * (j + .5) / 4;
    p.lineTo(256 + 230 * Math.cos(a), 256 + 230 * Math.sin(a));
  }
  p.closePath(); p.stroke();
  p.font = 'bold 142px sans-serif'; p.fillText('STOP', 256, 262, 382);
}

function signs(W, g, faces) {
  const plate = new T.CircleGeometry(.427, 8, Math.PI / 8);
  const stop = paintSign(512, 512, '#bd251e', octagon, 0);
  const placard = (u, v, y, yaw, offset, geo, mat, name) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(u + offset * Math.sin(yaw), y, v + offset * Math.cos(yaw));
    m.rotation.y = yaw; m.name = name; m.receiveShadow = true;
    faces.push(m);
  };
  // A tall brown service box on the west walk, below the posted
  // alley restriction. The narrow moulded top projects past the door.
  const bx=-23.38, bz=46.13;
  const facing=central-Math.PI/2, ground=grade(W,bx,bz);
  g.push(bx,ground,bz,0,facing);
  g.set('#3c2a2b',.81).box(0,.811,0,.971,1.731,.743);
  g.set('#533839',.77).box(0,.823,.387,.873,1.569,.044);
  g.set('#6a5245',.78).box(0,1.696,0,1.052,.068,.794);
  for (const k of [-1,1]) iron(g).box(k*.519,.816,0,.058,1.648,.061);
  silver(g).box(.223,1.422,.418,.304,.137,.018);
  iron(g).cyl(.691,1.829,-.214,.038,3.742,8);
  silver(g).box(.691,3.232,-.151,.637,.879,.042);
  g.pop();
  placard(bx+.691*Math.cos(facing),bz-.691*Math.sin(facing),ground+3.232,
    facing,-.126,new T.PlaneGeometry(.633,.874),paintSign(320,440,'#d2d3cd',p=>{
      p.fillStyle=p.strokeStyle='#232128';
      p.lineWidth=9; p.strokeRect(6,6,308,428);
      p.font='bold 113px sans-serif';
      for(const [i,text] of ['DO NOT','BLOCK','ALLEY'].entries()) p.fillText(text,160,96+129*i,276);
    },0),'alley_clearance');
  stops.forEach(([u, v, a], i) => {
    const y = grade(W, u, v), h = i === 1 ? 3.44 : 2.871;
    g.push(u, y, v, 0, a);
    if (i === 2) {
      // In the view down West Jackson this stop is carried by the lamp.
      iron(g).lathe([[.16, -.11], [.16, .1], [.091, .16], [.089, .511], [.051, .644], [.043, 3.791]], 10);
      const pt = t => [.434 * (1 - Math.cos(t)), 3.791 + .487 * Math.sin(t), 0];
      for (let j = 0; j < 12; j++) g.bar(pt(Math.PI * j / 12), pt(Math.PI * (j + 1) / 12), .039, 6, 1, true);
      // A pale cord wraps around the black standard and its crook.
      const wire=t=>[.056*Math.cos(t*19),.582+t,.056*Math.sin(t*19)];
      for(let j=0;j<74;j++) silver(g).bar(wire(j*.043),wire((j+1)*.043),.007,4,1,true);
      for(let j=0;j<12;j++){
        const cable=k=>{
          const p=pt(Math.PI*k/12);
          return [p[0],p[1]+.042*Math.cos(k*1.41),.042*Math.sin(k*1.41)];
        };
        silver(g).bar(cable(j),cable(j+1),.009,4,1,true);
      }
      // Nested rims and bowed guards surround the lower globe.
      g.push(.868,.191,0);
      g.cyl(0, 3.609, 0, .079, .371, 8);
      g.cyl(0, 3.44, 0, .239, .126, 16, .33);
      for (const h of [3.39,3.284,3.176]) iron(g).tor(0,h,0,.212,.014,6,20);
      for (let j=0;j<6;j++) {
        const x=.207*Math.sin(j*Math.PI/3), z=.207*Math.cos(j*Math.PI/3);
        g.bar([x,3.404,z],[x,3.131,z],.012,6);
        g.bar([x,3.131,z],[x*.58,3.046,z*.58],.012,6);
        g.bar([x*.58,3.046,z*.58],[0,3.012,0],.012,6);
      }
      g.set('#b2a493', .29, .1, -.13).sph(0,3.217,0,.151,12,8,1.161);
      g.pop();
    } else silver(g).box(0, h / 2 - .05, 0, .064, h + .106, .057);
    silver(g);
    g.push(0, 2.566, .05, 0, 0, Math.PI / 8);
    g.cyl(0, 0, 0, .439, .032, 8, 1, Math.PI / 2);
    g.pop();
    g.pop();
    placard(u, v, y + 2.566, a, .071, plate, stop, 'stop_' + ['east', 'north', 'west', 'south'][i]);
  });
  // The sign over the back of the stop and the street blade on the
  // opposite crook are both legible in the full-resolution image.
  const blade = (text, u, v, h, a, side) => {
    const y = grade(W, u, v) + h, x = u + side * Math.cos(a), z = v - side * Math.sin(a);
    silver(g).box(x, y, z, 1.444, .302, .048, 0, a);
    const mat = paintSign(718, 142, '#135841', p => {
      p.fillStyle = p.strokeStyle = '#d9e4df'; p.lineWidth = 6; p.strokeRect(3, 3, 712, 136);
      p.font = 'bold 92px sans-serif'; p.fillText(text, 359, 76, 653);
    }, 0);
    const geo = new T.PlaneGeometry(1.431, .288);
    for (const dir of [a, a + Math.PI]) placard(x, z, y, dir, .028, geo, mat, text.replaceAll(' ', '_'));
  };
  blade('W Jackson Ave', stops[1][0], stops[1][1], 3.17, 0, 0);
  blade('N Central St', stops[1][0], stops[1][1], 3.487, central, 0);
  blade('S Central St', 9.12, 5.51, 3.111, central + Math.PI, -.714);
  const [u, v] = fromCentral(...poles[0]), height = grade(W, u, v) + 2.631;
  const yaw = central + Math.PI / 2;
  g.push(u, height, v, 0, yaw).push(0, 0, .226, 0, 0, Math.PI / 4);
  g.set('#e57019').box(0, 0, 0, .741, .741, .035);
  iron(g).box(0, 0, .02, .691, .691, .014);
  g.set('#e57019').box(0, 0, .03, .653, .653, .012);
  g.pop(); g.pop();
  placard(u, v, height, yaw, .266, new T.PlaneGeometry(.582, .279),
    paintSign(384, 184, '#e57019', p => {
      p.fillStyle = '#1b1815'; p.font = 'bold 76px sans-serif';
      p.fillText('LANE', 192, 51, 237); p.fillText('NARROWS', 192, 133, 351);
    }, 0), 'lane_narrows');
}

// Two original poles identified by the ends of the wire catenaries.
// Their upper crossarms carry three lines well above the two lower cables.
const poles = [[-20.663, -5.58, 37.9], [16.46, -5.598, 36.042]];
function overhead(W, g) {
  for (const [x, z, top] of poles) {
    const [u, v] = fromCentral(x, z), foot = grade(W, u, v);
    g.push(u, 0, v, 0, central);
    g.set('#695342', .85, 0, 0, 3).cyl(0, (top + foot) / 2, 0, .191, top - foot + .34, 10, .684);
    g.box(0, top - .213, 0, .116, .121, 2.06);
    for (const k of [-.83, 0, .83]) {
      silver(g).cyl(0, top - .052, k, .04, .24, 8);
      iron(g).cyl(0, top + .02, k, .077, .061, 8);
    }
    g.set('#96938a').cyl(.172, (top + foot) / 2 - .768, .127, .038, top - foot - 1.55, 6);
    if (x > 0) metalCan(g, top - 1.16);
    g.pop();
  }
  iron(g);
  for (const [k, y0, y1, sag] of [[-.83, 38.29, 36.11, 1.12], [0, 38.29, 36.11, 1.03],
    [.83, 38.29, 36.11, .97], [.16, 32.62, 32.39, .788], [-.18, 30.739, 31.743, .66]]) {
    const point = t => {
      const [[a, b], [x, z]] = poles;
      const [u, v] = fromCentral(a + (x - a) * t, k + b + (z - b) * t);
      return [u, y0 + (y1 - y0) * t - 4 * t * (1 - t) * sag, v];
    };
    for (let j = 0; j < 12; j++) g.bar(point(j / 12), point((j + 1) / 12), .013, 4, 1, true);
  }
}

// The perpendicular run has three surveyed wires from the pole by
// the red corner pub to the high point along East Jackson.
function jacksonWires(g, W) {
  const a = -18.13,
    b = 28.92;
  for (const [x, z, top] of [
    [a, 6.277, 35.61],
    [b, 5.027, 35.466]
  ]) {
    const y = grade(W, x, z);
    g.push(x, 0, z);
    if (x < 0) {
      // Small downward-looking camera, sun shield and its conduit.
      iron(g).box(.164,28.822,-.056,.343,.063,.153);
      g.cyl(.297,28.707,-.056,.117,.177,12);
      g.set('#0e131d',.19,.25).sph(.297,28.619,-.056,.104,12,7);
      for (const k of [-1,1]) {
        iron(g).tor(.181,29.036,k*.165,.16,.012,5,12,0,Math.PI/2);
        g.bar([.179,28.87,k*.165],[.17,30.32,k*.231],.016,6);
      }
    }
    g.set('#444334', .89, 0, 0, 3).cyl(0, (y + top) / 2, 0, .188, top - y + .46, 10, .628);
    if (x > 0) g.box(0, top - .211, 0, .124, .128, 2.119);
    for (const k of [-.8, 0, .8]) silver(g).cyl(0, top - .074, k, .062, .21, 7);
    if (x > 0) {
      metalCan(g, top - .831);
      g.push(0, 0, 0, 0, Math.PI);
      metalCan(g, top - .833);
      g.pop();
    } else {
      // Both porcelain cans and the two lower coils appear over the
      // pub in IMG_8377. Keep the measured crossarm and wire heights.
      g.set('#413e32').box(.18, 35.577, 0, .115, .089, 2.703);
      for (const k of [-1, 1]) {
        silver(g).cyl(.025, 31.74, k*.259, .196, .743, 16);
        g.cyl(.025, 32.118, k*.259, .218, .044, 16);
        g.cyl(.025, 32.21, k*.259, .057, .155, 8);
        iron(g).bar([.025, 32.29, k*.259], [0, 35.54, k*.81], .012, 5);
        iron(g).bar([0,35.39,k*.81],[.18,35.58,k*1.301],.024,6);
        for (let i=0; i<4; i++)
          silver(g).cyl(.03, 35.606 + .035*i, k*.932, .085, .022, 8);
        iron(g).bar([0, 34.512, 0], [.082, 33.945, k*.393], .013, 5);
        silver(g).bar([.082, 33.945, k*.393], [.19,33.544,k*.361],.049,7);
        for (let j=0; j<3; j++)
          iron(g).tor(.16+j*.043,30.31,k*.197,.264,.019,5,16,0,Math.PI/2);
      }
      silver(g).box(.043, 30.906, .207, .227, .568, .298);
      iron(g).bar([.17, y, .12], [.17, 31.675, .12], .031, 7);
      for (let i=0; i<3; i++) g.cyl(0, 31.191-i*.445, 0, .172, .05, 12);
      silver(g).box(.094, y + 2.31, -.149, .318, .427, .052, 0, -.71);
      for(let j=0; j<4; j++) g.set('#713c37').box(.115,y+2.45-.081*j,-.173,.184,.026,.015,0,-.71);
    }
    g.pop();
  }
  iron(g);
  for (const k of [-.8, 0, .8]) {
    const pt = t => [a + t * (b - a), 35.61 - .144 * t - (k < 0 ? 5.79 : k > 0 ? 5.35 : 4.62) * t * (1 - t), 6.277 + k - 1.25 * t];
    for (let i = 0; i < 16; i++) g.bar(pt(i / 16), pt((i + 1) / 16), .014, 4, 1, true);
  }
  // Lower runs on the east-west span below the three power lines.
  for (const [height,radius] of [[32.214,.012],[30.008,.022]]) {
    const point=t=>[a+t*(b-a), height-.64*t-4.38*t*(1-t)+(height<31 ? 7.8*t*(t-.30)*(1-t) : 0),6.277-1.25*t];
    for (let j=0; j<18; j++) g.bar(point(j/18),point((j+1)/18),radius,5,1,true);
  }
  // The dark telecom bundle crosses the intersection obliquely.
  // Four lines follow the messenger and a closure hangs from two
  // straps. Depth and sag are estimates from both December sightlines.
  const [endU,endV] = fromCentral(...poles[0]);
  const cable = (t,k) => [a + t*(endU-a),
    30.19 - .29*t - (5.44-3.2*(k-.5))*t*(1-t) + (k-.68)*2.35*t, 6.277 + t*(endV-6.277) + .55*t + k-.65];
  for (const t of [0,1]) {
    const [x,y,z] = cable(t,0);
    iron(g).bar([x,y,z],[x,y,z+1.124],.052,6);
    if (t === 1) {
      // Three anchor heights separate the lines at the far end.
      for (const k of [1.053,.884,.779,.728,.68]) {
        const q = cable(t,k);
        g.bar([x,y,z+k],q,.021,5);
      }
    }
  }
  for (const [k,r] of [[1.053,.006],[.884,.012],[.779,.007],[.728,.013],[.68,.017]]) {
    for(let j=0; j<24; j++) iron(g).bar(cable(j/24,k),cable((j+1)/24,k),r,5,1,true);
  }
  // A clamp closes around the messenger. A pair of leads curve down
  // toward the near end of the cylindrical splice case.
  for (const t of [.645,.655]) {
    const [x,y,z]=cable(t,.68);
    iron(g).cyl(x,y,z,.046,.069,8);
    const p=[x+.018,y-.193,z+.018], q=[x+.054,y-.428,z+.022];
    g.bar([x,y,z],p,.016,6);
    g.set('#78443b').bar(p,q,.014,6);
    iron(g).bar(q,[x,y-.664,z],.016,6);
  }
  const center = cable(.65,.68);
  for (const t of [.647,.653]) {
    const [x,y,z]=cable(t,.68);
    iron(g).bar([x,y,z],[x,y-.649,z],.011,5);
  }
  g.push(center[0],center[1]-.67,center[2],0,Math.atan2(6.277-endV,endU-a));
  g.set('#0d1019',.69,.23).cyl(0,0,0,.121,.451,16,1,0,0,Math.PI/2);
  for (const x of [-.22,-.183,.18,.22]) g.cyl(x,0,0,.138,.027,16,1,0,0,Math.PI/2);
  for (let j=0; j<8; j++) silver(g).sph(.238,.098*Math.cos(j*.785),.098*Math.sin(j*.785),.009,5,3);
  g.pop();
}

function metalCan(g, y) {
  silver(g).box(0, y, .249, .141, .087, .487).cyl(0, y, .45, .228, .672, 12);
  iron(g).cyl(0, y + .341, .45, .242, .053, 12);
}

// The fluted shade at the northeast corner is close to the observer in
// IMG_8377. The bell diameter and crook depth are estimates from its rim.
function cornerLamp(g, W) {
  // Put the foot beside the ramp. Preserve the photographed shade
  // center and turn the curved arm back out over the curb.
  const u=9.57, v=-5.21, foot=grade(W,u,v), h=28.003-foot;
  const dx=7.278-u, dz=-5.689-v;
  g.push(u,foot,v);
  iron(g).lathe([[.201,-.09],[.201,.111],[.156,.177],[.134,.541],
    [.083,.73],[.068,h+.517]],14);
  const limb=t=>[dx*.5*(1-Math.cos(t)),h+.517+.645*Math.sin(t),dz*.5*(1-Math.cos(t))];
  for(let j=0;j<18;j++) g.bar(limb(Math.PI*j/18),limb(Math.PI*(j+1)/18),.049,8,1,true);
  g.push(dx,h,dz);
  g.lathe([[.434,-.061],[.429,0],[.179,.111],[.152,.182],[.15,.412],
    [.071,.446],[.054,.54]],24);
  for (const y of [.184,.381]) g.tor(0,y,0,.159,.018,6,20);
  for (let j=0;j<36;j++){
    const a=Math.PI*j/18, x=Math.sin(a), z=Math.cos(a);
    g.bar([.426*x,-.032,.426*z],[.178*x,.111,.178*z],.017,5,1,true);
  }
  g.tor(0,-.059,0,.413,.02,7,24);
  g.set('#71422b',.57,.31).cyl(0,-.037,0,.401,.016,20);
  g.set('#e69b48',.38,.09,-.39).sph(0,-.048,0,.092,14,8);
  g.pop(); g.pop();
}

// Bicycle docks on the south side of East Jackson. The upper rail in
// the point cloud runs from u13.6 to u19.9, about 70 cm over the sidewalk.
function curb(W, g) {
  for (let i = 0; i < 8; i++) {
    const u = 13.58 + .896 * i, v = 6.14, y = grade(W, u, v);
    g.push(u, y, v);
    silver(g).box(0, .026, 0, .141, .066, .896);
    for (const k of [-1, 1]) {
      iron(g).box(0, .227, k * .287, .086, .404, .091);
      silver(g).bar([0, .392, k * .287], [0, .692, k * .196], .047, 7);
    }
    silver(g).bar([0, .692, -.213], [0, .692, .213], .05, 7);
    g.pop();
  }
  jacksonPaving(g, W);
  const u = 17.76, v = -4.944;
  silver(g).cyl(u, grade(W, u, v) + 1.221, v, .034, 2.559, 8);
  g.box(u, grade(W, u, v) + 2.267, v, .41, .527, .042, 0, .49);
}

export function jacksonCrossing(W, add) {
  const g = new Geo(), dry = new Geo(), faces = [];
  // Build the lot tree in world coordinates inside the street batch. The
  // leaves it keeps in December are a mesh of their own, for winter only.
  for (const to of [g, dry]) { to.push(0, 0, 0, 0, -turn); to.push(-207.4, 0, 855.6); }
  jacksonTree(g, W, dry);
  for (const to of [g, dry]) { to.pop(); to.pop(); }
  cornerLamp(g,W); signs(W, g, faces); overhead(W, g); jacksonWires(g, W); curb(W, g);
  // Dark mast visible from both Central and the corner. The line
  // of sight puts its base on the curb return, west of the hydrant.
  const u = -6.55, v = -5.535, foot = grade(W,u,v);
  g.push(u,foot,v,-.023);
  iron(g).lathe([[.31,-.15],[.31,.169],[.327,.17],[.327,.202],[.161,.23],[.147,.54],[.117,.71],[.098,11.059],
    [.201,11.304],[.229,13.117],[.183,13.201],[.012,13.201]],16);
  for (const h of [.32,1.98,5.23,8.841,10.32]) g.cyl(0,h,0,h<.5?.173:.127,.051,12);
  iron(g, '#18191b').box(.11,5.184,0,.029,.273,.133);
  iron(g, '#23272a').box(.118,1.55,-.14,.296,.668,.232,0,-.67);
  for(const y of [1.42,1.68]) g.cyl(.206,y,-.233,.083,.119,12,1,Math.PI/2,-.67);
  g.push(.135,8.02,-.028,0,-1.04);
  g.set('#eee9d4').box(0,0,0,.187,.123,.028);
  g.set('#d4b448').box(0,.047,-.017,.183,.021,.009);
  for(let j=0;j<3;j++) iron(g).box(0,.018-.022*j,-.017,.137,.007,.008);
  g.pop();
  for (const y of [1.194,1.89,4.282,4.397]) silver(g).cyl(0,y,0,.159,.022,14);
  g.pop();
  // The hydrant is just behind the ramp at the northwest corner.
  const hx = -.94, hz = -8.438, hy = grade(W,hx,hz);
  g.push(hx,hy,hz,0,-.64,0,.775);
  hydrant(g,0,0,0);
  iron(g).cyl(0,.017,0,.194,.063,12);
  g.set('#8d681d').tor(0,.104,0,.174,.018,5,12);
  g.set('#154174').cyl(0,.719,0,.226,.031,16);
  g.set('#bb8913').cyl(0,.627,0,.199,.041,16);
  for(const k of [-1,1]){
    g.cyl(k*.208,.48,0,.092,.073,10,1,0,0,Math.PI/2);
    g.cyl(k*.255,.48,0,.045,.036,6,1,0,0,Math.PI/2);
  }
  for(let j=0;j<8;j++) iron(g).cyl(.157*Math.sin(j*Math.PI/4),.116,.157*Math.cos(j*Math.PI/4),.017,.036,6);
  g.pop();
  const mesh = add(g, 207.4, 0, -855.6, turn);
  mesh.name = 'jackson_and_central';
  // Same crook and entrance as centralWest, carried over the curb and pads.
  mesh.material = propMat({ side: T.DoubleSide, fade: true, emis: `
    if(vM.z<0.) totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*9.);
    if(uNight>0. && vOb.y<25.) {
      vec2 lamp=vOb.xz-vec2(-10.14,14.14);
      vec2 entry=vOb.xz-vec2(-10.85,8.43);
      float spill=.68*exp(-.021*dot(lamp,lamp))+.51*exp(-.026*dot(entry,entry));
      totalEmissiveRadiance+=uNight*uNight*spill*(diffuseColor.rgb+.023)*vec3(.96,.84,.71);
    }
  ` });
  for (const face of faces) mesh.add(face);
  const leaves = new T.Mesh(dry.done(), mesh.material); leaves.name = 'jackson_dry_leaves'; leaves.castShadow = leaves.receiveShadow = true; mesh.add(inSeason(leaves, 'winter'));
}
