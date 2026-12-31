// The two red pavilions at the eastern end of the riverfront car park.
// u follows the landing upstream, v points out into the river.
// See references/landing.md for the survey and dates of the moored boat.
const angle = .412, c = Math.cos(angle), s = Math.sin(angle);
const at = (u,h,v) => [630 + u*c + v*s, h, 326 - u*s + v*c];
const deck = .86, quay = 2.94, wall = -16.06, edge = -14.41, head = -4;
const hips = [[-12.05,1.2,7.28,.346],[12.75,1.1,7.37,.33]];
const columns = [-15.75,-8.65,-3,3,9.35,16.45].flatMap(u => [[u,-2.6],[u,4.83]]);
const ramps = [[-7,1.59],[7,1.49]];
const lower = [[-28,quay],[-9,1.59],[-5,1.59],[5,1.49],[9,1.49]];
const entry = [[-29.8,quay,-21.48, -28,quay,edge],
  [-28,quay,-21.48, 9,quay,wall]];
for (let i=1;i<lower.length;i++) {
  const [a,h] = lower[i-1], [b,k] = lower[i];
  entry.push([a,h,wall, b,k,edge]);
}
const rails = [[-28,quay,wall,9,quay,wall],
  [-29.8,quay,edge,-28,quay,edge],[-28,quay,edge,-9,1.59,edge],
  [-9,1.59,edge,-7.9,1.59,edge],[-6.1,1.59,edge,-5,1.59,edge],
  [-5,1.59,edge,5,1.49,edge],[5,1.49,edge,6.1,1.49,edge],
  [7.9,1.49,edge,9,1.49,edge],[9,1.49,wall,9,1.49,edge]];
for (const [u,h] of ramps) for (const x of [u-.9,u+.9])
  rails.push([x,h,edge,x,deck,head]);

export function riverboatWalk() {
  const floors = entry.map(([a,h,b,x,k,z]) =>
    [...at(a,h,(b+z)/2), ...at(x,k,(b+z)/2), z-b]);
  for (const [u,h] of ramps) floors.push([...at(u,h,edge), ...at(u,deck,head),1.8]);
  floors.push([...at(-17,deck,1), ...at(17.6,deck,1),10]);
  const [x0,,z0] = at(-28,0,wall), [x1,,z1] = at(9,0,wall);
  const walls = [[x0,z0,x1,z1,1.49,quay-1.49]];
  for (const [a,h,b,x,k,z] of rails) {
    const n = Math.max(1,Math.ceil(Math.abs(k-h)/.22));
    const end = t => at(a+(x-a)*t,h+(k-h)*t,b+(z-b)*t);
    for (let i=0;i<n;i++) {
      const [u,y,v] = end(i/n), [p,w,q] = end((i+1)/n);
      walls.push([u,v,p,q,Math.min(y,w),1+Math.abs(y-w)]);
    }
  }
  for (const [u,v] of columns) {
    const [x,,z] = at(u-.095,deck,v), [a,,b] = at(u+.095,deck,v);
    walls.push([x,z,a,b,deck,2.58]);
  }
  return [floors,walls];
}

const plan = [[-17,6],[-17,head],[17.6,head],[17.6,6]].flatMap(([u,v]) => {
  const [x,,z] = at(u,0,v);
  return [Math.round(10*x), Math.round(10*z)];
});
export function riverboatPart([[r],,,[kind],seed]) {
  return seed===805 && kind===8 && r[0]===plan[0] && r[1]===plan[1];
}

// The mask ran the river bed under the approach. The lower walkway
// needs room beneath the retaining wall, the bank outside it rises to
// the foot of each ramp. Each row runs east on the 4 m ground grid.
const bank = [
  [624,308,2.57,1.78,1.31],
  [616,312,2.57,1.76,1.18,.81,.2,.09],
  [612,316,1.76,.97,.72,.14,-.23,-.58],
  [608,320,1.50,1.08,.3,-.48],
  [604,324,1.26,.14,-.34],
  [604,328,-.53]
];

