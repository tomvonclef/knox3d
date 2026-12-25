// Dabney–Buehler. Local depth runs south along the connecting roof.
export const bayAngle = Math.atan2(.430, .903);
const s = Math.sin(bayAngle), c = Math.cos(bayAngle);
export const bayPoint = (u, t) => [-454 + c*u + s*t, 439 - s*u + c*t];
export const bayHeight = t => 31.01 + .2918*t;

export function baySurface(W) {
  for (let x = -467; x <= -421; x += 2) for (let z = 439; z <= 481; z += 2) {
    const u = (x+454)*c - (z-439)*s, t = (x+454)*s + (z-439)*c;
    if (u < -12.9 || u > 12.3 || t < 7.3 || t > 38.5) continue;
    W.surf[((z+1024)>>1)*1024 + ((x+1024)>>1)] = t < 25.7 && Math.abs(u) <= 8 ? bayHeight(t) : 31.1;
  }
}
