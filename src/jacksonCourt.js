// Jackson and North Central. The local origin is the fitted roof axis.
// +z looks into the courtyard, +x toward Central. See references/old-city.md.
import * as T from 'three';
import { paintSign } from './signs.js';
import { Geo, rng, propMat } from './common.js';
import { face } from './crossover.js';
import { courtPoint, courtTurn as turn, toeHeight } from './jacksonPaving.js';
export { courtPoint };
const polar = (a, r) => [r * Math.sin(a), r * Math.cos(a)];
const pi = Math.PI,
  // Intersecting the night photograph’s mullions with the glass
  // cylinder gives 11.25 degree bays, with a joint on the axis.
  pane = pi / 16,
  wall = 3.27 * Math.cos(pane / 2),
  landing = 23.98,
  yard = 23.55;
const trees = [
  [-2.895, 9.727],
  [2.873, 6.24]
];
const metal = g => g.set('#312c2a', .53, .35, -.035);
const masonry = g => g.set('#703c32', .94, 0, -.031, 16);
const path = g => g.set('#534b41', .96, 0, -.008, 36);
const wood = g => g.set('#654330', .69, 0, -.034);
const point = ([x, z], y) => [x, y, z];

// The metal skirt continues past the glazing. Two separate slopes and
// a seam at the change of finish make the lower dark ring visible.
function canopy(g) {
  const radius = 5.18;
  // Forty-eight standing seams stop above the dark skirt. Each folded
  // sheet runs farther down its middle, leaving points along the eave.
  const bays=48, step=2*pi/bays;
  for(let i=0;i<bays;i++){
    const a=i*step;
    const panel=(t,r,h)=>point(polar(a+t*step,r),h);
    const edge=t=>t===.5 ? panel(t,3.679,27.305) : panel(t,3.47,27.413);
    const hem=t=>{const [x,y,z]=edge(t);return [x,y-.021,z];};
    for(const k of [0,.5]){
      g.set(i%4 ? '#c7ced1' : '#b9c1c5',.48,.29)
        .quad(panel(k,.55,28.89),edge(k),edge(k+.5),panel(k+.5,.55,28.89));
      g.set('#63676a',.61,.33).quad(edge(k),hem(k),hem(k+.5),edge(k+.5));
      g.set('#48443f',.86,.08).quad(hem(k),panel(k,radius,26.55),panel(k+.5,radius,26.55),hem(k+.5));
    }
    g.set('#353839',.63,.29).bar(panel(0,.554,28.903),panel(0,3.47,27.43),.03,5,1,true);
    g.set('#322f2e',.8).quad(panel(0,radius,26.55),panel(0,radius,26.456),
      panel(1,radius,26.456),panel(1,radius,26.55));
  }
  g.set('#252425',.66,.31).cyl(0,28.902,0,.634,.051,48);
  g.set('#a1a19d',.49,.36).cyl(0,29.038,0,.536,.224,32);
  g.set('#4d4b48',.5,.42).cyl(0,29.163,0,.574,.029,32);
  g.set('#665f56', .73, .27, -.024).lathe(
    [
      [3.19, 26.456],
      [radius, 26.456]
    ],
    bays
  );
  for (let i = 0; i < 48; i++) {
    const a = (i * pi) / 24;
    g.set('#594737', .56, .35, -.033).bar(point(polar(a, 3.22), 26.433), point(polar(a, 5.12), 26.433), .021, 4, 1, true);
  }
  for (let i = 0; i < 144; i++) {
    if (i % 3 === 0) continue;
    const a = (i * pi) / 72;
    g.set('#9e9086', .61, .31, -.026).bar(point(polar(a, 3.32), 26.432), point(polar(a, 5.14), 26.432), .011, 4, 1, true);
  }
  g.set('#f6c993', .7, 0, -.407).lathe(
    [
      [5.193, 26.467],
      [5.193, 26.493]
    ],
    64
  );
}

// The Central entrance occupies the flat return tangent to the round
// vestibule. Distances along this face increase toward the gelato flag.
function centralDoors(g) {
  g.push(3.27,landing,0,0,pi/2);
  const dark=()=>g.set('#15161a',.72,.31);
  const oak=()=>g.set('#774a2d',.59,.12);
  const aluminum=()=>g.set('#bdbdb4',.36,.39,-.035);
  for(const [a,b] of [[0,.78],[.78,1.56],[1.56,2.34],[2.34,3.263],[3.263,4.186],[4.186,4.98],[4.98,5.751]]){
    const x=(a+b)/2,w=b-a;
    const leaf=a===2.34 || a===3.263;
    g.set(leaf?'#0e131c':'#172026',.23,.34,-.035).quad([a,0,0],[b,0,0],[b,2.48,0],[a,2.48,0]);
    dark().box(a,1.23,.015,.043,2.46,.077);
    if(!leaf){
      aluminum().box(x,.045,.009,w-.043,.064,.038);
      dark().box(x,2.075,.014,w-.043,.041,.049);
      for(const k of [-1,1]) aluminum().box(x+k*(w/2-.042),1.078,.041,.021,1.976,.026);
      aluminum().box(x,2.06,.042,w-.06,.02,.03);
      if(a===1.56){
        g.set('#749593',.44,.12).sph(x,.628,.025,.106,7,5,1.44);
        g.sph(x,.788,.023,.073,7,5);
      }
      continue;
    }
    for(const k of [-1,1])oak().box(x+k*(w/2-.074),1.111,.059,.096,1.934,.096);
    oak().box(x,2.048,.064,w-.05,.127,.097);
    aluminum().box(x,.095,.067,w-.05,.177,.094);
    for(const h of [1.83,1.205,.326]) aluminum().cyl(a===2.34?a+.019:b-.019,h,.106,.017,.117,8);
    if(a===2.34){
      aluminum().box(x,1.105,.167,.755,.04,.053);
      for(const k of [-1,1])dark().box(x+k*.358,1.105,.104,.067,.083,.146);
      for(const [y,l] of [[1.68,.21],[1.645,.347],[1.606,.286],[1.57,.138]])
        g.set('#d5cbbb').box(x,y,.014,l,.027,.008);
    } else {
      for(const k of [-1,1]){
        const u=x+k*.136;
        g.set('#ede6d8').box(u,1.023,.017,.235,.268,.012);
        for(const h of [.977,1.051,1.083])g.set('#843a30').box(u,h,.025,.129,.017,.008);
      }
    }
  }
  dark().box(2.875,2.297,.06,5.75,.378,.157);
  for(const y of [2.178,2.258,2.338])oak().box(3.263,y,.159,1.795,.022,.061);
  dark().box(2.875,2.475,.403,5.75,.085,.818);
  // Close the taper where the straight soffit leaves the circular roof.
  g.set('#332e29',.88).box(1.97,2.453,-.959,3.94,.065,1.928);
  g.pop();
}

