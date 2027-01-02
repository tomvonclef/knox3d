// West of the tracks on World's Fair Park Drive. u crosses the main
// roof toward the tracks and v follows the ridge to the south wing.
// See references/roof-layouts/campus.md for photos and survey measurements.
const s = -.48, c = Math.sqrt(1-s*s), wall = 23.45;
const matches = ([[p], , , ,seed]) => seed === 276 && p[0] === -5252 && p[1] === -2615;
const world = (u,v) => [-548.1+c*u-s*v,-308.9+s*u+c*v];
// Split the west eave at the narrower end of the equipment bay.
const westJoin = [-.07*(40.97-38.74)/(40.97-18.88),38.74];
const outline = [
  [-2.7,52.65],[-2.7,38.74],[-4.88,38.74],[-4.88,18.88],[-.07,18.88],
  [0,0],[1.86,-1.94],[11.08,-1.94],[13.18,.49],[20.95,.5],[20.95,21.5],
  [17.9,21.5],[17.9,31.45],[16.66,31.45],[16.66,52.65]
];

const red = '#9f6f68', faces = [];
const panel = (h,points,color = red) => faces.push({h,points,color});
const pitch = .479, eave = 26.38;
const west = u => eave+pitch*u;
const east = u => west(13.1-u);
const left = 1.25*1.86/(1.94+1.86), right = 13.1-(11.08+2.1*(11.85-9.14)/4.53);
const a = [left,left-1.25], b = [13.1-right,right-1.25];
const north = [6.55,5.3], junction = [6.55,47.52];
// Intersect the main pitch with the bevels at the north end, and
// with the cross roof at the south end. Split shared edges at steps.
panel((u,v) => west(v+1.25),[a,outline[6],outline[7],b,north]);
panel(west,[[0,0],a,north,junction,[0,40.97],westJoin,[-.07,18.88]]);
panel(east,[north,b,[13.18,.49],[13.1,4.28],[13.1,11.36],[13.1,21.5],[13.1,31.45],[13.1,40.97],junction]);
const front = (u,v) => west(v-40.97);
panel(front,[[-2.7,40.97],[0,40.97],junction,[3.85,47.52]]);
panel(front,[[13.1,40.97],[16.66,40.97],[10.11,47.52],junction]);
panel(u => west(u+2.7),[[-2.7,40.97],[3.85,47.52],[-1.28,52.65],[-2.7,52.65]]);
panel(u => west(16.66-u),[[16.66,40.97],[16.66,52.65],[15.24,52.65],[10.11,47.52]]);
panel((u,v) => west(54.07-v),[[3.85,47.52],junction,[10.11,47.52],[15.24,52.65],[-1.28,52.65]]);

// The three stepped sheds along the tracks each have a different fall.
// A transverse gable breaks through the long north shed at v=11.36.
const shed = u => 25.78-1.72*(u-13.1)/7.85;
panel((u,v) => 24.06+1.72*(v-.5)/3.78,[[13.18,.49],[20.95,.5],[13.1,4.28]]);
panel(shed,[[13.1,4.28],[20.95,.5],[20.95,7.58],[13.1,11.36]]);
panel((u,v) => 25.78+1.72*(v-11.36)/3.78,[[13.1,11.36],[20.95,7.58],[20.95,11.36]]);
panel((u,v) => 25.78-1.72*(v-11.36)/3.78,[[13.1,11.36],[20.95,11.36],[20.95,15.14]]);
panel(shed,[[13.1,11.36],[20.95,15.14],[20.95,21.5],[17.9,21.5],[13.1,21.5]]);
panel(u => 25.54-.257*(u-13.1),[[13.1,21.5],[17.9,21.5],[17.9,31.45],[16.66,31.45],[13.1,31.45]]);
panel(u => 24.61-.247*(u-13.1),[[13.1,31.45],[16.66,31.45],[16.66,40.97],[13.1,40.97]]);
panel(() => 24.08,[[-4.88,18.88],[-.07,18.88],westJoin,[-2.7,38.74],[-4.88,38.74]],'#ada595');
panel(() => 24.08,[[-2.7,38.74],westJoin,[0,40.97],[-2.7,40.97]],'#ada595');
const plant = [[-2.85,-.13,22.83,29.18,26.02],[-2.27,-.52,34.12,39.86,25.2]];

