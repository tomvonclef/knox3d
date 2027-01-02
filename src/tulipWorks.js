// The stepped building southwest of Heins and Tulip. Local u points
// along Tulip and v down Heins. See references/roof-layouts/north.md.
const angle = Math.atan2(1, 3), c = Math.cos(angle), s = Math.sin(angle);
const x0 = -846.4, z0 = -487.3;
const world = (u, v) => [x0 + c*u - s*v, z0 + s*u + c*v];
const east = 26.97, rear = 39.25, split = 6.3;
const west = v => v < 10.8 ? 9.35 : v < 18.65 ? 5.75 : v < 21.1 ? 3.2 : v < 23.4 ? 1.7 : v < 34.12 ? .76 : .38;
const top = (u, v) => v < 18.65 ? 34.98 : v < 34.12 ? 31.39 :
  u < split ? 31.14 - .052*(v-34) : 29.88 - .126*(v-34);
const ring = points => points.flatMap(p => world(...p).map(q => Math.round(q*10)));
const lower = ring([[3.2,18.65], [east,18.65], [east,rear], [.38,rear], [.38,34.12], [.76,34.12], [.76,23.4],
  [1.7,23.4], [1.7,21.1], [3.2,21.1]]);
// [west, east, north, south, top] for the front canopy, raised roof
// edges and three housings visible in both the aerial and the scan.
const canopy = [10.1, 26.45, 1.23, 2.95, 30.44];
const rim = [[9.35,2.95], [east,2.95], [east,18.65], [5.75,18.65], [5.75,10.8], [9.35,10.8]];
const inset = [[9.66,3.48], [26.6,3.48], [26.6,18.16], [6.06,18.16], [6.06,11.1], [9.66,11.1]];
const caps = [[9.35,east,2.95,3.48], [5.75,east,18.16,18.65], [26.6,east,3.48,18.16],
  [9.35,9.66,3.48,11.1], [5.75,9.35,10.8,11.1], [5.75,6.06,11.1,18.16]];
const edge = [26.6,east,18.65,34.12,31.65];
const units = [[16.35,19.12,19.36,21.7,32.5], [11,12.2,31.8,32.56,32.4], [15.88,16.7,31.7,32.85,32.46]];
const upper = ring(rim);
const fixtures = [canopy, edge, ...units];
const matches = (part, outline) => part[4] === 264 && part[0][0].length === outline.length &&
  outline.every((v,i) => v === part[0][0][i]);

export function tulipLevels(W) {
  const find = (x, z, outline) => W.city.parts.find(part => matches(part, outline) ||
    part[4] === 264 && part[0][0][0] === x && part[0][0][1] === z);
  const base = find(-8464,-4873,lower), high = find(-8269,-4591,upper);
  if (!base || !high) return;
  // Keep the two part numbers. The high wing goes down to the ground
  // on three sides, with a single step to the south roof.
  base[0] = [lower.slice()]; base[2] = 316;
  high[0] = [upper.slice()]; high[1] = base[1]; high[2] = 353;
  for (const step of [2, 4]) {
    for (let x = -864 + step/2; x < -812; x += step) for (let z = -492 + step/2; z < -432; z += step) {
      const u = (x-x0)*c + (z-z0)*s, v = (z-z0)*c - (x-x0)*s;
      const inside = v >= 2.95 && v <= rear && u >= west(v) && u <= east;
      if (step === 4) {
        if (inside) W.cost0[W.cell(x,z)] = 0;
        continue;
      }
      const k = (z+1023)/2*1024 + (x+1023)/2;
      if (inside) W.surf[k] = top(u,v);
      else if (Math.abs(W.surf[k]-31.16) < .01 || Math.abs(W.surf[k]-35.16) < .01)
        W.surf[k] = W.groundAt(x,z);
      if (caps.some(([a,b,d,e]) => u >= a && u <= b && v >= d && v <= e)) W.surf[k] = 35.27;
      for (const [a,b,d,e,y] of fixtures)
        if (u >= a && u <= b && v >= d && v <= e) W.surf[k] = Math.max(W.surf[k], y);
    }
  }
  // Paved ground where the old rectangle filled the west recess.
  for (const [x,z] of [[-842,-486],[-846,-482],[-842,-482],[-834,-482],[-830,-482],
    [-846,-478],[-842,-478],[-822,-478],[-850,-474],[-850,-470]])
    W.cost0[W.cell(x,z)] = 13;
}

