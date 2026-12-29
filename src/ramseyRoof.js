// The two brick warehouses at the bend of Ramsey Street are separated
// by an open passage. u increases east across it, v toward Western Avenue.
const angle = Math.atan(.32), c = Math.cos(angle), s = Math.sin(angle);
const world = ([u,v]) => [-837.7+c*u-s*v,-282.1+s*u+c*v];
const local = (x,z) => [(x+837.7)*c+(z+282.1)*s,(z+282.1)*c-(x+837.7)*s];
const north = -1.22, south = 36.7, ridge = 13.65, left = 1.8, right = 25.5;
const shed = 29.3, tall = 33.6, east = 58.48, end = 34.85;
const front = u => -1.55+.188*(u-tall), rear = u => 38.95+.105*(u-tall);
const westRoof = u => 30.12-.275*Math.abs(u-ridge);
const lowRoof = u => 14.44+.374*u;
const highRoof = u => 37.90-.062*u;
const blocks = [
  { old: [-7834,-2667], top: 267, rise: 34, corners: [[left,north],[right,north],[right,south],[left,south]],
    units: [[8,14.4,1.58,1.6,29.87],[19.46,14.4,1.58,1.6,29.78],[7.34,7.45,.78,1,29.24],
      [19.78,7.9,.78,1,29.22],[14.24,5.8,.8,1,31.02],[14.16,30,.8,1,31.04]] },
  { old: [-8062,-2733], top: 351, rise: 0,
    corners: [[tall,front(tall)],[east,front(east)],[east,rear(east)],[tall,rear(tall)],
      [tall,end],[shed,end],[shed,0],[tall,0]],
    units: [[36.03,13.95,4.05,4.04,38.1]] }
];
for (const b of blocks) b.ring = b.corners.flatMap(p => world(p).map(x => Math.round(10*x)));
const matches = (b,p) => p.length === b.ring.length && b.ring.every((x,i) => p[i] === x);

function height(u,v) {
  if (u >= left-.45 && u <= right+.45 && v >= north && v <= south) return westRoof(u);
  if (u >= tall && u <= east && v >= front(u) && v <= rear(u)) return highRoof(u);
  if (u >= shed && u < tall && v >= 0 && v <= end) return lowRoof(u);
}

export function ramseyLevels(W) {
  const parts = blocks.map(b => W.city.parts.find(([[p], , , ,seed]) => seed === 612 &&
    (p[0] === b.old[0] && p[1] === b.old[1] || matches(b,p))));
  if (!parts.every(Boolean)) return;
  for (const [i,b] of blocks.entries()) {
    const part = parts[i];
    part[0] = [b.ring.slice()];
    part[1] = 183;
    part[2] = b.top;
    part[6] = b.rise;
    if (!i) part[7] = [1,108,0,...part[5]];
    else {
      // Same east pitch in world coordinates for the pipeline.
      part[7] = null;
      part[8] = [[[part[0]],-16.89702232,-.059050297,-.018896095]];
    }
  }
  for (let z = -285; z <= -223; z += 2) for (let x = -849; x <= -779; x += 2) {
    const [u,v] = local(x,z), y = height(u,v), k = (z+1023)/2*1024+(x+1023)/2;
    if (y !== undefined) {
      W.surf[k] = y;
      for (const [a,b,w,d,h] of blocks[u < shed ? 0 : 1].units)
        if (Math.abs(u-a) <= w/2 && Math.abs(v-b) <= d/2) W.surf[k] = h;
    } else if (u > -1.5 && u < 59 && v > -3 && v < 42 &&
      (Math.abs(W.surf[k]-28.67) < .02 || Math.abs(W.surf[k]-34.67) < .02))
      W.surf[k] = W.groundAt(x,z);
  }
  // Restore a connected path of four-metre cells down the passage.
  for (let z = -282; z <= -222; z += 4) for (let x = -850; x <= -778; x += 4) {
    const [u,v] = local(x,z), k = W.cell(x,z);
    if (u > right+.35 && u < shed-.35 && v >= -1 && v < south) {
      W.cost0[k] = 13;
      W.navH[k] = W.groundAt(x,z);
    } else if (height(u,v) !== undefined) W.cost0[k] = 0;
  }
}

export function ramseyRoof([[p],floor, , ,seed],g,spans,facade) {
  if (seed !== 612) return false;
  const block = blocks.find(b => matches(b,p));
  if (!block) return false;
  const bottom = floor/10-1.5;
  g.push(-837.7,0,-282.1,0,-angle);
  const roof = () => g.set('#596674',.86);
  const brick = () => g.set('#aa684c',.9);
  const trim = () => g.set('#a4a29a',.84);
  const wall = (a,b,base,top,lo = bottom) => {
    facade(world(a),world(b),lo,base);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) >= 6) g.recordWall(spans,...a,...b,lo,base);
    brick().quad([a[0],base,a[1]],[a[0],top(a[0]),a[1]],[b[0],top(b[0]),b[1]],[b[0],base,b[1]]);
  };
  const [A,B,C,D,E,F,G,H] = block.corners;
  if (block === blocks[0]) {
    const eave = westRoof(left), base = eave-.15;
    for (const [a,b] of [[A,B],[B,C],[C,D],[D,A]]) wall(a,b,base,westRoof);
    const point = (u,v) => [u,westRoof(u),v];
    brick().tri(point(left,north),point(ridge,north),point(right,north))
      .tri(point(right,south),point(ridge,south),point(left,south));
    for (const [u,w] of [[left-.45,ridge],[ridge,right+.45]])
      roof().quad(point(u,north),point(u,south),point(w,south),point(w,north));
    for (const [u,d,v,t] of [[left,-.45,north,south],[right,.45,south,north]]) {
      const a = point(u,v), b = point(u,t), f = point(u+d,v), h = point(u+d,t);
      const low = ([x,y,z]) => [x,y-.08,z];
      trim().quad(low(f),low(a),low(b),low(h)).quad(low(h),h,f,low(f))
        .quad(low(f),f,a,low(a)).quad(low(b),b,h,low(h));
    }
  } else {
    // The tall east wall continues above the shed. No interior slab
    // crosses the alley, and there is no second wall behind the shed.
    for (const [a,b] of [[A,B],[B,C],[C,D],[D,E],[H,A]]) wall(a,b,34.1,highRoof);
    wall(E,H,34.1,highRoof,lowRoof(tall));
    for (const [a,b] of [[E,F],[F,G],[G,H]]) wall(a,b,25.12,lowRoof);
    const panel = (pts,y) => roof().quad(...pts.map(([u,v]) => [u,y(u),v]));
    panel([A,D,C,B],highRoof);
    panel([G,F,E,H],lowRoof);
  }
  for (const [u,v,w,d,top] of block.units) {
    const base = Math.min(height(u-w/2,v),height(u+w/2,v))-.03;
    g.set(w>3 ? '#d9dcd9' : w>1 ? '#81564b' : '#a9ada9',.77).box(u,(base+top)/2,v,w,top-base,d);
  }
  g.pop();
  return true;
}