function entrance(g) {
  centralDoors(g);
  masonry(g).box(2.262,25.2,-3.32,2.016,2.48,.19);
  // Rectangular door leaves share the same chords as the fixed lights.
  const rand = rng(8405);
  const width = 2 * wall * Math.tan(pane / 2);
  for (let i = -11; i < 21; i++) {
    if (i>8 && i<=15) continue;
    const door = [-3, -2, 2, 3].includes(i);
    g.push(0, landing, 0, 0, (i - .5) * pane).push(0, 0, wall);
    if (i < -7 || i > 12) {
      masonry(g).quad([-width / 2, -.64, 0], [width / 2, -.64, 0], [width / 2, 2.51, 0], [-width / 2, 2.51, 0]);
    } else {
      const half = width / 2,
        frame = door ? .114 : .025;
      const bottom = door ? .213 : .117,
        top = door ? 1.917 : 2.089;
      const near = Math.abs(i) < 2;
      g.set(near ? '#211e2b' : '#1f292d', .14, .43, near ? -.123 : -.096);
      g.quad([-half, 0, 0], [half, 0, 0], [half, 2.51, 0], [-half, 2.51, 0]);
      // Highlights broken by reflected brick bays, pin lights and interior silhouettes.
      for (let j = 0; j < 36; j++) {
        const x = (rand() - .5) * width * .716,
          y = .22 + rand() * 1.72,
          w = .018 + rand() * .085,
          h = rand() * .307;
        g.set(['#362d32', '#58605e', '#46374a', '#3d4057'][j % 4], .24, .32, -.076);
        g.quad(
          [x, y, .005 + j * .00028],
          [x + w, y + .018, .005 + j * .00028],
          [x + w + .008, y + h + .018, .005 + j * .00028],
          [x + .008, y + h, .005 + j * .00028]
        );
      }
      for (let j = 0; j < 9; j++) {
        const x = (rand() - .5) * width * .81,
          y = .25 + rand() * 1.757;
        g.set(j % 2 ? '#b6af96' : '#9c9275', .4, .14, -.449).sph(x, y, .013, .009 + rand() * .011, 5, 3);
      }
      // Recessed reveals, backing shelves, catches and small decals.
      if (!door) {
        for (const y of [.17, .39]) g.set('#515353', .31, .42, -.042).box(0, y, .012, width - .17, .024, .023);
        const k = i % 2 ? -1 : 1;
        g.set('#bcae82', .45, .29, -.05).cyl(k * .191, 1.342, .018, .052, .016, 12, 1, pi / 2);
        for (let j = 0; j < (i + 6) % 4; j++)
          g.set('#736e6a', .6, .1, -.081).box(-k * .18, .664 + j * .197, .014, .118, .107, .021, 0, 0, k * .16);
      }
      // Divided reflections, small door notices and the upper glass fanlights.
      if (door) {
        const k = i % 2 === 0 ? 1 : -1;
        for (let j = 0; j < 4; j++) {
          const y = 1.41 - j * .218;
          g.set(j === 1 ? '#b2aa95' : '#5e5e68', .64, 0, -.105).box(k * .164, y, .027, .145, .149, .012, 0, 0, j * .057);
          for (let m = 0; m < 3; m++) g.set('#282634').box(k * .164, y + .042 - .035 * m, .036, .118, .008, .007);
        }
      }
      g.set(i % 3 ? '#474140' : '#63594e', .29, .37, -.042).box(0, 2.27, .004, width - .094, .267, .024);
      for (const k of [-1, 1]) g.set('#98988c', .46, .22, -.094).box(k * (half - .046), 1.047, .079, .011, 2.04, .012);
      metal(g).box(-half, 1.245, .025, .047, 2.49, .073);
      g.box(0, 2.096, .02, width, .068, .071);
      g.box(0, 2.45, .024, width, .065, .073);
      if (door) wood(g);
      else g.set('#a19d8f', .44, .45);
      for (const k of [-1, 1]) g.box(k * (half - frame / 2 - .016), (top + bottom) / 2, .042, frame, top - bottom, .072);
      g.box(0, bottom / 2, .043, width - .035, bottom, .087);
      if (door) {
        g.box(0, 1.994, .042, width - .035, .154, .08);
        g.set('#9b8d79',.4,.42,-.032).box(0,.062,.091,width-.046,.123,.018);
        // Hinges and the red, green and amber bulbs on the door glass.
        for (const h of [.323,1.182,1.845]) metal(g).cyl((i%2===0?-1:1)*(half-.045),h,.087,.016,.098,6);
        const light = t => [.19*Math.sin(8*t),.342+t*1.45,.04];
        for (let j=0;j<24;j++) {
          metal(g).bar(light(j/24),light((j+1)/24),.005,4,1,true);
          if (j%2) continue;
          const [u,v,w]=light(j/24);
          g.set(['#ac7754','#618665','#b24e42'][j%3],.46,.14,-.092)
            .sph(u+.019,v-.027,w,.018,5,4,1.78,0,0,.58);
        }
        const x = (i % 2 === 0 ? 1 : -1) * (half - .103);
        metal(g).box(x, 1.016, .136, .03, .36, .034);
        for (const y of [.872, 1.16]) g.box(x, y, .094, .031, .03, .101);
      }
    }
    g.pop().pop();
  }
  // Recessed service door and connection back to the host wall.
  masonry(g).box(-1.54, 24.89, -3.48, 5.8, 3.58, 3.04);
  // The return hides the interior leaf from the forecourt.
  masonry(g).box(-3.94,25.006,-1.421,.991,3.09,1.117);
  // A single door and canopy return fill the service bay to the left
  // of the pavilion. The visible boards are recessed behind the jambs.
  masonry(g).box(-5.36,24.91,-2.07,1.96,3.5,.22);
  wood(g).box(-5.192,25.012,-1.939,1.048,2.102,.051);
  for (let j=0;j<8;j++)
    g.set(j%3?'#614428':'#724c2f',.73,0,-.042).box(-5.647+j*.13,25.015,-1.904,.126,2.098,.03);
  for (const k of [-1,1]) metal(g).box(-5.192+.578*k,25.024,-1.881,.082,2.137,.117);
  metal(g).box(-5.192,26.089,-1.88,1.247,.068,.143);
  g.box(-5.192,25.564,-1.871,.159,.48,.048);
  g.box(-5.192,25.168,-1.864,.142,.131,.038);
  g.set('#cfb276',.52,.33).box(-5.558,24.868,-1.846,.028,.244,.041);
  g.set('#d6c8a9',.54,0,-.16).box(-5.887,25.508,-1.80,.262,.447,.044);
  for (const h of [25.43,25.57,25.62]) g.set('#3b5367').box(-5.887,h,-1.771,.218,.025,.021);
  g.set('#fff1c1',.52,0,-2.48).box(-5.13,26.479,-1.574,.349,.112,.277);
  metal(g).box(-5.13,26.595,-1.574,.453,.121,.314);
  for (let i=0;i<5;i++) metal(g).box(-5.345,26.49,-1.62+i*.453,2.36,.112,.048);
  // Vertical side partition and drip trim over the threshold.
  metal(g).box(-4.47,26.555,-1.439,.078,.11,1.214);
  for (let j=0;j<5;j++)
    g.set('#785d47',.92,0,-.049).box(-4.444,24.245+.481*j,-1.421,.019,.042,1.138);
  // Continuous drip trim and illuminated cable under the open eave.
  for (let j = 0; j < 34; j++) {
    const a = j * .163 - 2.6;
    const at = t => [4.9 * Math.sin(t), 26.391 - .097 * Math.sin(((t - a) * Math.PI) / .163), 4.9 * Math.cos(t)];
    metal(g)
      .bar(at(a), at(a + .0815), .009, 4, 1, true)
      .bar(at(a + .0815), at(a + .163), .009, 4, 1, true);
    g.set('#ffcd88', .6, 0, -1.05).sph(...at(a + .0815), .022, 6, 4);
  }
  g.push(0, .115, 0, 0, -.5*pane);
  // Narrow purple and red tubes behind the center light.
  g.set('#130f21').box(0, 25.45, wall + .018, .275, .745, .018);
  g.set('#6158fd', .4, 0, -3.8);
  for (const k of [-1, 1])
    g.box(k * .108, 25.45, wall + .037, .019, .667, .024).box(0, 25.45 + k * .333, wall + .037, .234, .016, .024);
  g.set('#fd113d', .51, 0, -1.45);
  const letters = [
    [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1]
    ],
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, 0],
      [-1, 0]
    ],
    [
      [1, 1],
      [-1, 1],
      [-1, 0],
      [.6, 0],
      [-1, 0],
      [-1, -1],
      [1, -1]
    ],
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1]
    ]
  ];
  letters.forEach((path, i) => {
    const at = ([x, y]) => [x * .056, 25.663 - i * .149 + y * .055, wall + .042];
    if (i===0) {
      g.tor(0,25.663,wall+.042,.056,.012,5,16,0);
      return;
    }
    for (let j = 1; j < path.length; j++) {
      if (i === 2 && j === 4) continue; // lift the pen after the middle stroke
      g.bar(at(path[j - 1]), at(path[j]), .012, 5, 1, true);
    }
  });
  g.pop();
}

// At Jackson, the three treads project beyond the mapped facade plane.
// Use the same front, step run and break for the mesh and walk decks.
const right = z => 6.85 - .49 * z - .117 * Math.max(0,z-10);
const upper = 10.364, run = .26, end = upper + run * 3;
const apronEdge = 7.663;
const breakX = -2.01, stairLeft = -5.84;
const taper = z => breakX + (upper - z) * .359;
// Set back from the straight stair guard. Keep the path along the wall open.
const rearRail = [[-5.33,9.45],[-5.21,8.59],[-5.06,7.12],[-4.96,5.75]];
// Coordinates along Central and perpendicular distance out from the
// old slab, in the same frame used by the walking decks and railings.
const sidePoint = (z,d) => [right(z)+d, z+.49*d];
const stairA=-3.1, stairB=-1.18, lip=.93, railDepth=.83;
const centralSides=[[-5.65,stairA],[stairB,1.35]];
const stepDepth = i => lip-(3-i)*.25;
const stepLevel = i => landing-.123*i;

function centralStair(g) {
  const at=(z,d,h)=>point(sidePoint(z,d),h);
  const ledge=(a,b,p,q,h)=>{
    path(g).quad(at(a,p,h),at(b,p,h),at(b,q,h),at(a,q,h));
  };
  // The visible retaining walls are flush with the last riser. The
  // cheeks stay at terrace height above all three recessed treads.
  for (const [a,b] of centralSides) {
    ledge(a,b,0,lip,landing);
    masonry(g).quad(at(a,lip,22.87),at(b,lip,22.87),at(b,lip,landing),at(a,lip,landing));
    for(const z of [a,b])
      g.quad(at(z,0,22.87),at(z,lip,22.87),at(z,lip,landing),at(z,0,landing));
    g.set('#825d50',.91).quad(at(a,lip+.009,landing),at(b,lip+.009,landing),
      at(b,lip+.009,landing-.037),at(a,lip+.009,landing-.037));
  }
  ledge(stairA,stairB,0,stepDepth(0),landing);
  for(let i=0;i<4;i++){
    const d=stepDepth(i), h=stepLevel(i), lo=i===3?23.33:stepLevel(i+1);
    const P=(z,y)=>at(z,d,y);
    masonry(g).quad(P(stairA,lo),P(stairB,lo),P(stairB,h),P(stairA,h));
    g.set('#422f2b',.96).quad(at(stairA,d+.011,h),at(stairB,d+.011,h),
      at(stairB,d+.011,h-.029),at(stairA,d+.011,h-.029));
    if(i===0) continue;
    g.set('#9c7462',.95).quad(P(stairA,h),P(stairB,h),
      at(stairB,d-.25,h),at(stairA,d-.25,h));
    for(let k=1;k<20;k++){
      const z=stairA+(stairB-stairA)*k/20;
      g.set('#63514b',.94).bar(P(z,h),at(z,d-.25,h),.0035,4,1,true);
    }
  }
}

