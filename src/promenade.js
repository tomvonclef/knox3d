// Promenade Garage, State Street. The two crowned parking aisles meet on
// transverse ramps at the ends. Coordinates and heights in references/parking.md.
const x0 = 239.4, z0 = -400.8, u = .9125, v = .409;
const east = ([x,z]) => (x-x0)*u - (z-z0)*v;
const south = ([x,z]) => (x-x0)*v + (z-z0)*u;
const north = -56.7, southEnd = 61.5, divider = .95;
const upper = e => 33.73 + .021*e, lower = e => 32.11 - .019*e;
function crossing(west, eastEnd) {
  const grade = (lower(eastEnd) - upper(west)) / (eastEnd - west);
  return {west, eastEnd, y: e => upper(west) + (e - west)*grade};
}
const first = crossing(-4.4, 11.9), last = crossing(-6.7, 9.4);
const side = e => e < divider ? upper(e) : lower(e);

function height(x,z) {
  const e = east([x,z]), s = south([x,z]);
  const turn = s < north ? first : s > southEnd ? last : null;
  return turn && e > turn.west && e < turn.eastEnd ? turn.y(e) : side(e);
}

const isDeck = p => p[4] === 824 && p[0][0].length === 8 && p[0][0][0] === 2250 && p[0][0][1] === -4693;
const corners = p => Array.from({length:4}, (_,i) => p[0][0].slice(2*i,2*i+2).map(a => a/10));

export function promenadeDeck(part, seedAt) {
  if (!isDeck(part)) return;
  // Keep the four surveyed outside edges exactly. Clip each ramp to the
  // end wall and use the same corner points on both adjoining slabs.
  const [ne,se,sw,nw] = corners(part);
  const edge = (a,b,e) => a.map((c,i) => c + (b[i]-c)*(e-east(a))/(east(b)-east(a)));
  const point = (e,s) => [x0 + (u*e+v*s)/(u*u+v*v), z0 + (u*s-v*e)/(u*u+v*v)];
  const [a,b,c,d] = [edge(nw,ne,first.west), point(first.west,north), point(first.eastEnd,north), edge(nw,ne,first.eastEnd)];
  const [f,g,h,j] = [edge(sw,se,last.west), point(last.west,southEnd), point(last.eastEnd,southEnd), edge(sw,se,last.eastEnd)];
  const n = point(divider,north), s = point(divider,southEnd);
  function plane(ring, y) {
    const k = y(1)-y(0), B = k*u, C = -k*v;
    return [[ring], (x,z) => y(east([x,z])), y(0)-B*x0-C*z0, B, C];
  }
  return {seedAt, at:height, soffit:true, split:[
    plane([nw,a,b,n,s,g,f,sw], upper), plane([ne,se,j,h,s,n,c,d], lower),
    plane([a,d,c,n,b], first.y), plane([g,s,h,j,f], last.y)
  ]};
}

export function promenadeLevels(W) {
  const part = W.city.parts.find(isDeck);
  if (!part) return;
  const ring = corners(part);
  for (let x = 197; x < 282; x += 2) for (let z = -469; z < -331; z += 2) {
    if (!ring.every(([a,b],i) => {
      const [c,d] = ring[(i+1)%4];
      return (x-a)*(d-b) <= (z-b)*(c-a);
    })) continue;
    const k = (z+1023)/2*1024 + (x+1023)/2;
    if (W.surf[k] > 31 && W.surf[k] < 34) W.surf[k] = height(x,z);
  }
}

// Keep the citywide draws for model, heading and tint. The Cars filter
// drops invalid positions after those draws. Leave both turns clear.
export function promenadeParking(spots) {
  for (const p of spots) {
    const [x,z,,y] = p;
    if ((y !== 33 && y !== 31.9) || x < 197 || x > 282 || z < -470 || z > -331) continue;
    const e = east(p), s = south(p);
    if (Math.abs(e) > 16 || Math.abs(s) > 69) continue;
    p[3] = s < north + 1.3 || s > southEnd - 1.3 || Math.abs(e-divider) < 2.8 ? -99 : side(e);
  }
}
