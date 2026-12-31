// West Jackson Avenue on either side of Gay. u increases toward State,
// v toward the storefronts. Heights in meters above the river, sampled
// along the road in the 2016 East Tennessee lidar (before reconstruction).
const yaw = .66, c = Math.cos(yaw), s = Math.sin(yaw);
export const jacksonPoint = (u,v) => [-6.2+c*u+s*v,-680.5-s*u+c*v];
const along = (x,z) => c*(x+6.2)-s*(z+680.5);
const across = (x,z) => s*(x+6.2)+c*(z+680.5);
const profile = [30.20,29.99,29.24,28.63,28.01,27.36,26.76,26.17,25.61,25.01,24.46];
function level(u) {
  const t = Math.min(10,Math.abs(u)/10), i = Math.min(9,Math.floor(t));
  return profile[i]+(profile[i+1]-profile[i])*(t-i);
}

// Keep generated parking, meters, utility poles and racks clear of
// the marked crossings and the stop line on the south approach.
export function gayJunction(x,z) {
  if (Math.abs(x+6)>20 || Math.abs(z+680)>20) return false;
  const v = across(x,z);
  return Math.abs(along(x,z)) < 11.6 && v > -6 && v < 11.5;
}

function cornerHeight(d,v) {
  if (v < 3.6 || d < 5.7) return 0;
  // Curved brick return with a lowered concrete apron at the stripes.
  const radius = Math.hypot(Math.max(0,8.5-d),6.4-v);
  if (radius > 2.8) return 0;
  return d > 7.25 && d < 9.75 ? .025+.115*Math.min(1,(v-3.6)/1.8) : .14;
}

export function rampSurface(x,z) {
  if (x < -92 || x > 80 || z < -750 || z > -610) return;
  const u = Math.abs(along(x,z)), v = across(x,z);
  if (u < 10 && v >= -4.25 && v <= 6.4) return level(u)+cornerHeight(u,v);
  if (u >= 9.99999 && u <= 100.00001 && v >= -4.25 && v <= 6.4)
    return level(u)+(v > 3.6 || v < -2.8 ? .14 : 0);
}

// Keep a vehicle length clear of the abutment and the two end piers.
// Includes the false detection at (-20.8,-677.8) on the former bank.
export function abutmentClearance(x,z) {
  const u = Math.abs(along(x,z)), v = across(x,z);
  return u < 61 && v > -11.6 && v < -4;
}

// The old height field interpolated from the lot to the buildings
// through the traffic lanes. Leave the lower apron below the slab.
export function rampGround(ground,half) {
  for (let x=-92;x<=80;x+=4) for (let z=-752;z<=-608;z+=4) {
    const u = along(x,z), v = across(x,z), d = Math.abs(u);
    if (d > 105 || v < -28 || v > 10) continue;
    const k = (z+half)/4*513+(x+half)/4;
    const h = level(d);
    const apron = u < 0 ? 24.12 : 23.64;
    // Separate the low apron from the crossing. The old 4 m grid
    // carried the intersection height out into the parking stalls.
    if (d < 24 && v < (d > 5 && d < 14 ? 1.3 : 4)) {
      const blend = Math.min(1,(v+28)/10,(24-d)/4);
      const lot = 23.91-.012*u+.009*v;
      ground[k] += Math.min(0,lot-ground[k])*blend;
      if (d < 20 || v < -9) continue;
    }
    if (v < -9) continue;
    // Blend into the south approach and the two at-grade ends.
    // Keep a full grid cell of support outside the slab ends.
    if (d < 14 || d >= 96) {
      const end = d < 14 ? h-.015 : h-.065-Math.max(0,d-100)*.05;
      const weight = Math.min(1,(105-d)/4,(v+9)/4,(10-v)/4);
      ground[k] += (end-ground[k])*weight;
      continue;
    }
    const drop = Math.min(1,(d-14)/5,(96-d)/9);
    const cap = v < 5 ? h-.1-drop*(h-.1-apron) : h-.12;
    ground[k] = Math.min(ground[k],cap);
  }
}

export function rampFixtureZone(x,z) {
  const d = Math.abs(along(x,z));
  return d >= 10 && d < 100 && Math.abs(across(x,z)) < 7;
}

export function rampLamps() {
  return [-90,-65,-40,-15,15,40,65,90].map(u => {
    const [x,z] = jacksonPoint(u,-4.06);
    return [x,level(u)+1.17,z,yaw,1];
  });
}

