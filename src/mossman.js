// University of Tennessee, looking uphill from Cumberland Avenue.
// The axes and observed roof breaks are shared with cumberlandRoofs.
import { Mesh } from 'three';
import { Geo } from './common.js';
import { mossman, eaves, entrance, third, labBase, glassTop } from './cumberlandPlan.js';
import { mossmanPlaza, landing } from './mossmanPlaza.js';

const brick = '#955e4d', ashlar = '#c9c3b4', coping = '#d7d2c4', joint = '#907e68';
const frame = '#a0acae', reveal = '#755440', glass = ['#526979','#607680','#526571','#637984'];
const head = eaves[4], foot = 23.5;
const courses = [landing,32.65,labBase,third,46.1,50.35,head];

// Work along each elevation in increasing x, positive z facing out.
// Panes are opaque and sit behind four reveals, cut out of the brickwork.
function panel(G,l,r,a,b,color=brick,z=0) {
  G.set(color,.86,0,0,color === brick ? 16 : 0).quad([l,a,z],[r,a,z],[r,b,z],[l,b,z]);
}

function glazing(G,l,r,a,b,cols,rows,shade,depth=.22) {
  const z = -depth;
  G.set(reveal).quad([l,a,0],[l,a,z],[l,b,z],[l,b,0])
    .quad([r,b,0],[r,b,z],[r,a,z],[r,a,0])
    .quad([l,b,0],[l,b,z],[r,b,z],[r,b,0]);
  G.set(ashlar).quad([l,a,z],[l,a,0],[r,a,0],[r,a,z]);
  G.set(shade,.31,.38).quad([l,a,z],[r,a,z],[r,b,z],[l,b,z]);
  // Thin extrusions with open backs terminate on the glass.
  const bar = (x,X,y,Y,front) => {
    G.quad([x,y,front],[X,y,front],[X,Y,front],[x,Y,front]);
    if (x>l) G.quad([x,y,z],[x,y,front],[x,Y,front],[x,Y,z]);
    if (X<r) G.quad([X,Y,z],[X,Y,front],[X,y,front],[X,y,z]);
    if (y>a) G.quad([x,y,z],[X,y,z],[X,y,front],[x,y,front]);
    if (Y<b) G.quad([x,Y,front],[X,Y,front],[X,Y,z],[x,Y,z]);
  };
  G.set(frame,.5,.22);
  for (let k=1; k<cols; k++) {
    const x = l+(r-l)*k/cols;
    bar(x-.037,x+.037,a,b,z+.094);
  }
  for (let i=1; i<rows; i++) {
    const y = a+(b-a)*i/rows;
    bar(l,r,y-.04,y+.04,z+.071);
  }
}

function windows(G,w,k,n,paired=false) {
  const base = courses[k], top = courses[k+1], ground = k===0;
  const a = base+(ground ? .31 : .9), b = top-(ground ? .57 : 1.05);
  const span = (w-1.08)/n, width = Math.min(ground ? 2.18 : 1.99,span*(paired ? .62 : .67));
  panel(G,0,w,base,a);
  panel(G,0,w,b,top);
  let end = 0;
  for (let i=0; i<n; i++) {
    const x = .54+(i+.5)*span + (paired ? (i%2 ? -.23 : .23) : 0);
    const l = x-width/2, r = x+width/2;
    panel(G,end,l,a,b);
    glazing(G,l,r,a,b,ground ? 3 : 2,ground ? 3 : 2,ground ? '#354755' : glass[(i+3*k)%4]);
    G.set(coping).box(x,b+.09,.052,width+.23,.18,.22);
    G.set(ashlar).box(x,a-.069,.045,width+.16,.14,.19);
    end = r;
  }
  panel(G,end,w,a,b);
}

function elevation(G,walls,x,z,X,Z,start,end,n,paired=false,piers=false) {
  const width = Math.hypot(X-x,Z-z);
  G.push(x,0,z,0,Math.atan2(z-Z,X-x));
  const bottom = start ? courses[start] : foot;
  if (!start) {
    panel(G,0,width,foot,landing);
    G.set(ashlar).box(width/2,landing-.12,.05,width,.24,.21);
  }
  for (let k=start; k<end; k++) {
    if (n) windows(G,width,k,n,paired);
    else panel(G,0,width,courses[k],courses[k+1]);
    if (k===1 || k===5 || k===end-1)
      G.set(ashlar).box(width/2,courses[k+1]-.22,.046,width,.32,.185);
  }
  if (end===2 || end===3) G.set(coping).box(width/2,courses[end]+.12,-.065,width,.24,.29);
  if (piers) for (let i=0; i<=n; i++) {
    const u = .54+i*(width-1.08)/n;
    G.set(brick,.85,0,0,16).box(u,32.22,.12,.53,9.23,.29);
    G.set(ashlar).box(u,36.91,.16,.6,.2,.4);
    G.box(u,33.52,.283,.19,.42,.057);
  }
  if (width>5) G.recordWall(walls,0,-.35,width,-.35,bottom,courses[end]);
  G.pop();
}

