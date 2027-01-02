// The two uphill houses north of the bend on Sherrod. Coordinates
// in the roof frames, in metres. See references/riverfront/south-hills.md.
const east = { seed: 461, old: [7849,8760,7837,8978,7625,8967,7637,8749], x: 769, z: 886, angle: 24 * Math.PI/180,
  bounds: [-5.5,4.2,-3.2,7.9], floor: 350, eave: 41.6, rise: 30, direction: 156 };
const west = { seed: 175, old: [7573,8940,7470,9043,7367,8940,7470,8837], x: 749, z: 895, angle: 25 * Math.PI/180,
  bounds: [-5.8,5.35,-5.15,5.9], floor: 375, eave: 42.4, rise: 34, direction: 65 };
const houses = [east,west];
const profile = [[-4.55,41.44],[-2,41.98],[1.08,44.62],[4.12,42.09],[8.95,41.56]];
const world = ({x,z,angle},u,v) => [x + u*Math.cos(angle) + v*Math.sin(angle), z - u*Math.sin(angle) + v*Math.cos(angle)];
const local = ({x,z,angle},a,b) => [(a-x)*Math.cos(angle) - (b-z)*Math.sin(angle), (a-x)*Math.sin(angle) + (b-z)*Math.cos(angle)];
for (const h of houses) {
  const [a,b,d,e] = h.bounds;
  h.corners = [[a,d],[b,d],[b,e],[a,e]];
  h.ring = h.corners.flatMap(p => world(h,...p).map(x => Math.round(x*10)));
}
function contains(h,u,v,margin = 0) {
  const [a,b,d,e] = h.bounds;
  return u >= a-margin && u <= b+margin && v >= d-margin && v <= e+margin;
}
function height(h,u,v) {
  if (h === west) {
    if (u > 1.6) return 42.68 - .06*(u-1.6);
    const run = v >= 2.2 ? v-2.2 : Math.min(2.2-v,Math.abs(u+2.1));
    return 45.78 - 3.1*run/3.7;
  }
  const i = profile.findIndex(([d],j) => j && v <= d);
  const [a,y] = profile[i-1], [b,k] = profile[i];
  return y + (k-y)*(v-a)/(b-a);
}

export function sherrodLevels(W) {
  for (const h of houses) {
    // The distributed city may predate the pipeline outline update.
    // Both versions use the same detailed roof and yard corrections.
    const part = W.city.parts.find(([[p], , , ,seed]) => seed === h.seed &&
      [h.old,h.ring].some(r => p.length === r.length && p.every((x,i) => x === r[i])));
    if (!part) continue;
    const old = h.old;
    const previous = (x,z) => old.every((a,i) => {
      if (i%2) return true;
      const j = (i+2)%old.length;
      return (old[j]-a)*(10*z-old[i+1]) >= (old[j+1]-old[i+1])*(10*x-a);
    });
    part[0] = [h.ring.slice()];
    part[1] = h.floor;
    part[2] = Math.round(h.eave*10);
    part[6] = h.rise;
    part[7] = [1,h.direction,0,...part[5]];
    for (let x = h.x-16; x <= h.x+16; x += 2) for (let z = (h.z|1)-16; z <= h.z+16; z += 2) {
      const [u,v] = local(h,x,z), k = (z+1023)/2*1024 + (x+1023)/2;
      if (contains(h,u,v) || h === east && u >= -5.5 && u <= 4.2 && v >= -4.55 && v <= 8.95) W.surf[k] = height(h,u,v);
      else if (previous(x,z)) W.surf[k] = W.groundAt(x,z);
    }
    // Clear only former house cells in the yard. Retain a pedestrian
    // radius around each new wall and leave the street cost alone.
    for (let x = 738; x <= 786; x += 4) for (let z = 874; z <= 906; z += 4) {
      const k = W.cell(x,z);
      if (contains(h,...local(h,x,z),.55)) W.cost0[k] = 0;
      else if (!W.cost0[k] && previous(x,z)) W.cost0[k] = 17;
    }
  }
}

export function sherrodRoof([[p],floor, , ,seed],g,spans,facade) {
  const h = houses.find(q => q.seed === seed && q.ring.length === p.length && p.every((x,i) => x === q.ring[i]));
  if (!h) return false;
  const [a,b,d,e] = h.bounds, base = h.eave, bottom = floor/10-1.5;
  g.push(h.x,0,h.z,0,h.angle);
  for (let i = 0; i < 4; i++) {
    const A = h.corners[i], B = h.corners[(i+1)%4];
    facade(world(h,...A),world(h,...B),bottom,base);
    g.recordWall(spans,...A,...B,bottom,base);
  }
  const roof = () => g.set(h === east ? '#a4a7a4' : '#807b72',.84);
  const trim = () => g.set('#d4cfbf',.85);
  const foot = ([x,,z]) => [x,base,z];
  const close = (A,B) => trim().quad(foot(A),A,B,foot(B));
  const point = (u,v) => [u,height(h,u,v),v];
  if (h === east) {
    // Shallow slopes to the north and south of the steeper ridge.
    for (let i = 1; i < profile.length; i++) {
      const v = Math.max(d,profile[i-1][0]), w = Math.min(e,profile[i][0]);
      const A = point(a,v), B = point(a,w), C = point(b,w), D = point(b,v);
      roof().quad(A,B,C,D);
      close(B,A);
      close(D,C);
    }
    close(point(a,d),point(b,d));
    close(point(b,e),point(a,e));
    // Project the shallow ends beyond the walls over the sloping yard.
    for (const [v,w] of [[-4.55,d],[8.95,e]]) {
      const [A,B,C,D] = v < w ? [point(a,v),point(a,w),point(b,w),point(b,v)] :
        [point(b,v),point(b,w),point(a,w),point(a,v)];
      const [E,F,G,H] = [A,B,C,D].map(([u,y,z]) => [u,y-.07,z]);
      roof().quad(A,B,C,D);
      trim().quad(E,H,G,F).quad(A,E,F,B).quad(C,G,H,D).quad(D,H,E,A);
    }
  } else {
    // The two valleys meet at the cross ridge. A low shed continues
    // along the east side, beneath the end of the eastern gable.
    const m = -2.1, n = 2.2, k = 1.6, t = -1.5, H = point(m,n);
    const A = point(a,d), B = point(m,d), C = point(k,d);
    const D = point(a,t), E = point(k,t), F = point(a,n), G = point(k,n);
    const J = point(a,e), K = point(k,e), L = point(b,d), M = point(b,e);
    roof().quad(A,D,H,B).quad(B,H,E,C).tri(D,F,H).tri(H,G,E)
      .quad(F,J,K,G).quad(C,K,M,L);
    for (const [p,q] of [[A,B],[B,C],[C,L],[L,M],[M,K],[K,J],[J,F],[F,D],[D,A]]) close(p,q);
    trim().tri(E,G,K);
  }
  g.pop();
  return true;
}
