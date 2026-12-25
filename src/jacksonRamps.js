// West Jackson Avenue on either side of Gay. u increases toward State,
// v toward the storefronts. Heights in metres above the river, sampled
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

export function rampSurface(x,z) {
  if (x < -92 || x > 80 || z < -750 || z > -610) return;
  const u = Math.abs(along(x,z)), v = across(x,z);
  if (u < 10 && v >= -4.25 && v <= 6.4) return level(u);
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
    if (d < 24 && v < 4) {
      const blend = Math.min(1,(v+28)/10,(24-d)/4);
      const lot = 23.91-.012*u+.009*v;
      ground[k] += Math.min(0,lot-ground[k])*blend;
      if (d < 20 || v < -9) continue;
    }
    if (v < -9) continue;
    // Blend into the south approach and the two at-grade ends.
    // Keep a full grid cell of support outside the slab ends.
    if (d < 14 || d >= 96) {
      const end = d < 14 ? Math.min(30.2,30.2-.073*(d-7)) : h-.065-Math.max(0,d-100)*.05;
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
  // Support both lanes even where the terrain is six metres below.
  for (let j=0;j<14;j++) {
    const v = -4.2+(j+.5)*.76;
    for (const a of [-10,0])
      decks.push([...point(a,v,level(a)),...point(a+10,v,level(a+10)),.78]);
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
  // The T intersection bears on a vertical abutment behind the end
  // of the viaduct. Return its sides into the recessed ramp bays.
  for (const a of [-10,0]) {
    G.set('#77716a',.95,0,0,15);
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
    concrete().box(sign*9.81,26.13,-.86,.38,6.34,5.48);
    for (let i=10;i<100;i+=10) {
      const a=sign>0?i:-i-10, b=a+10;
      concrete();
      span(a,b,-4.25,6.4,-.68,-.08);
      span(a,b,-4.25,-2.8,-.08,.14);
      span(a,b,3.6,6.4,-.08,.14);
      G.set('#965640',.91,0,0,31);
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
