// Survey coordinates in pipeline/state_street.py. The projection has no
// columns in the roadway. Keep its walls above pedestrians and bicycles.
export const stagePart = p => p[4] === 82 && p[1] === 369 && p[0][0][0] === 3496;
export function underStage(x,z,y) {
  const u = .91309*(x-356)-.40776*(z+182), v = .40776*(x-356)+.91309*(z+182);
  return y < 36.9 && u > .6 && u < 8 && v > -17 && v < 16;
}

export function stage(G) {
  G.push(356,0,-182,0,.42);
  // Join the existing fly loft behind the street wall. The three vents
  // line up on the old side of the join.
  G.set('#ad9781').box(3.15,49.1,-.6,6.9,24.4,30.4);
  G.set('#776f65').box(3.25,37.12,-.6,6.8,.44,30.48);
  G.set('#9a9a96').box(-.98,61.18,-.6,15.4,.24,30.52);
  G.set('#b4aba0');
  for (const u of [-8.56,6.58]) G.box(u,61.52,-.6,.23,.72,30.6);
  for (const v of [-15.75,14.55]) G.box(-.99,61.52,v,15,.72,.23);
  for (const v of [-11,-1.6,8]) {
    G.set('#67635d').cyl(-1.1,61.8,v,.76,1,16);
    G.set('#bbb6ac').cyl(-1.1,62.38,v,.98,.32,16,.72);
  }
  G.pop();
}

export function podium(G) {
  G.push(444,0,115,0,.42);
  // Recess the infill behind the three surveyed slab edges. Pier spacing
  // and finish are estimates. The tower continues through the deck.
  G.set('#615f5b').box(29.55,25.35,1,21.1,12.3,33.2);
  G.set('#bcb7ad');
  for (const y of [22.55,25.3,28.05,30.85]) G.box(29.85,y,1,21.7,.52,34);
  for (let i=0;i<=6;i++) G.box(40.32,25.35,-15.66+i*5.55,.64,12.3,.58);
  for (const v of [-15.66,17.66]) for (let u=19.4;u<40;u+=5.25)
    G.box(u,25.35,v,.6,12.3,.64);
  G.set('#b8b4ab').box(29.85,31.43,1,21.74,.54,34.04);
  G.set('#c8c2b7').box(40.54,31.97,1,.32,.66,34);
  for (const v of [-15.83,17.83]) G.box(29.85,31.97,v,21.7,.66,.32);
  G.pop();
}
