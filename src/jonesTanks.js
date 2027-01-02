// North of Jones Street. Centers, steel shell radius, rim and peak from
// the 2016 returns, then start and end angles of the three outside stairs.
// See references/riverfront/riverfront-way.md for the two aerials and the elevation checks.
const tanks = new Map([
  [561, [1033.91, 331.34, 12.44, 19.89, 20.58]],
  [504, [1008.75, 344.70,  9.29, 19.99, 20.47]],
  [447, [ 988.46, 375.29, 13.93, 20.41, 21.37, 48, -13]],
  [390, [ 962.52, 391.78,  9.34, 20.33, 21.07, -90, 3]],
  [333, [1018.50, 367.12,  9.31, 20.56, 21.11, 145, 246]]
]);
const rad = Math.PI / 180, c = Math.cos(.4068), s = Math.sin(.4068);
const place = (u, v) => [966 + c*u + s*v, 409 - s*u + c*v];
const piers = [-2,5,18,31,44,57,69];
const runs = Array.from({length:8}, (_,i) => -.18 + i*.53);
const branches = [
  [3.55, 4.6, 5.8, 6.88, 7.92],
  [29.1, 30.3, 31.55, 32.8, 34.05]
];
// Surveyed centerlines of the overhead walks between the northern roofs.
const links = [
  [1013.85, 350.4, 1016.3, 340.1, 20.40, 20.40],
  [1016.3, 340.1, 1025.3, 336.0, 20.40, 20.40],
  [1013.85, 350.4, 1016.1, 357.0, 20.40, 20.98],
  [1016.1, 357.0, 1024.5, 363.8, 20.98, 20.98]
];

// Seeds repeat in the wider city. Require the kind and footprint as well.
function knownTank([[ring],,,[kind],seed]) {
  if (kind !== 9 || !tanks.has(seed) || ring.length < 6) return false;
  const [x,z,r] = tanks.get(seed);
  for (let i=0; i<ring.length; i+=2)
    if (Math.abs(Math.hypot(ring[i]/10-x, ring[i+1]/10-z)-r) > 2) return false;
  return true;
}

// surf.dat stores the highest of four 1 m samples. Test each old ring
// at those four positions with a decimeter of rounding tolerance.
function oldCover(x,z,ring) {
  for (const i of [-6,6]) for (const j of [-6,6])
    if (inRing(10*x+i,10*z+j,ring)) return true;
  return false;
}
function inRing(x,z,ring) {
  let inside = false;
  for (let i=0, j=ring.length-2; i<ring.length; j=i, i+=2) {
    const a = ring[i+1], b = ring[j+1];
    if ((a > z) !== (b > z) && x < (ring[j]-ring[i])*(z-a)/(b-a)+ring[i]) inside = !inside;
  }
  return inside;
}

export function jonesLevels(W) {
  const parts = W.city.parts.filter(knownTank);
  if (!parts.length) return;
  const frames = parts.some(p => p[4] === 447), walks = parts.some(p => p[4] === 504);
  for (const part of parts) {
    const [a,b,r,lip,peak] = tanks.get(part[4]), old = part[2]/10;
    part[2] = Math.round(peak * 10);
    for (let x = 949; x <= 1023; x += 2) for (let z = 317; z <= 403; z += 2) {
      const d = Math.hypot(x-a,z-b), k = (z+1023)/2*1024 + (x+1023)/2;
      if (d <= r+.03) W.surf[k] = peak + (lip-peak)*d/r;
      else if (d < r+2 && Math.abs(W.surf[k]-old) < .051 && oldCover(x,z,part[0][0]))
        W.surf[k] = W.groundAt(x,z);
    }
  }
  // Leave open air between the pipes, and the walking grid on the ground.
  for (let x = 961; x <= 1023; x += 2) for (let z = 335; z <= 435; z += 2) {
    const k = (z+1023)/2*1024 + (x+1023)/2;
    const u = c*(x-966) - s*(z-409), v = s*(x-966) + c*(z-409);
    let y = W.surf[k];
    if (frames) {
      if (u >= -2.5 && u <= 70 && runs.some(a => Math.abs(v-a) <= .205)) y = Math.max(y,9.9);
      if (v >= -.62 && v <= 4.06 && piers.some(a => Math.abs(u-a) <= .12)) y = Math.max(y,9.49);
      if (v >= -10 && v <= 1.8) for (const [j,group] of branches.entries()) {
        if (group.some(a => Math.abs(u-a) <= .22)) y = Math.max(y,v < -6.6 ? 8 : j ? 10.4 : 10.83);
      }
      if (u >= -3.8 && u <= 5.8 && v >= 6.6 && v <= 25.4) y = Math.max(y,13);
    }
    if (walks) for (const [a,b,d,e,h,top] of links) {
      const len = Math.hypot(d-a,e-b), along = ((x-a)*(d-a)+(z-b)*(e-b))/len;
      const side = Math.abs((z-b)*(d-a)-(x-a)*(e-b))/len;
      if (along >= -.04 && along <= len+.04 && side <= .675)
        y = Math.max(y,h+along/len*(top-h)+(Math.abs(side-.62)<.04 ? 1 : 0));
    }
    W.surf[k] = y;
  }
}

