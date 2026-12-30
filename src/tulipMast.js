// The high mast on the grassy slope between I-40 and the Tulip ramp.
// Aerial registration, survey and estimates are in references/stripes.md.
const X=-892.85, Z=-520.93;
const circle=(a,r)=>[X+r*Math.cos(a),Z+r*Math.sin(a)];
const count=10, angle=i=>.15+i*2*Math.PI/count;

export function tulipLighting(W,pool) {
  pool(X,Z,61.15-W.groundAt(X,Z),.17,[1,.87,.68]);
}

export function tulipFooting(W) {
  const bottom=W.groundAt(X,Z)-.65, barriers=[];
  for (let i=0;i<8;i++) {
    barriers.push([...circle(i*Math.PI/4,.58),...circle((i+1)*Math.PI/4,.58),bottom,61-bottom]);
  }
  return barriers;
}

export function tulipMast(W,g) {
  const y=W.groundAt(X,Z), base=y+.43;
  g.set('#999990',.9,0,0,5).cyl(X,y-.11,Z,.58,1.08,12);
  g.set('#777b7c',.55,.6).cyl(X,base+.045,Z,.44,.09,12)
    .cyl(X,(base+61.95)/2,Z,.325,61.95-base,12,.38);
  // A lowered ring holds the ten outward-facing lamps beneath the hub.
  g.set('#8c908e',.5,.6).cyl(X,61.78,Z,.47,.42,12)
    .set('#c8cecc',.48,.42).cyl(X,62.025,Z,.52,.13,12,.72)
    .set('#777b7c',.5,.6).tor(X,61.34,Z,.94,.05,6,20);
  for (let i=0;i<count;i++) {
    const a=angle(i);
    g.push(X,0,Z,0,-a).set('#797f82',.53,.55)
      .bar([.08,61.35,0],[1.29,61.35,0],.055,6)
      .bar([.36,61.79,0],[.93,61.34,0],.032,5)
      .push(1.49,61.34,0,0,0,.22)
      .set('#acb3b4',.55,.35).box(0,0,0,.81,.28,.56)
      .set('#969da0',.5,.4).box(-.1,.16,0,.52,.08,.46)
      .set('#fff2d8',.4,0,.05,9).box(.025,-.17,0,.66,.08,.48)
      .pop().pop();
  }
}
