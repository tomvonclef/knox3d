// Grass between Sherrod, Mimosa and the diagonal link. The survey
// shows continuous grade here, so keep the existing terrain and walk.
// Trace clockwise in the 2025 NAIP image, clipping the two sharp tips
// inside the modeled lane edges. See references/riverfront/south-hills.md.
export const sherrodIsland = [[720.85, 877], [738.9, 875.85], [726.31, 883.65], [724.08, 883.94]];

// Take the smallest inward distance to the four edges. Blend straight
// from asphalt to grass without the usual concrete sidewalk in between.
const edges = sherrodIsland.map(([x, z], i) => {
  const [u, v] = sherrodIsland[(i + 1) % sherrodIsland.length];
  const length = Math.hypot(u - x, v - z);
  const nx = ((z - v) / length).toFixed(7), nz = ((u - x) / length).toFixed(7);
  return `dot(w-vec2(${x.toFixed(2)},${z.toFixed(2)}),vec2(${nx},${nz}))`;
});
export const sherrodGrass = `
 if(w.x>719. && w.x<741. && w.y>874. && w.y<886.){
   float turf=${edges.reduce((a, b) => `min(${a},${b})`)};
   if(turf>-.4){ L=vec3(-turf,-3.,3.); sk=4.; sX=-3.; kd=0.; }
 }`;
