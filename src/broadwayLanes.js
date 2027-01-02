// Three through lanes between the two bike lanes. The extra southbound
// lane gives way to a northbound turn pocket inside the yellow taper.
// Distances run north from Oak. See references/stripes/north.md.
export function broadwayLanes(r, at, along, bar, span) {
  const deck = r.br ? { br: true, height: (x,z) => along(r.dk,x,z)[1] + .075 } : null;
  const point = (s,v) => {
    // The deck edge is skew to both road segments. Finish the paint
    // on its own surface on either side of the drop to the approach.
    if (deck ? s === r.L : s === 0) {
      const dx = span.at(-3)-span.at(-6), dz = span.at(-2)-span.at(-5);
      const l = Math.hypot(dx,dz), gap = deck ? -.012 : .012;
      return [span.at(-3)/10+(dx*gap-dz*v)/l, span.at(-2)/10+(dz*gap+dx*v)/l];
    }
    const [x,z,dx,dz] = at(r,s);
    return [x-dz*v,z+dx*v];
  };
  function line(a,u,b,v,yellow=false,w=.16) {
    // Split at the bend so both bike stripes follow the deck.
    const bend = r.s[1];
    if (a < bend && bend < b) {
      const m = u + (v-u)*(bend-a)/(b-a);
      line(a,u,bend,m,yellow,w);
      line(bend,m,b,v,yellow,w);
    } else bar(...point(a,u),...point(b,v),w,deck,yellow ? 5 : 1);
  }
  const start = deck ? 16.4 : 0, end = deck ? r.L : r.L-13.15;
  for (const side of [-1,1]) line(start,side*5.18,end,side*5.18,false,.21);
  if (!deck) {
    for (const v of [-1.87,-1.57]) line(start,v,end,v,true);
    line(start,1.72,end,1.72);
    return;
  }

  for (let s=20.8; s<206; s+=12.2) line(s,-1.72,s+3.05,-1.72);
  line(256,1.72,end,1.72);

  // The two yellow lines separate and then rejoin on the opposite side.
  line(start,1.57,209,1.57,true);
  line(209,1.57,235,-1.87,true);
  line(235,-1.87,end,-1.87,true);
  line(start,1.87,236,1.87,true);
  line(236,1.87,258,-1.57,true);
  line(258,-1.57,end,-1.57,true);
  for (let s=214; s<255; s+=3.05) {
    const west = Math.max(-1.87,1.57-(s-209)*3.44/26);
    const east = Math.min(1.87,1.87-(s-236)*3.44/22);
    const rise = .42*(east-west);
    line(s,west,s+rise,Math.min(east,1.87-(s+rise-236)*3.44/22),true,.28);
  }
}
