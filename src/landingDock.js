// Volunteer Landing beside Calhoun's. The fixed steps and the gangway
// occupy different levels. See references/riverfront/north-bank.md for the surveys.
const yaw = Math.atan2(43, 95), c = Math.cos(yaw), s = Math.sin(yaw);
const at = (u, y, v) => [373.9 + u*c + v*s, y, 424.45 - u*s + v*c];
// Register the mapped outline to the 2023 and 2025 flights. Keep the
// quay fixed and move the gangway opening along the upper rail.
const along = .7, out = 1.2;
const shift = (x,z) => [x + along*c + out*s, z - along*s + out*c];
const apron = 3.33, head = -4.1, toe = 13.5, deck = .55, half = 1.08;
const terraces = [[-7.8, head, apron], [head, -1.65, 1.81], [-1.65, .7, .52]];
const rails = [-1, 1].flatMap(k => [
  [at(along+k*half, apron, head), at(along+k*half, deck, toe)],
  [at(along+k*half, apron, head), at(k*7.8, apron, head)]
]);

export function landingPier(r) {
  return r.length === 28 && r[0] === 3593 && r[1] === 4480 && r[4] === 4603 && r[5] === 4045;
}

export function landingDockWalk() {
  const [x0,z0] = shift(359.9,449.1), [x1,z1] = shift(459.8,403.35);
  const walks = [
    [...at(-7.8, apron, -5.95), ...at(7.8, apron, -5.95), 3.7],
    [...at(along, apron, head), ...at(along, deck, toe), half*2],
    [...at(along, deck, toe), ...at(along, deck, 16.5+out), 2.9],
    [x0, deck, z0, x1, deck, z1, 2.5]
  ];
  // Short rail spans follow the descent without blocking the path below.
  const walls = [];
  for (const [[x,y,z], [a,b,d]] of rails) {
    const n = Math.max(1, Math.ceil(Math.abs(y-b)/.35));
    const pt = i => [x+(a-x)*i/n, z+(d-z)*i/n];
    for (let i=0; i<n; i++) walls.push([...pt(i), ...pt(i+1), y+(b-y)*(i+1)/n, 1.05+(y-b)/n]);
  }
  return [walks, walls];
}

export function landingDock(g, P, flat) {
  // Keep the mapped floating dock and flared landing. The narrow strip
  // between vertices 7 and 10 belongs to the inclined gangway.
  const edge = [...P.slice(0,7), ...P.slice(11)].map(([x,z]) => shift(x,z));
  g.set('#af9471', .86, 0, 0, 3).add(flat(edge, deck).toNonIndexed());
  g.set('#564535', .9);
  edge.forEach(([x,z],i) => {
    const [a,b] = edge[(i+1)%edge.length];
    g.quad([x,deck,z], [x,0,z], [a,0,b], [a,deck,b]);
  });
  // Slender mooring posts outside the walking strip. In the April
  // 2025 view the west end is paired, the long river edge intermittent.
  const post = ([x,z],k) => g.set('#abaeaa',.5,.48)
    .cyl(x+k*.045*s,1.19,z+k*.045*c,.052,2.38,7);
  post(edge[0],-1);
  for (let i=0; i<=7; i++) {
    const [x,z] = edge[1], [a,b] = edge[2];
    post([x+(a-x)*i/7,z+(b-z)*i/7],1);
  }
  // The two lower benches run under the ramp. Leave its underside open.
  const strip = (w,y,v,u=0) => [at(u-w,y,v), at(u+w,y,v)];
  for (const [i,[a,b,y]] of terraces.entries()) {
    const [A,B] = strip(7.8,y,a), [C,D] = strip(7.8,y,b);
    const [E,F] = strip(7.8,terraces[i+1]?.[2] ?? 0,b);
    g.set(['#bfb5a4','#b0a38d','#9a8c74'][i], .9, 0, 0, 15).quad(A,C,D,B);
    g.set('#847866', .94).quad(C,E,F,D);
    g.quad(A,at(-7.8,0,a),at(-7.8,0,b),C).quad(B,D,at(7.8,0,b),at(7.8,0,a));
  }
  const [A,B] = strip(half,apron,head,along), [C,D] = strip(half,deck,toe,along);
  const [E,F] = strip(half,apron-.16,head,along), [G,H] = strip(half,deck-.16,toe,along);
  g.set('#b6b2a4', .8).quad(A,C,D,B);
  g.set('#6b706b', .6, .25).quad(E,F,H,G).quad(A,E,G,C).quad(B,D,H,F);
  g.set('#c7cac4', .46, .48);
  for (const [[x,y,z], [a,b,d]] of rails) {
    const n = Math.ceil(Math.hypot(a-x,d-z)/2);
    const pt = (t,h) => [x+(a-x)*t,y+(b-y)*t+h,z+(d-z)*t];
    for (const h of [.15,.58,1.05]) g.bar(pt(0,h), pt(1,h), .035, 5, 1, true);
    for (let i=b===y ? 1 : 0; i<=n; i++) g.bar(pt(i/n,0), pt(i/n,1.05), .04, 5, 1, true);
  }
}
