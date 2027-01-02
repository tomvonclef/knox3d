// West side of Clark Street, just north of Tulip. The two bays drain
// west, with a raised partition between them. See references/roof-layouts/north.md.
const angle = .307, c = Math.cos(angle), s = Math.sin(angle);
const world = (u,v) => [-998 + c*u - s*v, -595 + s*u + c*v];
const west = -.45, east = 17.7, north = -.15, south = 19.95;
const rim = 35.92, inner = 17.14;
const membrane = u => 34.89 + .01*u;
const corners = [[west,north],[east,north],[east,south],[west,south]];
const ring = corners.flatMap(p => world(...p).map(t => Math.round(t*10)));
// West, east, north, south and top in metres. The rear edge has no parapet.
const units = [[1.78,3.4,3.7,5.28,36.42], [1.55,3.2,13.18,14.61,36.29]];
const bands = [[north,.41,rim], [.41,9.79], [9.79,10.16,35.7], [10.16,19.4], [19.4,south,rim]];

export function clarkLevels(W) {
  const part = W.city.parts.find(([[p], , , , seed]) => seed === 890 && p[0] === -10020 && p[1] === -5961);
  if (!part) return;
  part[0] = [ring.slice()];
  part[1] = 312;  // walk at the east entrance
  part[2] = 359;
  for (let z = -601; z < -563; z += 2) for (let x = -1009; x < -973; x += 2) {
    const u = (x+998)*c + (z+595)*s, v = (z+595)*c - (x+998)*s;
    const i = (z+1023)/2*1024 + (x+1023)/2;
    if (u < west || u > east || v < north || v > south) {
      if (Math.abs(W.surf[i]-34.64) < .01) W.surf[i] = W.groundAt(x,z);
      continue;
    }
    W.surf[i] = u >= inner ? rim : bands.find(([,end]) => v <= end)[2] ?? membrane(u);
    for (const [a,b,d,e,h] of units) if (u >= a && u <= b && v >= d && v <= e) W.surf[i] = h;
  }
  // The new footprint falls within cells already blocked by the old one.
  // Clear the lot and the walks, leaving a margin at the wall.
  for (const [x,z] of [[-1002,-586],[-982,-582],[-982,-578],[-982,-574],[-1002,-574],
    [-998,-570],[-994,-570],[-990,-570],[-986,-570]]) W.cost0[W.cell(x,z)] = 13;
  for (const [x,z] of [[-1002,-594],[-990,-594],[-986,-594],[-1002,-590]]) W.cost0[W.cell(x,z)] = 17;
}

export function clarkRoof([[p],floor, , ,seed], g, walls, facade) {
  if (seed !== 890 || p.length !== ring.length || !ring.every((t,i) => t === p[i])) return false;
  g.push(-998,0,-595,0,-angle);
  const bottom = floor/10 - 1.5;
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i+1)%4], top = i === 3 ? membrane(west) : rim;
    facade(world(...a), world(...b), bottom, top);
    g.recordWall(walls,...a,...b,bottom,top);
  }
  const deck = (a,b,d,e,h,k = h) => g.quad([a,h,d],[a,h,e],[b,k,e],[b,k,d]);
  const edge = (a,b,d,e,h,k) => g.quad([a,h,b],[a,k,b],[d,k,e],[d,h,e]);
  g.set('#dedcd0',.78);
  deck(inner,east,north,south,rim);
  for (const [d,e,h] of bands) {
    if (!h) {
      g.set('#efeee8',.83);
      deck(west,inner,d,e,membrane(west),membrane(inner));
      g.set('#dedcd0',.78);
    } else {
      deck(west,inner,d,e,h);
      edge(west,e,west,d,membrane(west),h);
      if (d > north) edge(west,d,inner,d,membrane(west),h);
      if (e < south) edge(inner,e,west,e,membrane(west),h);
    }
    if (h !== rim) edge(inner,e,inner,d,h ?? membrane(inner),rim);
  }
  for (const [a,b,d,e,h] of units) g.roofUnit(() => {
    const low = membrane(a)-.02;
    g.set('#a5a59b',.72,.15).box((a+b)/2,(h+low)/2,(d+e)/2,b-a,h-low,e-d);
  });
  g.pop();
  return true;
}