function centralGuard(g) {
  const P=(z,h,d=railDepth)=>point(sidePoint(z,d),landing+(h-landing)*.91);
  const dark=()=>g.set('#131419',.56,.36);
  const silver=()=>g.set('#c4c8c9',.43,.47,-.16);
  const rod=(a,b)=>silver().bar(a,b,.0085,6,1,true);
  const arc=(fn,n=18)=>{
    for(let i=0;i<n;i++) rod(fn(i/n),fn((i+1)/n));
  };
  for(const z of [-5.65,-4.79,-3.47,-3.18,-1.11,-.91,.16,1.26]){
    dark().bar(P(z,landing),P(z,25.02),.019,8);
    g.sph(...P(z,25.02),.022,6,4);
  }
  for(const [a,b] of centralSides) dark().bar(P(a,25.016),P(b,25.016),.016,6);
  // North panel. Two nested open returns feed a fan of straight wires.
  for(const [r,h,tip] of [[.355,24.587,24.814],[.209,24.613,24.917]]){
    arc(t=>P(-3.38+r*Math.sin(t*pi),h+r*Math.cos(t*pi)),22);
    for(const k of [-1,1]) rod(P(-3.38,h+k*r),P(-4.79,tip+k*r*.24));
  }
  for(const y of [24.253,24.475,24.713,24.927]) rod(P(-4.79,24.86+(y-24.59)*.25),P(-5.65,y));
  // South panel. The high loop, rising stems and hooked ends are
  // different from the round return across the stair opening.
  for(const [base,r] of [[24.284,.295],[24.502,.186]]){
    const start=1.27-r;
    arc(t=>P(start+r*Math.sin(t*pi/2),base+r*(1-Math.cos(t*pi/2))));
    rod(P(start,base),P(-.91,24.932));
  }
  rod(P(1.27,24.579),P(1.27,25.146));
  arc(t=>P(1.27+.27*t,25.146+.047*t),6);
  arc(t=>P(1.54+.098*Math.sin(2*pi*t),25.193+.108*Math.cos(2*pi*t)),24);
  rod(P(1.54,25.193),P(1.54,25.49));
  for(const [y,a,b] of [[24.76,1.29,-.91],[24.927,1.29,-.91],[24.285,-.05,-1.12],[24.413,-.303,-1.12]]){
    rod(P(a,y),P(b,y>24.6?24.956:y));
    if(y<24.6) arc(t=>P(a+.399*t,y+(24.954-y)*t*t));
  }
  // Keep both returns on the cheek walls, clear of the treads.
  for(const [z,dir] of [[stairA,-1],[stairB,1]]){
    const v=z+.077*dir;
    dark().bar(P(v,landing,.052),P(v,25.027,.052),.018,7);
    for(const y of [24.25,24.49,24.73,24.978]) rod(P(v,y,.052),P(v,y+.018));
  }
  // The south return continues above the landing, stopping short
  // of the glass. Leave room to pass it on the building side.
  const end=P(-1.11,landing,-1.58);
  dark().bar(end,P(-1.11,25.027,-1.58),.019,7);
  for(const h of [24.25,24.49,24.73,24.978]) rod(P(-1.11,h,-1.58),P(-1.11,h,.052));
  for(const h of [24.106,24.308,24.504,24.69]){
    rod(P(1.26,h),P(1.35,h,0));
    rod(P(1.35,h,0),P(2.34,h,0));
  }
  dark().bar(P(1.35,landing,0),P(1.35,24.77,0),.019,7);
}

const rails = [
  ...rearRail.slice(1).map((p,i) => [rearRail[i],p]),
  [
    [-1.895, 11.03],
    [right(11.03), 11.03]
  ],
  [
    [-1.895, 11.03],
    [-2.385, 10.32]
  ],
  [
    [-2.385, 10.32],
    [-4.63, 10.32]
  ],
  [
    [right(11.03), 11.03],
    [right(1.35), 1.35]
  ],
  [sidePoint(1.35,0),sidePoint(1.35,railDepth)],
  [sidePoint(-1.11,-1.58),sidePoint(-1.11,0)],
  ...centralSides.map(([a,b])=>[sidePoint(a,railDepth),sidePoint(b,railDepth)])
];
// The right-hand stack uses the two service tables in fixtures().
// Keep the central arc and its three treads clear of loose furniture.
const tableSites = [[-5.41, 3.92]];
// Bases measured at yard level, not at the four corners of the top.
const pedestalRows = [[-3.365, 5.567, 2], [2.032, 5.98, 1]];
const arc = a => polar(a, 4.51);

// Use the street grade at the front of the pad. The ground rises
// toward the terrace and would break through a level course.
const pad = z => 23.241 + (end - z) * .047;
function court(g) {
  // Exposed treads only. Each riser reaches the next tread or the yard.
  const strip = (a, b, p, q, h) => g.quad(point(a, h), point(b, h), point(q, h), point(p, h));
  const riser = (a, b, lo, hi) =>
    (a[1] >= 9.89 && b[1] >= 9.89 ? g.set('#9b9584', .94, 0, 0, 15) : masonry(g)).quad(
      point(a, lo),
      point(b, lo),
      point(b, hi),
      point(a, hi)
    );
  const slab = (a, b, p, q, h) => {
    path(g);
    strip(a, b, p, q, h);
    riser(p, q, 22.7, h);
  };
  // Mortar is visible between adjacent bricks. Stagger the clay shades
  // and vary the nosing heights very slightly on these worn courses.
  const rand = rng(421);
  const soldier = (x, y, z, length, slope = 0) => {
    const colors = ['#60372a', '#764738', '#4a352f', '#764332', '#593f35', '#604637'];
    g.set(colors[Math.floor(rand()*colors.length)], .96)
      .box(x, y - .006 + rand()*.006, z, .097, .047, length, slope);
  };
  for (let j=0; j<31; j++)
    soldier(breakX+(j+.5)*.1047, pad(end-.099), end-.099, .198, .047);
  for (let i=0; i<4; i++) {
    const z=upper+i*run, y=yard-i*.111;
    for (let j=0; j<37; j++)
      soldier(stairLeft+(j+.5)*.1034, y, z-(i?run:.198)/2, i?run-.004:.199);
  }
  // The narrow exposed side by the wall has a turned brick curb.
  for(let i=0;i<12;i++){
    const z=upper-.16+i*.105;
    g.set('#704437',.93).box(stairLeft-.094,yard-.059-(z-upper)*.25,z,.189,.161,.101,.243);
  }
  g.set('#837d74',.98,0,0,15).box(stairLeft-.09,23.142,upper+.417,.177,.256,1.252);
  // Leaf litter rests against the threshold. Sample the sloping concrete
  // along the toe rather than leaving a gap at one end of the landing.
  for (let j=0;j<3040;j++) {
    const x=-5.924+rand()*7.178;
    const drift=.036+.52*Math.exp(-((x+4.75)**2)*5)+.12*Math.exp(-((x+1.46)**2)*3);
    const z=end+.016+rand()**2*drift;
    const y=toeHeight(x,z)+.006+rand()*.01;
    const a=rand()*2*pi, r=.012+rand()*.021, dx=r*Math.cos(a), dz=r*Math.sin(a);
    g.set(['#925b27','#593714','#723b17','#B3824a'][j%4],.94);
    g.quad([x-dx,y,z-dz],[x-dz*.55,y+.006,z+dx*.55],[x+dx,y+.003,z+dz],[x+dz*.52,y,z-dx*.52]);
  }
  // The high side landing continues around to the stair on Central.
  slab([-6.61, -5.8], [right(-5.8), -5.8], [-6.92, 1.35], [right(1.35), 1.35], landing);
  riser([right(-5.8),-5.8],[right(-5.65),-5.65],22.7,landing);
  centralStair(g);
  slab([-6.92, 1.35], [right(1.35), 1.35], [-7.18, apronEdge], [right(apronEdge), apronEdge], yard);
  slab([stairLeft, apronEdge], [taper(apronEdge), apronEdge], [stairLeft, upper], [breakX, upper], yard);
  slab([-7.18, apronEdge], [stairLeft, apronEdge], [-7.26, 10.78], [stairLeft, 10.78], yard);
  riser([stairLeft, upper], [stairLeft, 10.78], 22.7, yard);
  const apron = (a, b, c, d) => {
    const top = v => point(v, pad(v[1]));
    g.set('#454039',.96).quad(top(a), top(b), top(d), top(c));
    for (const [u, v] of [
      [a, c],
      [b, d]
    ])
      masonry(g).quad(point(u, 22.7), point(v, 22.7), top(v), top(u));
  };
  apron([taper(apronEdge), apronEdge], [right(apronEdge), apronEdge], [breakX, upper], [right(upper), upper]);
  riser([taper(apronEdge), apronEdge], [breakX, upper], pad(upper), yard);
  riser([right(1.35), 1.35], [right(apronEdge), apronEdge], 22.7, yard);
  apron([breakX, upper], [right(upper), upper], [breakX, end], [right(end), end]);
  riser([breakX, end], [right(end), end], 22.7, pad(end));
  // Soldier curb against the asphalt. Its return runs down to the
  // Jackson post. Both the corner and seams show in the night view.
  for (let j=0; j<37; j++)
    soldier(taper(apronEdge)+.05+j*.101, yard-.013, apronEdge-.099, .196);
  for (let j=0; j<27; j++) {
    const z=apronEdge+.049+j*.098;
    g.set(j%3?'#744338':'#80504a',.91)
      .box(taper(z)-.105, yard-.065,z,.204,.151,.101,0,-.344);
  }
  // A 2:1 herringbone bond. Each 4-cell diagonal contains one
  // horizontal and one vertical brick. Cut the outside row to the curb.
  const tint = rng(928),
    grout = .0043;
  function paving(i, j, w, h) {
    const vertex = (u, v) => {
      const a = i * .103 + u,
        b = j * .103 + v;
      return [(a - b) * Math.SQRT1_2, 9.41 + (a + b) * Math.SQRT1_2];
    };
    let polygon = [vertex(grout, grout), vertex(grout, h - grout), vertex(w - grout, h - grout), vertex(w - grout, grout)];
    for (const inside of [
      ([x, z]) => z - apronEdge - .01,
      ([x, z]) => end - z - .198,
      ([x, z]) => right(z) - x - .01,
      ([x]) => x - breakX - .01,
      ([x, z]) => x - taper(z) - .01
    ]) {
      const next = [];
      for (let k = 0; k < polygon.length; k++) {
        const a = polygon[k],
          b = polygon[(k + 1) % polygon.length],
          p = inside(a),
          q = inside(b);
        if (p >= 0) next.push(a);
        if (p * q < 0) next.push(a.map((v, m) => v + ((b[m] - v) * p) / (p - q)));
      }
      if (next.length < 3) return;
      polygon = next;
    }
    const top = polygon.map(([x, z]) => [x, pad(z) + .019, z]);
    g.set(['#895c51', '#725249', '#9c6f5c', '#925746', '#60453d'][Math.floor(tint() * 5)], .943);
    for (let k = 2; k < top.length; k++) g.tri(top[0], top[k - 1], top[k]);
  }
  for (let i = -35; i <= 35; i++)
    for (let j = -35; j <= 35; j++) {
      const phase = (i + j + 72) % 4;
      if (phase === 0) paving(i, j, .206, .103);
      if (phase === 2) paving(i, j, .103, .206);
    }
  for (let i = 0; i < 3; i++) {
    const z = upper + i * run, h = yard - .111 * (i + 1);
    slab([stairLeft, z], [breakX, z], [stairLeft, z + run], [breakX, z + run], h);
    riser([stairLeft, z], [stairLeft, z + run], 22.7, h);
    // The first two treads stand proud of the sloping apron.
    if (h > pad(z))
      g.set('#82796e', .95, 0, 0, 15).quad(
        [breakX, pad(z), z], [breakX, pad(z+run), z+run],
        [breakX, h, z+run], [breakX, h, z]);
  }
  // The curved brick steps fan out onto the lower terrace.
  for (let j = 0; j < 3; j++) {
    const radius = 4.51 - j * .32,
      a = Math.acos(1.35 / radius),
      h = yard + ((j + 1) * (landing - yard)) / 3;
    for (let i = 0; i < 32; i++) {
      const start = a * (i / 16 - 1),
        finish = a * ((i + 1) / 16 - 1);
      const p = polar(start, radius),
        q = polar(finish, radius);
      const back = j === 2 ? 3.16 : radius - .32,
        b = Math.acos(1.35 / back);
      path(g);
      strip(p, q, polar(b * (i / 16 - 1), back), polar(b * ((i + 1) / 16 - 1), back), h);
      riser(p, q, h - (landing - yard) / 3, h);
      g.set('#4c4039',.83).quad(
        point(polar(start,radius+.009),h-.028),point(polar(finish,radius+.009),h-.028),
        point(polar(finish,radius+.009),h+.001),point(polar(start,radius+.009),h+.001));
      const mid = h - .066;
      g.set('#aa9183', .97).quad(
        point(polar(start, radius + .006), mid),
        point(polar(finish, radius + .006), mid),
        point(polar(finish, radius + .006), mid + .008),
        point(polar(start, radius + .006), mid + .008)
      );
      for (let k = 0; k < 4; k++) {
        const u = start + (k * (finish - start)) / 4;
        g.set('#81736a', .96).bar(point(polar(u, radius + .007), h - .137), point(polar(u, radius + .007), h), .005, 4, 1, true);
      }
    }
  }
}

