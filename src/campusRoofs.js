// Measured in the two building frames in references/university/cumberland-and-west.md.
import { bays, columns, rows, levels, height, library, business, ridges } from './campusPlan.js';
import { Mesh } from 'three';
import { Geo } from './common.js';

const trim = '#e1d8c4', brick = '#9d6555', glass = '#34454b', metal = '#bcbfba';

export function bank(G, x, z, base, top, width, depth, fans) {
  G.set('#575852').box(x, base + .12, z, width - .22, .26, depth - .22);
  G.roofUnit(() => {
    G.set(metal, .54, .24).box(x, (base + .24 + top) / 2, z, width, top - base - .24, depth);
    for (const s of [-1, 1])
      G.set('#777d7c').box(x, (base + top) / 2 + .12, z + s * depth / 2,
        width - .34, top - base - .56, .06);
    for (let i = 0; i < fans; i++) {
      const u = x + width * ((i + .5) / fans - .5), r = Math.min(width / fans, depth) * .38;
      G.set('#dadbd2').cyl(u, top + .06, z, r, .14, 12);
      G.set('#42484a').cyl(u, top + .13, z, r * .87, .05, 12);
      G.set('#939491').cyl(u, top + .16, z, r * .22, .04, 8);
    }
  });
}

function elevation(G, length, bottom, top) {
  // Local elevation faces -z. The dark reveals are behind the brick piers.
  const w = length / 2, a = w - .65;
  function panel(l, r, b, t, z, color) {
    G.set(color, .78, 0, 0, color === brick ? 16 : 0).quad([l,b,z],[l,t,z],[r,t,z],[r,b,z]);
  }
  const count = Math.max(1, Math.round((top - bottom) / 4.6));
  for (let k = 0; k < count; k++) {
    const h = (top - bottom) / count, y = bottom + k * h;
    const low = y + h * .27, high = low + Math.min(2.12, h * .48);
    panel(-w,w,y,low,0,brick);
    panel(-w,-a,low,high,0,brick);
    panel(a,w,low,high,0,brick);
    panel(-w,w,high,y+h,0,brick);
    panel(-a,a,low,high,.22,glass);
    G.set(trim).quad([-a,low,0],[-a,low,.22],[a,low,.22],[a,low,0]);
    G.set('#774639').quad([-a,high,0],[a,high,0],[a,high,.22],[-a,high,.22])
      .quad([-a,low,0],[-a,high,0],[-a,high,.22],[-a,low,.22])
      .quad([a,low,.22],[a,high,.22],[a,high,0],[a,low,0]);
    // Mullions terminate against the glass, lintel and sill.
    for (const f of [-.5,0,.5]) {
      const l = f*a-.0475, r = f*a+.0475;
      panel(l,r,low,high,.09,'#907f6f');
      G.quad([l,low,.22],[l,high,.22],[l,high,.09],[l,low,.09])
        .quad([r,low,.09],[r,high,.09],[r,high,.22],[r,low,.22]);
    }
  }
}

