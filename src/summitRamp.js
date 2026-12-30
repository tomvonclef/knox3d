// Ground-level James White Parkway exit at Summit Hill. The ramp
// flares beyond its 11.6 m road ribbon just before the three stops.
// The skew crossing and its apron share the adjacent deck's direction.
const L = Math.hypot(86.6,37.6), c = 86.6/L, s = 37.6/L;
const point = (u,v) => [343.11+c*u+s*v, -716-s*u+c*v];

export const summitRampPavement = `
 if(w.x>328. && w.x<357. && w.y> -745. && w.y< -706.){
   vec2 d=w-vec2(343.11,-716.);
   float u=dot(d,vec2(${c},-${s})), v=dot(d,vec2(${s},${c}));
   float west=336.5-.28*(w.y+720.)-.65*max(0.,w.y+717.);
   float east=351.12-.14*(w.y+723.)+.54*max(0.,w.y+724.);
   float apron=min(min(w.x-west,east-w.x),min(2.4-v,w.y+744.));
   float walk=min(11.79-u,1.92-abs(v));
   // Stay past the west landing and short of the skew deck joint.
   float ends=min(u+12.61,max(11.81-u-.5*v,1.21-v));
   L.r=max(L.r,min(ends,max(walk,apron)));
 }
`;

export function summitRampPaint(bar) {
  for (let i=0; i<20; i++) {
    const u = -12 + 1.22*i;
    // The last stripe stops against the bridge's northern sidewalk.
    bar(...point(u,-1.48), ...point(u,i===19 ? 1.06 : 1.48), .59, null);
  }

  // Three staggered stop bars, then four lines from the original
  // lane edges and dividers at 9 m along the ramp.
  bar(337.60,-720.44,341.10,-719.94,.56,null);
  bar(341.86,-721.79,345.27,-721.17,.56,null);
  bar(346.23,-723.86,350.74,-723.17,.56,null);
  bar(343.40,-742.17,337.44,-720.78,.14,null);
  bar(346.46,-741.60,341.25,-720.25,.14,null);
  bar(350.26,-740.90,345.43,-721.43,.14,null);
  bar(353.33,-740.33,350.95,-723.46,.14,null,5);
}