function furniture(g) {
  // Four taut rails wrap the low Jackson edge and turn up the stair.
  // Their tops terminate in a dark handrail along the high return.
  const steel = () => g.set('#c6cfd0', .38, .46, -.14);
  const post = (x,z,lo,hi) => {
    g.set('#12171b',.6,.37).cyl(x,(lo+hi)/2,z,.029,hi-lo,10);
    g.cyl(x,hi,z,.034,.027,9).sph(x,hi+.016,z,.029,7,4,.58);
    g.cyl(x,lo+.036,z,.042,.055,10);
  };
  post(-1.895,11.03,23.215,24.47);
  post(-.201,11.03,23.218,24.53);
  post(right(11.03),11.03,23.22,25.742);
  for(const x of [-4.63,-3.517,-2.385]) post(x,10.32,yard,24.748);
  g.set('#0e1012',.6,.37).bar([-4.668,24.736,10.32],[-2.315,24.736,10.32],.022,7);
  for(const [h,rise] of [[23.527,.382],[23.88,.432],[24.239,.308],[24.38,.344]]) {
    const t=h+rise;
    const a=[right(11.03),h+.031,11.058], b=[-1.916,h-.026,11.058], c=[-2.37,t,10.345];
    steel().bar(a,b,.009,6).bar(b,c,.01,6).bar(c,[-4.667,t,10.345],.009,6);
    const hr=z=>[right(z),h+.26*Math.min(1,(11.03-z)/3.8),z];
    g.bar(a,hr(7.23),.009,6).bar(hr(7.23),hr(2.34),.009,6);
  }
  // The rear guard recedes toward the tables. Four thin wires curl
  // back at its open end, seen between the front posts in IMG_8379.
  for(const [x,z] of rearRail) post(x,z,yard,24.711);
  for(const [h,drop] of [[24.656,.055],[24.534,.09],[24.189,.16],[23.849,.21]]) {
    const P = (i,y=h) => point(rearRail[i],y);
    for(let j=1;j<rearRail.length;j++) steel().bar(P(j-1),P(j),.011,6,1,true);
    const [x,z]=rearRail[0];
    const hook=t=>[x+.699*t,h-drop*(1-Math.cos(t*pi/2)),z+.873*t+.018*Math.sin(pi*t)];
    for(let j=0;j<18;j++) steel().bar(hook(j/18),hook((j+1)/18),.01,6,1,true);
    g.sph(...hook(1),.017,6,4);
  }
  for(const z of [9.29,7.55,5.82,4.08,2.34]){
    const lo=z>8?pad(z):yard;
    post(right(z),z,lo-.085,24.806);
  }
  // The open silver return rises from the lowest wire to the high post.
  const bend = t => [1.161+.218*Math.cos(t), 24.98+.222*Math.sin(t), 11.05];
  for (let i=0;i<24;i++) steel().bar(bend(i*pi/24),bend((i+1)*pi/24),.011,6,1,true);
  const foot = t => [1.133+.19*Math.cos(t),23.688+.19*Math.sin(t),11.05];
  steel().bar(bend(pi),foot(pi),.011,6).bar(foot(1.5*pi),[right(11.03),23.498,11.05],.011,6);
  for(let i=0;i<12;i++) g.bar(foot(pi+i*pi/24),foot(pi+(i+1)*pi/24),.011,6,1,true);
  const hoop = t => [.97+.297*Math.cos(t),24.631+.28*Math.sin(t),11.053];
  for(let i=0;i<16;i++) g.bar(hoop(i*pi/16-pi/2),hoop((i+1)*pi/16-pi/2),.009,6,1,true);
  centralGuard(g);
  for (const [x, z] of trees) {
    // Lower forks join the branching crown.
    g.set('#342e2c', .94, 0, 0, 3);
    g.bar([x, yard, z], [x - .09, 24.972, z + .1], .193, 12, .88, true);
    for (let j=0; j<17; j++) {
      const a=j*2*pi/17, dx=Math.cos(a), dz=Math.sin(a);
      g.set(j%2?'#4f4337':'#2b2928',.97).bar([x+dx*.261,yard+.04,z+dz*.261],
        [x+dx*.138,yard+.32,z+dz*.161],.061,5,.53,true);
    }
    g.set('#44392c', 1, 0, 0, 36).box(x, yard + .008, z, 1.34, .04, 1.018);
    for (const k of [-1, 1]) {
      masonry(g).box(x + k * .69, yard + .02, z, .093, .086, 1.191);
      g.box(x, yard + .02, z + k * .554, 1.28, .086, .092);
    }
  }
  for (const [x, z] of tableSites) {
    metal(g)
      .cyl(x, yard + .37, z, .058, .74, 8)
      .cyl(x, yard + .038, z, .27, .075, 10);
    wood(g).box(x, yard + .78, z, .83, .078, .78);
    for (const side of [-1, 1]) {
      const seat = x + side * .68;
      g.box(seat, yard + .44, z, .46, .06, .5);
      for (const k of [-1, 1])
        g.box(seat + side * .2, yard + .49, z + k * .2, .053, .97, .055).box(
          seat - side * .19,
          yard + .22,
          z + k * .2,
          .052,
          .44,
          .053
        );
      for (let j = 0; j < 4; j++) g.box(seat + side * .2, yard + .62 + j * .1, z, .041, .076, .41);
    }
  }

}

