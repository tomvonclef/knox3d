// Jackson and North Central. The local origin is the fitted roof axis.
// +z looks into the courtyard, +x toward Central. See references/old-city.md.
import * as T from 'three';
import { glass, glassEye, streetGlass } from './oldCityGlass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintSign } from './signs.js';
import { Geo, rng, propMat } from './common.js';
import { face } from './crossover.js';
import { courtPoint, courtTurn as turn, toeHeight } from './jacksonPaving.js';
export { courtPoint, trees as courtTrees, crown as courtCrown, yard as courtYard };
const polar = (a, r) => [r * Math.sin(a), r * Math.cos(a)];
const pi = Math.PI,
  // Intersecting the night photograph’s mullions with the glass
  // cylinder gives 11.25 degree bays, with a joint on the axis.
  pane = pi / 16,
  wall = 3.27 * Math.cos(pane / 2),
  landing = 23.98,
  yard = 23.55;
// Position and yaw shared by the blade, support and printed face.
// A second line of sight down Central constrains the foreshortening.
const heartSign = { x: -.066, y: 26.687, z: .964, yaw: 1.54, halfDepth: .032 };
const trees = [
  [-2.895, 9.727],
  [2.873, 6.24]
];
const metal = g => g.set('#312c2a', .53, .35, -.035);
const masonry = g => g.set('#703c32', .94, 0, -.031, 16);
const path = g => g.set('#655d4d', .96, 0, -.008, 36);
const wood = g => g.set('#885738', .69, 0, -.054);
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
      g.set('#57524c',.86,.08).quad(hem(k),panel(k,radius,26.55),panel(k+.5,radius,26.55),hem(k+.5));
    }
    g.set('#353839',.63,.29).bar(panel(0,.554,28.903),panel(0,3.47,27.43),.03,5,1,true);
    g.set('#322f2e',.8).quad(panel(0,radius,26.55),panel(0,radius,26.456),
      panel(1,radius,26.456),panel(1,radius,26.55));
  }
  g.set('#252425',.66,.31).cyl(0,28.902,0,.634,.051,48);
  g.set('#a1a19d',.49,.36).cyl(0,29.038,0,.536,.224,32);
  g.set('#4d4b48',.5,.42).cyl(0,29.163,0,.574,.029,32);
  g.set('#544739', .73, .27, -.024).lathe(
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
  // A narrow weatherproof strip at the rolled lip. The individual
  // emitters are visible against the unlit guard in the night view.
  const lip = (r,y) => g.lathe([[r,y-.006],[r,y+.006]],96);
  g.set('#715a3f',.64,.21,-.061).lathe([[5.193,26.452],[5.193,26.493]],96);
  g.set('#b6a689',.51,.39,-.071);
  lip(5.199,26.49);
  g.set('#ae8047',.54,.05,-.068);
  lip(5.201,26.469);
  g.set('#ffc675',.46,.04,-.595);
  const count=960;
  for(let j=0;j<count;j++){
    const a=2*pi*j/count;
    const [x,z]=polar(a,5.203);
    g.push(x,26.469,z,0,a);
    g.quad([-.008,-.009,0],[.008,-.009,0],[.008,.009,0],[-.008,.009,0]);
    g.pop();
  }
  // Corrugated side return between the brick wall and the round eave.
  // Trim the inner hem to meet the curved skirt.
  const edge = z => -Math.sqrt(5.17**2-z*z);
  for (let j=0;j<23;j++) {
    const z=2.28-j*.175, v=z-.175;
    const x=-6.47-.059*z, a=edge(z), b=edge(v);
    g.set(j%3?'#766252':'#594d44',.7,.24,-.046)
      .quad([x,26.632,z],[a,26.632,z],[b,26.632,v],[x+.01,26.632,v]);
    metal(g).bar([x,26.625,z],[a,26.625,z],.019,4,1,true);
  }
  metal(g).box(-5.63,26.694,2.28,1.97,.158,.108);
  for (let j=0;j<4;j++) {
    const z=1.73-j*.757;
    metal(g).box(-5.62,26.59,z,1.38,.057,.059);
  }
  // Projecting metal hood above the service door.
  g.set('#9e9482',.55,.43).box(-5.818,26.568,-1.163,.322,.094,.47);
  for(let j=0;j<5;j++) metal(g).box(-5.818,26.534+j*.015,-.92,.274,.007,.018);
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
    glass(g,leaf?'#0e131c':'#172026',-.035).quad([a,0,0],[b,0,0],[b,2.48,0],[a,2.48,0]);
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
      const bottom = door ? .213 : .101,
        top = door ? 1.917 : 2.089;
      const near = Math.abs(i) < 2;
      glass(g, near ? '#252330' : '#253039', near ? -.089 : -.074);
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
      glass(g, i % 3 ? '#4a4551' : '#7b736e', -.064).box(0, 2.27, .004, width - .094, .267, .024);
      for (const k of [-1, 1]) g.set(door?'#726254':'#bcb29e', .46, .22, door?-.036:-.048).box(k*(half-.046),1.087,.082,.013,1.958,.012);
      metal(g).box(-half, 1.245, .025, .047, 2.49, .073);
      g.box(0, 2.096, .02, width, .068, .071);
      g.box(0, 2.45, .024, width, .065, .073);
      if (!door) {
        g.set('#bcb29e', .41,.32,-.048);
        for(const y of [.115,2.051]) g.box(0,y,.083,width-.09,.017,.016);
        const u=i>0?.097:-.097;
        // Dark interior shelves and the reflected string on the glass.
        for (let j=0;j<3;j++) {
          const h=.424+j*.24;
          g.set('#445251',.31,.19,-.066).box(0,h,.023,width-.106,.027,.018);
          g.set('#968b78',.24,.4,-.125).box(u,h+.018,.032,.17,.009,.008);
        }
        if(i===0 || i===4){
          for(let j=0;j<16;j++) {
            const v=.269+j*.047;
            g.set(j%2?'#9b9f95':'#978181',.29,.1,-.258)
              .box(-.229,v,.044,.019,.042,.011,0,0,.56);
          }
        }
      }
      if (door) wood(g);
      else g.set('#716763', .44, .45);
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
        metal(g).box(x,1.056,.096,.099,.371,.021);
        g.set('#9e8560',.32,.61,-.124).box(x,1.016,.136,.024,.278,.033);
        for (const y of [.895,1.137]) g.box(x,y,.111,.026,.03,.067);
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
  g.push(-.154,-.058,0);
  wood(g).box(-5.192,25.012,-1.939,1.048,2.102,.051);
  for (let j=0;j<8;j++)
    g.set(j%3?'#614428':'#724c2f',.73,0,-.042).box(-5.647+j*.13,25.015,-1.904,.126,2.098,.03);
  for (const k of [-1,1]) metal(g).box(-5.192+.578*k,25.024,-1.881,.082,2.137,.117);
  metal(g).box(-5.192,26.089,-1.88,1.247,.068,.143);
  g.box(-5.192,25.615,-1.871,.159,.48,.048);
  g.box(-5.192,25.168,-1.864,.142,.131,.038);
  g.set('#cfb276',.52,.33).box(-5.558,24.868,-1.846,.028,.244,.041);
  for (const y of [25.507,25.748,25.825]) {
    g.set('#bcb58b',.53,.28,-.192).cyl(-5.192,y,-1.842,.019,.013,7,1,pi/2);
  }
  g.set('#755233',.64,.18,-.061).box(-5.192,25.115,-1.837,.19,.025,.027);
  g.pop();
  g.set('#d6c8a9',.54,0,-.16).box(-5.887,25.508,-1.80,.262,.447,.044);
  for (const h of [25.43,25.57,25.62]) g.set('#3b5367').box(-5.887,h,-1.771,.218,.025,.021);
  g.set('#61604a',.61,.1).box(-5.887,25.507,-1.771,.226,.103,.033);
  g.set('#8f9bb3',.57,.14,-.105).box(-5.937,25.556,-1.748,.106,.073,.015);
  g.set('#ffedbf',.52,0,-2.48).cyl(-5.292,26.463,-1.558,.185,.119,12,.85);
  metal(g).cyl(-5.292,26.562,-1.558,.231,.088,12);
  g.tor(-5.292,26.504,-1.558,.205,.012,5,16);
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
    // Small socket ends are dark except at the far return.
    const active=a>1.42 || a< -1.4;
    g.set(active?'#ffcd88':'#716756',.6,0,active?-.87:-.026)
      .sph(...at(a+.0815),.019,6,4);
  }
  g.push(.039, .115, 0, 0, -.5*pane);
  // Narrow purple and red tubes behind the center light.
  g.set('#130f21').box(0, 25.45, wall + .018, .275, .745, .018);
  g.set('#252eff', .4, 0, -2.72);
  for (const k of [-1, 1])
    g.box(k * .108, 25.45, wall + .037, .019, .667, .024).box(0, 25.45 + k * .333, wall + .037, .234, .016, .024);
  g.set('#fd001b', .51, 0, -1.42);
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

// IMG_8379. The upper landing and two lower brick courses have
// distinct front edges. They fan out toward the wall on the left.
const right = z => 6.85 - .49 * z - .056 * Math.max(0,z-10);
const upper = 10.57, end = 11.144;
const apronEdge = 7.628;
const breakX = -2.01, stairLeft = -5.29;
const levels = [yard + .01, 23.4, 23.25];
const nose = (i,x) => [upper,10.916,11.28][i] + [.038,.054,.06][i]*(breakX-x);
const threshold = x => x<breakX ? nose(2,x) :
  end+(nose(2,breakX)-end)*(1.23-x)/(1.23-breakX);
