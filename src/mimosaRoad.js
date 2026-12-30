// The 2025 double yellow drifts southeast of the mapped line as it
// climbs past the garage. u increases uphill, v points to the railway.
const length = Math.hypot(146,65.3), c = 146/length, s = 65.3/length;
const along = (x,z) => (x-607.57)*c-(z-912.28)*s;
const across = (x,z) => (x-607.57)*s+(z-912.28)*c;

function ease(t) {
  t = Math.max(0,Math.min(t,1));
  return t*t*(3-2*t);
}

// The two tapers end before the driveways at either end of the block.
function shift(u) {
  return (2.58+.0115*u)*ease((u+93)/18)*ease((21-u)/32);
}

export function mimosaPoint(x,z) {
  const d = shift(along(x,z));
  return [x+s*d,z+c*d];
}

// The narrow edge stripes need their own closely spaced samples
// where the bank starts to rise above the northern gutter.
export function mimosaLines(vert,groundAt) {
  for (const offset of [-3.43,3.22]) {
    let prev;
    for (let u=-91; u<=-11; u++) {
      const row = [-.065,.065].map(h => {
        const v = shift(u)+offset+h;
        const x = 607.57+c*u+s*v, z = 912.28-s*u+c*v;
        return [x,groundAt(x,z)+.055,z,[h,0,.065,-1],[0,0,0,0]];
      });
      if (prev) for (const k of [0,1,3,0,3,2]) vert(...(k<2 ? prev : row)[k%2]);
      prev = row;
    }
  }
}

// Leave the walking surface and blocked cells intact. Move the
// low-cost street cells onto the asphalt at their 4 m centers.
export function mimosaStreet(W) {
  for (let x=518; x<634; x+=4) for (let z=894; z<962; z+=4) {
    const u = along(x,z), v = across(x,z);
    if (u<=-93 || u>=21 || Math.abs(v)>8) continue;
    const k = W.cell(x,z);
    if (!W.cost0[k]) continue;
    const d = v-shift(u);
    if (Math.abs(d)<4.25) W.cost0[k] = 10;
    else if (u < -10 && d > -7.24 && d < -4.25) {
      W.cost0[k] = d > -5.62 && d < -4.46 ? 17 : 13;
    } else if (Math.abs(v)<4.25) W.cost0[k] = 13;
  }
}

// Keep the earlier no-parking strip on the new north sidewalk too.
export function onMimosa(x,z) {
  if (x<516 || x>634 || z<891 || z>962) return false;
  const u = along(x,z), v = across(x,z);
  return u > -93 && u < 21 && v > 0 && v < shift(u)+5.55;
}

// Apply the same curb to the road material and the paint shader.
export const mimosaKerb = `
float mimosaKerb(vec2 w, float mapped) {
 if(w.x<515. || w.x>636. || w.y<889. || w.y>964.) return mapped;
 vec2 d=w-vec2(607.57,912.28);
 float u=dot(d,vec2(${c},-${s})), v=dot(d,vec2(${s},${c}));
 if(u<=-93. || u>=21. || abs(v)>8.) return mapped;
 float blend=smoothstep(-93.,-75.,u)*(1.-smoothstep(-11.,21.,u));
 return mix(mapped,4.25-abs(v-(2.58+.0115*u)),blend);
}
`;

// A narrow grass strip separates the concrete path from the gutter.
export const mimosaWalk = `
 if(w.x>519. && w.x<610. && w.y>901. && w.y<958.){
   vec2 d=w-vec2(607.57,912.28);
   float u=dot(d,vec2(${c},-${s})), v=dot(d,vec2(${s},${c}))-(2.58+.0115*u)*smoothstep(-93.,-75.,u);
   float ends=min(u+93.,-10.-u);
   if(ends>0. && v < -4.25 && v > -8.){
     float walk=min(ends,.81-abs(v+6.43));
     float verge=min(ends,min(-v-4.46,v+5.62));
     L.b=min(max(L.b,verge),-walk);
     L.g=min(L.g,-max(walk,verge));
   }
 }
`;
