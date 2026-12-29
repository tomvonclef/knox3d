// Dabney–Buehler. Local depth runs south along the connecting roof.
export const bayAngle = Math.atan2(.430, .903);
const s = Math.sin(bayAngle), c = Math.cos(bayAngle);
export const bayPoint = (u, t) => [-454 + c*u + s*t, 439 - s*u + c*t];
export const bayHeight = t => 31.01 + .2918*t;

export function baySurface(W) {
  const outline = W.city.parts.find(p => dabneyPart(p) === 'base')?.[0][0];
  if (outline) {
    for (let x = -483; x <= -369; x+=2) for (let z = 439; z <= 569; z+=2) {
      if (!inPlan(outline,x*10,z*10)) continue;
      const u = (x+454)*c - (z-439)*s, t = (x+454)*s + (z-439)*c;
      W.surf[((z+1024)>>1)*1024 + ((x+1024)>>1)] = surface(u,t);
    }
  }
  for (let x = -467; x <= -421; x += 2) for (let z = 439; z <= 481; z += 2) {
    const u = (x+454)*c - (z-439)*s, t = (x+454)*s + (z-439)*c;
    if (u < -12.9 || u > 12.3 || t < 7.3 || t > 38.5) continue;
    W.surf[((z+1024)>>1)*1024 + ((x+1024)>>1)] = t < 25.7 && Math.abs(u) <= 8 ? bayHeight(t) : 31.1;
  }
}

// Sections run along t, except the two east-west links which use u.
// The roof and the two-metre surface grid share the same break points.
export const membrane = 45.35;
export const well = [[-9.6,68.7],[-9.6,81.65],[6.55,81.65],[6.55,68.7]];
export const deck = 34.8, fanCenter = i => 103.65 + 3.8*i;
export const sections = [
  // North wings have a sloping outer skirt and a high, narrow shelf.
  { a: 5.6, b: 35.2, profile: [[-29.3,45.85],[-25.65,48.32],[-22.5,48.32]] },
  { a: 17.8, b: 59.2, profile: [[20.6,48.32],[23.6,48.32],[28,45.56]] },
  // Middle roofs and the set of gables facing the east service road.
  { a: 59.05, b: 98.85, profile: [[-20.65,45.7],[-15.7,49.14],[-10.1,45.5]] },
  { a: 59.6, b: 93.95, profile: [[6.55,47.85],[13.45,49.37],[19.95,45.6]] },
  { a: 93.95, b: 100.08, profile: [[7.4,45.6],[13.45,49.13],[18.5,46.05]] },
  { a: -10.1, b: 6.55, across: true, profile: [[81.65,49.61],[90.17,50.51],[93.27,48.51]] },
  // Taller southwest range and the lower return above the court.
  { a: 98.85, b: 132.28, profile: [[-20.7,49.22],[-15.95,52.78],[-10.05,49.1]] },
  { a: -10.05, b: 7.55, across: true, profile: [[106.32,45.67],[112.32,49.65],[117.92,45.85]] },
];

export function dabneyPart([rings, , top, , seed]) {
  if (seed !== 284) return;
  const x = rings[0][0];
  if (x === -3873 && top === 453) return 'base';
  if ((x === -4270 && top === 494) || (x === -4127 && top === 492) ||
      (x === -4248 && top === 501) || (x === -4129 && top === 493)) return 'upper';
}

function inPlan(ring,x,z) {
  let hit = false;
  for (let i = 0, j = ring.length-2; i < ring.length; j=i, i+=2) {
    const a = ring[i+1], b = ring[j+1];
    if ((a > z) !== (b > z) && x < ring[i] + (ring[j]-ring[i])*(z-a)/(b-a)) hit = !hit;
  }
  return hit;
}

function surface(u,t) {
  if (t >= 100.15 && u >= 10.85)
    return u >= 15.45 && u <= 22.55 && t >= 101.6 && t <= 132.2 ? 41.7 : deck;
  if (u > well[0][0] && u < well[2][0] && t > well[0][1] && t < well[2][1]) return 43.65;
  if (u > 7.6 && u < 12.5 && t > 49 && t < 57.5) return 49.4;
  for (const { a,b,across,profile } of sections) {
    const station = across ? u : t, q = across ? t : u;
    if (station < a || station > b) continue;
    for (let i = 1; i < profile.length; i++) {
      const [l,h] = profile[i-1], [r,k] = profile[i];
      if (q >= l && q <= r) return h + (k-h)*(q-l)/(r-l);
    }
  }
  return membrane;
}
