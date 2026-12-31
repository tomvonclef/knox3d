// Basler's upstream access. Coordinates are local to the boathouse.
// The shore gangway passes UNDER the launch ramp, beside the fixed walk.
export function baslerAccess(deck, rail, g) {
  const landing = 1.18;
  const guard = (u,v,x,z) => rail(u,landing,v,x,landing,z);

  // The fixed walk has two wider berthing heads and two inboard returns.
  // Leave the inward opening clear for the diagonal gangway.
  deck(11.4,landing,-73.65,11.4,landing,-10.35,2.8,.28);
  deck(14,landing,-73.65,14,landing,-70.1,2.4,.28);
  // The rails clip the corners of this head. Fit the walk strips inside
  // the actual chamfers, leaving less than 10 cm error along each edge.
  if (g) {
    const a=[10,landing,-73.65], b=[15.2,landing,-73.65];
    const p=[10.98,landing,-74.8], q=[14.38,landing,-74.8];
    const low=([u,h,v])=>[u,h-.28,v];
    g.set('#b8af9e',.84).quad(a,b,q,p).quad(low(p),low(q),low(b),low(a));
    for (const [i,j] of [[b,q],[q,p],[p,a]]) g.quad(i,low(i),low(j),j);
  } else {
    for (let i=0;i<6;i++) {
      const t=(i+.5)/6, v=-73.65-1.15*i/6;
      deck(12.6+.08*t,landing,v,12.6+.08*t,landing,v-1.15/6,5.2-1.8*t);
    }
  }
  deck(14,landing,-43.55,14,landing,-38.75,2.4,.28);
  deck(9.35,landing,-36.9,9.35,landing,-32.65,1.3,.28);
  deck(9.08,landing,-16.8,9.08,landing,-10.35,1.84,.28);
  for (const [a,b] of [
    [[10,-44.15],[10,-73.65]], [[10,-73.65],[10.98,-74.8]],
    [[10.98,-74.8],[14.38,-74.8]], [[14.38,-74.8],[15.2,-73.65]],
    [[15.2,-73.65],[15.2,-70.1]], [[15.2,-70.1],[12.8,-70.1]],
    [[12.8,-70.1],[12.8,-43.55]], [[12.8,-43.55],[15.2,-43.55]],
    [[15.2,-43.55],[15.2,-38.75]], [[15.2,-38.75],[12.8,-38.75]],
    [[12.8,-38.75],[12.8,-10.35]], [[12.8,-10.35],[8.16,-10.35]],
    [[8.16,-10.35],[8.16,-16.8]], [[8.16,-16.8],[10,-16.8]],
    [[10,-16.8],[10,-32.65]], [[10,-32.65],[8.7,-32.65]],
    [[8.7,-32.65],[8.7,-36.9]], [[8.7,-36.9],[10,-36.9]],
    [[10,-36.9],[10,-41.2]]
  ]) guard(...a,...b);

  // Level shore seat extends into the 4 m terrain grid. Keep the sloping
  // link square to its centreline and tuck the flat toe below its skew end.
  deck(-6.8,2.97,-53.336,-3.4,2.95,-51.16,2.4,.35);
  deck(-3.4,2.95,-51.16,9.25,landing,-43.064,2.4);
  for (let i=0;i<7;i++) {
    const v=-44.15+i*.42;
    const edge=Math.max(8.56,9.25-.64*(v+.42+43.064));
    deck(edge,1.17,v+.21,10,1.17,v+.21,.42,.27);
  }
  rail(-2.75,2.95,-52.17,9.9,landing,-44.074);
  rail(-4.05,2.95,-50.15,8.6,landing,-42.054);
  guard(8.6,-42.054,10,-41.2);
  guard(9.9,-44.074,10,-44.15);

  // Rowing launch. The straight run from the terrace bends out into a
  // narrower movable gangway. Its toe rises with the river in this model.
  deck(7.765,4.02,-43,7.765,4.02,-46.5,2.57);
  deck(7.765,4.02,-46.5,7.765,.62,-72.5,2.57);
  deck(7.765,.64,-72.16,10.97,.37,-83.67,1.94,.19);
  for (const side of [-1,1]) {
    const u = 7.765+side*1.285;
    rail(u,4.02,-43,u,4.02,-46.5);
    rail(u,4.02,-46.5,u,.62,-72.5);
    const x=7.765+side*.934, z=-72.16+side*.26;
    rail(u,.62,-72.5,x,.64,z);
    rail(x,.64,z,10.97+side*.934,.37,-83.67+side*.26);
  }

  // The long float is offset from the building axes. A narrower last
  // section keeps the shore corner clear of the railway bridge cutwater.
  deck(12.84,.34,-82.79,20.73,.34,-125.06,7.2,.31,'#c2bcaf');
  const length=Math.hypot(7.89,42.27), c=42.27/length, s=7.89/length;
  const a=20.73+c*1.64, b=-125.06+s*1.64;
  deck(a,.34,b,a+s*4.4,.34,b-c*4.4,3.92,.31,'#c2bcaf');

  if (g) {
    // The isolated post and its shoreward brace show in both flights.
    // Keep the fitting at the inboard edge, clear of the walking line.
    g.set('#837e73',.68,.25).cyl(8.67,.24,-99.36,.23,3.32,10);
    g.set('#a8a598',.61,.34).bar([8.67,1.71,-99.36],[12.27,.46,-98.69],.13);
    const pile = (u,v,h,r=.18) => g.set('#71685a',.91).cyl(u,h/2-.84,v,r,h+1.25,8);
    for (const v of [-72.3,-65.7,-59.5,-53.3,-47.1,-41.2,-34.8,-28.7,-22.6,-16.5,-11.3]) {
      for (const u of [10.38,12.4]) pile(u,v,landing);
    }
    for (const v of [-72.3,-41.2]) pile(14.72,v,landing);
    for (const u of [-3.65,2.8,8.5]) {
      pile(u,-48.984+.64*u,Math.min(2.95,2.95-1.77*(u+3.4)/12.65),.23);
    }
    for (const v of [-47.4,-53.5,-59.6,-65.7,-71.8]) {
      const h = 4.02+3.4*(v+46.5)/26;
      for (const u of [6.86,8.67]) pile(u,v,h);
    }
  }
}
