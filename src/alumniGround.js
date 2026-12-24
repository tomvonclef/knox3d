// The four-metre terrain cells interpolate the upper walk and the
// sunken court behind it. Keep the sloping triangles under the stair
// treads and landings in alumni.js. The street vertices are unchanged.
export function lowerAlumniGround(W) {
  for (const [x, h] of [[-572, 24.79], [-524, 23.07], [-520, 24.31]]) {
    const i = (708 + 1024) / 4 * 513 + (x + 1024) / 4;
    W.ground[i] = Math.min(W.ground[i], h);
  }
}