export function hodges(G, plant) {
  function bay(x, u, z, v, top, neighbours) {
    const outer = [[x,z],[u,z],[u,v],[x,v]];
    const [n,e,s,w] = neighbours.map(y => y < top ? .36 : 0);
    const inner = [[x+w,z+n],[u-e,z+n],[u-e,v-s],[x+w,v-s]];
    G.set('#a7a8a6', .83, 0, 0, 5).quad(...inner.map(([a,b]) => [a,top,b]).reverse());
    neighbours.forEach((bottom,k) => {
      if (bottom >= top) return;
      const j = (k+1)%4, [a,b] = outer[k], [c,d] = outer[j];
      G.push((a+c)/2,0,(b+d)/2,0,-k*Math.PI/2);
      elevation(G, Math.hypot(c-a,d-b), bottom, top);
      G.pop();
      const at = ([x,z],y) => [x,y,z], cap = top+.54;
      const A = at(outer[k],cap), B = at(outer[j],cap), C = at(inner[j],cap), D = at(inner[k],cap);
      G.set(trim).quad(at(outer[k],top),A,B,at(outer[j],top)).quad(A,D,C,B)
        .quad(at(inner[j],top),C,D,at(inner[k],top));
    });
  }
  bays.forEach((row,j) => {
    for (let i = 0; i < row.length; i++) {
      const y = height(i,j);
      if (y === levels[0]) continue;
      bay(columns[i],columns[i+1],rows[j],rows[j+1],y,
        [height(i,j-1),height(i+1,j),height(i,j+1),height(i-1,j)]);
    }
  });
  // Only these edges cantilever past the irregular podium. Close the
  // undersides back to the wall without covering the whole base twice.
  for (const [l,r,a,b] of [[-46.1,-45.8,-.2,.1],[-37.7,-29.7,15.5,16.55],
    [-29.7,-21.3,31.8,32.95],[12.7,20.95,37.15,41.1],[-21.3,-20.9,43,50.9],
    [3.8,4.5,42.6,45.2]]) {
    G.set(trim).quad([l,44.5,a],[r,44.5,a],[r,44.5,b],[l,44.5,b]);
  }

  // The central plant stands on the penultimate deck, below the high roof.
  for (const x of [7.25,10.9,14.55]) bank(plant,x,-4.9,67.3,73.15,3.45,5.1,1);
  for (const z of [-8.55,-1.35]) {
    G.set('#646867').box(10.85,70,z,11.2,5.42,1.65);
    for (let i = 0; i < 8; i++)
      G.set(metal).box(6.1+i*1.36,72.78,z,.55,.17,1.74);
  }
  // Ribbed service walk and the short parallel runs flanking the plant.
  for (const z of [-15,4.1]) {
    G.set('#51585b').box(10.1,67.38,z,10.6,.2,5.5);
    for (let i = 0; i < 6; i++)
      G.set('#858688').box(10.1,67.52,z-2.3+i*.9,10.7,.14,.22);
  }
  for (let i = 0; i < 3; i++)
    G.set('#848580').box(-17.4,63.27,36.1+i*1.37,7.5,.8,.86);
  for (const z of [-8.4,-6,-3.6,-1.2])
    bank(plant,39.1,z,54.5,55.65,4.3,2.18,2);
  for (const z of [-21,-14,-7]) G.set(metal).box(-2.7,74.48,z,1.1,.67,1.3);
  // Pale strips along the long dimension of the upper membrane.
  for (const u of [-19,-16,-13,-10,-7,-4,-1,2])
    G.set('#babbb5').box(u,74.17,-5,.065,.03,39);
}

// A longitudinal gable, with optional hip returns. End faces close down
// to the supporting membrane. The atrium uses the same planes for its ribs.
function ridge(G, x, a, b, w, base, eave, peak, hip, color, glazed = false) {
  const left = [x-w,eave,a], right = [x+w,eave,a], L = [x-w,eave,b], R = [x+w,eave,b];
  const north = [x,peak,a+hip], south = [x,peak,b-hip];
  const foot = ([u,,v]) => [u,base,v];
  G.set(color, glazed ? .24 : .75, glazed ? .38 : 0, 0, glazed ? 0 : 5)
    .quad(left,L,south,north).quad(north,south,R,right)
    .tri(left,north,right).tri(R,south,L);
  G.set(glazed ? '#485861' : '#bd8f73')
    .quad(foot(left),left,right,foot(right)).quad(foot(R),R,L,foot(L))
    .quad(foot(L),L,left,foot(left)).quad(foot(right),right,R,foot(R));
  if (!glazed) return;
  G.set('#b7c2bf',.36,.35);
  for (let i = -3; i <= 3; i++) {
    const h = peak - Math.abs(i/4)*(peak-eave);
    G.box(x+i*w/4,h+.035,(a+b)/2,.095,.12,b-a);
  }
  for (let j = 0; j <= 18; j++) {
    const z = a + j*(b-a)/18;
    for (const s of [-1,1]) G.bar([x,peak+.05,z],[x+s*w,eave+.05,z],.085,4);
  }
}

