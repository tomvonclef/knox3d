// The buildings north of the Cumberland Avenue crossing on South Central.
// Keep the mapped walls. See references/east-side/coliseum-and-fort.md for the two roof fits.
const north = { seed: 983, start: [5617,-602], x: 539.1, z: -65.1, angle: Math.atan2(7.4,17.3) };
const south = { seed: 926, start: [5525,-298], x: 546.2, z: -46.2, angle: Math.atan2(3.5,9.1) };
const match = ([[p],,,,seed]) => [north,south].find(b => seed === b.seed && p[0] === b.start[0] && p[1] === b.start[1]);
const low = -.16, high = 19.07, ridge = u => 7.99-.018*u;
const pitched = (u,v) => 17.58-.00165*u-.25*Math.abs(v-ridge(u));
const eave = 15.33;

function gable(g) {
  // Two planes meet slightly askew to the footprint. Continue the south
  // slope out to the row of high returns over the lawn.
  const row = u => [low, ridge(u), 14.55-.018*u].map(v => [u,pitched(u,v),v]);
  const [a,b,c] = row(low), [d,e,f] = row(high);
  g.set('#a7a299', .87).quad(a,b,e,d).quad(b,c,f,e);
  const rim = [a,d,e,f,c,b];
  const down = ([u,y,v]) => [u,y-.13,v], base = ([u,,v]) => [u,eave-.01,v];
  for (const [i,p] of rim.entries()) {
    const q = rim[(i+1)%rim.length];
    g.set('#ccc8bc').quad(p,q,down(q),down(p));
    g.set('#834a3c',.89,0,0,15).quad(down(p),down(q),base(q),base(p));
  }
  g.set('#8f897f').quad(base(a),base(d),base(f),base(c));
}

const base = 13.21;
const membrane = u => 13.46-.022*u;
// A 3 cm coping projection covers the slight skew of the mapped walls.
const ledges = [ // u0,v0,u1,v1,top
  [-.03,-.03,9.78,.33,13.94], [-.03,17.24,9.78,17.60,13.94],
  [-.03,.33,.33,17.24,13.94]
];
const equipment = [[4.38,10.92,6.1,13.24,14.16], [5.24,13.28,6.86,14.88,14.5]];

function flat(g) {
  // The membrane falls east. Only three sides have rows of high returns.
  const a = [0,membrane(0),0], b = [0,membrane(0),17.57];
  const c = [9.75,membrane(9.75),17.57], d = [9.75,membrane(9.75),0];
  g.set('#5c646b',.92).quad(a,b,c,d).quad(d,c,[9.75,base,17.57],[9.75,base,0]);
  function block([a,b,c,d,h],color) {
    g.set(color,.72,.1).box((a+c)/2,(base+h)/2,(b+d)/2,c-a,h-base,d-b);
  }
  for (const row of ledges) block(row,'#966c5d');
  for (const [a,b,c,d,h] of equipment) g.roofUnit(() => {
    const u = (a+c)/2, v = (b+d)/2;
    block([a,b,c,d,h-.09], '#8c9392');
    g.set('#dfdfd8',.68,.12).box(u,h-.045,v,c-a,.09,d-b);
    g.set('#525d5f').box(u,h-.33,b-.01,c-a-.26,.34,.035);
  });
}

export function southCentralRoof(part, g) {
  const b = match(part);
  if (!b) return;
  g.push(b.x,0,b.z,0,b.angle);
  if (b === north) gable(g);
  else flat(g);
  g.pop();
  return { lid: 1, bare: 1, y1: b === north ? eave : base };
}

export function southCentralLevels(W) {
  for (const part of W.city.parts) {
    const b = match(part);
    if (!b) continue;
    const c = Math.cos(b.angle), s = Math.sin(b.angle);
    for (let x = 537; x <= 563; x += 2) for (let z = -73; z <= -29; z += 2) {
      const u = (x-b.x)*c - (z-b.z)*s, v = (x-b.x)*s + (z-b.z)*c;
      const k = (z+1023)/2*1024+(x+1023)/2;
      // Clear only the mask fringe still carrying this building's old lid.
      if (Math.abs(W.surf[k] - (b === north ? 16.72 : 13.54)) < .005) W.surf[k] = W.groundAt(x,z);
      let level;
      if (b === north) {
        if (u < low || u > high || v < low || v > 14.55-.018*u) continue;
        level = pitched(u,v);
      } else {
        const covers = ([a,b,c,d]) => u >= a && u <= c && v >= b && v <= d;
        const block = ledges.find(covers) ?? equipment.find(covers);
        if (!block && (u < 0 || u > 9.75 || v < 0 || v > 17.57)) continue;
        level = block?.[4] ?? membrane(u);
      }
      W.surf[k] = level;
    }
  }
}