const taper = z => breakX + (upper - z) * .174;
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
    g.set('#865d4a',.95).quad(P(stairA,h),P(stairB,h),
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
const chairRows = [[-4.405,7.288,8],[-4.392,4.603,7],[2.557,5.268,6]];
// Bases measured at yard level, not at the four corners of the top.
const pedestalRows = [[-3.452, 5.062, 3], [1.744, 5.493, 2]];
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
    const colors = ['#7b493e', '#8f6151', '#51483f', '#91523d', '#715548', '#645648'];
    g.set(colors[Math.floor(rand()*colors.length)], .96)
      .box(x, y - .006 + rand()*.006, z, .097, .047, length, slope);
  };
  // Read the alternating dark and red pavers from left to right.
  // Bedding fills the gaps below the chamfers. Omit buried brick bases.
  const clay=['#817971','#966e5d','#b4775e','#af806c','#68615a','#a36650'];
  const courses=['1513223532253315253233132','2153135353521223522323225','0044131402402402410424012'];
  const bricks=(a,b,order,back,front,level,base)=>{
    const pitch=(b-a)/order.length;
    const concrete=(x,h)=>[x,h,front(x)-.012];
    const bed=level-.036;
    g.set('#a09a8a',.97,0,0,15).quad(concrete(a,base(a)),concrete(b,base(b)),concrete(b,bed),concrete(a,bed));
    for(let j=0;j<order.length;j++) {
      const x=a+j*pitch, next=x+pitch;
      const gap=.005+rand()*.012, l=x+gap*.5, r=next-gap*.5;
      const y=level+rand()*.007-.004, chip=.004+rand()**3*.013;
      const L=front(l)+rand()*.014-.008, R=front(r)+rand()*.014-.008;
      const p=[l,bed,L],q=[r,bed,R],u=[l,y-chip,L],v=[r,y-.006,R];
      const A=[l+.004,y,L-chip],B=[r-.004,y,R-.007];
      const C=[r-.004,y,back(r)],D=[l+.004,y,back(l)];
      g.set(clay[order[j]],.96);
      g.quad(A,B,C,D).quad(u,v,B,A).quad(p,q,v,u);
      g.quad([l,bed,back(l)],p,u,[l,y-.005,back(l)]);
      g.quad(q,[r,bed,back(r)],[r,y-.005,back(r)],v);
      g.quad(u,A,D,[l,y-.005,back(l)]).quad(B,v,[r,y-.005,back(r)],C);
      // Sand joints at the threshold are pale in places and washed out elsewhere.
      const h=y-(j%5===2?.015:.005);
      g.set(j%4?'#d9d3be':'#6e6051',.98);
      g.quad([x,h,front(x)-.012],[next,h,front(next)-.012],[next,h,back(next)],[x,h,back(x)]);
      g.quad(concrete(x,bed),concrete(next,bed),concrete(next,h),concrete(x,h));
    }
  };
  for(let i=0;i<3;i++){
    const back=x=>i ? nose(i-1,x)-.012 : nose(0,x)-.22;
    const base=x=>i<2 ? levels[i+1]-.01 : toeHeight(x,threshold(x))-.015;
    bricks(stairLeft,breakX,courses[i],back,x=>nose(i,x),levels[i],base);
    if(i<2){
      const z=nose(i,breakX), h=levels[i];
      g.set('#918272',.97,0,0,15).quad([breakX,pad(z),back(breakX)],[breakX,pad(z),z],
        [breakX,h,z],[breakX,h,back(breakX)]);
    }
  }
  bricks(breakX,1.23,'2252521132553252325123152331252',()=>end-.198,threshold,23.26,()=>22.96);
  g.set('#aea89c',.96,0,0,15).box(1.346,23.181,11.033,.19,.195,.221);
  // Sloping concrete cheek capped with thin transverse bricks.
  const at=nose(0,stairLeft), reach=threshold(stairLeft)-at;
  const cheek=(t,x=stairLeft)=>[x,yard-.038-.086*t,at+reach*t];
  for (const x of [stairLeft,stairLeft-.215]){
    g.set('#c2ae94',.96,0,0,15).quad([x,22.96,at],[x,22.96,at+reach],cheek(1,x),cheek(0,x));
  }
  g.quad([stairLeft,22.96,at+reach],[stairLeft-.215,22.96,at+reach],cheek(1,stairLeft-.215),cheek(1));
  for(let i=0;i<8;i++){
    const [x,y,z]=cheek((i+.5)/8);
    g.set('#bcb29e',.98).box(x-.108,y-.004,z,.217,.018,reach/8-.001,.109);
    g.set(i%3?'#a35f45':'#945749',.96).box(x-.108,y+.024,z,.219,.042,reach/8-.005,.109);
  }
  // Short hairline fractures near the repaired ends of the concrete.
  for(const [i,x] of [[0,-4.13],[0,-2.92],[1,-4.49],[1,-3.14],[2,-4.72],[2,-2.65]]) {
    const crack=(t,offset)=>{
      const u=x+.028*t+.008*Math.sin(14*t)+offset;
      return [u,levels[i]-.036-.112*t,nose(i,u)-.011];
    };
    for(let j=0;j<6;j++){
      g.set('#4a4339',.98).quad(crack(j/6,0),crack((j+1)/6,0),
        crack((j+1)/6,.008),crack(j/6,.008));
    }
  }
  // Thin ledge of worn mortar beneath the overhanging caps.
  for (let i=0;i<3;i++){
    const a=stairLeft,b=breakX,h=levels[i]-.038;
    const edge=(x,y,d)=>[x,y,nose(i,x)+d];
    g.set('#594d40',.99).quad(edge(a,h,-.013),edge(b,h,-.013),edge(b,h+.005,.001),edge(a,h+.005,.001));
  }
  // Leaf pockets are deepest at the left mortar cut and on either
  // side of the gate. Keep a narrow bare channel between the drifts.
  for (let j=0;j<3400;j++) {
    const x=j<1050 ? stairLeft+rand()*(1.23-stairLeft) : j<2600 ? -3.93+(rand()-rand())*1.03 :
      j<3010 ? -2.42+(rand()-rand())*.45 : -1.31+(rand()-rand())*.6;
    const drift=.024+.183*Math.exp(-((x+3.96)**2)*4)+.14*Math.exp(-((x+2.42)**2)*16)
      +.174*Math.exp(-((x+1.31)**2)*7);
    // The leaves follow a saw cut and collect in a second short tongue.
    const cut=.06*Math.max(0,x+4.5);
    const tongue=.21*Math.exp(-((x+3.86+cut)**2)*64)+.074*Math.exp(-((x+3.4)**2)*84);
    const z=threshold(x)+.007+rand()**1.33*(drift+tongue);
    const y=toeHeight(x,z)+.004+rand()*.008;
    const a=rand()*2*pi, r=.009+rand()*.018, dx=r*Math.cos(a), dz=r*Math.sin(a);
    g.set(['#bf9659','#674626','#a17145','#e3b776','#dac69e'][j%5],.94);
    g.quad([x-dx,y,z-dz],[x-dz*.55,y+.008,z+dx*.55],[x+dx,y+.003,z+dz],[x+dz*.52,y,z-dx*.52]);
  }
  // A second trapped pocket sits behind the gate foot on the apron.
  for(let i=0;i<220;i++){
    const z=end-.2-rand()*.3, x=breakX+rand()*.29*(z-end+.56)/.36;
    const y=pad(z)+.025+rand()*.006;
    const r=.009+rand()*.019;
    g.set(i%3?'#b88757':'#d4a46d',.95).tri([x-r,y,z],[x+r,y,z-r],[x,y+.007,z+r]);
  }
  // The high side landing continues around to the stair on Central.
  slab([-6.61, -5.8], [right(-5.8), -5.8], [-6.92, 1.35], [right(1.35), 1.35], landing);
  riser([right(-5.8),-5.8],[right(-5.65),-5.65],22.7,landing);
  centralStair(g);
  slab([-6.92, 1.35], [right(1.35), 1.35], [-7.18, apronEdge], [right(apronEdge), apronEdge], yard);
  // The cap replaces the last 22 cm of the upper surface.
  path(g);
  strip([stairLeft,apronEdge],[taper(apronEdge),apronEdge],
    [stairLeft,at-.22],[breakX,upper-.22],yard);
  slab([-7.18,apronEdge],[stairLeft,apronEdge],[-7.26,at],[stairLeft,at],yard);
  const apron = (a, b, c, d) => {
    const top = v => point(v, pad(v[1]));
    g.set('#251e1c',.96).quad(top(a), top(b), top(d), top(c));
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

  // Soldier curb against the asphalt. Its return runs down to the
  // Jackson post. Both the corner and seams show in the night view.
  for (let j=0; j<44; j++)
    soldier(taper(apronEdge)+.05+j*.1045, yard-.013, apronEdge-.099, .196);
  for (let j=0; j<27; j++) {
    const z=apronEdge+.05+j*.1;
    g.set(j%3?'#744338':'#80504a',.91)
      .box(taper(z)-.105, yard-.065,z,.204,.151,.1,0,-.172);
  }
  // A 2:1 herringbone bond. Each 4-cell diagonal contains one
  // horizontal and one vertical brick. Cut the outside row to the curb.
  const tint = rng(928),
    grout = .0056;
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
    g.set(['#95675e', '#7e594f', '#956959', '#845244', '#765147'][Math.floor(tint() * 5)], .943);
    for (let k = 2; k < top.length; k++) g.tri(top[0], top[k - 1], top[k]);
  }
  for (let i = -35; i <= 35; i++)
    for (let j = -35; j <= 35; j++) {
      const phase = (i + j + 72) % 4;
      if (phase === 0) paving(i, j, .206, .103);
      if (phase === 2) paving(i, j, .103, .206);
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
  const steel = () => g.set('#ced4d0', .37, .42, -.142);
  const post = (x,z,lo,hi) => {
    g.set('#12171b',.6,.37).cyl(x,(lo+hi)/2,z,.029,hi-lo,10);
    g.cyl(x,hi,z,.034,.027,9).sph(x,hi+.016,z,.029,7,4,.58);
    g.cyl(x,lo+.036,z,.042,.055,10);
  };
  post(-1.895,11.03,23.215,24.47);
  post(-.201,11.03,23.218,24.53);
  // The heavy corner post is raked toward the entrance above the clamp.
  const footX=right(11.03);
  g.set('#161a1d',.61,.34).bar([footX,23.24,11.03],[1.309,25.72,11.03],.033,12);
  g.cyl(1.309,25.726,11.03,.045,.048,10);
  g.cyl(footX,23.273,11.03,.047,.029,10);
  for(const h of [23.52,23.77,23.96,24.28,24.4,24.98]) {
    steel().tor(footX-(h-23.24)*.032,h,11.03,.038,.007,5,12);
  }
  for(const x of [-4.63,-3.47,-2.385]) post(x,10.32,yard,24.772);
  g.set('#0e1012',.6,.37).bar([-4.668,24.766,10.32],[-2.315,24.815,10.32],.022,7);
  for(const [h,rise] of [[23.518,.392],[23.87,.438],[24.242,.321],[24.391,.296]]) {
    const t=h+rise;
    const a=[footX-(h-23.24)*.032,h+.029,11.058], b=[-1.916,h-.026,11.058], c=[-2.37,t,10.345];
    steel().bar(a,b,.008,6).bar(b,c,.01,6).bar(c,[-4.667,t-.071,10.345],.008,6);
    const hr=z=>[right(z),h+.26*Math.min(1,(11.03-z)/3.8),z];
    g.bar(a,hr(7.23),.009,6).bar(hr(7.23),hr(2.34),.009,6);
  }
  // Twining vine and seed leaves around the middle post by the roots.
  for(let i=0;i<17;i++){
    const t=i*.91, u=-3.47+.041*Math.cos(t), h=yard+.045+i*.037, v=10.32+.041*Math.sin(t);
    g.set('#626027',.97).bar([u,h,v],[-3.47+.041*Math.cos(t+.91),h+.037,10.32+.041*Math.sin(t+.91)],.006,4);
    const d=i%2?.078:-.087;
    g.set(i%3?'#838b35':'#5e6a2e',.91).quad([u,h,v],[u+d*.37,h+.052,v+.025],
      [u+d,h+.056,v+.041],[u+d*.61,h-.013,v+.035]);
  }
  // The rear guard recedes toward the tables. Four thin wires curl
  // back at its open end, seen between the front posts in IMG_8379.
  for(const [x,z] of rearRail) post(x,z,yard,24.711);
  for(const [h,drop] of [[24.656,.055],[24.534,.09],[24.189,.16],[23.849,.21]]) {
    const P = (i,y=h) => point(rearRail[i],y);
    for(let j=1;j<rearRail.length;j++) steel().bar(P(j-1),P(j),.011,6,1,true);
    const [x,z]=rearRail[0];
    const hook=t=>[x+.699*Math.sin(t*pi/2),h-drop*(1-Math.cos(t*pi/2)),z+.873*Math.sin(t*pi/2)+.018*Math.sin(pi*t)];
    for(let j=0;j<18;j++) steel().bar(hook(j/18),hook((j+1)/18),.01,6,1,true);
    g.sph(...hook(1),.017,6,4);
  }
  for(const z of [9.29,7.55,5.82,4.08,2.34]){
    const lo=z>8?pad(z):yard;
    post(right(z),z,lo-.085,24.806);
  }
  // The open silver return rises from the lowest wire to the high post.
  const bend = t => [1.171+.212*Math.cos(t), 24.98+.222*Math.sin(t), 11.05];
  for (let i=0;i<24;i++) steel().bar(bend(i*pi/24),bend((i+1)*pi/24),.011,6,1,true);
  const foot = t => [1.123+.164*Math.cos(t),23.68+.164*Math.sin(t),11.05];
  steel().bar([.846,23.748,11.05],[footX,23.77,11.05],.01,7);
  g.bar([footX,23.77,11.05],[right(8.32),24.083,8.32],.008,6);
  steel().bar(bend(pi),foot(pi),.011,6).bar(foot(1.5*pi),[right(11.03),23.516,11.05],.011,6);
  for(let i=0;i<12;i++) g.bar(foot(pi+i*pi/24),foot(pi+(i+1)*pi/24),.011,6,1,true);
  const hoop = t => [.959+.261*Math.cos(t),24.641+.284*Math.sin(t),11.053];
  for(let i=0;i<16;i++) g.bar(hoop(i*pi/16-pi/2),hoop((i+1)*pi/16-pi/2),.009,6,1,true);
  // Pale setting mortar around the two lower uprights.
  for(const x of [-1.895,-.201]){
    g.set('#dcd8c7',.91).cyl(x,23.268,11.03,.052,.015,8);
  }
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
    // The loose chair on the right is nested in the storage row.
    {
      const side = -1, seat = x + side * .68;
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
      glass(g, k < 0 ? '#57585c' : '#6d828b', -.019).box(x, y + (k * h) / 4, .139, w, h / 2 - .017, .036);
    }
    stone()
      .box(x, y, .198, w, .068, .075)
      .box(x, y - h / 2, .216, w + .32, .097, .294);
    g.set('#372f2c',.9).box(x,y+h/2-.041,.221,w+.069,.062,.071);
    g.set('#34302d',.79).box(x,y-.038,.226,w,.032,.05);
    for(const side of [-1,1])g.box(x+side*(w/2-.071),y,.207,.023,h-.109,.025);
    for(let k=-5;k<=5;k++) {
      const u=k*(w+.205)/11;
      g.set(k%3?'#62443b':'#57362e',.94).box(x+u,y+h/2+.055+.031*(1-k*k/25),.173,(w+.205)/11-.006,.139,.152,0,0,-.022*k);
    }
  };
  face(g, [-7.31, 10.83], [-6.325, -5.867], L => {
    weather(L,23.26,36.327,'#493b3d');
    // The weathered coping is interrupted by both flues and slopes
    // into a darker course beneath the parapet.
    for(let j=0;j<27;j++) {
      const x=L*(j+.5)/27;
      if(Math.abs(x-2.76)<.95 || Math.abs(x-10.74)<.95) continue;
      g.set(j%3?'#716863':'#837b71',.91).box(x,36.341,.063,L/27-.012,.088,.278);
    }
    g.set('#322a2a',.94).box(L/2,36.219,.108,L,.066,.061);
    // West pier and scars of the low roof on the warehouse party wall.
    g.set('#553a33',.95,0,0,16).box(5.068,26.142,.179,.179,5.931,.175);
    for(let i=0;i<37;i++) {
      const x=2.16+i*.159, y=27.997+Math.min(.371,i*.017);
      g.set(i%2?'#664138':'#714b40',.95,0,0,16).box(x,y,.138,.148,.077,.05);
    }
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
      sash(x,x>12?34.176:34.26,1.061,1.675);
      if (x > 5) sash(x+(x>12?.253:-.103),31.102,1.042,1.624);
      if (x>7 && x<10) {
        const u=x-.103;
        g.set('#313436',.41,.23).quad([u-.434,30.363,.16],[u+.434,30.363,.16],
          [u+.434,30.716,.16],[u,30.988,.16]);
        g.tri([u-.434,30.363,.16],[u,30.988,.16],[u-.434,30.716,.16]);
      }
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
    weather(L, 23.58, 33.895, '#72483b');
    // Red flashing and a pale, rolled lip against the sky. The last
    // section turns over the return pier above the painted panel.
    g.set('#783933',.78,.18,-.021).box(L/2,33.953,.131,L,.239,.354);
    g.set('#ad9e89',.47,.29,-.048).box(L/2,34.089,.136,L,.043,.374);
    for(let j=1;j<=18;j++){
      const u=L*j/19;
      g.set('#60322d',.83).box(u,33.965,.315,.016,.226,.027);
      g.set('#aa9b8a',.51,.26).box(u,34.096,.151,.024,.043,.392);
    }
    g.set('#573834',.96,0,0,16).box(L-.222,29.024,.198,.428,9.674,.206);
    for(let j=0;j<15;j++) {
      const y=24.34+.634*j;
      g.set('#654435',.95,0,0,16).box(L-.534,y,.143,.212,.077,.068);
    }
    g.set('#392929',.88).box(L-.463,29.014,.145,.062,9.648,.072);
    // The short coping continues around the exposed edge.
    g.set('#773e36',.68,.18).box(L-.126,33.948,.551,.277,.246,.479);
    g.set('#98897d',.66,.22).box(L-.126,34.085,.552,.315,.034,.493);
    sash(6.116, 31.655, .965, 1.911);
    g.set('#b0b2ac', .95, 0, -.015, 23).box(11.836, 30.421, .135, 4.346, 3.146, .048);
    for(let j=0;j<67;j++){
      const x=9.664+j*.0648, h=.03+rand()*.068;
      g.set('#888883',.98).box(x,31.997-h*.5,.166,.061,h,.011);
    }
    metal(g).cyl(L-.319,28.921,.404,.071,9.906,10);
    for(let j=0;j<7;j++)g.cyl(L-.319,24.451+1.44*j,.404,.083,.059,10);
    g.push(.067,-.105,0);
    g.set('#263030', .3, .3, -.036).cyl(14.36,25.3,.173,.486,.101,32,1,pi/2);
    g.set('#bed98a',.35,.22,-.083).tor(14.36,25.3,.25,.404,.054,6,32,0);
    g.set('#82935e',.39,.2,-.09).cyl(14.36,25.17,.239,.225,.012,20,1,pi/2);
    stone().tor(14.36, 25.3, .241, .502, .071, 8, 40, 0);
    g.set('#403637',.69).tor(14.36,25.3,.288,.423,.014,6,40,0);
    g.pop();
    for (let j = 0; j < 4; j++) {
      const x = 14.559 + j * .221;
      metal(g).box(x,24.37,.42,.044,.771,.046).box(x,24.17,.46,.185,.29,.171);
      g.bar([x,24.61,.42],[x,24.61,.113],.025,6);
      g.bar([x,24.027,.42],[x,24.027,.115],.02,6);
      g.set('#989d90',.4,.3,-.09).cyl(x,24.18,.556,.079,.047,12,1,pi/2);
      metal(g).tor(x,24.18,.586,.071,.009,4,12,0);
      g.cyl(x,24.445,.433,.046,.076,8);
    }
  });
  // The pink shop immediately north of the terrace.
  face(g, [8.9, -5.93], [16.35, -22.1], L => {
    const paint = () => g.set('#ffa5d9', .58, 0, .34);
    // The north shop has a broad red end pier and three pairs of recessed sashes
    // above its pink fascia. Their heights are independent of the back wall.
    // The stepped pier projects beyond the old party wall. A separate
    // parapet block and iron rain leader finish its exposed south edge.
    g.set('#593135',.96,0,0,17).box(-.206,28.351,.218,1.357,10.382,.46);
    g.box(2.568,30.209,.218,4.193,6.525,.231);
    g.box(.121,33.572,.216,1.347,.107,.453);
    g.set('#694844',.96,0,0,16).box(-.893,28.635,.207,.042,9.814,.495);
    g.set('#3b3030',.88).box(-.871,33.608,.219,.056,.119,.511);
    for(let j=0;j<4;j++) {
      // Remnants of white coating on the stretcher ends below the
      // flaked corner. Shorter courses show through on the brick side.
      const u=-.866+j*.101;
      for(let k=0;k<91;k++){
        const y=25.182+k*.084;
        if(rand()>.858-j*.219)continue;
        g.set(j<2?'#beaf99':'#9c897b',.98)
          .box(u+rand()*.022,y,.456,.076+rand()*.037,.015+rand()*.021,.009);
      }
    }
    // The lower return projects to the line of the retaining wall.
    // A sloping weather cap takes it back to the narrower upper pier.
    const corner=(u,d)=>[u,d===1.235?26.967:27.383,d];
    const base=(u,d)=>[u,23.285,d];
    g.set('#56332d',.97,0,0,17);
    g.quad(base(-.977,1.235),base(-.255,1.235),corner(-.255,1.235),corner(-.977,1.235));
    for(const u of [-.977,-.255])
      g.quad(base(u,1.235),base(u,.448),corner(u,.448),corner(u,1.235));
    g.set('#5b3530',.94).quad(corner(-.977,1.235),corner(-.255,1.235),
      corner(-.255,.448),corner(-.977,.448));
    g.set('#452620',.97,0,0,17).box(-.113,23.602,.838,.284,.746,.802);
    metal(g).cyl(-.917,28.39,.346,.045,9.75,9);
    for(const y of [24.41,27.12,29.8,32.55])g.cyl(-.917,y,.346,.059,.062,10);
    // Menu case below the dark, sloped fabric hood on the next bay.
    g.set('#4f3029',.96,0,0,17).box(5.536,25.26,.209,2.174,4.233,.26);
    g.set('#56352e',.94,0,0,17).box(6.146,30.25,.232,2.964,6.441,.271);
    g.box(7.101,25.16,.209,.956,3.693,.26);
    g.push(.174,-.283,0);
    metal(g).box(5.44,25.043,.405,1.076,1.548,.155);
    g.set('#f7f5ef',.9,0,-.15).box(5.44,25.043,.489,.921,1.393,.016);
    // Only blocks of text can be resolved on the menu.
    for(let j=0;j<35;j++)for(const k of [-1,1]){
      if((j+(k+1))%9===0)continue;
      const w=.28+.067*Math.cos(j*8+k);
      g.set(j%9===1?'#857770':'#b4aaa3').box(5.28+k*.212+w*.5,25.638-j*.035,.502,w,.01,.006);
    }
    metal(g).quad([4.615,25.91,.986],[6.265,25.91,.986],[6.265,26.752,.353],[4.615,26.752,.353]);
    for(const x of [4.615,6.265])g.tri([x,25.91,.986],[x,26.752,.353],[x,25.91,.353]);
    g.pop();
    // The second bent lamp stands on the curb strip in line with
    // the last pink window, with its own pair of parking placards.
    g.push(4.585,23.485,3.305);
    // The extended walk reaches y=23.577 here. Raise just the
    // flared foot, keeping the head and signs at the photo heights.
    metal(g).lathe([[.151,.021],[.151,.143],[.135,.168],[.107,.18],[.061,.273],[.054,4.087]],14);
    const crook=t=>[.253*(1-Math.cos(t)),4.087+.421*Math.sin(t),0];
    for(let j=0;j<24;j++)g.bar(crook(j*pi/24),crook((j+1)*pi/24),.031,6,1,true);
    const wrap=t=>{
      const [x,y]=crook(t),a=72+14*t;
      const r=.04+.022*Math.max(0,1-6*t);
      return [x+r*Math.cos(t)*Math.sin(a),y-r*Math.sin(t)*Math.sin(a),r*Math.cos(a)];
    };
    for(let j=0;j<84;j++)g.set('#dddcd5').bar(wrap(j*pi/84),wrap((j+1)*pi/84),.007,4,1,true);
    metal(g).cyl(.506,3.951,0,.049,.293,9).cyl(.506,3.771,0,.179,.134,14,.43);
    g.set('#554737',.34,.25,-.068).sph(.506,3.595,0,.114,10,7,1.33);
    for(const h of [3.501,3.689,3.718])metal(g).tor(.506,h,0,.148,.011,4,16);
    for(const q of [-.14,.14])g.bar([.506+q,3.72,0],[.506+q*.54,3.447,0],.011,5);
    const cord=t=>[.062*Math.sin(72*t),.262+3.825*t,.062*Math.cos(72*t)];
    for(let j=0;j<180;j++)g.set('#dddcd5').bar(cord(j/180),cord((j+1)/180),.007,4,1,true);
    g.set('#d9d8cb').box(.093,2.707,.082,.633,.606,.031).box(.045,2.119,.079,.297,.503,.03);
    g.set('#a33b35').tor(.045,2.195,.101,.108,.016,4,22,0);
    g.bar([-.029,2.28,.104],[.119,2.11,.104],.014,5);

    g.pop();
    // IMG_8375 shows two narrower door leaves between two full displays.
    // Stiles continue through the shaded transoms. The door glass is undivided.
    const edges=[.534,1.52,2.331,3.142,4.41];
    const mid=(edges[0]+edges[4])/2;
    paint().box(mid,27.007,.34,3.987,.238,.48);
    masonry(g).box(mid,23.439,.461,3.987,.193,.263);
    for(const x of edges)paint().box(x,25.191,.557,.112,3.556,.16);
    for(let j=0;j<4;j++){
      const x=(edges[j]+edges[j+1])/2, w=edges[j+1]-edges[j]-.108;
      const door=j===1||j===2;
      glass(g,'#202126').box(x,25.175,.39,w,3.585,.16);
      paint().box(x,23.756,.523,w,.443,.133);
      for(const y of [23.971,24.929])paint().box(x,y,.547,w,.056,.088);
      paint().box(x,26.495,.549,.041,.807,.109);
      if(!door)paint().box(x,24.983,.551,.041,1.99,.113);
      for(const y of [23.495,26.025,26.933])paint().box(x,y,.55,w,.114,.17);
      glass(g,'#837b7a').box(x,26.649,.482,w,.421,.02);
      if(door){
        paint().box(x,23.59,.606,w-.041,.047,.043);
        for(const k of [-1,1])g.box(x+k*(w/2-.04),23.76,.607,.036,.357,.036);
      }
    }
    metal(g).box(1.925,23.795,.602,.31,.076,.032);
    g.set('#ab9881',.34,.51).box(1.925,23.841,.619,.335,.018,.055);
    g.sph(2.366,24.349,.682,.044,10,6);
    // Pale green heart on a short bracket. The curved lobes and the
    // tapered lower point share a single profile on both sides.
    const {x,y,z,yaw,halfDepth}=heartSign;
    metal(g).box(x,y+.11,.677,.043,.058,.61);
    g.push(x,y,z,0,yaw);
    const heart=[];
    for(let j=0;j<48;j++){
      const a=j*pi/24;
      heart.push([.317*Math.sin(a)**3,.0158*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))]);
    }
    for(let j=0;j<heart.length;j++){
      const a=heart[j], b=heart[(j+1)%heart.length];
      g.set('#acd64c',.54,0,.185);
      g.tri([0,0,halfDepth],[...b,halfDepth],[...a,halfDepth]);
      g.tri([0,0,-halfDepth],[...a,-halfDepth],[...b,-halfDepth]);
      g.set('#77973c',.56).quad([...a,-halfDepth],[...a,halfDepth],[...b,halfDepth],[...b,-halfDepth]);
    }
    g.pop();
    // The sashes above follow a wider rhythm. Recess glass and set
    // the segmental brick arch proud of a dark inner arch and reveal.
    for(const x of [1.054,2.54,4.025])for(const [y,h] of [[28.108,.835],[30.644,1.043]]) {
      const upper=y>29;
      for(const k of [-1,1])stone().box(x+k*.516,y,.493,.058,h*2+.042,.075);
      g.set('#d2b775',.92).box(x,y+h+.052,.433,1.085,.14,.146);
      for(let j=-7;j<=7;j++){
        const v=y+h+.158-.00184*j*j;
        g.set(j%3?'#86493e':'#703f39',.92).box(x+j*.083,v,.486,.079,.165,.132,0,0,-j*.033);
      }
      for(const k of [-1,1]){
        const pane=upper ? (k>0?'#677078':'#424753') : (k>0?'#242524':'#15151a');
        glass(g,pane).box(x,y+k*h/2,.391,.985,h-.018,.056);
      }
      stone().box(x,y-h-.034,.507,1.198,.063,.14);
      for(const offset of [-h,h])stone().box(x,y+offset,.49,1.041,.056,.083);
      g.set('#4c3931').box(x,y-.022,.496,1.01,.04,.061);
      if(upper){
        for(const d of [-.663,.274])g.set('#85837d').box(x,y+d,.446,.967,.025,.032);
        if(x<2)for(let j=-1;j<=1;j++)g.box(x+.28*j,y+.142,.446,.014,.222,.032);
      }else{
        g.set('#635044').box(x,y-.35,.479,1.034,.028,.035);
        for(const k of [-1,1])g.box(x+k*.173,y,.455,.025,1.634,.026);
        if(x>2)continue;
        // A wiry potted shrub is visible through the lower sash.
        for(let j=-3;j<=3;j++){
          const stem=t=>[x+j*.104*t+.054*Math.sin(8*t+j)*t,y-.623+t*(1.137+.21*Math.cos(j)),.469];
          for(let k=0;k<9;k++) {
            const p=stem(k/9), q=stem((k+1)/9);
            g.set('#7c7051',.83).bar(p,q,.011,4,.69,true);
            if(k>=3)g.set((j+k)%2?'#606442':'#838061',.84).sph(q[0]+.025*Math.cos(j+k),q[1],.475,.021,5,3,1.91,0,0,j+k);
          }
        }
        g.set('#986b57').cyl(x,y-.698,.455,.081,.14,9,1.3);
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
        l * (.59 + r() * .295),
        Math.max(-.14, slope * .67 + r() * .76 - .16),
        rad * .647,
        n - 1
      );
  }
  // Major forks observed from Jackson. Offset the upper branches in
  // depth before adding fine shoots, so the canopy has volume from Central.
  const arms = x < 0 ? [
    [[-.237,25.51,.05],[-.46,26.5,.101],[-.558,27.42,.054],[-.984,28.81,.025]],
    [[.094,25.47,.128],[.07,25.785,.093],[.43,26.67,-.032],[.723,28.97,.05]],
    [[.331,25.07,.077],[.413,25.325,.057],[.555,25.576,.103],[.835,25.874,.067],
      [1.112,26.36,.071],[1.404,27.442,.03],[1.778,28.28,-.15]],
    [[-1.185,25.923,.046],[-1.831,27.039,.05],[-2.473,28.005,.067],[-3.44,28.806,.042]],
    [[.323,25.162,.059],[.481,25.534,.041],[1.023,25.81,-.062],
      [1.879,26.853,-.201],[2.52,27.759,-.262],[3.64,28.452,-.517]]
  ] : [
    [[-.442,25.319,.022],[-.619,26.682,.052],[-.707,27.232,.045],[-.609,28.761,-.266],[-.435,30.213,-.19]],
    [[-.056,25.769,.031],[-.136,27.029,.082],[.207,29.14,.334]],
    [[1.212,26.179,.052],[2.093,27.287,.077],[2.708,28.06,.142]],
    [[-.194,25.54,-.481],[-.556,26.296,-.62],[-1.181,26.72,-.622],[-1.989,26.946,-.488]],
    [[.733,25.714,.185],[1.53,26.267,.17],[2.786,27.394,-.02]]
  ];
  for(const [i,arm] of arms.entries()){
    let prev=[x-.08,24.72,z+.09];
    for(const [j,[dx,y,dz]] of arm.entries()){
      // Keep the lower fork clear of the two runs of festoon lights.
      // The extended bough is measured in both views. Secondary growth
      // starts above the fork and bends into the canopy.
      const next=[x+dx,y,z+dz];
      const rad=(i===1?.107:i===0?.119:i===4?.064:.092)*.835**Math.max(0,(y-25.44)*1.3);
      g.set('#252223',.96,0,0,3).bar(prev,next,rad,8,.8,true);
      g.sph(...next,rad*.806,6,4);
      if(y<26.246) {
        prev=next;
        continue;
      }
      if(y>26.72) {
        const a=Math.atan2(dz,dx);
        for (const k of [-1,1]) limb(next,a+k*(.46+r()*.86),.51+r()*.446,.47+r()*1.04,rad*.518,6);
      }
      // Feed the fine sprays from both sides of each main bough.
      const side = (i+j)%2===0?1:-1;
      const start = next.map((v,k)=>v*.69+prev[k]*.31);
      limb(start,Math.atan2(dz,dx)+side*1.154,.415+r()*.31,.153+r()*1.21,rad*.314,5);
      // A second, irregular spray follows the corners between major
      // forks. Keep short lateral twigs near the trunk below the canopy.
      const v = Math.atan2(dz,dx);
      for(let k=0;k<3;k++){
        const off=.182+k*.273+r()*.108;
        const joint=prev.map((a,b)=>a+off*(next[b]-a));
        const turn=v+(k%2?-1:1)*(.77+r()*1.36);
        limb(joint,turn,.177+r()*.264,r()*.97-.047,rad*(.072+r()*.066),3);
      }
      prev=next;
    }
  }
}