export function haslam(G, plant) {
  const tile = '#ad7160', deck = 52.2;
  ridge(G,...ridges.west,tile);
  for (const z of [-17,-8,1,10,19,26]) {
    G.push(-32.4,0,z,0,Math.PI/2);
    ridge(G,0,0,3.3,1.45,43.6,44.72,46.12,0,tile);
    G.pop();
  }
  ridge(G,...ridges.atrium,'#567988',true);

  // Main east-west hall and two lower return gables.
  G.push(0,0,3.55,0,Math.PI/2);
  ridge(G,...ridges.hall,tile);
  G.pop();
  ridge(G,...ridges.north,tile);
  ridge(G,...ridges.south,tile);
  // Projecting roof edges, including the low rectangular end returns.
  for (const z of [-22.69,23.1]) {
    for (const [x,w] of [[-5.1,11.2],[17.1,20.5]])
      G.set(trim).box(x,52.53,z,w,.71,.32);
  }
  for (const x of [-10.9,28.1]) {
    for (const [z,d] of [[-12,21],[15.8,14.5]])
      G.set(trim).box(x,52.51,z,.25,.65,d);
  }
  // Low sloping perimeter behind the parapet.
  for (const s of [-1,1]) {
    const z = s < 0 ? -22.58 : 23;
    for (const [a,b] of [[-10.5,.68],[6.92,27.25]]) {
      const A = [a,52.6,z], B = [b,52.6,z], C = [b,54.5,z-s*2.65], D = [a,54.5,z-s*2.65];
      const face = (p,q,r,t) => G.quad(...(s > 0 ? [p,q,r,t] : [t,r,q,p]));
      const foot = ([x,,v]) => [x,deck,v];
      G.set(tile,.8,0,0,5);
      face(A,B,C,D);
      G.set('#c49779');
      face(foot(B),B,A,foot(A));
      face(foot(D),D,C,foot(C));
      face(foot(A),A,D,foot(D));
      face(foot(C),C,B,foot(B));
    }
    for (const x of [-9.2,25.7]) {
      G.push(x,0,s < 0 ? -20.2 : 8.5);
      ridge(G,0,0,s < 0 ? 18.8 : 12.1,1.8,deck,52.62,54.55,1.6,tile);
      G.pop();
    }
  }
  for (const x of [16.3,18.1,19.9])
    G.set('#969995').box(x,53.23,-15,1.36,2.12,7.8);
  for (const x of [11.7,17.9]) bank(plant,x,-5.3,deck,56.55,5.9,5.15,2);
  for (const x of [9.6,13]) bank(plant,x,-14.7,deck,55.83,3.2,5.3,1);
  G.set('#858382').box(15.9,53.21,13,16,2.04,3.8);
  G.set('#b6b3a9').box(15.9,54.28,13,16.16,.13,3.96);
  for (const x of [9,11,13,15,17,19,21,23])
    G.set('#797b7a').box(x,54.36,13,.09,.08,3.97);
  bank(plant,-4.5,12,deck,54.35,4.6,3.8,2);
}

export function campusRoofs(yard, material) {
  return siteRoofs(yard,material,[[hodges,...library],[haslam,...business]]);
}

export function siteRoofs(yard, material, sites) {
  const units = [];
  for (const [draw,x,z,angle] of sites) {
    const plant = new Geo();
    yard.push(x,0,z,0,angle);
    plant.push(x,0,z,0,angle);
    draw(yard,plant);
    yard.pop();
    plant.pop();
    const mesh = new Mesh(plant.done(),material);
    mesh.castShadow = mesh.receiveShadow = true;
    units.push(mesh);
  }
  return units;
}
