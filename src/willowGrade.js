// Willow Avenue under the James White exit. The survey labels the
// elevated ramp as ground. Fit only the lower returns on the two
// approaches and ease into the banks. See references/east-side/summit-hill-and-hall-of-fame.md.
export function willowGrade(W,half) {
  function offset(x,z) {
    return z+793+(x-351.6)*(x<351.6 ? .312 : .487);
  }
  for (let z=-816; z<=-772; z+=4) for (let x=344; x<=368; x+=4) {
    const d = offset(x,z);
    const grade = 20.268-.0146*(x-356)+.0158*d;
    const k = (z+half)/4*513+(x+half)/4;
    const blend = Math.min(1,Math.max(0,(18-Math.abs(d))/10));
    W.ground[k] -= blend*Math.max(0,W.ground[k]-grade);
  }

  // The walking grid follows Willow. The upper surface grid must
  // still catch rain on the exit ramp, whose deck is above 27 m.
  for (let z=-818; z<=-770; z+=4) for (let x=342; x<=370; x+=4) {
    if (Math.abs(offset(x,z))>=21) continue;
    const k = W.cell(x,z);
    if (W.navH[k]<27) W.navH[k] = Math.min(W.navH[k],W.groundAt(x,z));
    for (const u of [x-1,x+1]) for (const v of [z-1,z+1]) {
      const j = (v+half-1)/2*1024+(u+half-1)/2;
      if (W.surf[j]<27) W.surf[j] = W.groundAt(u,v);
    }
  }
}