// Three light-filled bays facing Cumberland and the stair on 13th Street.
function curtain(G,w,a,b,count) {
  const pitch = w/count;
  for (let i=0; i<count; i++) {
    const x = pitch*(i+.5), half = pitch*.386;
    panel(G,i*pitch,x-half,a,b);
    panel(G,x+half,(i+1)*pitch,a,b);
    panel(G,x-half,x+half,a,a+.44,ashlar);
    panel(G,x-half,x+half,b-.88,b,ashlar);
    const courses = Math.round((b-a)/4.5);
    glazing(G,x-half,x+half,a+.44,b-.88,4,courses*3,'#577280',.34);
    for (let j=1; j<courses; j++) {
      const y = a+.44+j*(b-a-1.32)/courses;
      G.set('#9ba2a0').box(x,y,-.212,half*2,.37,.14);
    }
    for (const d of [-1,1]) G.set(coping).box(x+d*.47,(b+a)/2,.036,.12,b-a,.22);
  }
  G.set(ashlar).box(w/2,b+.09,-.04,w,.18,.32);
}

function tower(G,walls) {
  const [l,r,a,b] = eaves;
  elevation(G,walls,r,a,l,a,1,6,16,true);
  G.push(r,0,a,0,Math.PI);
  panel(G,0,r-l,foot,courses[1]);
  G.pop();
  // The rear and side walls follow the old plan, including the west stair.
  elevation(G,walls,l,a,l,-19.4,0,6,4);
  elevation(G,walls,l,-19.4,l,-13.25,3,6,2);
  elevation(G,walls,l,-13.25,l,b,0,6,6);
  elevation(G,walls,l,-19.4,-35.15,-19.4,0,3,0);
  elevation(G,walls,-35.15,-19.4,-35.15,-13.25,0,3,1);
  elevation(G,walls,-35.15,-13.25,l,-13.25,0,3,0);

  elevation(G,walls,r,-.25,r,a,0,6,10,true);
  G.push(r,0,b,0,Math.PI/2);
  panel(G,0,10.8,foot,32.65);
  curtain(G,10.8,32.65,head,1);
  G.pop();
  for (const [x,z,angle] of [[r,5.25,Math.PI/2],[r,-27.25,Math.PI/2],
    [l,5.25,-Math.PI/2],[l,-27.25,-Math.PI/2]]) {
    G.push(x,0,z,0,angle);
    G.set(ashlar).box(0,56.87,.04,.78,3.55,.19);
    G.pop();
  }

  elevation(G,walls,l,b,6.2,b,3,6,10,true);
  elevation(G,walls,26.5,b,r,b,3,6,0);
  G.push(6.2,0,15.05);
  curtain(G,20.3,third,glassTop,3);
  G.pop();
  for (const [x,d] of [[6.2,-1],[26.5,1]]) {
    G.push(x,0,d===1 ? 15.05 : b,0,d*Math.PI/2);
    panel(G,0,4.5,third,glassTop);
    G.pop();
  }
  panel(G,6.2,26.5,glassTop,head,brick,b);
}

function wings(G,walls) {
  const [l,r,,,y] = entrance;
  for (const [x,X,n] of [[-21.45,l,3],[r,27,7]]) {
    elevation(G,walls,x,37.8,X,37.8,0,2,n,false,true);
    elevation(G,walls,x,34.25,X,34.25,2,3,n);
  }
  elevation(G,walls,-28.25,10.55,-28.25,15.05,0,3,1);
  elevation(G,walls,-28.25,15.05,-22.95,15.05,0,3,1);
  elevation(G,walls,-22.95,15.05,-22.95,26,0,3,3);
  elevation(G,walls,-22.95,26,-21.45,26,0,3,0);
  elevation(G,walls,-21.45,26,-21.45,34.25,0,3,2);
  elevation(G,walls,-21.45,34.25,-21.45,37.8,0,2,0);
  elevation(G,walls,27,37.8,27,34.25,0,2,0);
  elevation(G,walls,27,34.25,27,15.05,0,3,6);
  // Recessed secondary entrance and stair glazing.
  G.push(27,0,15.05,0,Math.PI/2);
  panel(G,0,4.5,foot,27.14);
  panel(G,0,.67,27.14,third,ashlar);
  panel(G,3.83,4.5,27.14,third,ashlar);
  glazing(G,.67,3.83,27.14,30.9,3,2,'#2c3b43',.53);
  panel(G,.67,3.83,30.9,32.4,ashlar);
  glazing(G,.67,3.83,32.4,third,3,4,'#415766');
  G.set(coping).box(2.25,31.02,.39,3.66,.19,1.01);
  G.pop();
  for (const [x,d] of [[l,-1],[r,1]]) {
    G.push(x,0,37.8,0,d*Math.PI/2);
    const a = d>0 ? -1.85 : 0;
    panel(G,a,a+1.85,foot,y);
    for (const h of [32.65,37.4,43.4]) G.set(ashlar).box(a+.925,h,.04,1.85,.26,.16);
    G.pop();
  }
}

