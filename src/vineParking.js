// West Vine. Distances along and across the aisle, in meters. Both
// banks bend, especially at the east end. See references/parking.md.
const c = Math.cos(.395), s = Math.sin(.395);
const at = (u, v) => [-62.4 + u*c + v*s, -538.6 - u*s + v*c];

export function vineParking() {
  const lines = [];
  // Short pieces keep the paint close to the folded ground mesh.
  const stripe = (a, b, x, z) => {
    const n = Math.ceil(Math.hypot(x-a,z-b)/.72);
    const p = i => at(a+(x-a)*i/n, b+(z-b)*i/n);
    for (let i = 0; i < n; i++) lines.push([...p(i), ...p(i+1)]);
  };
  for (let i = 0; i <= 34; i++) {
    const u = -61.5 + 2.6*i;
    const v = -8.45 + Math.max(0,-u-12)*.045 + Math.max(0,u-2)*.144;
    const lean = u < -13 ? .47 : u < 2 ? .67 : 1.16;
    // Leave the inside of the bend free as the aisle turns east.
    const length = Math.min(5.32, 6.15-.113*Math.max(u,0));
    stripe(u,v,u-lean,v+length);
  }
  for (let i = 0; i <= 29; i++) {
    const u = -50.2 + 2.59*i;
    const v = 10.12 + Math.max(0,-u-7)*.04;
    stripe(u,v,u+.48,v-5.38);
  }
  // The eastern corner holds a triangular hatch, beyond the last car.
  for (let i = 0; i < 7; i++) {
    const u = 48.6 + .95*i, v = 7.48 - .62*i;
    stripe(u,v,55.25,v + (55.25-u)*.31);
  }
  return lines;
}