export function rampWalk() {
  const decks = [], fences = [];
  const point = (u,v,h) => {
    const [x,z] = jacksonPoint(u,v);
    return [x,h,z];
  };
  // Support both lanes even where the terrain is six meters below.
  for (let j=0;j<14;j++) {
    const v = -4.2+(j+.5)*.76;
    const stations = [-10,-8,-7,0,7,8,10];
    for (let k=1;k<stations.length;k++) {
      const a=stations[k-1], b=stations[k];
      decks.push([...point(a,v,level(a)+cornerHeight(Math.abs(a),v)),
        ...point(b,v,level(b)+cornerHeight(Math.abs(b),v)),.78]);
    }
  }
  fences.push([...jacksonPoint(-10,-3.5),...jacksonPoint(10,-3.5),22,7.4]);
  for (const sign of [-1,1]) for (let i=10;i<100;i+=10) {
    const a = sign*i, b = sign*(i+10);
    // Narrow strips keep the rounded ends from projecting into Gay.
    for (let j=0;j<14;j++) {
      const v = -4.2+(j+.5)*.76, curb = v < -2.8 || v > 3.6 ? .14 : 0;
      decks.push([...point(a,v,level(a)+curb),...point(b,v,level(b)+curb),.78]);
    }
    if (i<70) {
      fences.push([...jacksonPoint(a,1.52),...jacksonPoint(b,1.52),22,level(b)-22-.7]);
      const u=sign*i;
      fences.push([...jacksonPoint(u-.42,-3.68),...jacksonPoint(u+.42,-3.68),22,level(u)-22]);
    } else fences.push([...jacksonPoint(a,-3.95),...jacksonPoint(b,-3.95),22,level(b)-22]);
    fences.push([...jacksonPoint(a,-4.06),...jacksonPoint(b,-4.06),level(b),1.95]);
  }
  return [decks,fences];
}