// Faceted pointed arch with two orders of limestone around the doorway.
// The glass follows the inner curve all the way to the apex.
function entry(G) {
  const [l,r,,front,y] = entrance, half = (r-l)/2;
  G.push((l+r)/2,0,front);
  panel(G,-half,half,foot,landing);
  const spring = landing+5.24, lintel = 35.5;
  const profile = t => spring+1.79*Math.sqrt(1-Math.pow(.42+.58*Math.abs(t),2));
  const radius = 2.44, back = -.88;
  const opening = (i,border,depth) => {
    const t = i/10;
    return [t*(radius+border),profile(t)+border*(1-Math.abs(t)),depth];
  };
  for (let i=-10; i<10; i++) {
    const A = opening(i,0,back), B = opening(i+1,0,back);
    G.set('#374e5a',.26,.36);
    if (i===-10) G.tri(A,[B[0],spring,back],B);
    else if (i===9) G.tri([A[0],spring,back],B,A);
    else G.quad([A[0],spring,back],[B[0],spring,back],B,A);
    for (const [a,b,c,d] of [[0,0,back,.24],[0,.25,.24,.24],[.25,.25,.24,.36],[.25,.56,.36,.36],
      [.56,.56,.36,.18]]) {
      G.set(c===back ? joint : coping).quad(opening(i,a,c),opening(i+1,a,c),
        opening(i+1,b,d),opening(i,b,d));
    }
    const C = opening(i,.56,.18), D = opening(i+1,.56,.18);
    G.set(ashlar).quad(C,D,[D[0],lintel,.18],[C[0],lintel,.18]);
  }
  panel(G,-radius,radius,landing,spring,'#32444c',back);
  for (let i=-3; i<=3; i++) {
    const x = i*radius/4, h = profile(i/4)-landing;
    G.set(frame).box(x,landing+h/2,back+.06,.087,h,.14);
  }
  for (const h of [landing+2.59,landing+3.06,spring])
    G.set(frame).box(0,h,back+.09,2*radius,.104,.125);
  for (const x of [-.24,.24]) G.set(ashlar).box(x,landing+1.18,back+.18,.047,.66,.07);
  G.set(ashlar).box(0,landing-.06,-.44,4.9,.12,.9);
  for (const d of [-1,1]) {
    const x = d*radius;
    const jamb = [[x,landing,back],[x,landing,.24],[x,spring,.24],[x,spring,back]];
    G.set(joint).quad(...(d>0 ? jamb : jamb.reverse()));
    G.set(coping).box(d*(radius+.125),(landing+spring)/2,.11,.25,spring-landing,.26);
    G.box(d*(radius+.405),(landing+spring)/2,.14,.31,spring-landing,.44);
    G.set(ashlar).box(d*3.43,(landing+lintel)/2,.073,.86,lintel-landing,.214);
    panel(G,Math.min(half*d,3.86*d),Math.max(half*d,3.86*d),landing,lintel);
    G.set(brick,.86,0,0,16).box(d*5.43,(landing+y)/2,.119,.82,y-landing,.29);
    for (const h of [32.65,37.4,43.4])
      G.set(ashlar).box(d*5.1,h,.157,2.5,.27,.29);
    G.set('#484037').box(d*4.52,30.42,.19,.21,1.24,.4);
    G.set('#f9e5bb',.46,.1,.44).box(d*4.52,30.49,.39,.16,.89,.11);
  }
  // Three upper lights, stone tracery and a checkerboard brick panel.
  panel(G,-half,-3.18,lintel,y);
  panel(G,3.18,half,lintel,y);
  G.set(ashlar).box(0,35.59,.22,6.96,.46,.82);
  glazing(G,-3.18,3.18,35.79,39.23,6,2,'#5e7179');
  panel(G,-3.18,3.18,39.23,y);
  for (let i=-4; i<=4; i++) for (let j=0; j<5; j++) {
    if ((i+j)%2===0) G.set(coping).box(i*.68,41.25+j*.48,.046,.65,.461,.14);
  }
  for (const x of [-3,-1,1,3]) {
    G.set(ashlar).box(x,39.68,.225,Math.abs(x)===3 ? .63 : .21,8.1,.56);
    G.box(x,43.84,.235,.23,.35,.45);
  }
  for (const h of [39.35,40.94,43.54]) G.set(coping).box(0,h,.13,6.47,.19,.26);
  G.set(ashlar).box(0,47.03,.042,.82,2.69,.14);
  G.pop();
}

export function mossmanBuilding(material,W) {
  const G = new Geo(), walls = [];
  const [x,z,a] = mossman;
  G.push(x,0,z,0,a);
  wings(G,walls);
  entry(G);
  tower(G,walls);
  mossmanPlaza(G,W);
  G.pop();
  const m = new Mesh(G.done(),material);
  m.name = 'Mossman Building';
  m.castShadow = m.receiveShadow = true;
  m.userData.solidWalls = walls;
  return m;
}
