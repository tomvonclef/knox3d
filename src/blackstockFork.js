import outline from './forkPavement.json' with { type: 'json' };
import { terrainLine } from './parkwayBend.js';

export function forkTraffic(x, z) {
  if (x < -814 || x > -752 || z < -830 || z > -730) return;
  for (const ring of [outline.ramp, outline.verge]) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a,b] = ring[i], [c,d] = ring[j];
      if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) hit = !hit;
    }
    if (hit) return ring === outline.ramp;
  }
}

export function forkPaint(vert, groundAt) {
  const line = terrainLine(vert, groundAt);
  // The through lane and loop meet the edge lines on the viaduct.
  line([
    [-811.516, -828.308], [-809.5, -823.25], [-807.75, -818.0], [-804.75, -804.67],
    [-802.75, -796.67], [-800.17, -786.0], [-797.67, -775.33], [-795.17, -764.67],
    [-793.67, -758.42], [-792.25, -752.42], [-790.67, -746.42], [-788.83, -740.42],
    [-787.58, -735.5], [-786.297, -732.742]
  ], .15, 5);
  line([
    [-808.494, -828.998], [-806.08, -823.92], [-804.17, -818.0], [-801.17, -804.67],
    [-799.25, -796.67], [-796.67, -786.0], [-794.0, -775.33], [-791.5, -764.67],
    [-790.08, -759.33], [-788.5, -754.17]
  ], .15);
  line([
    [-753.349, -814.005], [-759.08, -810.33], [-763.83, -807.33], [-770.25, -802.0],
    [-774.75, -796.67], [-778.0, -791.33], [-780.33, -786.0], [-781.75, -780.67],
    [-782.83, -775.33], [-783.5, -770.0], [-783.92, -764.67], [-783.92, -759.33],
    [-783.5, -752.42], [-782.67, -746.42], [-781.33, -740.42], [-780.239, -735.361]
  ], .15);
  line([
    [-754.149, -817.0], [-761.58, -814.83], [-767.17, -811.58], [-772.25, -807.33],
    [-776.25, -802.92], [-779.42, -798.08], [-783.5, -791.33], [-785.67, -786.0],
    [-786.92, -780.67], [-787.92, -775.33], [-788.58, -770.0], [-789.0, -764.67],
    [-788.92, -759.33], [-788.5, -754.17]
  ], .15);
  line([
    [-788.5, -754.17], [-787.83, -750.0], [-786.83, -746.17], [-785.33, -740.42],
    [-783.268, -734.052]
  ], .15);
  // Three chevrons, tips pointing back towards the sign.
  line([[-793.5, -773.08], [-790.75, -771.17], [-788.33, -772.58]], .48);
  line([[-792.17, -767.33], [-790.17, -765.75], [-788.83, -767.0]], .48);
  line([[-790.5, -761.0], [-789.33, -760.17], [-788.92, -760.83]], .48);
}

// East of the Blackstock ramps. Positions in the steelwork's own frame
// use the same slope as the two rows of high laser returns. See references/stripes/interstates.md.
export function forkGantry(W,g) {
  signFrame(W,g,-783.75,-736.36,.274,12.8,24,42.22,[[-2.14,43.18,3.91],[1.91,43.32,4.0]]);
}

// The nearer truss is mounted on the parapets, above the approach
// deck at station 56 plus 2.46 m. The two panels face southeast.
export function approachGantry(W,g) {
  signFrame(W,g,-701.02,-597.52,.733,6.69,13,42.47,
    [[-1.89,43.40,3.93],[2.11,43.50,3.85]],.4,u=>34.94-.027*u);
}

export function signFrame(W,g,x,z,yaw,half,bays,beam,panels,baseWidth,seat) {
  g.push(x,0,z,0,yaw);
  const steel = '#a9afac';
  for (const u of [-half,half]) {
    const h = seat ? seat(u) : W.groundAt(x+u*Math.cos(yaw),z-u*Math.sin(yaw));
    g.set('#bebbb0',.85);
    if (baseWidth) g.box(u,h-.08,0,baseWidth,.75,1.32);
    else g.cyl(u,h-.08,0,.69,.75,10);
    for (const v of [-.42,.42]) {
      g.set(steel,.6,.53).cyl(u,(h+beam+.13)/2,v,.155,beam+.13-h,10);
    }
    for (let y=beam-.04; y>h+.4; y-=1.42) g.bar([u,y,-.42],[u,y,.42],.08,6,1,true);
  }
  const ends = [-half,half];
  for (const v of [-.45,.45]) {
    for (const y of [beam-.76,beam]) g.bar([ends[0],y,v],[ends[1],y,v],.068,8,1,true);
    for (let i=0; i<bays; i++) {
      const u = half*2*i/bays - half, d = half*2/bays;
      const [a,b] = i%2 ? [beam,beam-.76] : [beam-.76,beam];
      g.bar([u,a,v],[u+d,b,v],.042,6,1,true);
      if (i%2===0 && v>0) g.bar([u,b,-.45],[u,b,.45],.045,6,1,true);
    }
  }
  // The panels face the approaching traffic. Lettering is unreadable.
  for (const [u,top,width] of panels) {
    const h = top-(beam-1.66);
    g.set(steel,.55,.43).box(u,top-h/2,.66,width,h,.12);
    g.set('#225b4b',.72).box(u,top-h/2,.73,width-.14,h-.14,.04);
    g.set('#878e8a',.64,.4);
    for (const dx of [-1.3,0,1.3]) g.box(u+dx,top-h/2,.54,.083,h,.15);
    g.box(u,beam-1.77,1.08,width,.09,.75);
    for (const dx of [-1.22,1.22]) g.bar([u+dx,beam-1.81,1.46],[u+dx,beam-1.56,.6],.049,5);
  }
  g.pop();
}

// Carry the lane pair into the measured markings at the bridge end.
// Crossfall and shoulder widths follow i40.js.
export function forkRibbon(x, y, z, remaining, v) {
  const shift = 2.65 * Math.max(0, 1 - remaining / 60);
  const slope = .046 * Math.max(0, Math.min(1, (67 - remaining) / 12));
  return [x + .91787 * shift, y - slope * (v + shift), z - .39687 * shift];
}