function stair(g, W, x, z, r, lip, from, to) {
  const radius = r + .47, start = from*rad, span = (to-from)*rad;
  const ground = W.groundAt(x + Math.cos(start)*radius, z + Math.sin(start)*radius);
  const n = Math.ceil((lip-ground)/.215), rise = (lip-ground)/n, step = span/n;
  const point = (i, h) => [(r+.94)*Math.cos(start+i*step), ground+i*rise+h, (r+.94)*Math.sin(start+i*step)];
  // The inner edge seats in the shell. The outer edge bears on a
  // continuous stringer. A tread reaches the next one even at its widest arc.
  for (let i = 1; i <= n; i++) {
    const t = start+i*step;
    g.set('#a1a39e',.63,.35).box(radius*Math.cos(t),ground+i*rise-.045,radius*Math.sin(t),
      1.08,.09,(r+1)*Math.abs(step)+.025,0,-t,0);
  }
  for (let i = 0; i < n; i += 4) {
    const j = Math.min(n,i+4);
    g.set('#797d76',.62,.4).bar(point(i,-.1),point(j,-.1),.085);
    g.set('#d0b75f',.52,.3).bar(point(i,-.1),point(i,1),.033)
      .bar(point(i,1),point(j,1),.033).bar(point(i,.5),point(j,.5),.024);
  }
  g.bar(point(n,-.1),point(n,1),.033);
  // Put the leading edge of the landing against the last tread.
  // Centering the plate there would overhang the last three risers.
  const end = start + span + Math.sign(span)*.64/r;
  g.set('#b7b8ae',.6,.3).box(r*Math.cos(end),lip-.03,r*Math.sin(end),2,.1,1.35,0,-end,0);
  // Short guard on the roof at the head of the stair.
  for (const t of [-1,1]) {
    const p = (d,h) => [r*Math.cos(end+t*d/r),lip+h,r*Math.sin(end+t*d/r)];
    g.set('#b59d57',.5,.4).bar(p(.66,1),p(2.1,1),.035);
    for (const d of [.66,2.1]) g.bar(p(d,-.03),p(d,1),.03);
  }
}

function rack(g,W) {
  const leg = (u,v,top) => {
    const y = W.groundAt(...place(u,v));
    g.set('#989486',.72,.25).box(u,(top+y)/2-.15,v,.18,top-y+.3,.18);
  };
  g.push(966,0,409,0,.4068);
  for (const u of piers) {
    for (const v of [-.35,3.8]) leg(u,v,9.42);
    g.box(u,9.37,1.72,.24,.25,4.68);
  }
  for (const [i,v] of runs.entries()) {
    g.set(i%3 ? '#e5e4d9' : '#ccc9ba',.56,.16).bar([-2.5,9.7,v],[70,9.7,v],.205,8);
  }
  for (const [j,group] of branches.entries()) {
    const h = j ? 10.18 : 10.61;
    for (const u of group) {
      // The last two meters fall to the lower row of fittings at the shells.
      g.set('#e7e6dc',.56,.19).bar([u,7.8,-10],[u,7.8,-6.6],.22,8)
        .bar([u,7.8,-6.6],[u,h,-6.6],.22,8)
        .bar([u,h,-6.6],[u,h,1.8],.22,8)
        .bar([u,h,1.8],[u,9.58,1.8],.22,8);
    }
  }
  // Small ribbed canopy over the west end of the yard.
  for (const v of [7.1,16,24.9]) for (const u of [-3.4,5.4]) leg(u,v,12.95);
  g.set('#dddcd3',.63,.15).box(1,12.84,16,9.6,.32,18.8);
  for (let i = 0; i < 13; i++) g.set('#babbb3',.64,.18).box(1,13.15,7+1.5*i,9.6,.34,.11);
  g.pop();
}

function galleries(g) {
  for (const [a,b,d,e,h,top] of links) {
    const len = Math.hypot(d-a,e-b), slope = top-h;
    g.push(a,0,b,0,-Math.atan2(e-b,d-a));
    g.set('#b8b8ad',.68,.2).box(len/2,h+slope/2-.08,0,Math.hypot(len,slope)+.08,.16,1.35,
      0,0,Math.atan2(slope,len));
    for (const side of [-.62,.62]) {
      g.set('#d1c7a7',.53,.32).bar([0,h+1,side],[len,top+1,side],.046);
      const posts = Math.ceil(len/2.2);
      for (let i = 0; i <= posts; i++) {
        const y = h + slope*i/posts;
        g.bar([len*i/posts,y,side],[len*i/posts,y+1,side],.035);
      }
    }
    g.pop();
  }
  for (const [x,z,h] of [[1013.85,350.4,20.4],[1016.3,340.1,20.4],[1025.3,336,20.4],[1024.5,363.8,20.98]]) {
    g.set('#aaa99f',.68,.25).box(x,h-.34,z,.38,.53,.58);
  }
}

// Each mapped tank occupies one part. Draw the shared steelwork once.
export function jonesTank(g,W,part) {
  if (!knownTank(part)) return false;
  const seed = part[4];
  const [x,z,r,lip,peak,start,end] = tanks.get(seed);
  const n = 48;
  let base = Infinity;
  for (let i = 0; i < n; i++) {
    const t = i*2*Math.PI/n;
    base = Math.min(base,W.groundAt(x+Math.cos(t)*r,z+Math.sin(t)*r));
  }
  base -= .4;
  g.push(x,0,z);
  const shell = (y,height,radius) => g.cyl(0,y,0,radius,height,n,1,0,0,0,true);
  g.set('#d6d6d1',.62,.12,0,5);
  shell((lip+base)/2,lip-base,r);
  g.set('#b7b9b2',.65,.14);
  for (let y = lip-2.45; y > base+.6; y -= 2.45) shell(y,.045,r+.023);
  shell(lip-.05,.14,r+.05);
  g.set('#ededeb',.62,.1,0,5).lathe([[r+.06,lip],[.11,peak]],n);
  g.set('#adb0aa',.55,.3).cyl(0,peak+.09,0,.16,.22,10);
  if (start !== undefined) stair(g,W,x,z,r,lip,start,end);
  g.pop();
  if (seed === 447) rack(g,W);
  if (seed === 504) galleries(g);
  return true;
}
