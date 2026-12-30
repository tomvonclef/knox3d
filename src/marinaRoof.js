// The covered slips at Volunteer Landing. Preserve the footprint and
// open sides. The small hipped roof east of the slips is separate.
export function marinaCanopy([[p],,,[style],seed]) {
  return seed===554 && style===8 && p[0]===7474 && p[1]===2495;
}

export function marinaRoofLevels(W) {
  const part = W.city.parts.find(marinaCanopy);
  if (!part || part[2]!==51 || part[6]) return;
  const angle = Math.atan2(30.6,14.2), s = Math.sin(angle), c = Math.cos(angle);
  // Keep the existing 60 cm canopy section below the new eaves.
  part[1] = 36;
  part[2] = 42;
  part[6] = 11;
  part[7] = [1,angle*180/Math.PI,0,...part[5]];
  // Match the ordinary gable in city.js, including its 42 cm overhang.
  const half = (23*s+10.6*c)/2, length = Math.hypot(30.6,14.2)/2+Math.abs(23*c-10.6*s)/2;
  for (let z=249; z<=291; z+=2) for (let x=723; x<=763; x+=2) {
    const u = Math.abs((x-743)*s-(z-270.1)*c);
    const v = Math.abs((x-743)*c+(z-270.1)*s);
    const k = (z+1023)/2*1024+(x+1023)/2;
    if (u<=half+.42 && v<=length+.42) W.surf[k] = 5.3-1.1*u/half;
    // Six cells from the old flat lid extend beyond the new roof.
    else if (u<half+1.5 && v<length+1.5 && Math.abs(W.surf[k]-5.09)<.005)
      W.surf[k] = W.groundAt(x,z);
  }
}
