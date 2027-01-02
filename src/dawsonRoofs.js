// Opposite sides of Mimosa at Dawson. Local u runs east along the road.
// See references/riverfront/south-hills.md for the survey and the two aerials.
const north = { seed: 631, old: [8179,7999], angle: .396, floor: 301, eave: 380, rise: 35,
  outline: [[-3.05,-19.04],[7.67,-19.04],[7.67,-6.53],[-3.05,-6.53]],
  sides: [[-4.63,-3.05,-14.45,-8.13,35.42,35.72], [7.67,9.32,-18.1,-9.93,35.24,34.84]] };
const south = { seed: 5, old: [8229,8259], angle: .422, floor: 293, eave: 333, rise: 22,
  outline: [[-12.33,11.98],[1.5,11.98],[1.5,24.01],[-4.1,24.01],[-4.1,19.63],[-12.33,19.63]] };
// The porch has a shallower pitch than the main gable. The lower
// south extension takes up only the eastern end of the back wall.
const profile = [[8.64,32.56],[11.98,33.36],[15.69,35.48],[19.63,33.13],[24.01,32.66]];
const world = ({angle},u,v) => [830 + u*Math.cos(angle) + v*Math.sin(angle),818 - u*Math.sin(angle) + v*Math.cos(angle)];
const houses = [north,south];
for (const h of houses) h.ring = h.outline.flatMap(p => world(h,...p).map(a => Math.round(10*a)));
function height(h,u,v) {
  if (h === north) {
    for (const [a,b,d,e,y,k] of north.sides) {
      if (u >= a && u <= b && v >= d && v <= e) return y + (k-y)*(u-a)/(b-a);
    }
    if (u < -3.05 || u > 7.67 || v < -19.04 || v > -6.53) return;
    return 41.48 - 3.48/5.36*Math.max(Math.abs(u-2.31), -13.68-v, v+11.89);
  }
  if (u >= -12.33 && u < -4.1 && v >= 19.63 && v <= 20.47)
    return 33.13 - (v-19.63)*.31/.84;
  if (v < 8.64 || v > 24.01 || u < (v > 19.63 ? -4.1 : -12.33) || u > 1.5) return;
  const i = profile.findIndex(([d],j) => j && v <= d);
  const [a,y] = profile[i-1], [b,k] = profile[i];
  return y + (k-y)*(v-a)/(b-a);
}

export function dawsonLevels(W) {
  const parts = houses.map(h => W.city.parts.find(([[p], , , , seed]) => seed === h.seed &&
    p[0] === h.old[0] && p[1] === h.old[1]));
  if (!parts.every(Boolean)) return;
  for (let j = 0; j < houses.length; j++) {
    const h = houses[j], part = parts[j];
    part[0] = [h.ring.slice()];
    part[1] = h.floor;
    part[2] = h.eave;
    part[6] = h.rise;
  }
  for (let x = 815; x < 845; x += 2) for (let z = 793; z < 849; z += 2) {
    const i = (z+1023)/2*1024 + (x+1023)/2;
    if (Math.abs(W.surf[i]-35.44) < .01 || Math.abs(W.surf[i]-32.85) < .01) W.surf[i] = W.groundAt(x,z);
    for (const h of houses) {
      const c = Math.cos(h.angle), s = Math.sin(h.angle);
      const y = height(h,(x-830)*c-(z-818)*s,(x-830)*s+(z-818)*c);
      if (y !== undefined) W.surf[i] = y;
    }
  }
  // The two smaller footprints stay within the previously blocked
  // navigation cells. Clear the side walks and the edge of the yard.
  for (const [x,z] of [[834,802],[834,806],[834,810],[826,826],[830,826],
    [834,826],[838,826],[838,830]]) W.cost0[W.cell(x,z)] = 13;
  for (const [x,z] of [[818,802],[818,806],[818,810],[826,842],[830,842],
    [834,842],[838,842]]) W.cost0[W.cell(x,z)] = 17;
}

