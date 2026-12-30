// Trace of the pale strip on the inside of the James White Parkway
// loop. The flights resolve the edges, but not its use or surfacing.
const points = [
  [496.4,-592], [489,-589.4], [482,-588.1], [474.6,-587.9],
  [467.6,-588.7], [456.8,-591], [454.1,-590.7], [451.5,-589.1],
  [450.1,-586.4], [450.2,-583], [453.5,-572], [456.5,-560],
  [461,-545], [466.6,-530], [473.9,-510], [480.2,-494.9]
];

export const parkwayTrack = `
float trackEdge(vec2 w,vec2 a,vec2 b){
  vec2 v=b-a;
  return length(w-a-v*clamp(dot(w-a,v)/dot(v,v),0.,1.));
}
float parkwayStrip(vec2 w){
  if(w.x<448.||w.x>498.||w.y< -594.||w.y> -493.) return -3.;
  float d=5.;
  ${points.slice(1).map((p,i)=>`d=min(d,trackEdge(w,vec2(${points[i]}),vec2(${p})));`).join('\n  ')}
  return 1.24-d;
}`;
