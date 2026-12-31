// Southwest corner of 12th and Laurel. The footprint includes the two
// projecting bays. The recessed entrance between them has its own canopy.
const angle = 23.8*Math.PI/180, c = Math.cos(angle), s = Math.sin(angle);
const local = (x,z) => [(x+592.6)*c-(z-138.3)*s,(x+592.6)*s+(z-138.3)*c];
const matches = ([[p], , , ,seed]) => seed === 636 && p[0] === -5926 && p[1] === 1383;

const west = -1.43, east = 15.94, north = 3, south = 21.69;
const eave = 45.8, peak = 49, ridge = 7.35, start = 12.12, end = 13.8;
const wings = [[-.31,5.48],[8.66,14.31]];
const stacks = [[.35,7.17,49.4],[14.48,7.12,49.35]];
const front = v => eave + .18*(v-north);
const canopy = v => 42.58+.18*v;

function level(u,v) {
  for (const [x,z,height] of stacks) if (Math.abs(x-u) < .56 && Math.abs(z-v) < .74) return height;
  if (u >= -2.48 && u < west && v >= 7.35 && v <= 15) return eave;
  if (u < west || u > east || v > south || v < -.26) return;
  if (v < north) {
    if (v >= 2.5 || (v >= 2 && (u < 5.48 || u > 8.66)) || wings.some(([a,b]) => u >= a && u <= b)) return front(v);
    if (u > wings[0][1] && u < wings[1][0]) return canopy(v);
    return;
  }
  return eave+(peak-eave)*Math.min((u-west)/(ridge-west),(east-u)/(east-ridge),
    (v-north)/(start-north),(south-v)/(south-end));
}

export function laurelLevels(W) {
  const part = W.city.parts.find(matches);
  if (!part) return;
  part[2] = 458;
  part[6] = 32;
  for (let x = -595; x <= -569; x += 2) for (let z = 131; z <= 159; z += 2) {
    const h = level(...local(x,z));
    if (h !== undefined) W.surf[(z+1023)/2*1024+(x+1023)/2] = h;
  }
}

export function laurelHip(part, g, spans, facade) {
  if (!matches(part)) return false;
  const ring = part[0][0], bottom = part[1]/10-1.5;
  const trim = () => g.set('#ded9ce',.87), roof = () => g.set('#a59f94',.9);
  g.push(-592.6,0,138.3,0,angle);
  // Keep the complete mapped walls, including the bay facing 12th.
  for (let i = 0; i < ring.length; i += 2) {
    const j = (i+2)%ring.length;
    const a = [ring[i]/10,ring[i+1]/10], b = [ring[j]/10,ring[j+1]/10];
    const [u,v] = local(...a), [x,z] = local(...b);
    const h = Math.min(eave, front(v), front(z))-.16;
    facade(a,b,bottom,h);
    if (Math.hypot(u-x,v-z) >= 6) g.recordWall(spans,u,v,x,z,bottom,h);
    trim().quad([u,h,v],[u,Math.min(eave,front(v)),v],[x,Math.min(eave,front(z)),z],[x,h,z]);
  }
  const A = [west,eave,north], B = [east,eave,north];
  const C = [east,eave,south], D = [west,eave,south];
  const P = [ridge,peak,start], Q = [ridge,peak,end];
  roof().tri(A,P,B).quad(B,P,Q,C).tri(C,Q,D).quad(D,Q,P,A);
  // Low pitches on the two bays and the small walk-in canopy.
  const panel = (a,b,v,z,h) => {
    const F = [a,h(v),v], G = [a,h(z),z], H = [b,h(z),z], J = [b,h(v),v];
    const [f,k,l,j] = [F,G,H,J].map(([x,y,w]) => [x,y-.13,w]);
    if (h === canopy) g.set('#575865',.9);
    else roof();
    g.quad(F,G,H,J);
    trim().quad(f,j,l,k).quad(f,F,J,j).quad(k,G,F,f).quad(j,J,H,l);
  };
  panel(west,east,2.5,north,front);
  panel(west,5.48,2,2.5,front);
  panel(8.66,east,2,2.5,front);
  for (const [a,b] of wings) panel(a,b,-.26,2,front);
  panel(5.32,8.82,-.26,2.59,canopy);
  trim().box(-1.955,eave-.08,11.175,1.05,.16,7.65);
  const low = ([x,y,z]) => [x,y-.16,z];
  trim().quad(low(A),low(B),low(C),low(D));
  for (const [a,b] of [[B,C],[C,D],[D,A]]) {
    trim().quad(low(a),a,b,low(b));
  }
  for (const [u,v,y] of stacks) {
    g.set('#ab795a',.9).box(u,(45.56+y)/2,v,.94,y-45.84,1.29);
    trim().box(u,y-.07,v,1.12,.14,1.48);
  }
  g.pop();
  return true;
}