export function riverboatLevels(W) {
  const p = W.city.parts.find(([[r],,,[kind],seed]) =>
    seed===805 && kind===4 && r[0]===6198 && r[1]===3467);
  if (!p) return;
  // Keep one GIS record for the landing. The upper platform is common
  // to both end roofs. The rectangular berth beyond the deck is water.
  p[0] = [plan.slice()];
  p[1] = 9; p[2] = 37; p[3] = [8,'#eeeae1']; p[6] = 37;
  const cells = new Set();
  for (const [start,z,...levels] of bank) levels.forEach((h,i) => {
    const x = start+i*4;
    W.ground[(z+1024)/4*513+(x+1024)/4] = h;
    for (const a of [x-2,x+2]) for (const b of [z-2,z+2]) cells.add(W.cell(a,b));
  });
  for (const cell of cells) {
    const x = (cell%512)*4-1022, z = Math.floor(cell/512)*4-1022;
    W.navH[cell] = W.groundAt(x,z);
    for (const a of [x-1,x+1]) for (const b of [z-1,z+1]) {
      const i = (b+1023)/2*1024+(a+1023)/2;
      W.surf[i] = Math.max(W.surf[i],W.groundAt(a,b));
    }
  }
  for (let x=593;x<=655;x+=2) for (let z=299;z<=353;z+=2) {
    const k = (z+1023)/2*1024+(x+1023)/2;
    const u = (x-630)*c-(z-326)*s, v = (x-630)*s+(z-326)*c;
    if (Math.abs(u)<19 && v>-6 && v<16 && Math.abs(W.surf[k]-3.67)<.01)
      W.surf[k] = W.groundAt(x,z);
    if (u>=-17 && u<=17.6 && v>=head && v<=6) {
      let y = v>=-2.85 && v<=5.1 && u>=-16.35 && u<=17.05 ? 3.7 : deck;
      for (const [a,b,peak,pitch] of hips) {
        const d = Math.max(Math.abs(u-a),Math.abs(v-b));
        if (d<=4.15) y = peak-d*pitch;
      }
      if (Math.abs(u-7.5)<=.85 && (Math.abs(v+1.1)<=.975 || Math.abs(v-2.4)<=.975)) y=4.2;
      if (Math.abs(u+1.15)<=3.65 && Math.abs(v+.22)<=.365) y=3.77;
      W.surf[k] = y;
    }
    for (const [a,h,b,d,j,e] of entry) if (u>=a && u<=d && v>=b && v<=e)
      W.surf[k] = h+(j-h)*(u-a)/(d-a);
    for (const [a,h] of ramps) if (Math.abs(u-a)<=.9 && v>=edge && v<head)
      W.surf[k] = h+(deck-h)*(v-edge)/(head-edge);
  }
}

export function riverboatLanding(g) {
  const box = (u,y,v,w,h,d) => g.box(...at(u,y,v),w,h,d,0,angle,0);
  // The lower walk descends along the river before the two short ramps.
  for (const [a,h,b,x,k,z] of entry) {
    const A=at(a,h,b), B=at(a,h,z), C=at(x,k,z), D=at(x,k,b);
    g.set('#bcb4a6',.9).quad(A,B,C,D);
    g.set('#968f82',.9).quad(B,at(a,z===wall?1.44:-.3,z),at(x,z===wall?1.44:-.3,z),C);
    if (x===9) g.quad(C,at(x,-.3,z),at(x,-.3,b),D);
    if (a===-29.8) g.quad(A,at(a,-.3,b),at(a,-.3,z),B);
    if (b===-21.48) g.quad(D,at(x,2,b),at(a,2,b),A);
  }
  for (const [u,h] of ramps) {
    const span = y => [at(u-.9,h+y,edge),at(u-.9,deck+y,head),at(u+.9,deck+y,head),at(u+.9,h+y,edge)];
    const [A,B,C,D] = span(0), [E,F,G,H] = span(-.15);
    g.set(u<0?'#9d9084':'#b6bcbd',.78).quad(A,B,C,D);
    g.set('#6e7275',.66,.22).quad(H,G,F,E).quad(A,E,F,B).quad(C,G,H,D);
  }
  g.set('#aeb1ac',.6,.32);
  const posts = new Set();
  for (const [a,h,b,x,k,z] of rails) {
    const pt = (t,d) => at(a+(x-a)*t,h+(k-h)*t+d,b+(z-b)*t);
    for (const d of [.5,1]) g.bar(pt(0,d),pt(1,d),.032,5,1,true);
    const n = Math.ceil(Math.hypot(x-a,z-b)/2);
    for (let i=0;i<=n;i++) {
      const p=pt(i/n,0), key=p.map(t=>t.toFixed(3)).join();
      if (!posts.has(key)) g.bar(p,pt(i/n,1),.044,5,1,true);
      posts.add(key);
    }
  }
  g.set('#cdc3aa',.84);
  box(.3,deck/2,1,34.6,deck,10);
  g.set('#d0d6d7',.77);
  box(.35,3.57,1.125,33.4,.26,7.95);
  // Two small housings and a red longitudinal band on the pale roof.
  g.set('#e4e1d6',.8);
  for (const v of [-1.1,2.4]) box(7.5,3.95,v,1.7,.5,1.95);
  g.set('#b46060',.75);
  box(-1.15,3.735,-.22,7.3,.07,.73);
  g.set('#ebe7da',.8);
  for (const [u,v] of columns)
    box(u,2.15,v,.19,2.58,.19);
  for (const [u,v,peak,pitch] of hips) {
    const eave = peak-4.15*pitch;
    g.set('#eee8dc',.82);
    for (const a of [-3.52,3.52]) for (const b of [-3.52,3.52])
      box(u+a,(eave+3.7)/2,v+b,.21,eave-3.7,.21);
    const corners = [[-1,-1],[-1,1],[1,1],[1,-1]];
    const rim = (i,d) => at(u+corners[i][0]*4.15,eave+d,v+corners[i][1]*4.15);
    for (let i=0;i<4;i++) {
      const j=(i+1)%4;
      g.set('#c0474d',.65).tri(rim(i,0),rim(j,0),at(u,peak,v));
      g.set('#e2d5c5',.8).tri(rim(j,-.14),rim(i,-.14),at(u,peak-.14,v))
        .quad(rim(i,0),rim(i,-.14),rim(j,-.14),rim(j,0));
    }
    g.set('#943338',.72).cyl(...at(u,peak+.22,v),.37,.86,8,.71);
  }
}