function patioDetails(g) {
  const rand = rng(4401);
  // Grass clumps along the wall grow in the narrow soil seam.
  for(let j=0;j<532;j++){
    const v=3.72+rand()*5.41, u=-6.256-.05*v+rand()*.29;
    const a=rand()*pi*2, dx=.22*Math.cos(a), dz=.22*Math.sin(a);
    const h=yard+.093+.267*rand();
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
        const t=rand()*pi*2, l=.17+rand()*.268, h=.163+rand()*.162;
        const leaf=(k,side)=>[u+l*Math.sin(t)*k+side*.008*Math.cos(t),
          yard+.036+h*k*(3.45-3.23*k),v+l*Math.cos(t)*k-side*.008*Math.sin(t)];
        g.set(['#84913b','#b0a364','#6f8044','#424d26','#909257'][j%5],.94);
        for(let k=0;k<3;k++) g.quad(leaf(k/4,-1),leaf(k/4,1),leaf((k+1)/4,1),leaf((k+1)/4,-1));
        g.tri(leaf(.75,-1),leaf(.75,1),leaf(1,0));
      }
    }
  }
  // The inner chair feet along the wall project near x = -4.08.
  // The stacks overlap in depth as seen from inside the Jackson rail.
  for (const [x,z,n] of chairRows) {
    for(let i=0;i<n;i++){
      const d=z-i*.132, h=yard+i*.033;
      // The stacked chairs face into the dining area. Their back rails
      // have rounded ends and a shallow crown, and the arms overlap.
      g.push(x,h,d,0,x>0?-1.32:1.29);
      g.set('#473125',.56,.117);
      g.box(0,.461,0,.484,.019,.482);
      for(let j=0;j<4;j++){
        const y=.641+j*.099, v=-.213-.022*j;
        g.set(i===n-1?'#a7876d':'#765641',.38,.17,i===n-1?-.043:-.009);
        g.box(0,y,v,j===3?.418:.453,.081,.031,-.223);
        g.set('#b78a60',.39,.17,-.015).box(0,y+.039,v-.009,j===3?.418:.453,.006,.034,-.223);
        for(const side of [-1,1]) g.sph(side*(j===3?.208:.222),y,v,.019,7,4,2.272);
      }
      for(const k of [-1,1]){
        g.set('#705440',.54,.13,-.007);
        g.bar([k*.249,yard-h,.201],[k*.239,.667,.152],.024,6);
        g.bar([k*.254,yard-h,-.196],[k*.23,.958,-.285],.022,6);
        g.set('#98765b',.44,.15,-.011).bar([k*.239,.668,.17],[k*.239,.666,-.244],.026,7);
        g.set('#523725',.54,.13);
        g.bar([k*.234,.629,-.244],[k*.204,.958,-.286],.024,7);
        g.bar([k*.247,.446,.194],[k*.247,.447,-.213],.024,7);
        g.set('#957456',.44,.15,-.014).sph(k*.239,.667,.17,.029,7,4);
      }
      if(i===n-1)g.set('#e2af30').box(.124,.46,.243,.164,.028,.008);
      g.pop();
    }
  }
  // The lamp sits on the curb stringer. The rising walk under the
  // shaft puts its foot above the roadway beside the terrace.
  g.push(9.389, 23.47, .665);
  metal(g).lathe(
    [[.158,-.054],[.158,.053],[.126,.076],[.119,.118],[.07,.153],[.056,.26],[.046,3.781]],14);
  const bend = t => [.086*(1-Math.cos(t)),3.78+.191*Math.sin(t),-.225*(1-Math.cos(t))];
  for(let j=0;j<18;j++)g.bar(bend(j*pi/18),bend((j+1)*pi/18),.032,6,1,true);
  g.cyl(.172,3.66,-.45,.061,.255,9).cyl(.172,3.45,-.45,.173,.153,14,.42);
  g.set('#4b463d',.3,.3,-.045).sph(.172,3.28,-.45,.117,10,7,1.36);
  for(const y of [3.17,3.36,3.41])metal(g).tor(.172,y,-.45,.15,.012,5,16);
  for(const q of [-.134,.134])g.bar([.172+q,3.42,-.45],[.172+q*.54,3.12,-.45],.011,5);
  const cable=t=>[.061*Math.sin(61*t),.13+3.57*t,.061*Math.cos(61*t)];
  for(let j=0;j<151;j++)g.set('#ecebe7').bar(cable(j/151),cable((j+1)/151),.009,4,1,true);
  g.set('#eeeeeb').box(.085,2.028,-.044,.041,.384,.206);
  g.set('#af3028').tor(.112,2.086,-.044,.077,.012,4,18,0,pi/2);
  g.bar([.112,2.137,-.096],[.112,2.04,.006],.012,4);
  g.pop();
  // Flexible white lane posts and their bolted feet at the buffer.
  for (const [x,y,z,a] of [[14.855,23.147,4.069,-.31],[16.38,23.213,1.694,1.55]]) {
    g.push(x,y,z,0,a);
    // Independent shoe directions and gently rolled ends, bolted
    // through a shallow mounting plate following the street slope.
    for(const k of [-1,1]){
      const P=(d,w,h)=>[w,h,d*k];
      const plate=(u,v,h,t)=>g.set('#e6e3d9',.9)
        .quad(P(u,-.079,h),P(u,.079,h),P(v,.079,t),P(v,-.079,t));
      plate(0,.184,.061,.05);
      plate(.184,.329,.05,.008);
      metal(g).cyl(0,.056,.205*k,.015,.013,6);
    }
    g.set('#e1decc',.92).cyl(0,.452,0,.029,.791,9);
    for(const h of [.559,.746])g.set('#5a5550').cyl(0,h,0,.03,.059,9);
    g.pop();
  }
  // Tall fabric blade on the upper landing beside the shop.
  metal(g).bar([8.173,landing,-4.344],bladePoint(0,0),.019,6);
  for (let j = 0; j < 18; j++) {
    metal(g).bar(bladePoint(j/18,0),bladePoint((j+1)/18,0),.017,6,1,true);
    if(j===17)for(let k=0;k<4;k++)
      g.bar(bladePoint(1,k/4),bladePoint(1,(k+1)/4),.02,6,1,true);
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

  metal(g).box(-.219, 24.172, 11.065, .543, .128, .025);
  g.set('#dadcd9').box(-.219, 24.172, 11.081, .536, .116, .014);
  // Service door kick plate, lock cylinder and pull.
  g.set('#998675',.47,.42).box(-5.346,24.027,-1.873,1.018,.097,.021);
  metal(g).cyl(-5.714,25.035,-1.854,.028,.027,8,1,pi/2);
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
      faded ? 'transparent' : '#f6f9f4',
      p => {
        const h = Math.round((1024 * height) / width);
        p.fillStyle = faded ? '#e6d5b8' : '#191e20';
        p.font = 'bold ' + Math.floor(h * .76) + 'px ' + (faded ? 'serif' : 'sans-serif');
        if(!faded){
          p.strokeStyle='#41494b';
          p.lineWidth=5;
          p.strokeRect(14,13,996,h-26);
          p.fillStyle='#87928e';
          for(const x of [23,1001])p.fillRect(x-5,h*.5-7,11,14);
          p.fillStyle='#202a2e';
        }
        if(faded) p.fillText(label,512,h*.537,988);
        else{
          p.font='bold 151px sans-serif';
          for(const [word,x,w] of [['DON’T',163,228],['JUMP',415,215],['THE',631,163],['FENCE',856,237]])
            p.fillText(word,x,h*.539,w);
        }
        if (faded) {
          const rand = rng(542);
          p.globalCompositeOperation = 'destination-out';
          for (let i = 0; i < 2600; i++) p.fillRect(rand() * 1024, rand() * h, rand() * 12, rand() * 7);
        }
      },
      faded ? .025 : 'totalEmissiveRadiance+=diffuseColor.rgb*.3;'
    );
    if (faded) mat.alphaTest = .5;
    const m = new T.Mesh(new T.PlaneGeometry(width, height), mat);
    m.position.set(x, y, z);
    m.rotation.y = angle;
    m.name = 'jackson_' + label;
    m.receiveShadow = true;
    mesh.add(m);
  }
  sign('DON’T JUMP THE FENCE', .53, .111, -.219, 24.172, 11.094, 0);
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
  // Center each walking strip on the same skewed tread as the mesh.
  for (let i=1;i<=2;i++) {
    const middle=x=>(nose(i,x)+nose(i-1,x))*.5;
    walk([stairLeft,middle(stairLeft),levels[i]],[breakX,middle(breakX),levels[i]],
      nose(i,stairLeft)-nose(i-1,stairLeft));
  }
  walk([-7.23, 9.38, yard], [stairLeft, 9.38, yard], 2.76);
  // Close the triangular ends of the top landing and apron where
  // their edges diverge from the straight strips behind them.
  walk([stairLeft,nose(0,stairLeft)-.07,yard],[breakX,upper-.07,yard],.15);
  walk([breakX,threshold(breakX)-.074,23.26],[1.23,end-.074,23.26],.16);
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
  for (const [x,z,n] of chairRows) walls.push(fence([x,z+.23],[x,z-(n-1)*.132-.28],1.6));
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
    // The court mesh uses a rigid transform. Return the view vector to
    // its local axes for reflections off slabs, tables and the glazing.
    ...glassEye,
    fpars: streetGlass + `
  float courtGlint(vec3 source, float power) {
    vec3 ray=reflect(-normalize(vGlassEye),vec3(0.,1.,0.));
    return pow(max(0.,dot(ray,normalize(source-vOb))),power);
  }
 `,
    color: `
  float y=vOb.y;
  if(y<23.61 && vOb.z>10.3 && vOb.x> -5.53 && (vOb.x< -1.99 || vOb.z>10.94)){
    // Keep the noise coordinates local so the fine sand does not repeat
    // in vertical bands. The middle course shows the most lime bloom.
    vec3 q=vOb-vec3(-3.81,23.33,11.);
    vec2 uv=abs(vOn.y)>.6?q.xz:vec2(abs(vOn.x)>.6?q.z:q.x,q.y);
    float grain=vn(uv*95.), wear=fbm(uv*7.)+.29*(grain-.5);
    if(vM.w>14.5 && vM.w<15.5){
      float middle=step(23.25,y)*(1.-step(23.39,y));
      float salt=smoothstep(.31,.83,wear+.22*vn(uv*26.)+.12*middle);
      vec3 mortar=mix(vec3(.094,.089,.075),vec3(.83,.86,.82),salt);
      float band=y<23.25 ? 23.214 : y<23.4 ? 23.364 : 23.524;
      float stain=smoothstep(.003,.039,band-y+.018*(grain-.5));
      // Mortar has a darker wet seam at the back of each tread.
      float foot=y<23.25 ? 23.103+.009*vOb.x : y<23.4 ? 23.25 : 23.4;
      mortar*=(.45+.55*stain)*(.61+.39*smoothstep(.0,.035,y-foot+.009*(grain-.5)));
      if(vOb.x<= -5.289) mortar=mix(mortar,vec3(.72,.51,.3),.7);
      diffuseColor.rgb=mix(diffuseColor.rgb,mortar,.84)*(.72+.56*grain)*(.84+.39*middle);
    }else if(vM.y<.1){
      diffuseColor.rgb*=.83+.35*grain+.49*(wear-.5);
      diffuseColor.rgb+=vec3(.078,.072,.059)*smoothstep(.75,.99,grain);
    }
  }else if(y<23.6 && vOb.z>7.45){
    vec2 uv=vOb.xz+vec2(0.,y*1.33);
    float wear = vn(uv*34.)*.61+vn(uv*161.)*.39;
    float crust = smoothstep(.52,.85,fbm(uv*3.7)+.29*(wear-.5));
    diffuseColor.rgb*=.41+.696*wear;
    if(abs(vOn.y)>.6 && vOb.z>10.12)
      diffuseColor.rgb+=vec3(.152,.152,.144)*smoothstep(.69,.967,vn(uv*185.));
    if(abs(vOn.y)<.5 && vM.w>14.5 && vM.w<15.5)
      diffuseColor.rgb = mix(diffuseColor.rgb*.405,vec3(.568,.548,.525),smoothstep(.01,.5,crust)*.62+.16);
  }
  // Filter the aggregate once, including at grazing angles. Two layers
  // of subpixel flecks made distant pavement sparkle in the day view.
  float aggregate=1.-smoothstep(.005,.035,length(fwidth(vOb.xz)));
  // A strip winding can face down on the open, two-sided terrace.
  if(y>23.53 && y<23.58 && abs(vOn.y)>.6 && vM.w>35.5){
    float chips=vn(vOb.xz*79.);
    float grit=vn(vOb.xz*27.);
    diffuseColor.rgb*=(.72+.43*grit+aggregate*.56*(chips-.5))*(1.-.48*uNight);
    diffuseColor.rgb+=vec3(.118,.104,.084)*aggregate*smoothstep(.70,.96,chips);
    // Damp seams at the retaining wall, beds and table feet.
    float contact=1.-smoothstep(.1,.48,vOb.x+6.842);
    float beds=min(length(vOb.xz-vec2(-2.895,9.727)),length(vOb.xz-vec2(2.873,6.24)));
    diffuseColor.rgb*=1.-.54*max(contact,1.-smoothstep(.56,1.013,beds));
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
    float chips=smoothstep(.65,.82,wear);
    diffuseColor.rgb+=vec3(.136,.132,.129)*(pointing*.83+chips);
    diffuseColor.rgb*=.55+.75*vn(vOb.zy*61.);
    diffuseColor.rgb*=.56+.44*smoothstep(23.51,23.75,y);
  }
  float radius=length(vOb.xz);
  // Low risers and the service bay are screened from the sky.
  if(y<24.02 && radius<4.54 && abs(vOn.y)<.5)
    diffuseColor.rgb*=1.-.391*uNight;
  if(y<26.55 && vOb.x< -3.32 && vOb.z<.8) {
    float fleck=vn(vec2(vOb.x+vOb.z,y)*vec2(104.,14.));
    diffuseColor.rgb*=mix(1.,.582+.51*fleck,uNight);
  }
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
    if(vOb.x< -5.9 && y>31.1)
      diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.58,.67),smoothstep(31.1,33.,y));
    float salt=smoothstep(.57,.78,stain)*(1.-smoothstep(24.,29.,y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.46,.39),salt*.29);
    // Pale pointing breaks up at the edges of the older courtyard brick.
    // The rough joint is visible in daylight and catches the side lamp.
    if (vOb.x < -5.9 || vOb.z < -5.35) {
      float roughness=vn(uv*54.)*.11+.054*vn(uv*179.);
      float eroded=smoothstep(.427,.544,max(gap.y,gap.x*.89)+roughness);
      float pale=smoothstep(.38,.73,stain+.16*vn(uv*38.));
      float chalk=visibility*min(1.,eroded*(.52+.64*abrasion));
      if(vOb.x < -5.9) {
        diffuseColor.rgb*=mix(.94,1.31,pale);
        diffuseColor.rgb+=vec3(.079,.073,.071)*pale*abrasion;
      }
      diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.425,.382,.323),
        chalk*(vOb.x < -5.9 ? .509 : .312)*(1.-.61*uNight));
      // Warm reflected light stays local to the hanging sockets.
      float fall=vOb.x< -5.9 ? .677 : .63-.29*smoothstep(30.,33.8,y);
      diffuseColor.rgb*=mix(1.,fall,uNight);
      if(vOb.z< -5.4) diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.94,1.18),uNight);
    }
  }
  if(vOb.z< -5.4 && vOb.x>3. && y>28.6 && vM.w>22.5 && vM.w<23.5)
    diffuseColor.rgb*=mix(vec3(1.),vec3(.548,.829,.997),uNight);
  if(vM.w>16.5 && vM.w<17.5){
    float abrasion=vn(vOb.xy*93.);
    // Deep red, closely pointed brick with a weathered corner.
    float u=dot(vOb.xz-vec2(8.9,-5.93),vec2(.41845,-.90823));
    float axis=abs(dot(vOn.xz,vec2(.41845,-.90823)))>.75
      ? dot(vOb.xz,vec2(.90823,.41845)) : u;
    vec2 brick=vec2(axis*4.64,y*12.55);
    float visibility=1.-smoothstep(.18,.61,fwidth(brick.y));
    brick.x+=.5*mod(floor(brick.y),2.);
    vec2 joint=abs(fract(brick)-.5);
    float key=smoothstep(.409,.488,max(joint.x*.936,joint.y));
    vec3 body=vec3(.177,.078,.069)*(.57+.61*vn(floor(brick))+.18*abrasion);
    float edge=(1.-smoothstep(-.89,-.51,u-.12*vn(brick*.4)))*smoothstep(26.66,27.3,y);
    diffuseColor.rgb=mix(body,vec3(.041,.022,.021)+vec3(.365,.34,.309)*edge,key*visibility);
    diffuseColor.rgb*=.34+.66*smoothstep(23.57,24.32,y);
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
    diffuseColor.rgb*=.92+.065*cos(radius*77.)+.09*vn(vOb.xz*12.)-.31*smoothstep(4.53,5.18,radius);
  if(y<24.05 && abs(vOn.y)>.6){
    float wet=fbm(vOb.xz*.78);
    diffuseColor.rgb*=mix(.71,1.14,wet)*(1.-.54*uNight);
    gRo=mix(.45,.96,wet);
  }
 `,
    emis: `
  if(vM.z<0.)totalEmissiveRadiance-=diffuseColor.rgb*vM.z*(1.+uNight*uNight*8.);
  vec3 offset=vOb-vec3(-.312,25.575,3.3);
  float neon=exp(-1.9*length(offset*vec3(.81,.64,1.)));
  float violet=exp(-1.39*length(offset*vec3(.76,.81,.64)));
  vec3 door=vOb-vec3(-5.292,26.463,-1.558);
  vec3 port=vOb-vec3(8.,24.42,-5.56);
  float lamp=exp(-length(door*vec3(1.25,1.,1.))*1.49);
  float rimLight=exp(-length(port*vec3(.78,1.,1.21))*.72);
  float pavers=exp(-length((vOb-vec3(-.73,23.62,5.27))*vec3(.847,2.,.58)));
  float brick=exp(-length((vOb-vec3(-6.53,26.71,2.88))*vec3(1.,.57,.39)));
  float soffit=smoothstep(26.23,26.43,y)*(1.-smoothstep(26.47,26.5,y));
  float pool=exp(-.81*length(vOb-vec3(-5.3,25.12,3.75)));
  float wallLight=exp(-.48*length((vOb-vec3(4.16,31.49,-5.56))*vec3(.68,1.,1.6)));
  float lampL=dot(vOb-vec3(-5.369,28.232,5.62),vOb-vec3(-5.369,28.232,5.62));
  float lampR=dot(vOb-vec3(2.118,28.159,5.62),vOb-vec3(2.118,28.159,5.62));
  float sockets=1./(.08+lampL)+1./(.055+lampR);
  float hanging=1./(.19+dot(vOb-vec3(2.51,26.85,5.36),vOb-vec3(2.51,26.85,5.36)));
  float underRim=exp(-2.91*abs(radius-4.947)-2.86*abs(y-26.394));
  vec3 warm=vec3(1.,.735,.364);
  if(y>26.55 && y<29.18 && radius<5.19) {
    float folded=1.-smoothstep(.25,.66,abs(vOn.y));
    totalEmissiveRadiance+=uNight*uNight*vec3(.013,.011,.01)*(.95-.56*folded);
  }
  if(y>26.36 && y<26.54 && radius>3.19 && radius<5.19) {
    float side=exp(-2.64*length(vOb-vec3(4.509,26.395,2.216)));
    totalEmissiveRadiance+=uNight*uNight*warm*side*(.213+diffuseColor.rgb*1.84);
  }
  totalEmissiveRadiance+=uNight*uNight*warm*diffuseColor.rgb*
    (.189*(sockets+hanging)+underRim*.29);
  if(vM.w>2.5 && vM.w<3.5)
    totalEmissiveRadiance+=warm*uNight*uNight*(sockets*4.05+hanging*.95)*diffuseColor.rgb;
  if(vOb.x< -5.8 || vOb.z< -5.4){
    float upper=exp(-length((vOb-vec3(-6.805,28.381,5.63))*vec3(1.,1.,.76)));
    float side=exp(-.85*length((vOb-vec3(-6.51,26.735,3.46))*vec3(1.,.74,.621)));
    totalEmissiveRadiance+=uNight*uNight*diffuseColor.rgb*warm*(upper*3.71+side*2.09);
  }
  if(vOb.x>4. && vOb.z<-.58 && y<26.3){
    float utility=exp(-.52*length((vOb-vec3(7.79,24.398,-4.584))*vec3(.79,.92,.59)));
    totalEmissiveRadiance+=uNight*uNight*(vec3(.021,.026,.018)+vec3(.89,1.,.72)*diffuseColor.rgb)*utility*3.11;
  }
  if(vOb.x< -3.48 && y>24.03 && y<26.74){
    float threshold=exp(-.97*length((vOb-vec3(-4.676,25.69,-.801))*vec3(.81,.91,.63)));
    totalEmissiveRadiance+=uNight*uNight*warm*(diffuseColor.rgb*1.61+vec3(.034,.051,.073))*threshold;
  }
  totalEmissiveRadiance+=uNight*uNight*(
    diffuseColor.rgb*vec3(1.,.77,.455)*(wallLight*3.41+pool*.85+lamp*8.43+brick*.991)
    +vec3(.152,.021,.819)*soffit*exp(-.94*abs(vOb.x+.23))*smoothstep(3.,4.,vOb.z)*
      (.105+.36*max(.04,vM.y)+1.31*pow(abs(cos(atan(vOb.x,vOb.z)*72.)),11.))
    +vec3(.017,.011,.005)*brick + vec3(.03,.005,.051)*pavers
    +vec3(.024,.039,.022)*rimLight+vec3(.48,.61,.39)*rimLight*diffuseColor.rgb*2.4
    +vec3(.049,.018,.107)*exp(-1.24*length(vOb-vec3(-.26,24.,4.27))));
  totalEmissiveRadiance+=uNight*uNight*(vec3(.104,.022,1.)*(neon*.583+violet*.052)+vec3(1.,.71,.31)*lamp*.12);
  if(vM.w>2.5 && vM.w<3.5)
    totalEmissiveRadiance+=diffuseColor.rgb*uNight*.31;
  if (y<25.1 && y>23.53 && vOb.z>2.) {
    float light=exp(-.85*length(vOb.xz-vec2(-3.68,5.65)));
    totalEmissiveRadiance+=diffuseColor.rgb*uNight*(vec3(.58,.46,.23)*light+vec3(.09,.02,.31)*pavers);
    // Low reflected light picks out the horizontal edges of the three
    // treads while the vertical faces stay in shadow.
    if(radius>3.34 && radius<4.95 && abs(vOn.y)>.88 && y>23.59 && y<24.01){
      float spill = .33+.51*smoothstep(-2.,3.,vOb.x);
      totalEmissiveRadiance+=uNight*uNight*spill*(vec3(.032,.028,.019)+diffuseColor.rgb*.39);
    }
    if(abs(vOn.y)>.8 && y<24.02){
      // A low, broken reflection of the tubes grazes the step noses.
      // Under the tables the ground receives only the weaker bounce.
      float grain=h21(mod(floor(vOb.xz*151.),251.));
      float glint=courtGlint(vec3(-.29,25.56,3.32),26.);
      float lampGlint=courtGlint(vec3(-5.29,26.46,-1.56),88.);
      float shade=smoothstep(-3.59,-2.49,vOb.x)*(1.-smoothstep(.85,1.91,vOb.x));
      float fleck=smoothstep(.936,.999,grain);
      float sparkle=(.017+.073*pavers)*fleck;
      totalEmissiveRadiance*=mix(1.,.4+.53*shade,uNight);
      totalEmissiveRadiance+=uNight*uNight*(
        vec3(.024,.005,.031)*glint*(.38+.84*grain)*(.31+.69*shade)
        +warm*.008*lampGlint+vec3(.93,.72,.98)*sparkle*(.22+.78*shade));
      // Indirect amber light fills the open court. The front table
      // shields the darker strip along the west edge of the paving.
      float bounce=smoothstep(-3.39,-2.48,vOb.x);
      totalEmissiveRadiance+=uNight*uNight*vec3(.017,.0051,.0075)*(.12+.88*bounce);
    }
    if(y>24.295 && y<24.32 && abs(vOn.y)>.94){
      float sheen=courtGlint(vec3(-5.292,26.463,-1.558),121.);
      float glint=courtGlint(vec3(-3.442,26.636,5.62),23.);
      totalEmissiveRadiance+=uNight*uNight*warm*(1.454*sheen+.135*glint);
    }
  }
  if(abs(vOn.y)<.5 && y>26.14 && y<26.427 && radius<3.4)
    totalEmissiveRadiance+=vec3(.095,.08,.074)*uNight*(.19+vn(vOb.xy*vec2(7.,4.)));
  if(vM.x<.09 && abs(vOn.y)<.1){
    // The upper shop windows see the brick block across Central.
    float setback=radius<3.41 ? 9. : 16.;
    totalEmissiveRadiance+=streetReflection(setback, 29. + smoothstep(7.,9.,radius)*6.);
    vec2 pane=vec2(atan(vOb.x,vOb.z)*19.,vOb.y*1.12);
    float reflection=vn(pane*vec2(1.6,.82))*.53+vn(pane*vec2(7.,5.))*.47;
    totalEmissiveRadiance+=vec3(.6,.68,.69)*smoothstep(.49,.81,reflection)*(.079-.057*uNight);
    if(radius<3.41 && y>24.1 && y<26.39){
      float grid=vn(floor(pane*vec2(3.8,14.)));
      float reflectionBand=smoothstep(.45,.78,reflection+.19*grid);
      float mirror=smoothstep(.33,.47,abs(fract(pane.x*1.7)-.5));
      totalEmissiveRadiance+=uNight*vec3(.042,.068,.111)*reflectionBand*(.39+mirror*.71);
      float upright=smoothstep(.469,.499,abs(fract(1.7*pane.x+.12)-.5));
      float crossbar=smoothstep(.447,.498,abs(fract(5.4*y)-.5));
      float bars=max(upright,crossbar)*reflectionBand;
      totalEmissiveRadiance+=uNight*vec3(.037,.053,.074)*bars;
      totalEmissiveRadiance+=uNight*vec3(.077,.097,.127)*smoothstep(2.27,3.,vOb.x);
    }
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
  // X and height of visible bulbs come from rays through the two wire
  // planes. Depth and the hidden section behind the left fork are estimates.
  const festoon = (run, slack) => {
    for (let i=0;i<run.length;i++) {
      const [x,y,z,active=true]=run[i];
      g.set('#45392b',.54,.19,-.048).cyl(x,y+.055,z,.018,.066,6);
      g.set(active?'#ffdd91':'#584c35',.39,0,active?-5.46:-.041)
        .sph(x,y,z,z<4?.021:.035,8,5,1.38);
      if (i===0) continue;
      const at = (t,drop) => {
        const a=run[i-1].slice(0,3).map((v,k)=>v+(run[i][k]-v)*t);
        a[1]+=.089-drop*Math.sin(t*pi);
        return a;
      };
      g.set('#70604a',.54,.23,-.073).bar(at(0,0),at(1,0),.005,4,1,true);
      g.set('#997f5c',.57,.19,-.152);
      for (let j=0;j<6;j++)
        g.bar(at(j/6,slack),at((j+1)/6,slack),.004,4,1,true);
    }
  };
  festoon([[-6.451,29.71],[-5.369,28.232],[-4.915,27.736,false],[-4.386,27.246],
    [-3.965,26.912],[-3.442,26.636],[-3.08,26.409],[-2.749,26.248],
    [-2.456,26.145],[-1.994,26.095],[-1.716,25.998],[-1.416,25.974],
    [-1.037,26.001],[-.583,26.147],[-.072,26.391],[.548,26.798],
    [1.278,27.37],[2.118,28.159]].map(([x,y,active])=>[x,y,5.62,active]),.124);
  // The shallower strand behind the lamps is an unlit support wire.
  const span=x=>[x,26.411+.034*(x+2.155)**2,3.65];
  for(let j=0;j<18;j++) {
    const x=-6.51+7.21*j/18;
    g.set('#544634',.6,.17,-.112).bar(span(x),span(x+7.21/18),.005,4,1,true);
  }
  festoon([[-6.632,26.919],[-5.172,26.484],[-4.551,26.341],
    [-3.95,26.26],[-3.436,26.187]].map(([x,y])=>[x,y,4.17]),.048);
  // The return drops from the east tree to an eyelet under the
  // canopy. Use real depth along the catenary to clear the roof edge.
  const drop=[[2.501,27.852,5.705],[2.53,27.217,5.431],[2.509,26.947,5.36],
    [2.433,26.606,5.36],[2.889,26.485,4.648],[3.156,26.341,3.878],[3.377,26.142,3.592]];
  festoon(drop.map(([x,y,z])=>[x,y-.089,z]),.036);
  metal(g).bar(drop.at(-1),[3.391,26.451,3.606],.006,4,1,true);
  // Anchor the lamp runs to brick, return framing and the tree fork.
  for (const [wire,hook] of [
    [[-6.451,29.799,5.62],[-6.92,30.44,5.62]],
    [[2.118,28.248,5.62],[2.264,28.761,5.974]],
    [drop[0],[2.264,28.761,5.974]],
    [span(-6.51),[-6.82,27.19,3.65]],
    [span(.7),[.73,26.424,3.89]],
    [[-6.632,27.008,4.17],[-6.829,27.17,4.17]],
    [[-3.436,26.276,4.17],[-3.39,26.462,3.87]]
  ]) metal(g).bar(wire,hook,.008,4,1,true);
  // Receiver above the curved entrance and the hanging chain at the tables.
  g.set('#96897d',.64,0,-.052).box(-1.224,26.302,3.129,.346,.232,.116);
  g.set('#5e5752',.69).cyl(-1.283,26.302,3.193,.089,.015,14,1,pi/2);
  for(let i=0;i<10;i++)
    g.set('#a29d93',.54,.23).box(-1.283,26.235+.015*i,3.204,.166,.004,.006);
  for(const u of [-1.369,-1.082]) for(const y of [26.219,26.381])
    metal(g).cyl(u,y,3.195,.009,.012,6,1,pi/2);
  metal(g).box(-1.217,26.431,3.118,.099,.055,.067);
  g.set('#934f49',.42,.23,-.086).box(.022,26.399,3.263,.183,.102,.155);
  g.set('#bdb5a2',.47,.16,-.056).box(.108,26.399,3.288,.051,.081,.106);
  // Low storage trolley with tubular sides and a pair of casters.
  g.push(.194,.028,.239);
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
  // Small metal pulls, coiled lead and slack return beside the rack.
  for(let k=0;k<4;k++) {
    const y=24.661+k*.163;
    for(const u of [-4.512,-4.109]) g.set('#b7b8a2',.3,.46,-.151).cyl(u,y,-.725,.012,.013,6,1,pi/2);
  }
  for(let j=0;j<2;j++) {
    const cord=t=>[-4.044+.127*Math.cos(t),24.691+.43*j+.306*Math.sin(t),-.655+.037*Math.sin(t)];
    for(let i=0;i<20;i++) g.set('#a79e84',.65,.15,-.093).bar(cord(i*pi/10),cord((i+1)*pi/10),.008,4,1,true);
  }
  g.pop();
  g.set('#803527',.73).cyl(-4.784,24.33,-.476,.084,.72,8);
  metal(g).cyl(-4.784,24.729,-.476,.025,.078,6);
  g.set('#a38e76',.47,.31,-.064).bar([-4.785,24.77,-.476],[-4.901,24.795,-.512],.011,6);
  // The planter along the guard and the stacked chairs sit on the yard.
  for (const [x, z0, count] of pedestalRows) {
    for (let j = 0; j < count; j++) {
      const z = z0 + j * .804;
      g.set('#373436',.63,.4,-.046).box(x,23.569,z,.523,.038,.461)
        .box(x,23.925,z,.084,.691,.086).box(x,24.231,z,.276,.051,.289);
      for (const k of [-1,1]) g.box(x+k*.222,23.594,z,.067,.022,.44);
      // The gaps and lower lip separate three tops in the night view.
      g.set(j%2?'#433e3d':'#55504d', .26, .36, -.032).box(x, 24.301, z, .73, .028, .775);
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
  g.set('#776870',.63,.22,-.082).box(-1.825, yard+.005, 7.499,.386,.009,.386,0,.403);
  const spiral = t => [7.09 + .067 * Math.cos(t * 56.55), 23.46 + t * 4.04, 1.39 + .067 * Math.sin(t * 56.55)];
  for (let i = 0; i < 144; i++) g.set('#d8d4c9', .72, .22, -.041).bar(spiral(i / 144), spiral((i + 1) / 144), .009, 4, 1, true);
  for (const h of [2.85, 3.04]) {
    g.set('#893738', .48).box(7.139, 23.14 + h, 1.473, .246, .153, .031, 0, -.535);
    g.set('#f0ede4').box(7.125, 23.14 + h, 1.495, .19, .029, .024, 0, -.535);
  }
}

// Three window paintings share a transparent sheet, cut at the mullions.
// Leave the center clear for the neon. The small figures and falling
// snow approximate the December window display, which belongs to its artist.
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
  },'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.058,.035,.237)*uNight+vec3(.009,.006,.075)*uNight;',.24);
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

// IMG_8375. Keep the shop artwork together on the original sign atlas.
// Coordinates below are in the fabric hood's 512 by 288 panel.
function awning(p) {
  p.save();
  p.translate(0,502);
  p.fillStyle='#494a49';p.fillRect(0,0,512,292);
  p.lineJoin='round';p.lineCap='round';
  const line=(w,c,...points)=>{
    p.beginPath();p.moveTo(...points[0]);
    for(const a of points.slice(1)){
      if(a.length===2)p.lineTo(...a);
      else p.bezierCurveTo(...a);
    }
    p.lineWidth=w;p.strokeStyle=c;p.stroke();
  };
  const white='#fffffd';
  // Skew the stems together. The tail of the M sweeps under the e.
  p.save();p.transform(1,0,-.144,1,25,0);
  const pen=(...points)=>line(10,white,...points);
  pen([30,131],[33,60],[62,98],[86,60],[88,122,109,147,138,146]);
  pen([113,106],[158,110,144,72,121,81],[94,91,102,142,143,123]);
  pen([166,47],[166,122],[166,132,173,131,177,131]);
  pen([193,61],[193,114],[193,132,199,131,209,131]);
  pen([192,82],[209,82]);pen([230,81],[230,131]);pen([230,56],[230,58]);
  pen([252,131],[252,82]);pen([252,96],[262,72,295,76,295,96],[295,131]);
  pen([357,89],[343,69,315,82,315,107],[315,137,357,137,357,107],[357,86],[367,78]);
  pen([357,103],[357,123],[357,158,329,156,314,146]);
  pen([170,237],[170,165],[214,158,231,170,226,192],[224,206,208,210,172,209]);
  p.beginPath();p.ellipse(263,211,23,25,.45,0,2*pi);p.stroke();
  pen([308,168],[308,223],[308,237,319,238,328,236]);pen([309,189],[328,189]);
  p.restore();
  // White fondue pot with a gold and an orange curl of steam.
  line(12,white,[416,173],[451,150]);
  for(const [x,y,a,b,col] of [[399,184,48,19,white],[399,176,36,10,'#99533e'],[400,175,20,5,'#e49c4c']]){
    p.fillStyle=col;p.beginPath();p.ellipse(x,y,a,b,-.1,0,2*pi);p.fill();
  }
  line(6,'#ffdc7d',[391,172],[366,147,434,145,394,100],[371,73,400,59,403,51]);
  line(5,'#f38d49',[405,171],[441,142,373,127,409,93],[418,84,419,74,412,66]);
  p.restore();
}

function parkingPanel(p) {
  const green='#076449';
  p.strokeStyle=p.fillStyle=green;p.lineJoin='round';
  p.lineWidth=8;p.strokeRect(10,10,492,478);
  // The large P doubles as the first letter of PARKING.
  p.lineWidth=49;p.beginPath();p.moveTo(79,417);p.lineTo(79,119);
  p.lineTo(188,119);p.bezierCurveTo(276,119,279,257,188,257);
  p.lineTo(79,257);p.stroke();
  p.lineWidth=34;p.beginPath();p.moveTo(435,301);p.lineTo(435,153);
  p.lineTo(345,153);p.stroke();
  p.beginPath();p.moveTo(289,153);p.lineTo(364,91);p.lineTo(364,215);p.fill();
  p.font='bold 86px sans-serif';p.fillText('ARKING',287,384,327);
  for(const y of [37,460]){
    p.fillStyle='#a1997b';p.beginPath();p.arc(256,y,8,0,2*pi);p.fill();
  }
}

// The fabric and bent pole share a profile. The top bends over the
// free edge, leaving a short rounded tip above the first letter.
function bladePoint(t,k) {
  const width=.336+.187*Math.sin(2.75*t);
  return [
    8.173-.171*t+.042*Math.sin(7*t)+k*.092,
    24.756+3.18*t-.138*(1-k)**3*t**12,
    -4.344+.147*t*t+k*width
  ];
}

// IMG_8375, bottom right. Coordinates span the glass inside the stiles.
// Keep the cone and the penguin's bill clear of the vertical divider.
function gelatoWindow(p) {
  const ink='#0d121c', ice='#effaff', edge='#a6efed';
  const path=(color,width,...points)=>{
    p.beginPath();
    p.moveTo(...points[0]);
    for(const q of points.slice(1)){
      if(q.length===6)p.bezierCurveTo(...q);
      else p.lineTo(...q);
    }
    if(width){p.strokeStyle=color;p.lineWidth=width;p.stroke();}
    else{p.fillStyle=color;p.fill();}
  };
  const spot=(x,y,r,color)=>{
    p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,2*pi);p.fill();
  };
  p.lineCap='round';
  for(const [x,y,r] of [[31,98,14],[225,43,27],[310,22,9],[353,91,22],[166,239,22],
    [221,330,17],[283,221,11],[338,286,32],[214,415,21]]){
    for(let j=0;j<4;j++){
      const u=r*Math.cos(j*pi/4), v=r*Math.sin(j*pi/4);
      path(edge,6,[x-u,y-v],[x+u,y+v]);
    }
    spot(x,y,6,ice);
  }
  p.fillStyle='#ffbdd7';p.font='82px sans-serif';
  for(const [i,c] of Array.from('GELATO').entries()){
    p.save();
    p.translate([27,86,158,215,305,363][i],[192,169,156,157,147,167][i]);
    p.rotate([-.39,-.15,-.08,.01,.13,.21][i]);
    p.fillText(c,0,0,54);p.restore();
  }
  const cone=(x,y,a,color)=>{
    p.save();p.translate(x,y);p.rotate(a);
    path('#db8e53',0,[-15,0],[16,0],[3,55],[-4,55]);
    for(let i=0;i<4;i++)path('#fcd48d',3,[-11+i*2,8+10*i],[10-i*2,15+10*i]);
    spot(0,-8,16,color);spot(-6,-13,4,ice);p.restore();
  };
  // The left sleeve reaches across the dark glass toward the other cone.
  path('#096336',0,[0,447],[104,472],[151,553],[185,532],[204,576],[144,623],[166,768],[0,768]);
  path('#8ed5a9',5,[17,479],[28,578],[150,553],[184,528],[205,576],[142,621],[158,768]);
  path('#861d2e',0,[0,370],[127,391],[190,462],[151,490],[4,475]);
  cone(177,519,-.44,'#aad845');
  p.translate(0,79);p.scale(1,.895);
  // A single curved silhouette from the crown down to the tail.
  path(ink,0,[274,452],[292,370,397,376,378,496],
    [361,612,435,721,371,767],[262,767],[196,739,233,601,273,531]);
  path(ice,0,[282,491],[306,420,347,476,329,548],
    [316,641,395,727,311,748],[211,778,211,668,247,581]);
  path('#ff994b',0,[286,438],[237,453],[283,461]);
  spot(309,427,8,ice);
  cone(239,517,.03,'#f978b0');
  path(ink,0,[343,573],[317,594,267,586,220,568],[236,601,275,637,345,625]);
}

// Four painted holiday panes and the tall feather flag photographed
// across Central. Only the legible words are set on the glass.
function shopDecor(mesh) {
  const artwork = paintSign(
    2048,
    768,
    '#20212a',
    p => {
      p.clearRect(0, 0, 2048, 768);
      const red='#d12847',white='#fff4e7',green='#3d783c',skin='#e6bda2';
      const oval=(x,y,w,h,c,a=0)=>{
        p.fillStyle=c;
        p.beginPath();
        p.ellipse(x,y,w,h,a,0,2*pi);
        p.fill();
      };
      const shape=(col,points)=>{
        p.fillStyle=col;
        p.beginPath();
        for(const [x,y] of points)p.lineTo(x,y);
        p.closePath();
        p.fill();
      };
      const cane=(x,y,a,size)=>{
        p.save();
        p.translate(x,y);
        p.rotate(a);
        p.scale(size,size);
        p.lineCap='round';
        p.lineWidth=26;
        p.beginPath();
        p.moveTo(35,164);
        p.lineTo(35,43);
        p.arc(0,43,35,0,-pi,true);
        p.strokeStyle=white;
        p.stroke();
        p.lineCap='butt';
        p.strokeStyle=red;
        p.setLineDash([14,14]);
        p.stroke();
        p.restore();
      };
      // Striped hooks flank the lettering. Six pastries spin around
      // the juggler behind the two intersecting window bars.
      for(const k of [-1,1]){
        p.save();
        p.translate(256,0);
        p.scale(k,1);
        cane(-189,13,-.61,.82);
        cane(-152,27,.67,.69);
        cane(-138,575,.52,1.18);
        for(const [x,y,a] of [[-184,294,.47],[-63,280,-.85],[-193,429,-.72]]){
          oval(x,y,44,12,white,a);
          oval(x,y,34,13,'#b78c71',a);
          oval(x-6,y-3,22,3,skin,a);
        }
        shape(green,[[0,596],[-64,602],[-42,743],[-8,745]]);
        oval(-46,739,49,11,red);
        shape(red,[[0,435],[-109,469],[-172,454],[-198,432],[-174,493],[-98,511],
                   [-91,571],[-145,651],[-74,621],[-59,648],[-37,622],[-22,663],[0,625]]);
        oval(-193,439,15,13,skin);
        shape(green,[[0,443],[-102,454],[-53,461],[-75,490],[-22,469],[0,490]]);
        p.fillStyle='#243734';
        p.fillRect(-102,552,105,25);
        p.restore();
      }
      oval(256,394,85,62,skin);
      oval(251,368,105,36,'#83b747');
      for(const x of [224,284])oval(x,405,8,4,'#322329');
      oval(255,430,18,6,'#9b383d');
      p.fillStyle='#f1b969';
      p.fillRect(227,547,58,37);
      p.fillStyle='#35472f';
      p.fillRect(235,554,42,22);
      p.fillStyle='#ffeed0';
      p.fillRect(166,490,57,25);
      p.fillStyle='#c9f5b1';
      p.font='bold 84px sans-serif';
      p.fillText('CANNOLI',256,188,448);
      // The other three panes have different paintings. Clip the tree,
      // snowman and sweets to the same four-panel transparent atlas.
      p.translate(512,0);
      const rand=rng(8375);
      for(let j=0;j<3;j++){
        p.save();
        p.translate(j*512,0);
        p.beginPath();p.rect(0,0,512,768);p.clip();
        for(let t=0;t<37;t++)oval(rand()*512,rand()*768,4,4,white);
        if(j===0){
          for(let k=7;k>=0;k--){
            const d=64+k*21, y=47+k*76;
            shape(k%2?'#068548':'#12913f',[[256,y-31],[256-d,y+90],[193,y+79],[256-d,y+121],[256+d,y+121],[302,y+79],[256+d,y+90]]);
            for(let l=0;l<35;l++){
              const x=256+(rand()-.5)*d,side=x<256?-1:1;
              shape(l%3?'#04ac54':'#76cd50',[[x,y+37],[x+side*65,y+91],[x+side*18,y+61]]);
            }
          }
          p.fillStyle='#1e2929';p.fillRect(187,695,242,64);
          p.fillStyle=white;p.font='36px sans-serif';p.fillText('CLOSED',308,727,224);
        }else if(j===1){
          // Hat and scarf sit above the meeting rail. Only the shapes
          // of the two posted notices and their columns are legible.
          const coal='#1d1b24';
          for(let i=0;i<15;i++){
            const a=pi*i/14;
            oval(256+235*Math.cos(a),213-153*Math.sin(a),13,24,
              ['#cfe8d5','#ffc55a','#e88698','#c9dcfe'][i%4],a);
          }
          oval(261,702,302,184,white);
          oval(258,476,224,167,'#f4f2ff');
          shape(red,[[143,322],[351,322],[445,398],[468,482],[414,491],[365,392],[75,372]]);
          oval(246,345,154,32,red);
          oval(249,276,145,57,coal);
          shape(coal,[[112,227],[115,122],[154,104],[346,104],[375,127],[378,226]]);
          p.fillStyle=red;p.fillRect(115,211,262,17);
          oval(249,235,149,22,coal);
          oval(254,288,128,65,white);
          for(const x of [201,293])oval(x,279,7,4,coal);
          shape('#f59348',[[245,289],[433,279],[247,297]]);
          for(let i=-3;i<=3;i++)oval(250+i*23,321-i*i*1.2,6,2.5,'#745f69');
          p.fillStyle='#bba0b4';p.fillRect(122,389,268,171);
          oval(256,474,112,80,white);
          p.fillStyle='#f4e6d3';p.fillRect(173,576,169,104);
          p.strokeStyle='#846958';p.lineWidth=5;p.strokeRect(173,576,169,104);
          for(const y of [418,593]){
            p.fillStyle='#7f7170';
            for(let i=0;i<7;i++)for(const x of [192,266])p.fillRect(x,y+i*(y===418?17:11),54+6*Math.cos(i),4);
          }
        }else{
          // The broad right display has a different aspect from the
          // doors. Draw across the whole pane, behind the pink muntin.
          p.scale(512/400,1);
          gelatoWindow(p);
        }
        p.restore();
      }
    },
    'totalEmissiveRadiance+=diffuseColor.rgb*(.31-.18*uNight);',.13
  );
  artwork.alphaTest = .47;
  const angle = Math.atan2(16.17, 7.45);
  const frame=new T.Group();
  frame.position.set(8.9,0,-5.93);
  frame.rotation.y=angle;
  mesh.add(frame);
  for(const [j,x] of [1.027,1.9255,2.7365,3.776].entries()){
    const geo=new T.PlaneGeometry([.868,.687,.687,1.15][j],1.946);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(j+.002+.996*uv.getX(i))/4);
    const m=new T.Mesh(geo,artwork);
    m.name='central_holiday_window';
    m.position.set(x,24.986,.505);
    frame.add(m);
  }
  const panels=paintSign(1024,2048,'#f4f6f3',p=>{
    p.scale(2,2);
    parkingPanel(p);
    awning(p);
    // Match the blade colour so narrow letters retain fractional
    // coverage as the atlas filters down to a few pixels.
    p.fillStyle='#acd64c';p.fillRect(0,796,512,68);
    p.strokeStyle=p.fillStyle='#342415';p.font='italic bold 63px serif';
    p.lineJoin='round';p.lineWidth=2;
    p.save();p.translate(256,820);p.scale(2.35,.92);
    p.strokeText('tesoro',0,0,210);p.fillText('tesoro',0,0,210);p.restore();
    p.font='bold 17px sans-serif';p.lineWidth=2;
    p.save();p.translate(256,851);p.scale(2.56,1);
    p.strokeText('GELATO',0,0);p.fillText('GELATO',0,0);p.restore();
    p.fillStyle='#221f24';p.font='bold 67px sans-serif';p.fillText('P',255,921,247);
    p.fillStyle='#93283a';p.font='bold 25px sans-serif';p.save();p.translate(255,985);p.scale(3.25,1);p.fillText('ANYTIME',0,0,128);p.restore();
    p.fillRect(104,1006,304,4);
  },'totalEmissiveRadiance+=diffuseColor.rgb*(.185+.08*uNight);',.085);
  const boards=[];
  const plate=(x,y,z,w,h,lo,hi,tilt=0)=>{
    const geom=new T.PlaneGeometry(w,h),uv=geom.attributes.uv;
    for(let j=0;j<4;j++)uv.setY(j,1-(lo+(1-uv.getY(j))*(hi-lo))/1024);
    boards.push(geom.rotateX(tilt).translate(x,y,z));
  };
  plate(4.678,26.192,3.411,.624,.598,0,501);
  plate(4.63,25.604,3.403,.294,.496,870,1022);
  plate(5.614,26.058,.679,1.648,1.046,504,790,-.645);
  const {x,y,z,yaw,halfDepth}=heartSign;
  plate(0,0,halfDepth+.002,.442,.142,797,863);
  boards.at(-1).rotateY(yaw).translate(x,y,z);
  const board=new T.Mesh(mergeGeometries(boards),panels);
  board.name='central_shop_panels';
  frame.add(board);
  const ink = paintSign(
    192,
    1024,
    '#c8dce1',
    p => {
      // One printed sheet follows the pole. An opaque backing here would
      // mask the lettering from the night camera on the courtyard side.
      p.strokeStyle='#edf4ed';
      p.lineWidth=5;
      for(let i=0;i<48;i++) {
        p.beginPath();
        p.moveTo(92,714);
        p.lineTo(92+850*Math.cos(i*.131),714+850*Math.sin(i*.131));
        p.stroke();
      }
      p.font = 'bold 152px sans-serif';
      // The blade is printed on both faces. Central sees the reverse.
      p.translate(192,0);
      p.scale(-1,1);
      for (const [i, c] of Array.from('GELATO').entries()) {
        p.lineJoin='round';
        p.strokeStyle='#f9d370';
        p.lineWidth=13;
        p.strokeText(c,98,126+i*135);
        p.fillStyle = '#358887';
        p.fillText(c, 98, 126 + i * 135);
        p.fillStyle = '#ce4772';
        p.fillText(c, 92, 122 + i * 135);
      }
      p.fillStyle='#ffeddd';p.beginPath();p.ellipse(96,896,78,94,-.32,0,2*pi);p.fill();
      p.strokeStyle='#c87b64';p.lineWidth=6;p.stroke();
      for(const [x,y,c] of [[74,883,'#f4ccd0'],[115,879,'#ffdda3'],[99,922,'#c88129']]){
        p.fillStyle=c;p.beginPath();p.arc(x,y,39,0,2*pi);p.fill();
        p.fillStyle='#fff8dc';p.beginPath();p.arc(x-14,y-13,8,0,2*pi);p.fill();
      }
    },
    'totalEmissiveRadiance+=diffuseColor.rgb*(.38-.29*uNight);',.09
  );
  ink.alphaTest = .46;
  ink.side = T.DoubleSide;
  const geo = new T.PlaneGeometry(1, 1, 4, 18),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + .5,
      k = .5 - pos.getX(i);
    pos.setXYZ(i,...bladePoint(t,k));
  }
  geo.computeVertexNormals();
  const blade = new T.Mesh(geo, ink);
  blade.name = 'central_gelato';
  mesh.add(blade);
}