// Upper sash windows facing the patio. Build out from the existing
// blank party walls, keeping the glass behind the brick reveals.
function courtyardWalls(g) {
  const rand = rng(8376);
  const stone = () => g.set('#b5a690', .94, 0, -.027);
  const weather = (length, y0, top, col) => {
    g.set(col, .96, 0, -.036, 16).box(length / 2, (top + y0) / 2, .052, length, top - y0, .105);
    for (let j = 0; j < 842; j++) {
      const h = .074,
        y = y0 + .081 * Math.floor(((top - y0 - .081) * rand()) / .081);
      const x = .1 + rand() * (length - .39);
      g.set(['#473934', '#5f5046', '#413731', '#745247'][j % 4], .99, 0, -.016);
      g.quad([x, y, .115], [x + .19, y, .115], [x + .19, y + h, .115], [x, y + h, .115]);
    }
  };
  const sash = (x, y, w, h) => {
    for (const k of [-1, 1]) {
      g.set('#493a35').box(x + k * (w / 2 + .047), y, .186, .102, h + .137, .177);
      stone().box(x + k * (w / 2 - .032), y, .196, .053, h, .07);
      g.set(k < 0 ? '#77736b' : '#828e90', .2, .38, -.036).box(x, y + (k * h) / 4, .139, w, h / 2 - .017, .036);
    }
    stone()
      .box(x, y, .198, w, .068, .075)
      .box(x, y - h / 2, .216, w + .32, .097, .294);
    masonry(g).box(x, y + h / 2 + .06, .18, w + .22, .128, .193);
  };
  face(g, [-7.31, 10.83], [-6.325, -5.867], L => {
    weather(L,23.26,36.236,'#48393a');
    // The two broad flues are bonded into the wall. Only the coping
    // and a clay pot or rounded vent stand proud of their brick heads.
    for(const [x,w,h] of [[2.76,1.47,36.87],[10.74,1.555,36.616]]){
      g.set('#49393a',.94,0,-.026,16).box(x,(h+23.25)/2,.194,w,h-23.25,.185);
      g.set('#757270',.91).box(x,h+.033,.052,w+.052,.067,.538);
      if(x<5){
        g.set('#7c4033',.94).cyl(x+.285,h+.145,.044,.151,.171,12);
        g.tor(x+.285,h+.231,.044,.149,.017,5,12);
      } else {
        g.set('#797c82',.57,.28).sph(x-.048,h+.054,.05,.181,12,6,.86);
        g.box(x+1.414,36.355,-.117,1.23,.173,.414);
      }
    }
    for(const x of [.091,L-.104]) masonry(g).box(x,29.84,.145,.185,12.987,.161);
    for (const x of [4.73,8.71,13.09]) {
      sash(x,34.26,1.061,1.675);
      if (x > 5) sash(x+(x>12?.253:-.103),31.102,1.042,1.624);
    }
    for (const y of [32.61,33.12]) g.set('#3c3333',.92,0,-.024,16).box(L/2,y,.132,L,.094,.065);
    // Tie anchors and a projecting course along the old painted wall.
    for (const y of [27.38,30.25,33.68]) for (const x of [1.72,6.34,11.77,15.52]) {
      metal(g).cyl(x,y,.125,.068,.045,8,1,pi/2);
      g.cyl(x,y,.155,.022,.04,6,1,pi/2);
    }
    g.set('#4a4138').box(2.34, 28.25, .274, .029, 7.81, .027);
    // Shallow roof over the side door.
    metal(g).box(14.65, 26.73, 1.41, 4.04, .139, 2.76).box(12.68, 26.62, 1.41, .084, .22, 2.77);
    for (let j=0; j<24; j++) {
      const x=12.74+j*.166;
      g.set('#4a4136',.87).box(x,26.637,1.43,.144,.035,2.747);
    }
    for (const x of [13.26, 15.47]) g.set('#ffdd8f', .6, 0, -.61).box(x, 26.63, 1.55, .49, .061, .14);
  });
  face(g, [-6.325, -5.867], [8.897, -5.932], L => {
    weather(L, 23.58, 33.91, '#624339');
    masonry(g).box(L / 2, 33.95, .106, L, .166, .38);
    sash(6.22, 31.58, 1.01, 1.87);
    g.set('#e1e2d8', .95, 0, -.042, 23).box(11.91, 30.51, .137, 4.24, 3.27, .046);
    metal(g).box(L - .26, 28.93, .243, .135, 10.21, .154);
    g.set('#263030', .3, .3, -.036).cyl(14.36,25.3,.173,.486,.101,32,1,pi/2);
    g.set('#bed98a',.35,.22,-.083).tor(14.36,25.3,.25,.404,.054,6,32,0);
    // Projecting green shop marker and two thin metal support arms.
    for(const y of [26.51,26.73]) metal(g).box(14.13,y,.363,.031,.024,.491);
    g.set('#80b13d').cyl(14.13,26.62,.645,.225,.077,20,1,0,0,pi/2);
    g.set('#2d2b22').box(14.13,26.62,.645,.085,.05,.297);
    g.set('#82935e',.39,.2,-.09).cyl(14.36,25.17,.239,.225,.012,20,1,pi/2);
    stone().tor(14.36, 25.3, .241, .502, .071, 8, 40, 0);
    for (let j = 0; j < 4; j++) {
      const x = 12.33 + j * .47;
      metal(g).box(x, 24.32, .33, .059, .8, .06).box(x, 24.52, .32, .24, .27, .171);
      g.set('#989d90', .4, .3, -.09).cyl(x, 24.52, .443, .106, .047, 12, 1, pi / 2);
    }
  });
  // The pink shop immediately north of the terrace.
  face(g, [8.9, -5.93], [16.35, -22.1], L => {
    const paint = () => g.set('#e383b6', .64, 0, -.038);
    // The north shop has a broad red end pier and two recessed sashes
    // above its pink fascia. Their heights are independent of the back wall.
    g.set('#693937',.96,0,0,16).box(.046,28.57,.277,.76,10.64,.414);
    g.box(1.81,30.29,.218,2.77,6.774,.231);
    paint().box(1.764, 27.007, .34, 2.712, .238, .48);
    for (const x of [1.03, 2.157]) {
      g.set('#232126', .17, .47).box(x, 25.175, .39, 1.112, 3.585, .16);
      paint().box(x, 23.88, .523, 1.105, .569, .133);
      for (const y of [24.151, 25.079, 26.07]) paint().box(x, y, .501, 1.115, .066, .12);
      paint().box(x,25.557,.51,.041,2.706,.118);
      for (const k of [-1, 1]) paint().box(x + .563 * k, 25.175, .557, .103, 3.71, .16);
      for (const y of [23.553, 26.085, 26.933]) paint().box(x, y, .55, 1.124, .114, .17);
      for (const y of [28.095, 30.605]) {
        for (const k of [-1, 1]) stone().box(x + k * .521, y, .493, .061, 1.774, .075);
        for (let j = -7; j <= 7; j++)
          masonry(g).box(x + j * .084, y + 1.029 - j * j * .002, .482, .079, .166, .113, 0, 0, -j * .029);
        g.set(y>29?'#545662':'#242326', .33, .29).box(x, y, .391, .985, 1.721, .056);
        if(y<29) {
          stone().box(x,y-.35,.479,1.034,.037,.035);
          for(const k of [-1,1])g.set('#6a543e').tor(x+k*.178,y+.158,.464,.175,.011,5,14,0);
          g.set('#685a40').box(x,y-.438,.453,.035,.785,.038);
          for(let j=-2;j<3;j++)g.bar([x,y-.26,.457],[x+j*.18,y+.51,.456],.009,4);
        }
        for (const offset of [-.841, 0, .841]) stone().box(x, y + offset, .49, 1.041, .056, .083);
      }
    }
  });
}

// Fine winter branches are visible against both walls. Their placement
// and forks follow the two trunks in the December views.
function crown(g, x, z) {
  const r = rng(x < 0 ? 8379 : 8405);
  function limb(start, a, l, slope, rad, n) {
    const end = [start[0] + Math.cos(a) * l * 1.26, start[1] + slope * l, start[2] + Math.sin(a) * l * 1.24];
    g.set(n > 2 ? '#302b28' : '#272527', .94, 0, 0, 3).bar(start, end, rad, n > 3 ? 7 : 4, .63, true);
    if (n>1) {
      // Short side shoots interrupt the regular forks in silhouette.
      const p = start.map((v,i)=>v*.34+end[i]*.66);
      const q = [p[0]+l*.39*Math.sin(a),p[1]+l*.58,p[2]-l*.5*Math.cos(a)];
      g.bar(p,q,rad*.21,3,.48,true);
      g.bar(q,[q[0]+l*.18*Math.cos(a),q[1]+l*.37,q[2]+l*.13],rad*.101,3,.23,true);
    }
    if (!n) return;
    for (const k of [-1, 1])
      limb(
        end,
        a + k * (.16 + r() * .76),
        l * (.56 + r() * .29),
        Math.max(-.14, slope * .67 + r() * .76 - .16),
        rad * .59,
        n - 1
      );
  }
  // Major forks observed from Jackson. Offset the upper branches in
  // depth before adding fine shoots, so the canopy has volume from Central.
  const arms = x < 0 ? [
    [[-.38,25.52,.29],[-.556,27.09,.24],[-.97,29.17,-.18]],
    [[.148,25.48,.26],[.465,26.28,.397],[.714,28.97,.05]],
    [[.32,25.2,.03],[.76,26.34,-.044],[1.55,28.25,-.45]],
    [[-1.11,25.83,.14],[-1.82,27.09,.18],[-2.57,28.122,.42]],
    [[.41,25.79,-.14],[.909,27.12,-.52],[2.95,28.505,-1.12]]
  ] : [
    [[-.41,25.17,.02],[-.76,27.06,-.15],[-.48,30.24,-.38]],
    [[-.02,25.4,.1],[.27,27.4,.1],[.305,29.08,.5]],
    [[.79,25.68,-.02],[1.72,26.99,.08],[2.504,28.13,.18]],
    [[-.24,25.55,-.77],[-.63,27.19,-1.35],[-2.1,28.19,-1.787]]
  ];
  for(const [i,arm] of arms.entries()){
    let prev=[x-.08,24.72,z+.09];
    for(const [j,[dx,y,dz]] of arm.entries()){
      const next=[x+dx,y,z+dz], rad=(i===1?.145:i===0?.121:i===4?.073:.089)*.778**j;
      g.set('#252223',.96,0,0,3).bar(prev,next,rad,8,.8,true);
      g.sph(...next,rad*.806,6,4);
      if(j!==0) {
        const a=Math.atan2(dz,dx);
        for (const k of [-1,1]) limb(next, a+k*(.46+r()*.86),.546+r()*.52,.51+r()*1.15,rad*.61,6);
      }
      // Feed the fine sprays from both sides of each main bough.
      const side = (i+j)%2===0?1:-1;
      const start = next.map((v,k)=>v*.69+prev[k]*.31);
      limb(start,Math.atan2(dz,dx)+side*1.154,.461+r()*.38,.12+r()*1.27,rad*.311,5);
      prev=next;
    }
  }
}