export function drawRamps(G) {
  G.push(-6.2,0,-680.5,0,yaw);
  const concrete = () => G.set('#c4b59f',.92,0,0,15);
  // Sloping prisms with plumb ends. Keep the joints between bays flush.
  function span(a,b,l,r,base,top) {
    const p = (u,v,h) => [u,level(u)+h,v];
    const A=p(a,l,top), B=p(a,r,top), C=p(b,r,top), D=p(b,l,top);
    const E=p(a,l,base), F=p(a,r,base), H=p(b,r,base), I=p(b,l,base);
    G.quad(A,B,C,D).quad(E,I,H,F).quad(A,D,I,E).quad(B,F,H,C)
      .quad(A,E,F,B).quad(D,C,H,I);
  }
  // Stop line on the inbound South Gay lane, and a utility cover
  // just inside the east crossing, visible in the overhead reference.
  G.set('#eae8de',.88);
  span(0,3.38,5.75,6.12,.009,.021);
  G.set('#59524b',.73,.46).cyl(4.2,level(4.2)+.009,1.73,.345,.021,28,1,0,0,-.021);
  G.set('#3e3934',.8,.33).cyl(4.2,level(4.2)+.021,1.73,.295,.01,28,1,0,0,-.021);
  // The T intersection bears on a vertical abutment behind the end
  // of the viaduct. Return its sides into the recessed ramp bays.
  for (const a of [-10,0]) {
    G.set('#88847f',.95,0,0,15);
    span(a,a+10,-4.25,6.4,-.68,0);
    concrete();
    span(a,a+10,-3.5,-3.1,-7,-.68);
    span(a,a+10,-3.68,-3.05,-1.25,-.68);
    for (let j=0;j<2;j++) {
      const u=a+j*5;
      G.box(u,26.18,-3.61,.74,6.32,.52);
    }
  }
  for (const sign of [-1,1]) {
    // User aerial: two parallel zebra crossings, clear of the brick
    // roadway. Set each stripe on the actual transverse grade.
    const band = (l,r,v,w,y,t) => span(sign>0?l:-r,sign>0?r:-l,v,v+w,y,y+t);
    G.set('#ecebe2',.84);
    for (let j=0;j<13;j++) band(7.32,9.67,-3.01+j*.505,.265,.005,.014);
    // Only the inbound half of each ramp carries a stop bar.
    band(10.48,10.89,sign>0?-2.69:.46,2.96,.004,.015);
    // A rounded curb fans out into the southern sidewalk. Build
    // the depressed portion separately so a wheel can cross it.
    const slab = (a,b,l,r,y1,y2) => {
      const point = (d,v,h) => [sign*d,level(d)+h,v];
      const A=point(a,l,y1),B=point(b,r,y1),C=point(b,6.4,y2),D=point(a,6.4,y2);
      const E=point(a,l,-.01), F=point(b,r,-.01);
      if(sign>0) G.quad(A,D,C,B).quad(A,B,F,E);
      else G.quad(A,B,C,D).quad(A,E,F,B);
    };
    const edge = d=>6.4-Math.sqrt(Math.max(0,2.8**2-(8.5-d)**2));
    G.set('#b48169',.96,0,0,24);
    for (let i=0;i<12;i++) {
      const a=5.7+1.55*i/12,b=5.7+1.55*(i+1)/12;
      // The first corner is a single point on the southern seam.
      if (i===0) {
        const A=[sign*a,level(a)+.14,6.4], B=[sign*b,level(b)+.14,6.4];
        const D=[sign*b,level(b)+.14,edge(b)];
        if (sign>0) G.tri(A,B,D); else G.tri(A,D,B);
        continue;
      }
      slab(a,b,edge(a),edge(b),.14,.14);
    }
    slab(9.75,10,3.6,3.6,.14,.14);
    concrete();
    slab(7.25,9.75,3.6,3.6,.025,.14);
    G.set('#e8b439',.83);
    band(7.43,9.58,3.72,.46,.035,.023);
    for (let j=0;j<22;j++) for(let k=0;k<4;k++)
      G.cyl(sign*(7.49+j*.096),level(7.49+j*.096)+.061,3.78+k*.11,.022,.011,7);
    // Raised curb nosing, tapering to the flush access opening.
    concrete();
    for (let i=1;i<12;i++) {
      const a=5.7+1.55*i/12,b=5.7+1.55*(i+1)/12;
      G.bar([sign*a,level(a)+.125,edge(a)],[sign*b,level(b)+.125,edge(b)],.073,6);
    }
    // Narrow double yellow lines along the two brick slopes.
    for(let j=10;j<100;j+=10) {
      G.set('#d4a340',.87);
      for(const v of [.22,.47]) band(j,j+10,v,.093,.005,.009);
    }
    concrete().box(sign*9.81,26.13,-.86,.38,6.34,5.48);
    for (let i=10;i<100;i+=10) {
      const a=sign>0?i:-i-10, b=a+10;
      concrete();
      span(a,b,-4.25,6.4,-.68,-.08);
      span(a,b,-4.25,-2.8,-.08,.14);
      span(a,b,3.6,6.4,-.08,.14);
      // January 2021 photographs: dusky mauve on the west ramp, grayer and
      // browner on the east. Red is at most 1.8 times green in linear light.
      G.set(sign<0?'#584845':'#50453f',.93,0,0,31);
      span(a,b,-2.8,3.6,-.08,0);
      concrete();
      span(a,b,-4.24,-3.88,.14,.35);
      span(a,b,-4.26,-3.86,1.04,1.21);
      for (let j=0;j<32;j++) {
        const u=a+j*10/32;
        if (j%16===0) G.box(u,level(u)+.68,-4.06,.44,1.1,.42);
        else G.box(u,level(u)+.69,-4.06,.15,.74,.23);
      }
      // Open bays near Gay give way to a solid retaining wall downhill.
      const u=sign*i, h=level(u);
      if (i<70) {
        G.box(u,(h+22)/2,-3.68,.84,h-22,.96);
        G.box(u,h-.84,1,.97,.48,10.2);
        // Recessed masonry behind the open bays hides the cut in the
        // height grid while keeping the parking apron at its own level.
        G.set('#885343',.96,0,0,16);
        span(a,b,1.52,1.86,-7,-.68);
        concrete();
        for (const v of [-2.66,-1.1,.46]) span(a,b,v,v+.25,-.99,-.68);
      } else span(a,b,-4.19,-3.68,-3.9,-.68);
    }
    concrete().box(sign*100,level(100)+.68,-4.06,.44,1.1,.42);
  }
  G.pop();
}

// North Gay's two sidewalk traces extend into Jackson. End them at
// the north curb, including the west trace that dropped into the lot.
export function joinGayWalks(city) {
  for (const [p,w] of city.decks) {
    if (w !== 52) continue;
    if (p[0] === 30 && p[1] === -6854) p.splice(0,3);
    if (p[0] === -144 && p[1] === -6762) p.splice(0,6,-155,-6775,301,-183,-6808,302);
  }
}