const edges = (P,i) => [P[i],P[(i+1)%P.length]];
function contains(P,u,v) {
  let inside = false;
  for (let i = 0; i < P.length; i++) {
    const [[a,b],[x,z]] = edges(P,i);
    if ((b > v) !== (z > v) && u < a+(x-a)*(v-b)/(z-b)) inside = !inside;
  }
  return inside;
}
const point = ([u,v],h) => [u,h(u,v),v];
const vents = [[6.68,11.35],[6.59,20.57],[6.49,29.78],[6.41,39.04]];
// Square hipped caps. The spire rises through the larger south cap.
const caps = [
  ...vents.map(([u,v]) => [u,v,1.58,29.92,30.58]),
  [7.23,47.64,1.65,31.06,31.8],[7.23,47.64,.95,31.32,36.06]
];

export function fairRailLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  part[2] = 264;
  part[6] = 31;
  for (let x = -551; x <= -505; x += 2) for (let z = -321; z <= -259; z += 2) {
    const u = (x+548.1)*c+(z+308.9)*s, v = (z+308.9)*c-(x+548.1)*s;
    const k = (z+1023)/2*1024+(x+1023)/2;
    const f = faces.find(f => contains(f.points,u,v));
    if (!f) {
      // Clear the old rectangular gable only in the fringe cells
      // touching its walls. The tracks and roadway remain unchanged.
      if (W.surf[k] > 24.4 && W.surf[k] < 29.5 && outline.some(([a,b],i) => {
        const [x1,z1] = outline[(i+1)%outline.length], dx = x1-a, dz = z1-b;
        const t = Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)));
        return Math.hypot(u-a-t*dx,v-b-t*dz) < 1.5;
      })) W.surf[k] = W.groundAt(x,z);
      continue;
    }
    let y = f.h(u,v);
    for (const [a,b,r,low,peak] of caps) {
      const d = Math.max(Math.abs(u-a),Math.abs(v-b));
      if (d <= r) y = Math.max(y,peak-(peak-low)*d/r);
    }
    for (const [a,b,d,e,top] of plant) if (u >= a && u <= b && v >= d && v <= e) y = top;
    W.surf[k] = y;
  }
}

export function fairRailRoof(part,g,ring) {
  if (!matches(part)) return;
  outline.forEach((p,i) => ring[i].set(...world(...p)));
  g.push(-548.1,0,-308.9,0,-Math.asin(s));
  // Join the paired edges at steps. The outer edges meet the facade.
  const sides = new Map();
  for (const {points:P,h,color} of faces) {
    const center = P.reduce(([u,v],[x,z]) => [u+x/P.length,v+z/P.length],[0,0]);
    for (let i = 0; i < P.length; i++) {
      const [a,b] = edges(P,i);
      g.set(color,.84).tri(point(a,h),point(center,h),point(b,h));
      const other = sides.get([b,a].join());
      if (!other) sides.set([a,b].join(),{a,b,h});
      else {
        const higher = h(...a)+h(...b) > other.h(...a)+other.h(...b);
        sides.set([b,a].join(), higher ? {a,b,h,base:other.h} : {...other,base:h});
      }
    }
  }
  for (const {a,b,h,base = () => wall} of sides.values()) {
    if (h(...a)+h(...b)-base(...a)-base(...b) < .001) continue;
    // The sheds along the tracks are painted gray. The rest is old brick.
    if (Math.max(a[0],b[0]) > 13.2 && Math.min(a[1],b[1]) < 40.9) g.set('#646a6c',.85);
    else g.set('#93806f',.89,0,0,37);
    g.quad(point(a,base),point(a,h),point(b,h),point(b,base));
  }
  for (const [u,v,r,low,peak] of caps) {
    if (r > 1) g.set(low > 31 ? '#4d5254' : '#823f35',.8).box(u,(low+28.5)/2,v,2*r,low-28.5,2*r);
    const P = [[u-r,v-r],[u+r,v-r],[u+r,v+r],[u-r,v+r]];
    for (let i = 0; i < 4; i++) {
      const [a,b] = edges(P,i);
      g.set(red,.8).tri([a[0],low,a[1]],[u,peak,v],[b[0],low,b[1]]);
    }
  }
  for (const [a,b,d,e,top] of plant)
    g.set('#d1cbb1',.78).box((a+b)/2,(24+top)/2,(d+e)/2,b-a,top-24,e-d);
  g.pop();
  return { lid: 1, bare: 1, y1: wall };
}