export function dawsonRoof([[p],floor, , ,seed], g, walls, facade) {
  const h = houses.find(q => seed === q.seed && p.length === q.ring.length && q.ring.every((a,i) => p[i] === a));
  if (!h) return false;
  // The rear of the south addition stands below the approach to the porch.
  const bottom = floor/10 - (h === south ? 2.05 : 1.5);
  g.push(830,0,818,0,h.angle);
  const wall = (a,b,y) => {
    facade(world(h,...a),world(h,...b),bottom,y);
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) > 6) g.recordWall(walls,...a,...b,bottom,y);
  };
  const trim = () => g.set('#dedcd0',.86);
  const roof = () => g.set('#69717a',.79,.08,0,19);
  // Give the lean-tos a soffit, fascia and posts at their outer edge.
  const cover = (points,posts) => {
    const [a,b,c,d] = points, low = points.map(([u,y,v]) => [u,y-.14,v]);
    roof().quad(a,b,c,d);
    trim().quad(low[3],low[2],low[1],low[0]);
    for (let i = 0; i < 3; i++) g.quad(points[i],low[i],low[i+1],points[i+1]);
    for (const [u,y,v] of posts) g.box(u,(y-.14+bottom)/2,v,.13,y-.14-bottom,.13);
  };
  if (h === north) {
    const [a,b,d,e] = north.outline;
    for (const [p,q] of [[a,b],[b,d],[d,e],[e,a]]) wall(p,q,38);
    const [A,B,D,E] = north.outline.map(([u,v]) => [u,38,v]);
    const J = [2.31,41.48,-13.68], K = [2.31,41.48,-11.89];
    roof().tri(A,J,B).quad(B,J,K,D).tri(D,K,E).quad(E,K,J,A);
    for (const [a,b,d,e,y,k] of north.sides) {
      const A = [a,y,d], B = [b,k,d], D = [b,k,e], E = [a,y,e];
      const left = a < 0, u = left ? a+.14 : b-.14, top = y + (k-y)*(u-a)/(b-a);
      cover(left ? [B,A,E,D] : [E,D,B,A], [[u,top,d+.16],[u,top,e-.16]]);
    }
  } else {
    const a = -12.33, b = 1.5;
    wall([a,11.98],[b,11.98],33.36);
    wall([b,19.63],[b,24.01],32.66);
    wall([b,24.01],[-4.1,24.01],32.66);
    wall([-4.1,24.01],[-4.1,19.63],32.66);
    wall([-4.1,19.63],[a,19.63],33.13);
    for (const u of [a,b]) {
      const d = [u,11.98], e = [u,19.63];
      wall(...(u === a ? [e,d] : [d,e]),33.1);
      for (let i = 1; i <= 2; i++) {
        const [v,y] = profile[i], [w,k] = profile[i+1];
        const side = [[u,33.1,v],[u,y,v],[u,k,w],[u,33.1,w]];
        trim().quad(...(u === a ? side.reverse() : side));
      }
    }
    for (let i = 1; i < profile.length-1; i++) {
      const [v,y] = profile[i], [w,k] = profile[i+1], u = i === 3 ? -4.1 : a;
      roof().quad([u,y,v],[u,k,w],[b,k,w],[b,y,v]);
    }
    // Behind the main roof the west eave continues alongside the rear
    // room, whose wall closes the end of this short overhang.
    const A = [a,33.13,19.63], B = [a,32.82,20.47], C = [-4.1,32.82,20.47], D = [-4.1,33.13,19.63];
    const [E,F,G,H] = [A,B,C,D].map(([u,y,v]) => [u,y-.13,v]);
    roof().quad(A,B,C,D);
    trim().quad(H,G,F,E).quad(A,E,F,B).quad(B,F,G,C);
    trim().tri([b,32.66,19.63],[b,33.13,19.63],[b,32.66,24.01])
      .tri([-4.1,32.66,24.01],[-4.1,33.13,19.63],[-4.1,32.66,19.63]);
    cover([[b,33.36,11.98],[b,32.56,8.64],[a,32.56,8.64],[a,33.36,11.98]],
      [-12,-7.7,-3.3,1.1].map(u => [u,32.61,8.85]));
  }
  g.pop();
  return true;
}