function patioDetails(g) {
  const rand = rng(4401);
  // Grass clumps along the wall grow in the narrow soil seam.
  for(let j=0;j<377;j++){
    const v=4.1+rand()*4.7, u=-6.78-.05*v+rand()*.25;
    const a=rand()*pi*2, dx=.22*Math.cos(a), dz=.22*Math.sin(a);
    const h=yard+.08+.21*rand();
    g.set(['#574e2a','#6d6e37','#394424'][j%3],.97);
    g.quad([u-.016,yard,v],[u+.017,yard,v],[u+.016+dx*.48,h,v+dz*.5],[u-.016+dx*.48,h,v+dz*.5]);
    g.tri([u+.016+dx*.48,h,v+dz*.5],[u-.016+dx*.48,h,v+dz*.5],[u+dx,yard+.071,v+dz]);
  }
  for (const [x, z] of trees) {
    crown(g, x, z);
    // Liriope leaves arch out of small clumps around the exposed roots.
    for(let i=0;i<43;i++){
      const a=i*2*pi/43, u=x+.589*Math.sin(a), v=z+.457*Math.cos(a);
      for(let j=0;j<19;j++){
        const t=rand()*pi*2, l=.13+rand()*.21, h=.12+rand()*.141;
        const leaf=(k,side)=>[u+l*Math.sin(t)*k+side*.008*Math.cos(t),
          yard+.036+h*k*(3.45-3.23*k),v+l*Math.cos(t)*k-side*.008*Math.sin(t)];
        g.set(['#595e32','#907f48','#404f23','#303d1f','#6e702e'][j%5],.94);
        for(let k=0;k<3;k++) g.quad(leaf(k/4,-1),leaf(k/4,1),leaf((k+1)/4,1),leaf((k+1)/4,-1));
        g.tri(leaf(.75,-1),leaf(.75,1),leaf(1,0));
      }
    }
  }
  // Stackable chairs along both edges, nested at the same rake.
  for (const [x, z, k, n] of [
    [-4.741, 6.976, 1, 7],
    [-4.535, 2.743, 1, 7],
    [2.96, 5.402, -1, 5]
  ]) {
    for (let i = 0; i < n; i++) {
      const u = x + k * i * .102,
        v = yard + i * .029;
      g.set('#694b37', .63, 0, -.029);
      g.box(u, v + .468, z, .483, .053, .52);
      for (let b=0;b<4;b++)
        g.box(u-k*(.21+.014*b),v+.654+b*.097,z,.041,.084,.483,0,0,k*.145);
      for (const j of [-1, 1]) {
        g.box(u, v + .63, z + j * .254, .455, .049, .049);
        for (const d of [-1, 1]) g.box(u + d * .202, v + .315, z + j * .235, .045, .643, .045, 0, 0, d * .059);
      }
    }
  }
  // The lamp sits on the curb stringer. The rising walk under the
  // shaft puts its foot above the roadway beside the terrace.
  g.push(9.389, 23.47, .665);
  metal(g).lathe(
    [[.158,-.078],[.158,.073],[.116,.112],[.092,.376],[.055,.504],[.046,3.781]],14);
  const bend = t => [.086*(1-Math.cos(t)),3.78+.191*Math.sin(t),-.225*(1-Math.cos(t))];
  for(let j=0;j<18;j++)g.bar(bend(j*pi/18),bend((j+1)*pi/18),.032,6,1,true);
  g.cyl(.172,3.66,-.45,.061,.255,9).cyl(.172,3.45,-.45,.173,.153,14,.42);
  g.set('#826f52',.3,.3,-.11).sph(.172,3.28,-.45,.117,10,7,1.36);
  for(const y of [3.17,3.36,3.41])metal(g).tor(.172,y,-.45,.15,.012,5,16);
  for(const q of [-.134,.134])g.bar([.172+q,3.42,-.45],[.172+q*.54,3.12,-.45],.011,5);
  const cable=t=>[.061*Math.sin(25*t),.13+3.57*t,.061*Math.cos(25*t)];
  for(let j=0;j<92;j++)g.set('#c8c4b5').bar(cable(j/92),cable((j+1)/92),.008,4,1,true);
  g.set('#eeeeeb').box(.085,2.081,.047,.041,.384,.206);
  g.set('#af3028').tor(.112,2.139,.047,.077,.012,4,18,0,pi/2);
  g.bar([.112,2.19,-.005],[.112,2.093,.097],.012,4);
  g.pop();
  // Flexible white lane posts and their bolted feet at the buffer.
  for (const [x,y,z] of [[14.855,23.147,4.069],[16.38,23.213,1.694]]) {
    g.push(x,y,z,0,.435);
    g.set('#e6e3d9',.9).box(0,.039,0,.158,.046,.663);
    for(const offset of [-.229,.229])metal(g).cyl(0,.078,offset,.016,.012,6);
    g.set('#e1decc',.92).cyl(0,.452,0,.031,.791,9);
    for(const y of [.559,.746])g.set('#5a5550').cyl(0,y,0,.032,.059,9);
    g.pop();
  }
  // Tall fabric blade on the upper landing beside the shop.
  metal(g).bar([8.196, landing, -4.347], [8.02, 27.884, -4.347], .019, 6);
  for (let j = 0; j < 18; j++) {
    const flag = (t, k) => [
      8.173 - .171 * t + .081 * Math.sin(7 * t) + k * .18,
      24.538 + 3.35 * t,
      -4.347 + k * (.241 + .341 * Math.sin(2.5 * t))
    ];
    g.set('#f6f1ed', .9).quad(flag(j / 18, 0), flag(j / 18, 1), flag((j + 1) / 18, 1), flag((j + 1) / 18, 0));
  }
  // Curved motifs in the handrails on Central and at the Jackson corner.
  const curl = (u, y, z, a, r) => {
    const p = t => [u + r * Math.cos(t) * Math.cos(a), y + r * Math.sin(t), z + r * Math.cos(t) * Math.sin(a)];
    g.set('#d3cfc4', .35, .51, -.071);
    for (let j = 0; j < 26; j++) g.bar(p(-1.5 + j * .209), p(-1.5 + (j + 1) * .209), .018, 5, 1, true);
  };
  for (const z of [6.11, 8.61]) {
    curl(right(z), 24.187, z, -1.115, .345);
    curl(right(z), 24.719, z, -1.115, .125);
  }

  metal(g).box(-.236, 24.185, 11.065, .558, .14, .025);
  g.set('#e0d9c0').box(-.236, 24.185, 11.081, .549, .118, .014);
  // Service door kick plate, lock cylinder and pull.
  g.set('#998675',.47,.42).box(-5.192,24.027,-1.873,1.018,.097,.021);
  metal(g).cyl(-5.56,25.093,-1.854,.028,.027,8,1,pi/2);
}

export function jacksonCourt(add) {
  const g = new Geo();
  court(g);
  courtyardWalls(g);
  patioDetails(g);
  furniture(g);
  fixtures(g);
  entrance(g);
  canopy(g);
  const [x, z] = courtPoint(0, 0),
    mesh = add(g, x, 0, z, turn);
  mesh.name = 'jackson_round_court';
  mesh.material = patioMaterial();
  if (typeof document === 'undefined') return;
  function sign(label, width, height, x, y, z, angle, faded = false) {
    const mat = paintSign(
      1024,
      Math.round((1024 * height) / width),
      faded ? 'transparent' : '#e0e0d7',
      p => {
        const h = Math.round((1024 * height) / width);
        p.fillStyle = faded ? '#e6d5b8' : '#191e20';
        p.font = 'bold ' + Math.floor(h * .76) + 'px ' + (faded ? 'serif' : 'sans-serif');
        p.fillText(label, 512, h * .54, 988);
        if (faded) {
          const rand = rng(542);
          p.globalCompositeOperation = 'destination-out';
          for (let i = 0; i < 2600; i++) p.fillRect(rand() * 1024, rand() * h, rand() * 12, rand() * 7);
        }
      },
      .025
    );
    if (faded) mat.alphaTest = .5;
    const m = new T.Mesh(new T.PlaneGeometry(width, height), mat);
    m.position.set(x, y, z);
    m.rotation.y = angle;
    m.name = 'jackson_' + label;
    m.receiveShadow = true;
    mesh.add(m);
  }
  sign('DON’T JUMP THE FENCE', .538, .112, -.236, 24.185, 11.094, 0);
  winterWindows(mesh);
  shopDecor(mesh);
  const angle = Math.atan2(16.697, .985);
  for (const [label, u, y, w, h] of [
    ['BEST OUT', 13.42, 29.76, 3.46, .696],
    ['THE', 12.87, 29.024, 1.56, .638]
  ]) {
    sign(label, w, h, -7.31 + Math.cos(angle) * u + .158, y, 10.83 - Math.sin(angle) * u + .009, angle, true);
  }
}

export function jacksonCourtWalk() {
  const p = (x, z, y) => point(courtPoint(x, z), y);
  const decks = [];
  const walk = (a, b, w) => decks.push([...p(...a), ...p(...b), w]);
  const mid = (stairLeft+breakX)/2;
  walk([mid, end, 23.235], [mid, upper, yard], breakX-stairLeft);
  walk([-7.23, 9.38, yard], [stairLeft, 9.38, yard], 2.76);
  const low = (end+upper)/2;
  walk([breakX, low, pad(low) + .019], [right(low), low, pad(low) + .019], end-upper);
  // Subdivide the taper so the path follows the rail along Central.
  for (let i = 0; i < 10; i++) {
    const width = i < 3 ? (upper-apronEdge)/3 : (apronEdge-1.35)/7;
    const z = i < 3 ? upper-(i+.5)*width : apronEdge-(i-2.5)*width;
    const edge = i < 3 ? taper(z) : right(z);
    walk([i < 3 ? stairLeft : -6.87 - .04 * z, z, yard], [edge, z, yard], width);
    if (i < 3) walk([edge, z, pad(z) + .019], [right(z), z, pad(z) + .019], width);
  }
  const stairMid = (stairA+stairB)/2;
  walk([...sidePoint(stairMid,lip),23.48],[...sidePoint(stairMid,0),landing],2.138);
  for(const [a,b] of centralSides)
    walk([...sidePoint(a,lip/2),landing],[...sidePoint(b,lip/2),landing],lip*Math.hypot(1,.49));
  for (let i = 0; i < 7; i++) {
    const z = .85 - i;
    walk([-6.86 - .04 * z, z, landing], [right(z), z, landing], 1);
  }
  for (let i = -5; i <= 5; i++) {
    const a = i * .23;
    walk([...arc(a), yard], [...polar(a, 3.87), landing], 1.05);
    walk([...polar(a, 3.87), landing], [...polar(a, 3.27), landing], .91);
  }
  const fence = (a, b, h = 2.1) => [...courtPoint(...a), ...courtPoint(...b), 22.8, h];
  const walls = rails.map(([a, b]) => fence(a, b));
  for (const z of [stairA, stairB]) walls.push(fence(sidePoint(z,0),sidePoint(z,lip),2.3));
  for (const [x, z] of [...trees, ...tableSites]) walls.push(fence([x - .71, z], [x + .71, z]));
  walls.push(fence([-5.84, 1.68], [-5.84, 4.96], 1.65));
  for (const [x,z,n] of pedestalRows) walls.push(fence([x, z-.4], [x,z+(n-.5)*.804], 1.56));
  const corner = i => polar(i * pane, wall / Math.cos(pane / 2));
  for (let i = 0; i < 32; i++) if(i<8 || i>=15) walls.push(fence(corner(i), corner(i + 1), 3.7));
  walls.push(fence([3.27,0],[3.27,-5.75],3.7),fence(corner(15),[3.27,-3.27],3.7));
  walls.push(fence([-6.34, -1.96], [-4.44, -1.96]));
  walls.push(fence([-4.44, -5], [-4.44, -1.96]), fence([-4.44, -1.96], [0, -1.96]));
  return [decks, walls];
}

