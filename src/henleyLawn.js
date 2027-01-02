// The lawn beside the south end of Henley Street Bridge. The October
// shadows of these three young crowns fall across the older hardstand.
// x, z, height above grade, crown radius. See references/riverfront/south-bank.md.
export const promenadeTrees = [
  [301.35,806.3,4.8,1.56], [311.85,800.75,5.1,1.68], [321.45,799.2,4.5,1.63]
];

// Pale bands across the grass. Each follows a circle, continuing on
// the tangents to the walks at the sides. Keep them flush with the
// terrain, as no survey of the finished surface establishes a riser.
export const henleyLawn = `
float lawnBand(vec2 p,float radius,vec2 limits){
 float x=clamp(p.x/radius,limits.x,limits.y);
 return abs(dot(p,vec2(x,sqrt(1.-x*x)))-radius);
}
float henleyGarden(vec2 w,inout float soft,float aa){
 if(w.x<286.||w.x>327.||w.y<794.||w.y>838.) return 0.;
 vec2 p=mat2(.89,.456,-.456,.89)*(w-vec2(304.3,809.3));
 // The two flanks narrow at different rates towards the round end.
 float u=p.x-.2+.066*p.y;
 float d=1.-pow(abs(u)/9.47,1.4)-pow(max(0.,p.y)/22.45,u<0.?3.14:4.14);
 float edge=min(p.y,d*6.);
 float band=min(lawnBand(p-vec2(.2,1.14),7.14,vec2(-.537,.577)),
            min(lawnBand(p-vec2(-.07,3.24),9.38,vec2(-.530,.572)),
                lawnBand(p-vec2(-.03,4.58),12.31,vec2(-.408,.632))));
 soft=mix(soft,min(edge,band-.31),smoothstep(-2.8,-1.5,edge));
 // The tan strip in the riverside walk turns east by the last tree.
 float strip=min(sgD(w,vec2(288.65,813.),vec2(315.3,799.2)),
                 sgD(w,vec2(315.3,799.2),vec2(324.35,799.2)));
 soft=min(soft,strip-1.93);
 float bed=${promenadeTrees.map(([x,z]) => `length(w-vec2(${x},${z}))`).reduce((a,b)=>`min(${a},${b})`)};
 soft=max(soft,.68-bed);
 return 1.-smoothstep(.6-aa,.6+aa,strip);
}`;
