// Three parallel bays at the east end of Riverfront Way. Along the
// street toward the dead end, then uphill toward East Hill Avenue.
const c = Math.sqrt(.75), x0 = 965.55, z0 = 19.67;
const point = (u, v) => [x0 + c*u - .5*v, z0 - .5*u - c*v];
const local = (x, z) => [c*(x-x0) - .5*(z-z0), -.5*(x-x0) - c*(z-z0)];
const apron = [2.6, 22.35, 3.85, 7.25];
const grade = (u, v) => 28.375 + .00617*u + .02355*v;

// The 4 m grid smoothed the bank over the parking spaces. Lower the
// affected vertices toward the plane fitted to the 2016 survey. Ease
// back into the bank beyond the uphill edge of the pavement.
export function gradeRiverfrontParking(W) {
  const [start, end, near, far] = apron;
  for (let z = 0; z <= 16; z += 4) for (let x = 964; x <= 984; x += 4) {
    const [u, v] = local(x, z);
    if (u < 2 || u > 26 || v < 3 || v > 10) continue;
    const k = (z + 1024)/4 * 513 + (x + 1024)/4;
    W.ground[k] = grade(u, v) + .53 * Math.max(v - 9, 0);
  }
  for (const step of [2, 4]) {
    for (let z = step/2; z < 20; z += step) for (let x = 964 + step/2; x < 988; x += step) {
      const [u, v] = local(x, z);
      if (u < start || u > end || v < near || v > far) continue;
      if (step === 2) W.surf[((z + 1024) >> 1) * 1024 + ((x + 1024) >> 1)] = W.groundAt(x, z);
      else {
        const k = W.cell(x, z);
        W.navH[k] = W.groundAt(x, z);
        if (W.cost0[k] === 22) W.cost0[k] = 13;
      }
    }
  }
}

// Extend the parking surface up to the bank without changing the road
// ribbon. The aerial's outer line runs slightly oblique to the street.
export const riverfrontApron = `
 if(w.x>962. && w.x<986. && w.y>0. && w.y<18.){
   vec2 d=w-vec2(${x0},${z0});
   float u=dot(d,vec2(${c},-.5)), v=dot(d,vec2(-.5,-${c}));
   float pad=min(min(u-${apron[0]},${apron[1]}-u),min(v-${apron[2]},${apron[3]}-v));
   if(pad>-.25){ L.g=max(L.g,pad); L.b=min(L.b,-pad); sX=-3.; kd=0.; }
 }`;

export function riverfrontParkingLines(bar) {
  const ends = [3, 8.55, 15, 21.9], uphill = u => 7.03 - .016*u;
  const stripe = (a, b) => bar(...a, ...b, .1, null, 2);
  for (const u of ends) stripe(point(u, 4.42), point(u, uphill(u)));
  stripe(point(ends[0], 4.42), point(ends.at(-1), 4.42));
  // Split the uphill stripe where the bank changes slope at z=4 and x=980.
  const across = [ends[0], (z0 - 4 - 7.03*c) / (.5 - .016*c),
    (980 - x0 + 7.03/2) / (c + .008), ends.at(-1)];
  for (let i = 1; i < across.length; i++) {
    const a = across[i-1], b = across[i];
    stripe(point(a, uphill(a)), point(b, uphill(b)));
  }
}