// Keep the weathering in local coordinates so it stays on the same brick
// courses at every distance. The cone uses the measured section even at night.
function patioMaterial() {
  return propMat({
    side: T.DoubleSide,
    fade: true,
    color: `
  float y=vOb.y;
  if(y<23.6 && vOb.z>7.45){
    vec2 uv=vOb.xz+vec2(0.,y*1.33);
    float wear = vn(uv*34.)*.61+vn(uv*161.)*.39;
    float crust = smoothstep(.52,.85,fbm(uv*3.7)+.29*(wear-.5));
    diffuseColor.rgb*=.32+.63*wear;
    if(abs(vOn.y)<.5 && vM.w>14.5 && vM.w<15.5)
      diffuseColor.rgb = mix(diffuseColor.rgb*.405,vec3(.568,.548,.525),smoothstep(.01,.5,crust)*.61+.14);
  }
  // Kiln-darkened street pier, washed limestone joints and header band.
  if(vM.w>15.5 && vM.w<16.5 && vOb.y<24.05 && vOb.x>2.3){
    vec2 uv=vec2((vOb.z-vOb.x*.49)*4.01,y*12.);
    uv.x+=.5*mod(floor(uv.y),2.);
    float key=vn(floor(uv));
    diffuseColor.rgb=mix(vec3(.057,.037,.029),vec3(.167,.121,.096),key);
    vec2 mortar=abs(fract(uv)-.5);
    float pointing=smoothstep(.405,.49,max(mortar.y,mortar.x*.93));
    float wear=fbm(uv*.38)+.38*vn(uv*8.);
    diffuseColor.rgb+=vec3(.115,.111,.106)*(pointing*.64+smoothstep(.57,.88,wear));
  }
  float radius=length(vOb.xz);
  if(vM.w>15.5 && vM.w<16.5 && (vOb.x < -5.9 || vOb.z < -5.35)){
    vec2 uv=vec2(vOb.x-vOb.z,y);
    float stain=fbm(uv*vec2(.67,.28))*.67+vn(uv*3.2)*.21+vn(uv*13.)*.12;
    float band=smoothstep(31.6,33.1,y)*(1.-smoothstep(32.9,34.1,y));
    diffuseColor.rgb*=mix(.511,1.22,smoothstep(.32,.68,stain))*(1.-.29*band);
    vec2 course=vec2((vOb.z-vOb.x)*4.86, y*12.35);
    course.x+=.5*mod(floor(course.y),2.);
    vec2 gap=abs(fract(course)-.5);
    float pointing=smoothstep(.42,.49,max(gap.y,gap.x*.967));
    float abrasion=vn(uv*93.);
    float visibility = 1.-smoothstep(.18,.61,fwidth(course.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.535,.47),mix(.058,pointing*(.08+.144*abrasion)*(1.-.48*uNight),visibility));
    diffuseColor.rgb*=(.631+.69*abrasion)*(vOb.x< -5.9?.712:.844);
    float salt=smoothstep(.57,.78,stain)*(1.-smoothstep(24.,29.,y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.46,.39),salt*.29);
  }
  if(vM.w>15.5 && vM.w<16.5){
    float salt=vn(vec2(floor((vOb.x+vOb.z)*4.),floor(y*12.)));
    diffuseColor.rgb*=.71+.44*salt;
  }
  if(vM.w>2.5 && vM.w<3.5){
    vec2 grain=vec2(vOb.x+vOb.z,y);
    float bark=vn(grain*vec2(71.,18.));
    diffuseColor.rgb*=.27+1.5*bark;
    diffuseColor.rgb+=vec3(.051,.047,.045)*smoothstep(.67,.91,vn(grain*157.)*.75+.25*bark);
  }
  // Permanent shade below the skirt, under the side canopy and on the
  // low steps. Keep the open upper sheets lit from the sky.
  float inside=1.-smoothstep(4.7,6.1,radius);
  float shelter=(1.-smoothstep(-5.2,-3.3,vOb.x))*(1.-smoothstep(.5,3.2,vOb.z));
  if (y<26.46) diffuseColor.rgb*=1.-.862*max(inside,shelter)*(1.-uNight);
  if (y<24.1 && vOb.x>4.2 && abs(vOn.y)<.5) diffuseColor.rgb*=.49+.27*vn(vOb.zy*6.);
  if(y>26.49 && y<29.2 && radius<5.18)diffuseColor.rgb*=1.-.79*uNight;
  if(y>26.54 && y<27.4 && radius>3.45 && radius<5.19)
    diffuseColor.rgb*=.92+.065*cos(radius*77.)+.09*vn(vOb.xz*12.);
  if(y<24.05 && vOn.y>.6){
    float wet=fbm(vOb.xz*.78);
    diffuseColor.rgb*=mix(.71,1.14,wet)*(1.-.64*uNight);
    gRo=mix(.45,.96,wet);
    if(y>23.53 && y<23.58){
      float grit = h21(mod(floor(vOb.xz*294.),251.));
      diffuseColor.rgb *= (.57+.63*grit)*(1.-.48*uNight);
      diffuseColor.rgb += vec3(.24,.217,.21)*smoothstep(.967,1.,grit);
    }
  }
 `,
    emis: `
  if(vM.z<0.)totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*8.);
  vec3 offset=vOb-vec3(-.312,25.575,3.3);
  float neon=exp(-1.9*length(offset*vec3(.81,.64,1.)));
  float violet=exp(-1.14*length(offset.xz*vec2(.82,.52)));
  vec3 door=vOb-vec3(-5.13,26.479,-1.574);
  vec3 port=vOb-vec3(7.96,25.3,-5.72);
  float lamp=exp(-length(door)*1.22);
  float rimLight=exp(-length(port*vec3(.78,1.,1.21))*.72);
  float pavers=exp(-length((vOb-vec3(-.12,23.62,6.4))*vec3(.421,2.,.379)));
  float brick=exp(-length((vOb-vec3(-6.53,26.71,2.88))*vec3(1.,.57,.39)));
  float soffit=smoothstep(26.23,26.43,y)*(1.-smoothstep(26.47,26.5,y));
  float pool=exp(-.81*length(vOb-vec3(-5.3,25.12,3.75)));
  float wallLight=exp(-.48*length((vOb-vec3(1.55,30.5,-5.56))*vec3(.81,1.,1.6)));
  totalEmissiveRadiance+=uNight*uNight*(
    diffuseColor.rgb*vec3(1.,.72,.36)*(wallLight*1.44+pool*1.54+lamp*5.12+brick*1.43)
    +vec3(.15,.025,.79)*soffit*exp(-.83*abs(vOb.x))*smoothstep(3.,4.,vOb.z)*(.57+max(.04,vM.y))
    +vec3(.026,.017,.007)*brick + vec3(.019,.006,.023)*pavers
    +vec3(.03,.045,.022)*rimLight+vec3(.46,.69,.47)*rimLight*diffuseColor.rgb*3.1
    +vec3(.049,.018,.107)*exp(-1.24*length(vOb-vec3(-.26,24.,4.27))));
  totalEmissiveRadiance+=uNight*uNight*(vec3(.081,.018,.77)*(neon*.22+violet*.055)+vec3(1.,.64,.28)*lamp*.094);
  if(vM.w>2.5 && vM.w<3.5)
    totalEmissiveRadiance+=diffuseColor.rgb*uNight*.31;
  if (y<25.1 && y>23.53 && vOb.z>2.) {
    float light=exp(-.85*length(vOb.xz-vec2(-3.68,5.65)));
    totalEmissiveRadiance+=diffuseColor.rgb*uNight*(vec3(.45,.36,.2)*light+vec3(.09,.02,.31)*pavers);
  }
  if(abs(vOn.y)<.5 && y>26.14 && y<26.427 && radius<3.4)
    totalEmissiveRadiance+=vec3(.095,.08,.074)*uNight*(.19+vn(vOb.xy*vec2(7.,4.)));
  if(vM.x<.27 && abs(vOn.y)<.1){
    vec2 pane=vec2(atan(vOb.x,vOb.z)*19.,vOb.y*1.12);
    float reflection=vn(pane*vec2(1.6,.82))*.53+vn(pane*vec2(7.,5.))*.47;
    totalEmissiveRadiance+=vec3(.6,.68,.69)*smoothstep(.49,.81,reflection)*(.079-.057*uNight);
  }
 `
  });
}