export function tulipWorks(part, g, walls, facade) {
  if (matches(part, upper)) return true;
  if (!matches(part, lower)) return false;
  g.push(x0, 0, z0, 0, -angle);
  const floor = part[1]/10 - 1.5;
  // Facades keep the original wall material. Only the taller roof
  // owns a face at a shared step. Each visibility span is inset.
  const wall = (u,v,p,q,h,k = h, low = floor, end = low) => {
    if (low === floor && h === k) facade(world(u,v), world(p,q), floor, h);
    else g.set('#bfb3a0', .9, 0, 0, 15).quad([u,low,v], [u,h,v], [p,k,q], [p,end,q]);
    if (Math.hypot(p-u,q-v) > 6 && Math.min(h,k)-Math.max(low,end) > 4)
      g.recordWall(walls,u,v,p,q,Math.max(low,end),Math.min(h,k));
  };
  const deck = (a,b,d,e,h,k = h) => g.quad([a,h,d], [a,k,e], [b,k,e], [b,h,d]);
  wall(9.35,2.95,east,2.95,34.98);
  wall(east,2.95,east,18.65,34.98);
  wall(east,18.65,east,34.12,31.39);
  wall(east,18.65,5.75,18.65,34.98,34.98,31.39);
  for (const [d,e] of [[2.95,10.8],[10.8,18.65],[18.65,21.1],[21.1,23.4],[23.4,34.12]]) {
    const a = west(d), h = top(a,d);
    g.set('#e8e7e3', .81);
    deck(a,east,d,e,h);
    wall(a,e,a,d,h);
    if (d > 2.95) wall(a,d,west(d-.1),d,h);
  }
  // Two different pitches on the southern addition.
  for (const [a,b] of [[.76,split],[split,east]]) {
    const h = top(a,34.12), k = top(a,rear);
    g.set('#f0f0eb', .76, .1, 0, 19);
    deck(a,b,34.12,rear,h,k);
    wall(b,34.12,a,34.12,31.39,31.39,h);
    wall(b,rear,a,rear,k);
  }
  g.set('#f0f0eb', .76, .1, 0, 19);
  deck(.38,.76,34.12,rear,top(1,34.12),top(1,rear));
  wall(.38,34.12,.76,34.12,top(1,34.12));
  wall(.76,rear,.38,rear,top(1,rear));
  wall(.38,rear,.38,34.12,top(1,rear),top(1,34.12));
  wall(east,34.12,east,rear,top(east,34.12),top(east,rear));
  wall(split,34.12,split,rear,top(1,34.12),top(1,rear),top(east,34.12),top(east,rear));

  // Join the parapet through the re-entrant corner without buried end faces.
  const cap = ([u,v], y = 35.27) => [u,y,v];
  g.set('#d9d8d1', .8);
  for (let i = 0; i < rim.length; i++) {
    const j = (i+1) % rim.length, a = rim[i], b = rim[j], d = inset[i], e = inset[j];
    g.quad(cap(a),cap(d),cap(e),cap(b));
    g.quad(cap(a,34.98),cap(a),cap(b),cap(b,34.98));
    g.quad(cap(e,34.98),cap(e),cap(d),cap(d,34.98));
  }
  for (const item of fixtures) {
    const [a,b,d,e,h] = item, awning = item === canopy, unit = units.includes(item);
    const y = awning ? h-.14 : top(a,d);
    const draw = () => {
      g.set(unit ? '#92958e' : '#dad9d2', .72, .2);
      deck(a,b,d,e,h);
      if (awning) g.quad([a,y,d], [b,y,d], [b,y,e], [a,y,e]);
      const sides = [[b,d,b,e], [a,e,a,d]];
      if (item !== edge) sides.push([a,d,b,d]);
      if (!awning) sides.push([b,e,a,e]);
      for (const [u,v,p,q] of sides) g.quad([u,y,v], [u,h,v], [p,h,q], [p,y,q]);
    };
    if (unit) g.roofUnit(draw);
    else draw();
  }
  g.pop();
  return true;
}
