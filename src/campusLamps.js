// Single globes along the walks on The Hill. Coordinates in the
// street plan refer to the centre of the glass. The first measurements
// come from the paired posts at the Ayres approach.
export function campusGlobe(G, y, h) {
  const length = h - y - .94;
  G.set('#343435', .59, .48).cyl(0, y + .04, 0, .224, .124, 10)
    .cyl(0, y + .205, 0, .19, .23, 10, .86)
    .cyl(0, y + .48, 0, .162, .341, 10, .62)
    .cyl(0, y + .65 + length / 2, 0, .089, length, 10, .78)
    .cyl(0, h - .254, 0, .086, .117, 10, 1.54)
    .cyl(0, h + .26, 0, .056, .106, 8, .58);
  G.set('#dfdfd9', .24, .07, -.87).sph(0, h, 0, .206, 10, 6);
  G.set('#343435', .59, .48).tor(0, h + .121, 0, .17, .012, 3, 10);
}

// The northeast and northwest views show different globes on opposite
// sides of the Austin Peay stair. Optional last value is the globe height
// in the map datum. The first of these two has a survey return.
export const peayPosts = [
  [-585.61, 601.52], [-601.98, 563.13, undefined, 42.12], [-615.39, 563.45, undefined, 41.04]
];
export const collegePosts = [[-450.96, 605.68], [-466.37, 575.07], [-449.8, 558.89, 41.756]];
const height = 5.6;
export const campusLights = W => [...peayPosts, ...collegePosts].map(([x, z, base, top]) =>
  [x, top ?? (base ?? W.groundAt(x, z)) + height, z]);

export function campusPosts(G, W, posts, cx, cz, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const [x, z, base, top] of posts) {
    const u = (x - cx) * c - (z - cz) * s, v = (x - cx) * s + (z - cz) * c;
    const y = base ?? W.groundAt(x, z);
    G.push(u, 0, v);
    campusGlobe(G, y, top ?? y + height);
    G.pop();
  }
}