function fixtures(g) {
  // Chain along the service passage, tubular storage rack and wiring.
  for (const z of [1.68, 3.32, 4.96]) {
    metal(g).cyl(-5.84, yard + .41, z, .029, .861, 9);
    g.sph(-5.84, yard + .85, z, .047, 7, 4);
    if (z > 4) continue;
    for (let j = 0; j < 48; j++) {
      const t = j / 48;
      g.set('#777269', .46, .37, -.056).tor(
        -5.84,
        yard + .812 - .16 * Math.sin(t * pi),
        z + 1.64 * t,
        .021,
        .005,
        3,
        7,
        j % 2 ? pi / 2 : 0,
        pi / 2
      );
    }
  }

  for (let j = 0; j < 4; j++) {
    const u = 6.05 + .47 * j;
    metal(g).bar([u, 24.472, -5.374], [u, 23.962, -5.374], .032, 6);
    g.bar([u, 23.962, -5.374], [u + .114, 23.962, -5.374], .034, 6);
    g.cyl(u + .114, 24.05, -5.374, .052, .19, 8);
  }
  // IMG_8405 shows one deep festoon between the masonry hook and
  // the east tree, a second softer sag behind it and the rim cable.
  // Sockets hang plumb below paired wires, with loops of slack.
  const festoon = (xs, path, slack) => {
    for (const [i,u] of xs.entries()) {
      const [x,y,z]=path(u);
      metal(g).cyl(x,y-.034,z,.018,.066,6);
      g.set('#ffe3a8',.4,0,-2.13).sph(x,y-.089,z,z<4?.022:.032,8,5,1.38);
      if (i===0) continue;
      const at = (t,drop) => {
        const a=path(xs[i-1]*(1-t)+u*t);
        a[1]-=drop*Math.sin(t*pi);
        return a;
      };
      metal(g).bar(at(0,0),at(1,0),.006,4,1,true);
      for (let j=0;j<6;j++)
        g.bar(at(j/6,slack),at((j+1)/6,slack),.005,4,1,true);
    }
  };
  festoon([-6.451,-5.371,-4.915,-4.386,-3.965,-3.442,-3.101,-2.756,-2.449,-1.994,-1.716,-1.416,
    -1.037,-.598,-.064,.548,1.286,2.118,2.508],
    x=>[x,26.078+(x< -1.486?.151:.168)*(x+1.486)**2,5.62],.084);
  festoon([-6.51,-5.62,-4.81,-4.11,-3.46,-2.92,-2.34,-1.782,-1.13,-.501,.07,.7],
    x=>[x,26.411+.034*(x+2.155)**2,3.65],.043);
  // The left side run turns around the masonry reveal.
  festoon([-6.445,-5.391,-4.991,-4.244,-3.706],
    x=>[x,26.157+.091*(x+3.512)**2,4.17],.092);
  // Anchor the lamp runs to brick, return framing and the tree fork.
  for (const [wire,hook] of [
    [[-6.451,29.799,5.62],[-6.92,30.44,5.62]],
    [[2.508,28.758,5.62],[2.264,28.761,5.974]],
    [[-6.51,27.056,3.65],[-6.82,27.19,3.65]],
    [[.7,26.688,3.65],[.73,26.424,3.89]],
    [[-6.445,26.94,4.17],[-6.829,27.17,4.17]],
    [[-3.706,26.16,4.17],[-3.39,26.462,3.87]]
  ]) metal(g).bar(wire,hook,.008,4,1,true);
  // Receiver above the curved entrance and the hanging chain at the tables.
  g.set('#9e988c',.64,0,-.086).box(-1.28,26.294,3.125,.343,.246,.106);
  g.set('#484642',.69).tor(-1.28,26.294,3.189,.081,.012,5,12,0);
  g.cyl(-1.28,26.294,3.186,.047,.022,10,1,pi/2);
  // Low storage trolley with tubular sides and a pair of casters.
  for (const x of [-4.601,-4.025]) {
    for (let j=0;j<3;j++) {
      const y=24.593+j*.331;
      metal(g).bar([x,y,-1.39],[x,y,-.73],.019,6);
    }
    g.set('#817b68',.51,.4,-.07).bar([x,24.124,-.73],[x,25.238,-.73],.022,8);
    g.cyl(x,24.033,-.73,.081,.038,10,1,0,0,pi/2);
  }
  for (const y of [24.18,24.59,24.92,25.26]) metal(g).box(-4.313,y,-.733,.621,.032,.044);
  for (let i=0;i<4;i++) {
    const h=24.651+i*.163;
    g.set('#665f53',.64,.34,-.043).box(-4.313,h,-.891,.545,.153,.27);
    metal(g).box(-4.313,h+.015,-.745,.071,.015,.023);
  }
  g.set('#803527',.73).cyl(-4.784,24.33,-.476,.084,.72,8);
  metal(g).cyl(-4.784,24.729,-.476,.025,.078,6);
  // The planter along the guard and the stacked chairs sit on the yard.
  for (const [x, z0, count] of pedestalRows) {
    for (let j = 0; j < count; j++) {
      const z = z0 + j * .804;
      metal(g).box(x, 23.595, z, .586, .044, .416).box(x, 23.931, z, .077, .697, .075);
      for (const k of [-1,1]) g.box(x+k*.29,23.579,z,.071,.058,.682);
      g.set('#696458', .35, .21, -.051).box(x, 24.301, z, .73, .028, .796);
      metal(g).box(x,24.27,z,.693,.034,.754);
    }
  }
  // Low pipe guard in front of the utility wall.
  for(let k=0;k<4;k++){
    const x=6.074+.784*k;
    metal(g).bar([x,landing,-4.723],[x,24.856,-4.723],.023,6);
  }
  for(const h of [24.764,24.856])
    metal(g).bar([6.074,h,-4.723],[8.426,h,-4.723],.022,6);
  // Square metal cover turned across the entrance slab.
  g.set('#6b5c64',.73,.18,-.054).box(-1.811, yard+.005, 7.412,.319,.009,.319,0,.528);
  const spiral = t => [7.09 + .067 * Math.cos(t * 56.55), 23.46 + t * 4.04, 1.39 + .067 * Math.sin(t * 56.55)];
  for (let i = 0; i < 144; i++) g.set('#d8d4c9', .72, .22, -.041).bar(spiral(i / 144), spiral((i + 1) / 144), .009, 4, 1, true);
  for (const h of [2.85, 3.04]) {
    g.set('#893738', .48).box(7.139, 23.14 + h, 1.473, .246, .153, .031, 0, -.535);
    g.set('#f0ede4').box(7.125, 23.14 + h, 1.495, .19, .029, .024, 0, -.535);
  }
}

// Three window paintings share a transparent sheet, cut at the mullions.
// Leave the center clear for the neon. The small figures and falling
// snow are original approximations of the December window display.
function winterWindows(mesh) {
  const ink = paintSign(1152,960,'transparent',p => {
    const red='#a54747', pale='#d1c2ab', gold='#e5ba61';
    p.lineWidth=8;
    p.strokeStyle='#251f34';
    const oval=(x,y,rx,ry,color,angle=0)=>{
      p.fillStyle=color;
      p.beginPath();
      p.ellipse(x,y,rx,ry,angle,0,2*pi);
      p.fill(); p.stroke();
    };
    const rand=rng(452);
    for(let i=0;i<71;i++){
      const x=22+rand()*1108, y=72+rand()*713;
      if(x>465&&x<692&&y<465)continue;
      oval(x,y,4+rand()*8,9+rand()*7,'#958e93',rand()*pi);
    }
    for(const [x,y] of [[163,408],[966,355]]){
      p.fillStyle=x<500?red:pale;
      p.fillRect(x-93,y,186,153);
      p.strokeRect(x-93,y,186,153);
      p.fillStyle=red;
      p.fillRect(x-112,y-27,224,37);
      p.strokeRect(x-112,y-27,224,37);
      for(let k=1;k<6;k++) {
        p.beginPath();p.moveTo(x-90,y+k*25);p.lineTo(x+90,y+k*25);p.stroke();
      }
      oval(x-6,y-52,54,45,pale);
      oval(x+24,y-109,75,47,pale,.18);
      oval(x+84,y-105,21,14,'#241e2d');
      oval(x-28,y-105,17,34,'#473843',.38);
      oval(x+12,y-122,5,7,'#241e2d');
      for(const k of [-1,1])oval(x+k*26,y-34,16,30,pale,.29*k);
    }
    for(const [x,y] of [[554,586],[997,787]]) {
      oval(x,y,22,35,gold);
      oval(x+13,y-42,38,23,gold,.22);
      oval(x+19,y-51,3,4,'#261e37');
      for(const k of [-1,1])oval(x+k*12,y+34,19,6,gold);
    }
  },'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.23,.14,.57)*uNight;',.24);
  ink.alphaTest=.48;
  const geometry=new T.PlaneGeometry(.553,1.912);
  // Use three disconnected panes so each follows the true chord.
  const positions=[],uv=[],indices=[];
  for(let i=-1;i<=1;i++){
    const panel=geometry.clone().translate(0,landing+1.079,wall+.057).rotateY(pane*(i-.5));
    const start=positions.length/3;
    positions.push(...panel.attributes.position.array);
    for(let j=0;j<panel.attributes.uv.count;j++)
      uv.push((i+1+panel.attributes.uv.getX(j))/3,panel.attributes.uv.getY(j));
    for (const j of panel.index.array) indices.push(start+j);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const paint=new T.Mesh(geo,ink);
  paint.name='jackson_winter_windows';
  mesh.add(paint);
}

// Two painted holiday windows and the tall feather flag photographed
// across Central. Only the legible words are set on the glass.
function shopDecor(mesh) {
  const glass = paintSign(
    512,
    768,
    '#20212a',
    p => {
      p.clearRect(0, 0, 512, 768);
      for (let j = 0; j < 8; j++) {
        p.save();
        p.translate(256, 382);
        p.rotate((Math.PI * j) / 4);
        p.fillStyle = '#b8495e';
        p.fillRect(-14, 122, 28, 261);
        for (let i = 0; i < 6; i++) {
          p.fillStyle = '#f6e3d8';
          p.fillRect(-14, 128 + i * 47, 28, 22);
        }
        p.restore();
      }
      p.fillStyle = '#fff8df';
      p.font = 'bold 91px serif';
      p.fillStyle='#f6dddb';
      for(let i=0;i<4;i++) {
        p.save();
        p.translate(64+i*128,72);
        p.rotate(i%2?.4:-.4);
        p.fillText('C',0,0);
        p.restore();
      }
      p.fillStyle='#c9f5b1';
      p.font = 'bold 79px sans-serif';
      p.fillText('CANNOLI', 256, 190, 469);
      for (let i = 0; i < 20; i++) {
        p.fillStyle = i % 2 ? '#78a86a' : '#276044';
        p.beginPath();
        p.ellipse(257 + 181 * Math.sin(i * .314), 397 + 116 * Math.cos(i * .314), 39, 14, i * .314, 0, 7);
        p.fill();
      }
      p.fillStyle = '#d6586a';
      p.fillRect(178, 458, 155, 38);
      for(const k of [-1,1]){
        p.beginPath();p.moveTo(256,481);
        p.lineTo(256+k*162,435);p.lineTo(256+k*99,551);
        p.closePath();p.fill();
        p.fillRect(233+k*31,493,31,141);
      }
    },
    .13
  );
  glass.alphaTest = .47;
  const angle = Math.atan2(16.17, 7.45);
  for (const x of [1.03, 2.157]) {
    const m = new T.Mesh(new T.PlaneGeometry(.984, 1.836), glass);
    m.name = 'central_holiday_window';
    m.position.set(8.9 + x * Math.cos(angle) + .522 * Math.sin(angle), 25.106, -5.93 - x * Math.sin(angle) + .522 * Math.cos(angle));
    m.rotation.y = angle;
    mesh.add(m);
  }
  const ink = paintSign(
    192,
    1024,
    '#f8efe7',
    p => {
      p.clearRect(0, 0, 192, 1024);
      p.font = 'bold 139px sans-serif';
      for (const [i, c] of Array.from('GELATO').entries()) {
        p.fillStyle = '#358887';
        p.fillText(c, 98, 126 + i * 135);
        p.fillStyle = '#ce4772';
        p.fillText(c, 92, 122 + i * 135);
      }
      for (let i = 0; i < 4; i++) {
        p.fillStyle = ['#f1c96a', '#f49257', '#c08b40', '#994f29'][i];
        p.beginPath();
        p.arc(91, 863 + i * 29, 62 - i * 12, 0, 7);
        p.fill();
      }
    },
    .09
  );
  ink.alphaTest = .46;
  ink.side = T.DoubleSide;
  const geo = new T.PlaneGeometry(1, 1, 1, 18),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + .5,
      k = .5 - pos.getX(i);
    pos.setXYZ(
      i,
      8.197 - .171 * t + .081 * Math.sin(7 * t) + k * .18,
      24.538 + 3.35 * t,
      -4.347 + k * (.241 + .341 * Math.sin(2.5 * t))
    );
  }
  geo.computeVertexNormals();
  const blade = new T.Mesh(geo, ink);
  blade.name = 'central_gelato';
  mesh.add(blade);
}
